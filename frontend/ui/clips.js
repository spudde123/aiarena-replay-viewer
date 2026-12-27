/* Unlisted clips: browser-local creation history and offline v2/v1 clip player. */

import {
  decodeChunk,
  evaluateReplay,
  expandDetail,
  filterRoster,
} from './timeline.js';

const STORAGE_KEY = 'sc2-created-clips-v1';
const validClipId = (id) =>
  typeof id === 'string' && /^[A-Za-z0-9_-]{24}$/.test(id);

export function createClipHistoryStore(storage = globalThis.localStorage) {
  function list() {
    try {
      const value = JSON.parse(storage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(value)
        ? value.filter((c) => c && validClipId(c.id)).slice(0, 500)
        : [];
    } catch (_) {
      return [];
    }
  }
  return {
    add(clip) {
      try {
        storage.setItem(
          STORAGE_KEY,
          JSON.stringify(
            [clip, ...list().filter((c) => c.id !== clip.id)].slice(0, 500),
          ),
        );
        return true;
      } catch (_) {
        return false;
      }
    },
    list,
  };
}

export function initClipHistory({
  document: doc = globalThis.document,
  window: win = globalThis.window,
  fetch: fetchFn = (...args) => globalThis.fetch(...args),
  localStorage: storage = globalThis.localStorage,
} = {}) {
  const store = createClipHistoryStore(storage);
  const section = doc.getElementById('your-clips');
  if (!section) {
    return store;
  }
  let page = 0;
  let epoch = 0;
  async function render() {
    const ownEpoch = ++epoch;
    const clips = store.list();
    const pages = Math.max(1, Math.ceil(clips.length / 10));
    page = Math.min(page, pages - 1);
    section.hidden = !clips.length;
    doc.getElementById('clips-page').textContent = `${page + 1} / ${pages}`;
    doc.getElementById('clips-prev').disabled = page === 0;
    doc.getElementById('clips-next').disabled = page + 1 === pages;
    const rows = clips.slice(page * 10, page * 10 + 10).map((clip) => {
      const li = doc.createElement('li');
      const a = doc.createElement('a');
      a.href = `/clips/${clip.id}`;
      a.textContent = `${new Date(clip.created_at * 1000).toLocaleString()} · ${Number(clip.duration).toFixed(1)}s`;
      li.append(a);
      return { clip, li };
    });
    doc
      .getElementById('created-clips')
      .replaceChildren(...rows.map((r) => r.li));
    await Promise.allSettled(
      rows.map(async ({ clip, li }) => {
        const response = await fetchFn(`/clips/${clip.id}/data`, {
          method: 'HEAD',
          cache: 'no-store',
          signal: AbortSignal.timeout(5000),
        });
        if (ownEpoch === epoch && response.status === 404) {
          li.querySelector('a')?.removeAttribute('href');
          li.textContent +=
            ' · Removed (only the newest 50 clips are retained)';
        }
      }),
    );
  }
  doc.getElementById('clips-prev').onclick = () => {
    page--;
    render();
  };
  doc.getElementById('clips-next').onclick = () => {
    page++;
    render();
  };
  win.addEventListener('storage', render);
  render();
  return store;
}

export function createClipPlayer({
  clipId,
  document: doc = globalThis.document,
  fetch: fetchFn = (...args) => globalThis.fetch(...args),
  tacticalView = null,
  requestAnimationFrame: raf = (...args) =>
    globalThis.requestAnimationFrame(...args),
  cancelAnimationFrame: cancelRaf = (...args) =>
    globalThis.cancelAnimationFrame(...args),
}) {
  let data;
  let frames = [];
  let replayMeta = null;
  let typeNames = new Map();
  let isV2 = false;
  let index = 0;
  let selected = null;
  let paused = true;
  let speed = 1;
  let sequence = 0;
  let elapsed = 0;
  let previousTime;
  let presentedKey;
  let cachedState = null;
  let cachedNextFrame = null;
  let cachedPacketA = null;
  let cachedPacketB = null;
  let rafId = null;
  let stopped = false;
  const $ = (id) => doc.getElementById(id);
  const view = () => tacticalView || globalThis.window?.TacticalView;

  function buildFrameState(frame) {
    if (!isV2) {
      const unit = frame.details.find((u) => u.tag === selected);
      const inspection = {
        ...frame.state.inspection,
        selected_tag: selected,
        unit: unit || null,
      };
      if (inspection.status !== 'unavailable') {
        inspection.status = selected
          ? unit
            ? 'reported'
            : 'not_reported'
          : 'none';
        inspection.error =
          selected && !unit
            ? 'Not reported in this captured observation'
            : null;
      }
      return {
        ...frame.state,
        state: paused ? 'paused' : 'running',
        paused,
        speed,
        inspection,
      };
    }
    const rawUnit = selected ? frame.detailsByTag.get(selected) || null : null;
    const unit = rawUnit
      ? expandDetail(
          rawUnit,
          frame.unitsByTag?.get(selected) || null,
          typeNames,
          frame.unitsByTag || null,
        )
      : null;
    const inspection = {
      selected_tag: selected,
      game_loop: frame.game_loop,
      frame_id: frame.frame_id,
      timing: 'capture_boundary',
      omitted_units: frame.omitted_details,
      status: !frame.details_available
        ? 'unavailable'
        : selected
          ? unit
            ? 'reported'
            : 'not_reported'
          : 'none',
      unit,
      error: !frame.details_available
        ? frame.details_error
        : selected && !unit
          ? 'Not reported in this captured observation'
          : null,
    };
    const panels = evaluateReplay(
      data.replay,
      frame.game_loop,
      frame.frame_id,
      frame.activity,
    );
    return {
      session_id: data.timeline_id || 'clip',
      state: paused ? 'paused' : 'running',
      paused,
      speed,
      source: data.source || 'sc2',
      scene_available: true,
      frame_id: frame.frame_id,
      game_loop: frame.game_loop,
      replay: replayMeta,
      panels,
      inspection,
    };
  }

  function makePacket(frame, state) {
    if (!isV2) {
      return { ...frame, sequence, state };
    }
    return {
      type: 'scene',
      sequence,
      session_id: data.timeline_id || 'clip',
      frame_id: frame.frame_id,
      game_loop: frame.game_loop,
      units: frame.units,
      omitted_units: frame.omitted_units,
      creep: frame.creep,
      effects: frame.effects,
      creep_available: frame.creep_available,
      visibility: null,
      visibility_available: false,
      state,
    };
  }

  function present(forceSnap = false) {
    const frame = frames[index];
    const key = `${index}:${selected || ''}:${paused}:${speed}`;
    const stateChanged = key !== presentedKey;
    let nextFrame = null;
    let fraction = 1;
    let allowBlend = false;
    if (!forceSnap && !paused && index + 1 < frames.length) {
      const candidate = frames[index + 1];
      const span = candidate.game_loop - frame.game_loop;
      if (span > 0) {
        const playheadLoop = frames[0].game_loop + elapsed * 22.4;
        fraction = Math.max(
          0,
          Math.min(1, (playheadLoop - frame.game_loop) / span),
        );
        nextFrame = candidate;
        allowBlend = true;
      }
    }
    const tv = view();
    if (
      !forceSnap &&
      !stateChanged &&
      nextFrame === cachedNextFrame &&
      cachedPacketA
    ) {
      if (allowBlend) {
        if (typeof tv.setBlend === 'function') {
          tv.setBlend(fraction, allowBlend);
        } else {
          tv.presentClip(cachedPacketA, cachedPacketB, fraction, allowBlend);
        }
      }
    } else if (stateChanged || allowBlend || forceSnap) {
      if (stateChanged) {
        presentedKey = key;
        sequence++;
      }
      cachedState = buildFrameState(frame);
      cachedNextFrame = nextFrame;
      cachedPacketA = makePacket(frame, cachedState);
      cachedPacketB = nextFrame ? makePacket(nextFrame, cachedState) : null;
      tv.presentClip(cachedPacketA, cachedPacketB, fraction, allowBlend);
    }
    $('clip-position').value = String(elapsed);
    $('clip-timing').textContent =
      `${elapsed.toFixed(1)} / ${data.duration.toFixed(1)}s`;
  }

  function findFrameIndex(seconds) {
    const targetLoop = frames[0].game_loop + seconds * 22.4;
    let lo = 0;
    let hi = frames.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (frames[mid].game_loop <= targetLoop) {
        lo = mid + 1;
      } else {
        hi = mid;
      }
    }
    return Math.max(0, Math.min(frames.length - 1, lo - 1));
  }

  return {
    async start() {
      this.stop();
      stopped = false;
      $('step').title = 'Advance to the next saved capture';
      $('clip-tools').hidden = true;
      $('clip-playback').hidden = false;
      const response = await fetchFn(`/clips/${clipId}/data`, {
        cache: 'no-store',
        signal: AbortSignal.timeout(30000),
      });
      if (!response.ok) {
        throw new Error(await response.text());
      }
      data = await response.json();
      if (data.version === 2 && data.chunk?.frames?.length) {
        isV2 = true;
        typeNames = new Map(
          (data.terrain?.types || []).map((t) => [t[0], t[1]]),
        );
        const rep = data.replay;
        replayMeta = rep
          ? {
              filename: rep.filename,
              map_name: rep.map_name,
              build: rep.build,
              duration_loops: rep.duration_loops || 0,
              participants: rep.participants || [],
            }
          : null;
        frames = decodeChunk(data.chunk).frames;
      } else if (data.version === 1 && data.frames?.length) {
        isV2 = false;
        frames = data.frames;
        // Materialize changing grids once so backwards scrubbing cannot retain future maps.
        const maps = { visibility: null, creep: null };
        for (const frame of frames) {
          for (const name of ['visibility', 'creep']) {
            if (frame[name]) {
              maps[name] = frame[name];
            } else if (frame[`${name}_available`] === false) {
              maps[name] = null;
            }
            frame[name] = maps[name];
          }
        }
      } else {
        throw new Error('Unsupported clip format');
      }
      $('clip-position').max = String(data.duration);
      $('clip-position').oninput = (event) => {
        elapsed = Number(event.target.value);
        index = findFrameIndex(elapsed);
        present(true);
      };
      const tv = view();
      await tv.startClip(data.terrain, data.camera);
      if (stopped) {
        return;
      }
      $('scene-empty').hidden = true;
      $('connection').textContent = 'Saved clip';
      $('connection-dot').dataset.state = 'connected';
      $('command-status').textContent = '';
      present(true);
      function tick(now) {
        if (stopped) {
          return;
        }
        if (previousTime !== undefined && !paused) {
          elapsed += Math.min(0.25, (now - previousTime) / 1000) * speed;
          if (elapsed >= data.duration) {
            if ($('clip-loop').checked && data.duration > 0) {
              elapsed %= data.duration;
              index = 0;
            } else {
              elapsed = data.duration;
              paused = true;
            }
          }
          while (
            index + 1 < frames.length &&
            (frames[index + 1].game_loop - frames[0].game_loop) / 22.4 <=
              elapsed
          ) {
            index++;
          }
          present();
        }
        previousTime = now;
      }
      if (typeof tv?.setFrameCallback === 'function') {
        tv.setFrameCallback(tick);
      } else {
        const loop = (now) => {
          if (stopped) {
            return;
          }
          tick(now);
          rafId = raf(loop);
        };
        rafId = raf(loop);
      }
    },
    stop() {
      stopped = true;
      view()?.setFrameCallback?.(null);
      if (rafId !== null) {
        cancelRaf(rafId);
        rafId = null;
      }
      previousTime = undefined;
      presentedKey = undefined;
      cachedState = cachedNextFrame = cachedPacketA = cachedPacketB = null;
    },
    command(type, values) {
      if (!data) {
        return;
      }
      if (type === 'pause') {
        if (paused && elapsed >= data.duration) {
          elapsed = 0;
          index = 0;
        }
        paused = values.paused;
      }
      if (type === 'speed') {
        speed = values.speed;
      }
      if (type === 'select') {
        selected = values.tag;
      }
      if (type === 'step') {
        paused = true;
        index = Math.min(index + 1, frames.length - 1);
        elapsed = (frames[index].game_loop - frames[0].game_loop) / 22.4;
      }
      if (type === 'step_back') {
        paused = true;
        index = Math.max(0, index - 1);
        elapsed = (frames[index].game_loop - frames[0].game_loop) / 22.4;
      }
      if (type === 'skip') {
        elapsed = Math.max(
          0,
          Math.min(data.duration, elapsed + (values.seconds || 0)),
        );
        index = findFrameIndex(elapsed);
      }
      present(
        paused || type === 'step' || type === 'step_back' || type === 'skip',
      );
    },
    roster(query) {
      const frame = frames[index];
      if (isV2) {
        return filterRoster(
          frame,
          data.timeline_id || 'clip',
          query,
          typeNames,
        );
      }
      const adapted = {
        ...frame,
        details_available: frame.state.inspection.status !== 'unavailable',
        details_error: frame.state.inspection.error,
        omitted_details: frame.state.inspection.omitted_units,
      };
      return filterRoster(adapted, frame.session_id, query);
    },
  };
}
