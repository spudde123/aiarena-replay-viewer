/* Progressive chunked VOD timeline player with local scrubbing and ReplayData evaluation. */
(() => {
  const MAX_CACHED_CHUNKS = 8;
  const WINDOW_LOOPS = 336;

  function decodeChunk(chunk) {
    const unitsMap = new Map();
    const detailsMap = new Map();
    let creep = null;
    let activity = null;
    const frames = [];
    for (const raw of chunk.frames) {
      if (raw.units) {
        unitsMap.clear();
        for (const row of raw.units) {
          unitsMap.set(row[0], row);
        }
      } else if (raw.units_delta) {
        for (const tag of raw.units_delta.del) {
          unitsMap.delete(tag);
        }
        for (const row of raw.units_delta.set) {
          unitsMap.set(row[0], row);
        }
      }

      if (raw.creep !== null && raw.creep !== undefined) {
        creep = raw.creep;
      } else if (!raw.creep_available) {
        creep = null;
      }

      if (!raw.activity_unchanged) {
        activity = raw.activity ?? null;
      } else if (activity !== null) {
        activity = {
          ...activity,
          game_loop: raw.game_loop,
          frame_id: raw.frame_id,
        };
      }

      if (raw.details) {
        detailsMap.clear();
        for (const item of raw.details) {
          detailsMap.set(item.tag, item);
        }
      } else if (raw.details_delta) {
        for (const tag of raw.details_delta.del) {
          detailsMap.delete(tag);
        }
        for (const item of raw.details_delta.set) {
          detailsMap.set(item.tag, item);
        }
      }

      frames.push({
        frame_id: raw.frame_id,
        game_loop: raw.game_loop,
        units: [...unitsMap.values()],
        omitted_units: raw.omitted_units || 0,
        creep_available: Boolean(raw.creep_available),
        creep,
        activity,
        details_available: Boolean(raw.details_available),
        details_error: raw.details_error || null,
        omitted_details: raw.omitted_details || 0,
        detailsByTag: new Map(detailsMap),
        details: [...detailsMap.values()],
      });
    }
    return {
      index: chunk.index,
      start_loop: chunk.start_loop,
      end_loop: chunk.end_loop,
      frames,
    };
  }

  function upperBound(items, keyFn, target) {
    let lo = 0;
    let hi = items.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (keyFn(items[mid]) <= target) {
        lo = mid + 1;
      } else {
        hi = mid;
      }
    }
    return lo;
  }

  function evaluateReplay(replayExport, loop, frameId, activity) {
    if (!replayExport) {
      return null;
    }
    const participants = replayExport.participants || [];
    const timelines = replayExport.timelines || {};
    const players = participants.map((p) => {
      const samples = timelines[String(p.id)] || [];
      const hi = upperBound(samples, (s) => s.sample_loop, loop);
      const chosen =
        hi > 0
          ? {
              ...samples[hi - 1],
              age_loops: loop - samples[hi - 1].sample_loop,
            }
          : null;
      return { ...p, stats: chosen };
    });

    let recent = null;
    if (replayExport.deaths_available) {
      const deaths = replayExport.deaths || [];
      const lo = upperBound(deaths, (d) => d[0], loop - WINDOW_LOOPS);
      const hi = upperBound(deaths, (d) => d[0], loop);
      const counts = new Map();
      for (let i = lo; i < hi; i++) {
        const [, owner, name] = deaths[i];
        const key = `${owner}\0${name}`;
        const prev = counts.get(key);
        if (prev) {
          prev.count++;
        } else {
          counts.set(key, { player_id: owner, name, count: 1 });
        }
      }
      recent = [...counts.values()].sort(
        (a, b) => a.player_id - b.player_id || a.name.localeCompare(b.name),
      );
    }

    let chat = null;
    let omitted = 0;
    if (Array.isArray(replayExport.chat)) {
      const hi = upperBound(replayExport.chat, (c) => c.game_loop, loop);
      omitted = Math.max(0, hi - 128);
      chat = replayExport.chat.slice(Math.max(0, hi - 128), hi);
    }

    return {
      game_loop: loop,
      tracker_available: Boolean(replayExport.tracker_available),
      error: replayExport.error || null,
      players,
      recent_deaths: recent,
      chat,
      chat_omitted: omitted,
      frame_id: frameId,
      activity,
      timing: 'capture_boundary',
    };
  }

  function filterRoster(frame, sessionId, query) {
    const normalize = (s) => s.toLowerCase().replace(/[\s_-]+/g, '');
    const rawSearch = normalize(query.get('search') || '');
    const exactTag = /^#[0-9]+$/.test(rawSearch) ? rawSearch.slice(1) : null;
    const playerFilter = query.get('player');
    const typeFilter = query.get('type');
    const units = (frame?.details || []).filter(
      (u) =>
        (!playerFilter || String(u.player_id) === playerFilter) &&
        (!typeFilter || String(u.type_id) === typeFilter) &&
        (exactTag !== null
          ? u.tag === exactTag
          : !rawSearch ||
            normalize(u.name).includes(rawSearch) ||
            u.tag.includes(rawSearch)),
    );
    units.sort(
      (a, b) =>
        a.player_id - b.player_id ||
        a.name.localeCompare(b.name) ||
        a.tag.localeCompare(b.tag),
    );
    const pages = Math.max(1, Math.ceil(units.length / 40));
    const page = Math.max(
      0,
      Math.min(Number(query.get('page') || 0), pages - 1),
    );
    return {
      available: Boolean(frame?.details_available),
      error: frame?.details_error || null,
      omitted_units: frame?.omitted_details || 0,
      items: units.slice(page * 40, (page + 1) * 40),
      page,
      pages,
      page_size: 40,
      total: units.length,
      session_id: sessionId,
      frame_id: frame?.frame_id ?? 0,
      game_loop: frame?.game_loop ?? 0,
    };
  }

  class TimelinePlayer {
    constructor() {
      this.timelineId = null;
      this.manifest = null;
      this.bootstrap = null;
      this.replayMeta = null;
      this.chunks = new Map();
      this.loading = new Map();
      this.currentChunkIndex = 0;
      this.currentFrameIndex = 0;
      this.playheadLoop = 0;
      this.paused = false;
      this.speed = 1;
      this.selectedTag = null;
      this.buffering = false;
      this.sequence = 0;
      this.lastPresentedKey = '';
      this.lastTick = null;
      this.pollTimer = null;
      this.rafId = null;
      this.onUpdate = null;
      this.onError = null;
      this.stopped = false;
    }

    async start(timelineId, { onUpdate, onError } = {}) {
      this.stop();
      this.stopped = false;
      this.timelineId = timelineId;
      this.onUpdate = onUpdate || null;
      this.onError = onError || null;

      await this.waitForFirstChunk();
      if (this.stopped) {
        return;
      }

      const bootRes = await fetch(
        `/timelines/${encodeURIComponent(timelineId)}/bootstrap`,
        { signal: AbortSignal.timeout(30000) },
      );
      if (!bootRes.ok) {
        throw new Error(await bootRes.text());
      }
      this.bootstrap = await bootRes.json();
      const rep = this.bootstrap.replay;
      this.replayMeta = rep
        ? {
            filename: rep.filename,
            map_name: rep.map_name,
            build: rep.build,
            duration_loops: Math.max(
              rep.duration_loops || 0,
              this.manifest.duration_loops || 0,
            ),
            participants: rep.participants || [],
          }
        : null;

      await window.TacticalView.startTimeline(this.bootstrap.terrain);
      if (this.stopped) {
        return;
      }

      const firstChunk = await this.loadChunk(0);
      if (this.stopped) {
        return;
      }
      this.currentChunkIndex = 0;
      this.currentFrameIndex = 0;
      this.playheadLoop = firstChunk.start_loop;
      this.prefetch(1);
      this.present(true);

      if (this.manifest.status !== 'ready') {
        this.scheduleManifestPoll();
      }

      const tick = (now) => {
        if (this.stopped) {
          return;
        }
        this.tick(now);
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    stop() {
      this.stopped = true;
      if (this.pollTimer !== null) {
        clearTimeout(this.pollTimer);
        this.pollTimer = null;
      }
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.chunks.clear();
      this.loading.clear();
      this.lastTick = null;
    }

    async fetchManifest() {
      const response = await fetch(
        `/timelines/${encodeURIComponent(this.timelineId)}/manifest`,
        { cache: 'no-store', signal: AbortSignal.timeout(10000) },
      );
      if (!response.ok) {
        throw new Error(await response.text());
      }
      const next = await response.json();
      this.manifest = next;
      if (this.replayMeta && next.duration_loops > this.replayMeta.duration_loops) {
        this.replayMeta = {
          ...this.replayMeta,
          duration_loops: next.duration_loops,
        };
      }
      return next;
    }

    async waitForFirstChunk() {
      while (!this.stopped) {
        const m = await this.fetchManifest();
        this.notifyProgress();
        if (m.status === 'error') {
          throw new Error(m.error || 'Replay baking failed');
        }
        if (m.chunks && m.chunks.length > 0) {
          return m;
        }
        await new Promise((r) => setTimeout(r, 400));
      }
    }

    scheduleManifestPoll() {
      if (this.stopped) {
        return;
      }
      this.pollTimer = setTimeout(async () => {
        if (this.stopped) {
          return;
        }
        try {
          const m = await this.fetchManifest();
          this.notifyProgress();
          if (this.buffering && this.currentChunkIndex + 1 < m.chunks.length) {
            this.buffering = false;
            this.prefetch(this.currentChunkIndex + 1);
          }
          if (m.status === 'baking' || m.status === 'starting') {
            this.scheduleManifestPoll();
          }
        } catch (error) {
          if (!this.stopped) {
            this.onError?.(String(error));
            this.scheduleManifestPoll();
          }
        }
      }, 1200);
    }

    notifyProgress() {
      if (!this.manifest) {
        return;
      }
      this.onUpdate?.({
        manifest: this.manifest,
        playheadLoop: this.playheadLoop,
        paused: this.paused,
        speed: this.speed,
        buffering: this.buffering,
      });
    }

    async loadChunk(index) {
      if (this.chunks.has(index)) {
        const cached = this.chunks.get(index);
        this.chunks.delete(index);
        this.chunks.set(index, cached);
        return cached;
      }
      if (this.loading.has(index)) {
        return this.loading.get(index);
      }
      const promise = (async () => {
        const res = await fetch(
          `/timelines/${encodeURIComponent(this.timelineId)}/chunks/${index}`,
          { signal: AbortSignal.timeout(20000) },
        );
        if (!res.ok) {
          throw new Error(`Chunk ${index} unavailable`);
        }
        const decoded = decodeChunk(await res.json());
        this.chunks.set(index, decoded);
        while (this.chunks.size > MAX_CACHED_CHUNKS) {
          const oldestKey = this.chunks.keys().next().value;
          if (oldestKey === this.currentChunkIndex) {
            break;
          }
          this.chunks.delete(oldestKey);
        }
        return decoded;
      })().finally(() => {
        this.loading.delete(index);
      });
      this.loading.set(index, promise);
      return promise;
    }

    prefetch(index) {
      if (
        !this.manifest ||
        index < 0 ||
        index >= this.manifest.chunks.length ||
        this.chunks.has(index) ||
        this.loading.has(index)
      ) {
        return;
      }
      this.loadChunk(index).catch(() => {
        /* Prefetch failures retry on demand. */
      });
    }

    chunkForLoop(loop) {
      const list = this.manifest?.chunks || [];
      if (!list.length) {
        return 0;
      }
      const hi = upperBound(list, (c) => c.start_loop, loop);
      return Math.max(0, Math.min(list.length - 1, hi - 1));
    }

    buildState(frame) {
      const unit = this.selectedTag
        ? frame.detailsByTag.get(this.selectedTag) || null
        : null;
      const inspection = {
        selected_tag: this.selectedTag,
        game_loop: frame.game_loop,
        frame_id: frame.frame_id,
        timing: 'capture_boundary',
        omitted_units: frame.omitted_details,
        status: !frame.details_available
          ? 'unavailable'
          : this.selectedTag
            ? unit
              ? 'reported'
              : 'not_reported'
            : 'none',
        unit,
        error: !frame.details_available
          ? frame.details_error
          : this.selectedTag && !unit
            ? 'Not in this captured observation; hidden, carried, removed or omitted does not imply dead'
            : null,
      };
      const panels = evaluateReplay(
        this.bootstrap?.replay,
        frame.game_loop,
        frame.frame_id,
        frame.activity,
      );
      const atEnd =
        this.manifest?.status === 'ready' &&
        this.playheadLoop >= this.manifest.buffered_loops;
      return {
        session_id: this.timelineId,
        state: atEnd ? 'ended' : this.paused ? 'paused' : 'running',
        end_reason: null,
        error: null,
        source: this.bootstrap?.source || 'sc2',
        scene_available: true,
        scene_error: null,
        paused: this.paused,
        speed: this.speed,
        frame_id: frame.frame_id,
        game_loop: frame.game_loop,
        replay: this.replayMeta,
        panels,
        inspection,
        lobby: Boolean(this.manifest?.lobby),
      };
    }

    present(forceSnap = false) {
      const chunk = this.chunks.get(this.currentChunkIndex);
      if (!chunk || !chunk.frames.length) {
        return;
      }
      const frame = chunk.frames[this.currentFrameIndex];
      if (!frame) {
        return;
      }
      let nextFrame = null;
      let fraction = 1;
      let allowBlend = false;
      if (!forceSnap && !this.paused && !this.buffering) {
        if (this.currentFrameIndex + 1 < chunk.frames.length) {
          nextFrame = chunk.frames[this.currentFrameIndex + 1];
        } else {
          const nextChunk = this.chunks.get(this.currentChunkIndex + 1);
          if (nextChunk?.frames.length) {
            nextFrame = nextChunk.frames[0];
          }
        }
        if (nextFrame && nextFrame.game_loop > frame.game_loop) {
          const span = nextFrame.game_loop - frame.game_loop;
          fraction = Math.max(
            0,
            Math.min(1, (this.playheadLoop - frame.game_loop) / span),
          );
          allowBlend = true;
        }
      }

      const key = `${this.currentChunkIndex}:${this.currentFrameIndex}:${this.selectedTag || ''}:${this.paused}:${this.speed}:${this.buffering}`;
      if (key !== this.lastPresentedKey) {
        this.lastPresentedKey = key;
        this.sequence++;
      }
      const state = this.buildState(frame);
      const packetA = {
        type: 'scene',
        sequence: this.sequence,
        session_id: this.timelineId,
        frame_id: frame.frame_id,
        game_loop: frame.game_loop,
        units: frame.units,
        omitted_units: frame.omitted_units,
        creep: frame.creep,
        creep_available: frame.creep_available,
        visibility: null,
        visibility_available: false,
        state,
      };
      const packetB = nextFrame
        ? {
            type: 'scene',
            sequence: this.sequence,
            session_id: this.timelineId,
            frame_id: nextFrame.frame_id,
            game_loop: nextFrame.game_loop,
            units: nextFrame.units,
            omitted_units: nextFrame.omitted_units,
            creep: nextFrame.creep,
            creep_available: nextFrame.creep_available,
            visibility: null,
            visibility_available: false,
            state,
          }
        : null;
      window.TacticalView.presentTimeline(
        packetA,
        packetB,
        fraction,
        allowBlend,
      );
      this.notifyProgress();
    }

    tick(now) {
      if (this.lastTick === null) {
        this.lastTick = now;
        return;
      }
      const dt = Math.min(0.25, Math.max(0, (now - this.lastTick) / 1000));
      this.lastTick = now;
      if (this.paused || !this.manifest?.chunks.length) {
        return;
      }
      const chunk = this.chunks.get(this.currentChunkIndex);
      if (!chunk) {
        return;
      }
      const bufferedMax = this.manifest.buffered_loops;
      this.playheadLoop += dt * 22.4 * this.speed;
      if (this.playheadLoop >= bufferedMax) {
        this.playheadLoop = bufferedMax;
        if (this.manifest.status === 'ready') {
          this.paused = true;
          this.buffering = false;
          this.currentChunkIndex = this.manifest.chunks.length - 1;
          const lastChunk = this.chunks.get(this.currentChunkIndex);
          if (lastChunk) {
            this.currentFrameIndex = lastChunk.frames.length - 1;
            this.present(true);
          } else {
            this.seekLoop(bufferedMax);
          }
          return;
        }
        this.buffering = true;
        this.present(true);
        return;
      }
      this.buffering = false;

      // Advance frame within current chunk or transition to next chunk
      while (
        this.currentFrameIndex + 1 < chunk.frames.length &&
        chunk.frames[this.currentFrameIndex + 1].game_loop <= this.playheadLoop
      ) {
        this.currentFrameIndex++;
      }
      if (
        this.currentFrameIndex + 1 >= chunk.frames.length &&
        this.currentChunkIndex + 1 < this.manifest.chunks.length
      ) {
        const nextSummary = this.manifest.chunks[this.currentChunkIndex + 1];
        if (this.playheadLoop >= nextSummary.start_loop) {
          const nextChunk = this.chunks.get(this.currentChunkIndex + 1);
          if (nextChunk) {
            this.currentChunkIndex++;
            this.currentFrameIndex = 0;
            while (
              this.currentFrameIndex + 1 < nextChunk.frames.length &&
              nextChunk.frames[this.currentFrameIndex + 1].game_loop <=
                this.playheadLoop
            ) {
              this.currentFrameIndex++;
            }
            this.prefetch(this.currentChunkIndex + 1);
          } else {
            this.buffering = true;
            this.loadChunk(this.currentChunkIndex + 1)
              .then(() => {
                this.buffering = false;
              })
              .catch((err) => this.onError?.(String(err)));
            this.present(true);
            return;
          }
        } else {
          this.prefetch(this.currentChunkIndex + 1);
        }
      }
      this.present(false);
    }

    async seekLoop(targetLoop) {
      if (!this.manifest?.chunks.length) {
        return;
      }
      const firstLoop = this.manifest.chunks[0].start_loop;
      const clamped = Math.max(
        firstLoop,
        Math.min(this.manifest.buffered_loops, targetLoop),
      );
      const targetChunk = this.chunkForLoop(clamped);
      const chunk = await this.loadChunk(targetChunk);
      if (this.stopped) {
        return;
      }
      this.currentChunkIndex = targetChunk;
      const hi = upperBound(chunk.frames, (f) => f.game_loop, clamped);
      this.currentFrameIndex = Math.max(0, Math.min(chunk.frames.length - 1, hi - 1));
      this.playheadLoop = clamped;
      this.buffering = false;
      this.prefetch(targetChunk + 1);
      this.present(true);
    }

    async stepCapture(delta) {
      if (!this.manifest?.chunks.length) {
        return;
      }
      this.paused = true;
      this.buffering = false;
      const chunk = await this.loadChunk(this.currentChunkIndex);
      if (this.stopped) {
        return;
      }
      const nextIdx = this.currentFrameIndex + delta;
      if (nextIdx >= 0 && nextIdx < chunk.frames.length) {
        this.currentFrameIndex = nextIdx;
        this.playheadLoop = chunk.frames[this.currentFrameIndex].game_loop;
        this.present(true);
        return;
      }
      const nextChunkIdx = this.currentChunkIndex + (delta > 0 ? 1 : -1);
      if (nextChunkIdx < 0 || nextChunkIdx >= this.manifest.chunks.length) {
        this.present(true);
        return;
      }
      const nextChunk = await this.loadChunk(nextChunkIdx);
      if (this.stopped) {
        return;
      }
      this.currentChunkIndex = nextChunkIdx;
      this.currentFrameIndex = delta > 0 ? 0 : nextChunk.frames.length - 1;
      this.playheadLoop = nextChunk.frames[this.currentFrameIndex].game_loop;
      this.prefetch(this.currentChunkIndex + 1);
      this.present(true);
    }

    command(type, values = {}) {
      if (!this.manifest) {
        return;
      }
      if (type === 'pause') {
        if (
          !values.paused &&
          this.manifest.status === 'ready' &&
          this.playheadLoop >= this.manifest.buffered_loops
        ) {
          this.paused = false;
          this.seekLoop(this.manifest.chunks[0]?.start_loop || 0);
          return;
        }
        this.paused = Boolean(values.paused);
        this.present(true);
      } else if (type === 'speed') {
        this.speed = Number(values.speed) || 1;
        this.present(this.paused);
      } else if (type === 'select') {
        this.selectedTag = values.tag ?? null;
        this.present(this.paused);
      } else if (type === 'step') {
        this.stepCapture(1);
      } else if (type === 'step_back') {
        this.stepCapture(-1);
      } else if (type === 'skip') {
        this.seekLoop(this.playheadLoop + (values.seconds || 0) * 22.4);
      } else if (type === 'seek') {
        this.seekLoop(values.loop || 0);
      }
    }

    currentCapture() {
      const chunk = this.chunks.get(this.currentChunkIndex);
      const frame = chunk?.frames[this.currentFrameIndex];
      return frame
        ? { timeline_id: this.timelineId, frame_id: frame.frame_id }
        : null;
    }

    roster(query) {
      const chunk = this.chunks.get(this.currentChunkIndex);
      const frame = chunk?.frames[this.currentFrameIndex] || null;
      return filterRoster(frame, this.timelineId, query);
    }
  }

  window.TimelineDecoder = { decodeChunk, evaluateReplay, filterRoster };
  window.TimelinePlayer = new TimelinePlayer();
})();
