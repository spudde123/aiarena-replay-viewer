/* Viewer page controller: playback controls, keyboard shortcuts, clips, and embed postMessage API. */

const CONTROL_COMMANDS = [
  'get_state',
  'seek_and_pause',
  'set_paused',
  'step',
  'focus_point',
  'get_roster',
  'focus_unit',
  'get_combat_bounds',
];
// 30 game-seconds: at most a few chunks per request.
const MAX_COMBAT_WINDOW = 672;

export function initViewer({
  document: doc = globalThis.document,
  window: win = globalThis.window,
  location: loc = globalThis.location,
  fetch: fetchFn = (...args) => globalThis.fetch(...args),
  tacticalView = null,
  timelinePlayer = null,
  clipPlayer = null,
  panels = null,
  inspector = null,
  createdClips = null,
  initialState = null,
} = {}) {
  const $ = (s) => doc.querySelector(s);
  const connection = $('#connection');
  const notice = $('#command-status');
  let state = initialState;
  let savingClip = false;
  let scrubbing = false;
  let replayStartFailed = false;
  let remoteSeek = null;
  let lastPlayedStyle = '';
  let lastScrubberLoop = -1;

  const activePlayer = () => clipPlayer || timelinePlayer;

  function enableControls() {
    const ready = Boolean(state);
    const canClip = Boolean(
      !clipPlayer && timelinePlayer?.currentCapture() && !savingClip,
    );
    $('#create-clip').disabled = !canClip;
    $('#pause').disabled = !ready;
    const action = !state || state.paused ? 'play' : 'pause';
    $('#pause').dataset.action = action;
    $('#pause').setAttribute(
      'aria-label',
      action === 'play' ? 'Play' : 'Pause',
    );
    $('#step').disabled = !ready;
    $('#step-back').disabled = !ready;
    $('#tools-step-back').disabled = !ready;
    $('#tools-step-forward').disabled = !ready;
    $('#skip-back').disabled = !ready;
    $('#skip-forward').disabled = !ready;
    $('#speed').disabled = !ready;
    $('#timeline-scrubber').disabled = !ready;
  }

  function updateScrubber({ manifest, playheadLoop, buffering, playheadOnly }) {
    if (!manifest) {
      return;
    }
    const total = Math.max(
      manifest.duration_loops || 0,
      manifest.buffered_loops || 0,
      1,
    );
    const playedRatio = Math.max(0, Math.min(1, (playheadLoop || 0) / total));
    const roundedLoop = Math.round(playheadLoop || 0);
    const scrubber = $('#timeline-scrubber');
    const track = $('#scrubber-track');
    if (!scrubbing && roundedLoop !== lastScrubberLoop) {
      lastScrubberLoop = roundedLoop;
      scrubber.value = String(roundedLoop);
    }
    const playedStyle = `${(playedRatio * 100).toFixed(2)}%`;
    if (playedStyle !== lastPlayedStyle) {
      lastPlayedStyle = playedStyle;
      track.style.setProperty('--played', playedStyle);
    }
    if (playheadOnly) {
      return;
    }
    const bufferedRatio = Math.max(
      0,
      Math.min(1, (manifest.buffered_loops || 0) / total),
    );
    scrubber.max = String(total);
    track.style.setProperty(
      '--buffered',
      `${(bufferedRatio * 100).toFixed(2)}%`,
    );
    const pct = Math.round(bufferedRatio * 100);
    if (manifest.status === 'ready') {
      $('#buffer-status').textContent = '';
      connection.textContent = 'Ready';
      $('#connection-dot').dataset.state = 'connected';
    } else if (manifest.status === 'baking') {
      $('#buffer-status').textContent = buffering
        ? `Buffering… (${pct}% processed)`
        : `Processing in background · ${pct}% ready`;
      connection.textContent = `Buffering ${pct}%`;
      $('#connection-dot').dataset.state = 'connected';
    } else if (manifest.status === 'starting') {
      $('#buffer-status').textContent = 'Starting SC2 and preparing match…';
      connection.textContent = 'Starting…';
    }
  }

  function showState(value) {
    state = value;
    $('#time').textContent = panels.time(value.game_loop);
    $('#game-loop').textContent = `· loop ${value.game_loop}`;
    $('#playback-state').textContent =
      value.state === 'ended' ? 'Replay finished' : '';
    $('#speed').value = String(value.speed);
    panels.render(clipPlayer ? { ...value, clip_mode: true } : value);
    inspector?.update(value, true);
    if (value.error) {
      notice.textContent = value.error;
      notice.dataset.tone = 'error';
    }
    enableControls();
  }

  function command(type, values = {}) {
    if (['pause', 'seek', 'skip', 'step', 'step_back'].includes(type)) {
      remoteSeek?.abort();
    }
    activePlayer()?.command(type, values);
  }

  function replayControlState() {
    const manifest = timelinePlayer.manifest;
    if (!state || !manifest || state.session_id !== manifest.timeline_id) {
      return null;
    }
    return {
      timeline_id: manifest.timeline_id,
      match_id: manifest.match_id ?? null,
      frame_id: state.frame_id,
      game_loop: state.game_loop,
      paused: state.paused,
      speed: state.speed,
      buffered_loops: manifest.buffered_loops,
      duration_loops: manifest.duration_loops,
      bake_status: manifest.status,
      commands: [...CONTROL_COMMANDS],
    };
  }

  // The timeline queues a scene for rendering; it doesn't necessarily draw it
  // until the next animation frame. An already displayed matching state also counts.
  function waitForState(matches, signal) {
    if (matches(state)) {
      return Promise.resolve(true);
    }
    const deadline = AbortSignal.any([signal, AbortSignal.timeout(5000)]);
    if (deadline.aborted) {
      return Promise.resolve(false);
    }
    return new Promise((resolve) => {
      const done = (drawn) => {
        deadline.removeEventListener('abort', abort);
        doc.removeEventListener('scene-presented', presented);
        resolve(drawn);
      };
      const abort = () => done(false);
      const presented = ({ detail }) => {
        if (matches(detail)) {
          done(true);
        }
      };
      deadline.addEventListener('abort', abort, { once: true });
      doc.addEventListener('scene-presented', presented);
    });
  }

  function waitForPausedCapture(target, signal) {
    return waitForState(
      (frame) =>
        frame?.paused &&
        frame.session_id === target.session_id &&
        frame.frame_id === target.frame_id,
      signal,
    );
  }

  function buildRosterQuery(data) {
    const query = new URLSearchParams();
    if (data.search !== undefined) {
      if (typeof data.search !== 'string' || data.search.length > 64) {
        return null;
      }
      if (data.search) {
        query.set('search', data.search);
      }
    }
    for (const key of ['player', 'type', 'page']) {
      if (data[key] !== undefined) {
        if (!Number.isSafeInteger(data[key]) || data[key] < 0) {
          return null;
        }
        query.set(key, String(data[key]));
      }
    }
    return query;
  }

  function installReplayControl() {
    const configured = doc.body.dataset.controlOrigins;
    if (!configured || !timelinePlayer || win.parent === win) {
      return;
    }
    const origins = new Set();
    for (const entry of configured.split(' ')) {
      // CSP can also allow patterns and schemes. Only literal HTTP(S) origins
      // can control playback. Normalize default ports and host casing as browsers do.
      if (/^https?:\/\/[a-z0-9.[\]:-]+$/i.test(entry)) {
        const url = URL.parse(entry);
        if (url) {
          origins.add(url.origin);
        }
      }
    }
    if (!origins.size) {
      return;
    }
    const channel = 'sc2-replay-control';
    const version = 1;
    win.addEventListener('message', async ({ origin, source, data }) => {
      if (
        source !== win.parent ||
        !origins.has(origin) ||
        data?.channel !== channel ||
        data.version !== version ||
        data.kind !== 'request' ||
        typeof data.id !== 'string' ||
        !/^[a-z0-9_-]{1,64}$/i.test(data.id)
      ) {
        return;
      }
      const reply = (error = null, extra = null) =>
        source.postMessage(
          {
            ...extra,
            channel,
            version,
            kind: 'result',
            id: data.id,
            ok: error === null,
            state: replayControlState(),
            error,
          },
          origin,
        );
      if (!CONTROL_COMMANDS.includes(data.command)) {
        return reply('unsupported_command');
      }
      if (replayStartFailed || timelinePlayer.unavailable) {
        return reply('unavailable');
      }
      const current = replayControlState();
      if (!current) {
        return reply('not_ready');
      }
      if (data.command === 'get_state') {
        return reply();
      }
      if (data.timeline_id !== current.timeline_id) {
        return reply('wrong_timeline');
      }
      if (data.command === 'get_roster') {
        if (typeof timelinePlayer.roster !== 'function') {
          return reply('unavailable');
        }
        const query = buildRosterQuery(data);
        if (!query) {
          return reply('invalid_arg');
        }
        return reply(null, { roster: timelinePlayer.roster(query) });
      }
      if (data.command === 'get_combat_bounds') {
        const { start_loop: start, end_loop: end } = data;
        if (
          !Number.isSafeInteger(start) ||
          !Number.isSafeInteger(end) ||
          start < timelinePlayer.manifest.chunks[0].start_loop ||
          end < start
        ) {
          return reply('invalid_loop');
        }
        if (end - start > MAX_COMBAT_WINDOW) {
          return reply('invalid_arg');
        }
        if (end > current.buffered_loops) {
          return reply(
            current.bake_status === 'ready' ? 'invalid_loop' : 'not_buffered',
          );
        }
        try {
          const bounds = await timelinePlayer.combatBounds(start, end);
          return reply(null, { bounds });
        } catch {
          return reply('unavailable');
        }
      }
      if (data.command === 'focus_point') {
        const zoom = data.zoom === undefined ? null : data.zoom;
        const span = data.span === undefined ? null : data.span;
        if (
          typeof data.x !== 'number' ||
          typeof data.y !== 'number' ||
          !Number.isFinite(data.x) ||
          !Number.isFinite(data.y)
        ) {
          return reply('invalid_point');
        }
        if (
          zoom !== null &&
          (typeof zoom !== 'number' ||
            !Number.isFinite(zoom) ||
            zoom < 0.35 ||
            zoom > 20)
        ) {
          return reply('invalid_arg');
        }
        if (
          span !== null &&
          (zoom !== null || !Number.isFinite(span) || span < 0 || span > 256)
        ) {
          return reply('invalid_arg');
        }
        if (typeof tacticalView?.focusPoint !== 'function') {
          return reply('unavailable');
        }
        const moved = tacticalView.focusPoint(data.x, data.y, zoom, span);
        return reply(moved?.ok ? null : moved?.error || 'unavailable');
      }
      if (data.command === 'focus_unit') {
        if (typeof data.tag !== 'string' || !/^[0-9]{1,20}$/.test(data.tag)) {
          return reply('invalid_tag');
        }
        if (data.select !== undefined && typeof data.select !== 'boolean') {
          return reply('invalid_arg');
        }
        if (typeof tacticalView?.focus !== 'function') {
          return reply('unavailable');
        }
        const focused = tacticalView.focus(data.tag, { silent: true });
        if (!focused) {
          return reply('unit_not_found');
        }
        if (data.select === true) {
          timelinePlayer.command('select', { tag: data.tag });
        }
        return reply();
      }
      if (data.command === 'set_paused') {
        if (typeof data.paused !== 'boolean') {
          return reply('invalid_arg');
        }
        if (remoteSeek) {
          return reply('busy');
        }
        const op = new AbortController();
        remoteSeek = op;
        try {
          timelinePlayer.command('pause', { paused: data.paused });
          const presented = await waitForState(
            (frame) =>
              frame?.session_id === current.timeline_id &&
              frame.paused === data.paused,
            op.signal,
          );
          if (op.signal.aborted) {
            return reply('superseded');
          }
          if (timelinePlayer.unavailable) {
            return reply('unavailable');
          }
          return reply(presented ? null : 'not_presented');
        } catch {
          return reply(op.signal.aborted ? 'superseded' : 'unavailable');
        } finally {
          remoteSeek = null;
        }
      }
      if (data.command === 'step') {
        if (data.delta !== 1 && data.delta !== -1) {
          return reply('invalid_arg');
        }
        if (typeof timelinePlayer.stepCapture !== 'function') {
          return reply('unavailable');
        }
        if (remoteSeek) {
          return reply('busy');
        }
        const op = new AbortController();
        remoteSeek = op;
        try {
          const target = await timelinePlayer.stepCapture(data.delta, {
            signal: op.signal,
          });
          const presented =
            target && (await waitForPausedCapture(target, op.signal));
          if (op.signal.aborted) {
            return reply('superseded');
          }
          if (timelinePlayer.unavailable) {
            return reply('unavailable');
          }
          if (!target) {
            return reply('superseded');
          }
          return reply(presented ? null : 'not_presented');
        } catch {
          return reply(op.signal.aborted ? 'superseded' : 'unavailable');
        } finally {
          remoteSeek = null;
        }
      }
      const { loop } = data;
      if (
        !Number.isSafeInteger(loop) ||
        loop < timelinePlayer.manifest.chunks[0].start_loop
      ) {
        return reply('invalid_loop');
      }
      if (loop > current.buffered_loops) {
        return reply(
          current.bake_status === 'ready' ? 'invalid_loop' : 'not_buffered',
        );
      }
      if (remoteSeek) {
        return reply('busy');
      }
      const seek = new AbortController();
      remoteSeek = seek;
      try {
        const target = await timelinePlayer.seekLoop(loop, {
          pause: true,
          signal: seek.signal,
        });
        const presented =
          target && (await waitForPausedCapture(target, seek.signal));
        if (seek.signal.aborted) {
          return reply('superseded');
        }
        if (timelinePlayer.unavailable) {
          return reply('unavailable');
        }
        if (!target) {
          return reply('superseded');
        }
        return reply(presented ? null : 'not_presented');
      } catch {
        return reply(seek.signal.aborted ? 'superseded' : 'unavailable');
      } finally {
        remoteSeek = null;
      }
    });
  }

  doc.addEventListener('scene-presented', (event) => {
    showState(event.detail);
  });

  doc.addEventListener('inspect-command', (event) => {
    if (event.detail?.type === 'focus') {
      tacticalView?.focus(event.detail.tag);
      $('#stage').scrollIntoView({ block: 'nearest' });
    } else if (event.detail?.type === 'select') {
      command('select', { tag: event.detail.tag });
    }
  });

  $('#pause').onclick = () => command('pause', { paused: !state?.paused });
  $('#step').onclick = () => command('step');
  $('#step-back').onclick = () => command('step_back');
  $('#skip-back').onclick = () => command('skip', { seconds: -10 });
  $('#skip-forward').onclick = () => command('skip', { seconds: 10 });
  $('#speed').onchange = (event) =>
    command('speed', { speed: Number(event.target.value) });

  const scrubber = $('#timeline-scrubber');
  scrubber.addEventListener('pointerdown', () => {
    scrubbing = true;
  });
  scrubber.addEventListener('pointerup', () => {
    scrubbing = false;
  });
  scrubber.oninput = (event) => {
    command('seek', { loop: Number(event.target.value) });
  };
  scrubber.onchange = () => {
    scrubbing = false;
  };

  $('#create-clip').onclick = async () => {
    const capture = timelinePlayer?.currentCapture();
    if (!capture || savingClip) {
      return;
    }
    savingClip = true;
    enableControls();
    $('#clip-notice').textContent = 'Saving…';
    try {
      const response = await fetchFn('/clips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(30000),
        body: JSON.stringify({
          timeline_id: capture.timeline_id,
          frame_id: capture.frame_id,
          seconds: Number($('#clip-seconds').value),
          camera: tacticalView.cameraView(),
        }),
      });
      if (!response.ok) {
        throw new Error(await response.text());
      }
      const clip = await response.json();
      const remembered = createdClips?.add(clip) ?? false;
      $('#clip-link').href = clip.url;
      $('#clip-link').hidden = false;
      $('#copy-clip').hidden = false;
      $('#clip-notice').textContent =
        `${clip.duration.toFixed(1)}s · ${(clip.size / 1048576).toFixed(1)} MB${remembered ? '' : ' · Browser history unavailable; save this link'}`;
    } catch (error) {
      $('#clip-notice').textContent = String(error);
    } finally {
      savingClip = false;
      enableControls();
    }
  };

  $('#copy-clip').onclick = async () => {
    try {
      await navigator.clipboard.writeText($('#clip-link').href);
      $('#clip-notice').textContent = 'Link copied';
    } catch (_) {
      $('#clip-notice').textContent = 'Copy the Open clip link manually';
    }
  };

  const isEmbed = () => Boolean(doc.body.classList?.contains?.('embed'));
  const isExpanded = () =>
    Boolean(
      doc.body.classList?.contains?.('theater') ||
        doc.fullscreenElement === $('#stage'),
    );
  const compactNormalMedia = win.matchMedia?.(
    '(max-width: 900px), (max-height: 540px)',
  );
  const compactExpandedMedia = win.matchMedia?.(
    '(max-width: 1199px), (max-height: 540px)',
  );
  let toolsOpen = false;
  let hudHidden = false;

  const useCompactTools = () =>
    !isEmbed() &&
    Boolean(
      compactNormalMedia?.matches ||
        (isExpanded() && compactExpandedMedia?.matches),
    );

  function syncToolsLocation() {
    const hudControls = $('#scene-hud-controls');
    const clipTools = $('#clip-tools');
    const toolsBody = $('#stage-tools-body');
    const sceneHud = $('#scene-hud');
    const stage = $('#stage');
    if (
      !hudControls ||
      !clipTools ||
      !toolsBody?.append ||
      !sceneHud?.append ||
      !stage?.append
    ) {
      return;
    }
    if (useCompactTools()) {
      if (hudControls.parentNode !== toolsBody) {
        toolsBody.append(hudControls);
      }
      if (clipTools.parentNode !== toolsBody) {
        toolsBody.append(clipTools);
      }
    } else {
      if (hudControls.parentNode !== sceneHud) {
        sceneHud.append(hudControls);
      }
      if (clipTools.parentNode !== stage) {
        stage.append(clipTools);
      }
      toolsOpen = false;
    }
  }

  function syncOverlayState() {
    syncToolsLocation();
    const expanded = isExpanded();
    const compactExpanded =
      !isEmbed() && expanded && Boolean(compactExpandedMedia?.matches);
    if (!compactExpanded) {
      hudHidden = false;
    }
    const stage = $('#stage');
    if (stage?.dataset) {
      stage.dataset.hud = hudHidden ? 'hidden' : 'visible';
      stage.dataset.overlayMode = compactExpanded
        ? 'expanded'
        : useCompactTools()
          ? 'compact'
          : 'default';
    }
    const hudToggle = $('#overlay-hud-toggle');
    hudToggle.setAttribute('aria-pressed', String(hudHidden));
    hudToggle.setAttribute(
      'aria-label',
      hudHidden ? 'Show controls' : 'Hide controls',
    );
    const insightsOpen = Boolean(panels?.isDockOpen?.());
    const insightsButton = $('#overlay-insights');
    insightsButton.setAttribute('aria-expanded', String(insightsOpen));
    insightsButton.setAttribute(
      'aria-label',
      insightsOpen ? 'Hide insights' : 'Show insights',
    );
    const showTools = toolsOpen && useCompactTools() && !hudHidden;
    $('#stage-tools-panel').hidden = !showTools;
    $('#overlay-tools').setAttribute('aria-expanded', String(showTools));
    $('#overlay-scrim').hidden = !(showTools || insightsOpen);
    const fullscreenUnavailable = doc.fullscreenEnabled === false && !isEmbed();
    const hideToolsFullscreen = fullscreenUnavailable || !expanded;
    $('#fullscreen').hidden = fullscreenUnavailable;
    $('#tools-fullscreen').hidden = hideToolsFullscreen;
    $('#stage-tools-view').hidden = hideToolsFullscreen;
    $('#tools-fullscreen').textContent = doc.fullscreenElement
      ? 'Exit fullscreen'
      : 'Fullscreen';
    tacticalView?.invalidateLayout?.();
  }

  $('#overlay-insights').onclick = () => {
    const next = !panels?.isDockOpen?.();
    if (next) {
      toolsOpen = false;
      hudHidden = false;
    }
    panels?.setDockOpen?.(next);
    syncOverlayState();
  };
  $('#dock-close').onclick = () => {
    panels?.setDockOpen?.(false);
    syncOverlayState();
    $('#overlay-insights').focus?.();
  };
  $('#overlay-tools').onclick = () => {
    const next = !toolsOpen;
    if (next) {
      hudHidden = false;
      panels?.setDockOpen?.(false);
    }
    toolsOpen = next;
    syncOverlayState();
  };
  $('#stage-tools-close').onclick = () => {
    toolsOpen = false;
    syncOverlayState();
    $('#overlay-tools').focus?.();
  };
  $('#overlay-scrim').onclick = () => {
    toolsOpen = false;
    panels?.setDockOpen?.(false);
    syncOverlayState();
  };
  $('#overlay-hud-toggle').onclick = () => {
    hudHidden = !hudHidden;
    if (hudHidden) {
      toolsOpen = false;
      panels?.setDockOpen?.(false);
    }
    syncOverlayState();
  };
  $('#overlay-expand').onclick = () => {
    $('#theater').click();
  };
  $('#overlay-exit').onclick = () => {
    if (doc.fullscreenElement) {
      $('#fullscreen').click();
    } else if (doc.body.classList?.contains?.('theater')) {
      $('#theater').click();
    }
  };
  $('#tools-step-back').onclick = () => command('step_back');
  $('#tools-step-forward').onclick = () => command('step');
  $('#tools-fullscreen').onclick = () => {
    toolsOpen = false;
    syncOverlayState();
    $('#fullscreen').click();
  };
  $('#scene-reset').addEventListener('click', () => {
    if (toolsOpen) {
      toolsOpen = false;
      syncOverlayState();
    }
  });

  $('#theater').onclick = () => {
    const active = doc.body.classList.toggle('theater');
    $('#theater').setAttribute('aria-pressed', String(active));
    if (!active) {
      toolsOpen = false;
      hudHidden = false;
    }
    panels?.layout?.();
    syncOverlayState();
  };
  $('#fullscreen').onclick = async () => {
    try {
      if (doc.fullscreenElement) {
        await doc.exitFullscreen();
      } else {
        await $('#stage').requestFullscreen();
      }
    } catch (_) {
      if (!isEmbed() && !doc.body.classList?.contains?.('theater')) {
        $('#theater').click();
      } else {
        notice.textContent = 'Fullscreen is not available in this browser.';
      }
    }
  };
  doc.addEventListener('fullscreenchange', () => {
    $('#fullscreen').textContent = doc.fullscreenElement
      ? 'Exit fullscreen'
      : 'Fullscreen';
    if (!doc.fullscreenElement) {
      toolsOpen = false;
      hudHidden = false;
    }
    panels?.layout?.();
    syncOverlayState();
  });

  compactNormalMedia?.addEventListener?.('change', syncOverlayState);
  compactExpandedMedia?.addEventListener?.('change', () => {
    panels?.layout?.();
    syncOverlayState();
  });
  syncOverlayState();

  win.addEventListener('keydown', (event) => {
    if (
      event.defaultPrevented ||
      event.isComposing ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.repeat ||
      event.target.isContentEditable
    ) {
      return;
    }
    if (
      event.key === 'Escape' &&
      !event.target.closest('input,select,textarea')
    ) {
      if (toolsOpen || panels?.isDockOpen?.()) {
        event.preventDefault();
        toolsOpen = false;
        panels?.setDockOpen?.(false);
        syncOverlayState();
        return;
      }
      if (state?.inspection?.selected_tag) {
        event.preventDefault();
        command('select', { tag: null });
        return;
      }
    }
    const viewKey = event.key.toLowerCase();
    const compactInsightsKey =
      viewKey === 'h' && $('#stage')?.dataset?.overlayMode === 'expanded';
    const viewSelector =
      viewKey === 'f'
        ? '#fullscreen'
        : viewKey === 't'
          ? '#theater'
          : viewKey === 'h'
            ? compactInsightsKey
              ? '#overlay-insights'
              : '#dock-toggle'
            : null;
    if (viewSelector) {
      if (
        event.target.closest(
          'input,select,textarea,[role=textbox],[role=combobox]',
        )
      ) {
        return;
      }
      if (viewKey === 'h' && !compactInsightsKey && $('#match-dock').hidden) {
        return;
      }
      const button = $(viewSelector);
      if (button.disabled) {
        return;
      }
      event.preventDefault();
      button.click();
      return;
    }
    if (
      event.target.closest(
        'input,select,textarea,button,summary,[role=tab],[role=button],.match-dock',
      )
    ) {
      return;
    }
    const direction =
      event.key === '-' ? -1 : ['+', '='].includes(event.key) ? 1 : 0;
    if (direction) {
      const select = $('#speed');
      if (select.disabled) {
        return;
      }
      event.preventDefault();
      const speeds = [...select.options].map((option) => Number(option.value));
      const index = speeds.indexOf(Number(select.value));
      if (index < 0) {
        return;
      }
      const next = Math.max(0, Math.min(speeds.length - 1, index + direction));
      if (next !== index) {
        select.value = String(speeds[next]);
        select.onchange({ target: select });
      }
      return;
    }
    const button =
      event.code === 'Space'
        ? $('#pause')
        : event.key === '.'
          ? $('#step')
          : event.key === ','
            ? $('#step-back')
            : event.key === 'ArrowLeft'
              ? $('#skip-back')
              : event.key === 'ArrowRight'
                ? $('#skip-forward')
                : null;
    if (button && !button.disabled) {
      event.preventDefault();
      button.click();
    }
  });

  const tabs = [...doc.querySelectorAll('[role="tab"]')];
  function selectTab(tab, focus = false) {
    tabs.forEach((item) => {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
      doc.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
    });
    if (focus) {
      tab.focus();
    }
    doc.dispatchEvent(
      new CustomEvent('viewer-tab-changed', { detail: tab.id }),
    );
  }
  doc.addEventListener('viewer-tab', (event) => {
    if (event.detail === 'units') {
      selectTab($('#tab-units'), true);
    }
  });
  tabs.forEach((tab, index) => {
    tab.onclick = () => selectTab(tab);
    tab.onkeydown = (event) => {
      let next = null;
      if (event.key === 'ArrowRight') {
        next = tabs[(index + 1) % tabs.length];
      }
      if (event.key === 'ArrowLeft') {
        next = tabs[(index - 1 + tabs.length) % tabs.length];
      }
      if (event.key === 'Home') {
        next = tabs[0];
      }
      if (event.key === 'End') {
        next = tabs[tabs.length - 1];
      }
      if (next) {
        event.preventDefault();
        selectTab(next, true);
      }
    };
  });

  async function enter() {
    enableControls();
    if (clipPlayer) {
      $('#scrubber-wrap').hidden = true;
      try {
        await clipPlayer.start();
      } catch (error) {
        notice.textContent = String(error);
        notice.dataset.tone = 'error';
        tacticalView?.fail(String(error));
      }
      return;
    }
    const watchMatch = loc.pathname.match(/^\/watch\/([A-Za-z0-9_-]{1,64})$/);
    let timelineId = watchMatch ? watchMatch[1] : null;
    if (!timelineId) {
      try {
        const response = await fetchFn('/lobby/status', {
          cache: 'no-store',
          signal: AbortSignal.timeout(5000),
        });
        const info = await response.json();
        if (info.enabled) {
          loc.replace('/');
          return;
        }
        timelineId = info.timeline_id;
      } catch (error) {
        notice.textContent = String(error);
        notice.dataset.tone = 'error';
        return;
      }
    }
    if (!timelineId) {
      notice.textContent = 'No replay timeline available.';
      notice.dataset.tone = 'error';
      return;
    }
    connection.textContent = 'Loading…';
    $('#scene-empty-title').textContent = 'Loading replay…';
    $('#scene-empty-detail').textContent =
      'Preparing terrain and replay timeline.';
    try {
      await timelinePlayer.start(timelineId, {
        onUpdate: updateScrubber,
        onError: (msg) => {
          notice.textContent = msg;
          notice.dataset.tone = 'error';
        },
      });
      $('#scene-empty').hidden = true;
      $('#connection-dot').dataset.state = 'connected';
      notice.textContent = '';
    } catch (error) {
      replayStartFailed = true;
      const msg = String(error);
      connection.textContent = 'Unavailable';
      $('#connection-dot').dataset.state = 'disconnected';
      notice.textContent = msg;
      notice.dataset.tone = 'error';
      $('#scene-empty').hidden = false;
      $('#scene-empty-title').textContent = 'Replay unavailable';
      $('#scene-empty-detail').textContent = msg;
      tacticalView?.fail(msg);
    }
  }

  installReplayControl();
  enter();
  win.addEventListener('pagehide', () => {
    remoteSeek?.abort();
    timelinePlayer?.stop();
    clipPlayer?.stop?.();
    tacticalView?.stop();
  });

  return {
    setState(next) {
      state = next;
      enableControls();
    },
    setReplayStartFailed(failed) {
      replayStartFailed = failed;
    },
    showState,
    enableControls,
  };
}
