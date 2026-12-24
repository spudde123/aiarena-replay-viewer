/* Progressive chunked VOD timeline player with local scrubbing and ReplayData evaluation. */
(() => {
  const MAX_CACHED_CHUNKS = 8;
  const WINDOW_LOOPS = 336;

  function triDecode(bits) {
    return bits === 0 ? null : bits === 2;
  }

  function decodeOrder(row) {
    if (!Array.isArray(row)) {
      return row;
    }
    const prod = row[3] ?? null;
    const tpos = row[6] ?? null;
    return {
      ability_id: row[0],
      name: row[1],
      progress: row[2] ?? null,
      product: prod
        ? { id: prod[0], name: prod[1], kind: prod[2], is_structure: prod[3] }
        : null,
      target_tag: row[4] ?? null,
      target_name: row[5] ?? null,
      target_position: tpos
        ? { x: tpos[0], y: tpos[1], z: tpos.length > 2 ? tpos[2] : null }
        : null,
    };
  }

  function detailTag(item) {
    return Array.isArray(item) ? item[0] : item.tag;
  }

  function expandDetail(item, unitRow, typeNames) {
    if (!item || !Array.isArray(item)) {
      return item || null;
    }
    const tag = item[0];
    const playerId = item[1];
    const typeId = item[2];
    const name =
      item[3] !== null && item[3] !== undefined
        ? item[3]
        : typeNames?.get(typeId) || `Type #${typeId}`;
    const v = item[4];
    const bp = item[5] ?? null;
    const flags = item[6] || 0;
    const flying = triDecode(flags & 3);
    const burrowed = triDecode((flags >> 2) & 3);
    const hallucination = triDecode((flags >> 4) & 3);
    const isStructure = Boolean(flags & 64);
    const loaded = Boolean(flags & 128);
    const canFocus = Boolean(flags & 256);
    const focusTransport = Boolean(flags & 512);
    const posIsNone = Boolean(flags & 1024);
    const cloaked = triDecode((flags >> 11) & 3);
    const detected = triDecode((flags >> 13) & 3);

    const upgRaw = item[7];
    const upg =
      upgRaw === 0
        ? [0, 0, 0]
        : upgRaw == null
          ? [null, null, null]
          : [upgRaw[0], upgRaw[1], upgRaw[2]];
    const harvRaw = item[8];
    const harv =
      harvRaw === 0
        ? [0, 0]
        : harvRaw == null
          ? [null, null]
          : [harvRaw[0], harvRaw[1]];
    const cargoRaw = item[9];
    const cargo = cargoRaw == null ? [null, null] : [cargoRaw[0], cargoRaw[1]];
    const ordersRaw = item[10];
    const orders =
      ordersRaw === 0
        ? []
        : ordersRaw == null
          ? null
          : ordersRaw.map(decodeOrder);
    const omittedOrders = item[11] || 0;
    const passengers = item[12] ? [...item[12]] : [];
    const omittedPassengers = item[13] || 0;
    const containerTag = item[14] ?? null;
    const posRaw = item[15] ?? null;
    let position = null;
    if (posRaw !== null) {
      position = {
        x: posRaw[0],
        y: posRaw[1],
        z: posRaw.length > 2 ? posRaw[2] : null,
      };
    } else if (!posIsNone && unitRow) {
      position = { x: unitRow[3], y: unitRow[4], z: unitRow[5] };
    }
    return {
      tag,
      player_id: playerId,
      type_id: typeId,
      name,
      is_structure: isStructure,
      health: v[0],
      health_max: v[1],
      build_progress: bp,
      loaded,
      vitals: {
        health: v[0],
        health_max: v[1],
        shield: v[2],
        shield_max: v[3],
        energy: v[4],
        energy_max: v[5],
      },
      position,
      upgrades: { attack: upg[0], armor: upg[1], shield: upg[2] },
      assigned_harvesters: harv[0],
      ideal_harvesters: harv[1],
      cargo_taken: cargo[0],
      cargo_max: cargo[1],
      flying,
      burrowed,
      hallucination,
      cloaked,
      detected,
      orders,
      omitted_orders: omittedOrders,
      passengers,
      omitted_passengers: omittedPassengers,
      container_tag: containerTag,
      can_focus: canFocus,
      focus_source: canFocus ? (focusTransport ? 'transport' : 'unit') : null,
    };
  }

  function decodeChunk(chunk) {
    const unitsMap = new Map();
    const detailsMap = new Map();
    let detailsSnapshot = null;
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
          detailsMap.set(detailTag(item), item);
        }
        detailsSnapshot = new Map(detailsMap);
      } else if (raw.details_delta) {
        const hasChanges =
          raw.details_delta.del.length > 0 || raw.details_delta.set.length > 0;
        if (hasChanges) {
          for (const tag of raw.details_delta.del) {
            detailsMap.delete(tag);
          }
          for (const item of raw.details_delta.set) {
            detailsMap.set(detailTag(item), item);
          }
          detailsSnapshot = new Map(detailsMap);
        } else if (!detailsSnapshot) {
          detailsSnapshot = new Map(detailsMap);
        }
      }

      const units = [...unitsMap.values()];
      frames.push({
        frame_id: raw.frame_id,
        game_loop: raw.game_loop,
        units,
        _unitsByTag: null,
        get unitsByTag() {
          if (!this._unitsByTag) {
            this._unitsByTag = new Map(this.units.map((r) => [r[0], r]));
          }
          return this._unitsByTag;
        },
        omitted_units: raw.omitted_units || 0,
        creep_available: Boolean(raw.creep_available),
        creep,
        activity,
        details_available: Boolean(raw.details_available),
        details_error: raw.details_error || null,
        omitted_details: raw.omitted_details || 0,
        detailsByTag: detailsSnapshot || new Map(),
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

  // Fights: where units were hurt or killed between captures. Losing health is
  // compared in points when details are reported, so shields count too.
  const COMBAT_RADIUS = 15;
  const WORKERS = new Set(['SCV', 'Probe', 'Drone', 'DroneBurrowed', 'MULE']);
  // These end on their own (timers, hatching), so their death says nothing.
  const TRANSIENT =
    /^(MULE|Larva|Egg|Broodling|Locust|Interceptor|AutoTurret|AdeptPhaseShift|DisruptorPhased|KD8Charge|Changeling)/;

  function hurt(before, after, oldDetail, newDetail) {
    if (Array.isArray(oldDetail) && Array.isArray(newDetail)) {
      const [health, healthMax, shield, shieldMax] = oldDetail[4];
      const [newHealth, newHealthMax, newShield, newShieldMax] = newDetail[4];
      const dropped = (a, b, aMax, bMax) =>
        typeof a === 'number' &&
        typeof b === 'number' &&
        aMax === bMax &&
        b < a;
      return (
        dropped(health, newHealth, healthMax, newHealthMax) ||
        dropped(shield, newShield, shieldMax, newShieldMax)
      );
    }
    return (
      before[1] === after[1] &&
      before[8] !== null &&
      after[8] !== null &&
      after[8] < before[8]
    );
  }

  function combatEvents(frames, replay, typeNames, startLoop, endLoop) {
    const deaths = (replay?.deaths_available && replay.deaths) || [];
    const used = new Set();
    const events = [];
    let previous = null;
    for (const frame of frames) {
      if (frame.game_loop > endLoop) {
        break;
      }
      if (previous && frame.game_loop > startLoop) {
        const lo = upperBound(deaths, (d) => d[0], previous.game_loop);
        const hi = upperBound(deaths, (d) => d[0], frame.game_loop);
        for (const [tag, before] of previous.unitsByTag) {
          const owner = before[2];
          if (owner < 1 || owner > 15) {
            continue;
          }
          const name = typeNames.get(before[1]) || '';
          const after = frame.unitsByTag.get(tag);
          if (after) {
            if (
              !(before[10] & 4) &&
              !WORKERS.has(name) &&
              hurt(
                before,
                after,
                previous.detailsByTag.get(tag),
                frame.detailsByTag.get(tag),
              )
            ) {
              events.push([after[3], after[4]]);
            }
            continue;
          }
          // Units also vanish into gas buildings and transports, so a missing
          // unit only counts when the replay reports a matching death.
          if (TRANSIENT.test(name)) {
            continue;
          }
          for (let i = lo; i < hi; i++) {
            if (
              !used.has(i) &&
              deaths[i][1] === owner &&
              deaths[i][2] === name
            ) {
              used.add(i);
              events.push([before[3], before[4]]);
              break;
            }
          }
        }
      }
      previous = frame;
    }
    return events;
  }

  function combatBounds(frames, replay, typeNames, startLoop, endLoop) {
    const events = combatEvents(frames, replay, typeNames, startLoop, endLoop);
    if (!events.length) {
      return null;
    }
    // Two fights at once should not become one box across the map: keep the
    // events around the busiest spot. Whole cells keep long fights cheap.
    const cells = new Map();
    for (const [x, y] of events) {
      const key = `${Math.floor(x)},${Math.floor(y)}`;
      const cell = cells.get(key);
      if (cell) {
        cell.count++;
      } else {
        cells.set(key, { x, y, count: 1 });
      }
    }
    const near = (a, x, y) => Math.hypot(a.x - x, a.y - y) <= COMBAT_RADIUS;
    let best = null;
    let most = 0;
    for (const spot of cells.values()) {
      let count = 0;
      for (const cell of cells.values()) {
        if (near(spot, cell.x, cell.y)) {
          count += cell.count;
        }
      }
      if (count > most) {
        most = count;
        best = spot;
      }
    }
    const inside = events.filter(([x, y]) => near(best, x, y));
    const xs = inside.map((e) => e[0]);
    const ys = inside.map((e) => e[1]);
    const min = { x: Math.min(...xs), y: Math.min(...ys) };
    const max = { x: Math.max(...xs), y: Math.max(...ys) };
    const round = (v) => Math.round(v * 1000) / 1000;
    return {
      start_loop: startLoop,
      end_loop: endLoop,
      center: { x: round((min.x + max.x) / 2), y: round((min.y + max.y) / 2) },
      min,
      max,
      span: round(Math.max(max.x - min.x, max.y - min.y)),
      events: inside.length,
    };
  }

  function rosterRow(item, typeNames) {
    if (!Array.isArray(item)) {
      return item;
    }
    const typeId = item[2];
    const flags = item[6] || 0;
    const v = item[4];
    return {
      tag: item[0],
      player_id: item[1],
      type_id: typeId,
      name:
        item[3] !== null && item[3] !== undefined
          ? item[3]
          : typeNames?.get(typeId) || `Type #${typeId}`,
      is_structure: Boolean(flags & 64),
      health: v[0],
      health_max: v[1],
      build_progress: item[5] ?? null,
      loaded: Boolean(flags & 128),
    };
  }

  function filterRoster(frame, sessionId, query, typeNames = null) {
    const normalize = (s) => s.toLowerCase().replace(/[\s_-]+/g, '');
    const rawSearch = normalize(query.get('search') || '');
    const exactTag = /^#[0-9]+$/.test(rawSearch) ? rawSearch.slice(1) : null;
    const playerFilter = query.get('player');
    const typeFilter = query.get('type');
    const rawItems = frame?.detailsByTag
      ? [...frame.detailsByTag.values()]
      : frame?.details || [];
    const units = [];
    for (const item of rawItems) {
      const u = rosterRow(item, typeNames);
      if (
        (!playerFilter || String(u.player_id) === playerFilter) &&
        (!typeFilter || String(u.type_id) === typeFilter) &&
        (exactTag !== null
          ? u.tag === exactTag
          : !rawSearch ||
            normalize(u.name).includes(rawSearch) ||
            u.tag.includes(rawSearch))
      ) {
        units.push(u);
      }
    }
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
      this.typeNames = new Map();
      this.replayMeta = null;
      this.chunks = new Map();
      this.loading = new Map();
      this.chunkBackoff = new Map();
      this.currentChunkIndex = 0;
      this.currentFrameIndex = 0;
      this.playheadLoop = 0;
      this.paused = false;
      this.speed = 1;
      this.selectedTag = null;
      this.buffering = false;
      this.unavailable = false;
      this.positionRequest = 0;
      this.sequence = 0;
      this.lastPresentedKey = '';
      this._cachedState = null;
      this._cachedNextFrame = null;
      this._cachedPacketA = null;
      this._cachedPacketB = null;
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
      this.unavailable = false;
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
      this.typeNames = new Map(
        (this.bootstrap?.terrain?.types || []).map((t) => [t[0], t[1]]),
      );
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

      if (typeof window.TacticalView?.setFrameCallback === 'function') {
        window.TacticalView.setFrameCallback((now) => {
          if (!this.stopped) {
            this.tick(now);
          }
        });
      } else {
        const tick = (now) => {
          if (this.stopped) {
            return;
          }
          this.tick(now);
          this.rafId = requestAnimationFrame(tick);
        };
        this.rafId = requestAnimationFrame(tick);
      }
    }

    stop() {
      this.positionRequest++;
      this.stopped = true;
      window.TacticalView?.setFrameCallback?.(null);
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
      this.chunkBackoff.clear();
      this.unavailable = false;
      this.lastTick = null;
      this.lastPresentedKey = '';
      this._cachedState = null;
      this._cachedNextFrame = null;
      this._cachedPacketA = null;
      this._cachedPacketB = null;
    }

    haltUnavailable(message) {
      if (this.unavailable) {
        return;
      }
      this.unavailable = true;
      this.paused = true;
      this.buffering = false;
      if (this.pollTimer !== null) {
        clearTimeout(this.pollTimer);
        this.pollTimer = null;
      }
      this.present(true);
      this.onError?.(
        message ||
          'Replay processing stopped or this match is no longer cached. Return to the lobby to try again.',
      );
    }

    async fetchManifest() {
      const response = await fetch(
        `/timelines/${encodeURIComponent(this.timelineId)}/manifest`,
        { cache: 'no-store', signal: AbortSignal.timeout(10000) },
      );
      if (!response.ok) {
        const err = new Error(await response.text());
        err.status = response.status;
        throw err;
      }
      const next = await response.json();
      this.manifest = next;
      if (
        this.replayMeta &&
        next.duration_loops > this.replayMeta.duration_loops
      ) {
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
          throw new Error(m.error || 'Replay processing failed');
        }
        if (m.chunks && m.chunks.length > 0) {
          return m;
        }
        await new Promise((r) => setTimeout(r, 400));
      }
    }

    scheduleManifestPoll(delayMs = 1200) {
      if (this.stopped || this.unavailable) {
        return;
      }
      this.pollTimer = setTimeout(async () => {
        if (this.stopped || this.unavailable) {
          return;
        }
        try {
          const m = await this.fetchManifest();
          this.notifyProgress();
          if (m.status === 'error') {
            this.haltUnavailable(
              m.error ||
                'Replay processing failed. Return to the lobby to try again.',
            );
            return;
          }
          if (this.buffering && this.currentChunkIndex + 1 < m.chunks.length) {
            this.buffering = false;
            this.prefetch(this.currentChunkIndex + 1);
          }
          if (m.status === 'baking' || m.status === 'starting') {
            this.scheduleManifestPoll(1200);
          }
        } catch (error) {
          if (this.stopped) {
            return;
          }
          if (error?.status === 404 || error?.status === 410) {
            this.haltUnavailable();
            return;
          }
          this.onError?.(String(error));
          this.scheduleManifestPoll(3000);
        }
      }, delayMs);
    }

    notifyProgress(playheadOnly = false) {
      if (!this.manifest) {
        return;
      }
      this.onUpdate?.({
        manifest: this.manifest,
        playheadLoop: this.playheadLoop,
        paused: this.paused,
        speed: this.speed,
        buffering: this.buffering,
        playheadOnly,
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
          const err = new Error(`Chunk ${index} unavailable`);
          err.status = res.status;
          throw err;
        }
        const decoded = decodeChunk(await res.json());
        this.chunkBackoff.delete(index);
        this.chunks.set(index, decoded);
        while (this.chunks.size > MAX_CACHED_CHUNKS) {
          const oldestKey = this.chunks.keys().next().value;
          if (oldestKey === this.currentChunkIndex) {
            break;
          }
          this.chunks.delete(oldestKey);
        }
        return decoded;
      })()
        .catch((err) => {
          this.chunkBackoff.set(index, Date.now() + 2000);
          if (err?.status === 404 || err?.status === 410) {
            this.haltUnavailable();
          }
          throw err;
        })
        .finally(() => {
          this.loading.delete(index);
        });
      this.loading.set(index, promise);
      return promise;
    }

    prefetch(index) {
      if (
        this.unavailable ||
        !this.manifest ||
        index < 0 ||
        index >= this.manifest.chunks.length ||
        this.chunks.has(index) ||
        this.loading.has(index) ||
        (this.chunkBackoff.get(index) || 0) > Date.now()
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
      const rawUnit = this.selectedTag
        ? frame.detailsByTag.get(this.selectedTag) || null
        : null;
      const unit = rawUnit
        ? expandDetail(
            rawUnit,
            frame.unitsByTag?.get(this.selectedTag) || null,
            this.typeNames,
          )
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
      if (!chunk?.frames.length) {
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

      const atEnd =
        this.manifest?.status === 'ready' &&
        this.playheadLoop >= this.manifest.buffered_loops;
      const key = `${this.currentChunkIndex}:${this.currentFrameIndex}:${this.selectedTag || ''}:${this.paused}:${this.speed}:${this.buffering}:${atEnd}`;
      const stateChanged = key !== this.lastPresentedKey;
      if (
        !forceSnap &&
        !stateChanged &&
        nextFrame === this._cachedNextFrame &&
        this._cachedPacketA
      ) {
        if (typeof window.TacticalView.setBlend === 'function') {
          window.TacticalView.setBlend(fraction, allowBlend);
        } else {
          window.TacticalView.presentTimeline(
            this._cachedPacketA,
            this._cachedPacketB,
            fraction,
            allowBlend,
          );
        }
        this.notifyProgress(true);
        return this._cachedState;
      }
      if (stateChanged) {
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
      this._cachedState = state;
      this._cachedNextFrame = nextFrame;
      this._cachedPacketA = packetA;
      this._cachedPacketB = packetB;
      window.TacticalView.presentTimeline(
        packetA,
        packetB,
        fraction,
        allowBlend,
      );
      this.notifyProgress(false);
      return state;
    }

    tick(now) {
      if (this.lastTick === null) {
        this.lastTick = now;
        return;
      }
      const dt = Math.min(0.25, Math.max(0, (now - this.lastTick) / 1000));
      this.lastTick = now;
      if (this.paused || this.unavailable || !this.manifest?.chunks.length) {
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
            const targetIdx = this.currentChunkIndex + 1;
            if ((this.chunkBackoff.get(targetIdx) || 0) <= Date.now()) {
              this.loadChunk(targetIdx)
                .then(() => {
                  this.buffering = false;
                })
                .catch((err) => {
                  if (!this.unavailable) {
                    this.onError?.(String(err));
                  }
                });
            }
            this.present(true);
            return;
          }
        } else {
          this.prefetch(this.currentChunkIndex + 1);
        }
      }
      this.present(false);
    }

    async seekLoop(targetLoop, { pause = false, signal } = {}) {
      if (!this.manifest?.chunks.length || signal?.aborted) {
        return;
      }
      const request = ++this.positionRequest;
      const firstLoop = this.manifest.chunks[0].start_loop;
      const clamped = Math.max(
        firstLoop,
        Math.min(this.manifest.buffered_loops, targetLoop),
      );
      const targetChunk = this.chunkForLoop(clamped);
      const chunk = await this.loadChunk(targetChunk);
      if (
        this.stopped ||
        this.unavailable ||
        signal?.aborted ||
        request !== this.positionRequest
      ) {
        return;
      }
      this.currentChunkIndex = targetChunk;
      const hi = upperBound(chunk.frames, (f) => f.game_loop, clamped);
      this.currentFrameIndex = Math.max(
        0,
        Math.min(chunk.frames.length - 1, hi - 1),
      );
      this.playheadLoop = clamped;
      this.buffering = false;
      if (pause) {
        this.paused = true;
      }
      this.prefetch(targetChunk + 1);
      return this.present(true);
    }

    async stepCapture(delta, { signal } = {}) {
      if (!this.manifest?.chunks.length || signal?.aborted) {
        return;
      }
      const request = ++this.positionRequest;
      this.paused = true;
      this.buffering = false;
      const chunk = await this.loadChunk(this.currentChunkIndex);
      if (
        this.stopped ||
        this.unavailable ||
        signal?.aborted ||
        request !== this.positionRequest
      ) {
        return;
      }
      const nextIdx = this.currentFrameIndex + delta;
      if (nextIdx >= 0 && nextIdx < chunk.frames.length) {
        this.currentFrameIndex = nextIdx;
        this.playheadLoop = chunk.frames[this.currentFrameIndex].game_loop;
        return this.present(true);
      }
      const nextChunkIdx = this.currentChunkIndex + (delta > 0 ? 1 : -1);
      if (nextChunkIdx < 0 || nextChunkIdx >= this.manifest.chunks.length) {
        return this.present(true);
      }
      const nextChunk = await this.loadChunk(nextChunkIdx);
      if (
        this.stopped ||
        this.unavailable ||
        signal?.aborted ||
        request !== this.positionRequest
      ) {
        return;
      }
      this.currentChunkIndex = nextChunkIdx;
      this.currentFrameIndex = delta > 0 ? 0 : nextChunk.frames.length - 1;
      this.playheadLoop = nextChunk.frames[this.currentFrameIndex].game_loop;
      this.prefetch(this.currentChunkIndex + 1);
      return this.present(true);
    }

    command(type, values = {}) {
      if (!this.manifest) {
        return;
      }
      if (type === 'pause') {
        this.positionRequest++;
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

    // Read-only: loads the chunks a window needs without moving playback.
    async combatBounds(startLoop, endLoop) {
      const first = this.chunkForLoop(startLoop);
      const last = this.chunkForLoop(endLoop);
      const chunks = await Promise.all(
        Array.from({ length: last - first + 1 }, (_, i) =>
          this.loadChunk(first + i),
        ),
      );
      return combatBounds(
        chunks.flatMap((chunk) => chunk.frames),
        this.bootstrap?.replay,
        this.typeNames,
        startLoop,
        endLoop,
      );
    }

    roster(query) {
      const chunk = this.chunks.get(this.currentChunkIndex);
      const frame = chunk?.frames[this.currentFrameIndex] || null;
      return filterRoster(frame, this.timelineId, query, this.typeNames);
    }
  }

  window.TimelineDecoder = {
    decodeChunk,
    expandDetail,
    evaluateReplay,
    filterRoster,
    combatBounds,
  };
  window.TimelinePlayer = new TimelinePlayer();
})();
