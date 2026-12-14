/* Match library and bake queue. Secrets are submitted only in same-origin JSON bodies, never URLs. */
(() => {
  const $ = (id) => document.getElementById(id);
  const notice = $('queue-notice');
  const setText = (id, text) => {
    const element = $(id);
    if (element.textContent !== text) {
      element.textContent = text;
    }
  };
  const fmtTime = (loops) => {
    const seconds = Math.floor(((loops || 0) * 5) / 112);
    return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  };
  const LIBRARY_PAGE_SIZE = 10;
  let busy = false;
  let submitting = false;
  let rescanning = false;
  let pollEpoch = 0;
  let latest = null;
  let filesKey = '';
  let historyKey = '';
  let queueKey = '';
  let libraryKey = '';
  let libraryPage = 0;
  let local = false;
  let names = new Map();
  let cachedByMatch = new Map();
  const label = (id) =>
    local ? names.get(id) || 'Unavailable replay' : `Match #${id}`;
  const inlineLabel = (id) => (local ? label(id) : `match #${id}`);

  function matchesLibrarySearch(item, needle) {
    if (!needle) {
      return true;
    }
    const parts = [
      item.label,
      item.map_name,
      item.match_id,
      item.timeline_id,
      ...(item.participants || []).flatMap((p) => [p.name, p.race]),
    ];
    return parts.some(
      (part) => part && String(part).toLocaleLowerCase().includes(needle),
    );
  }

  function renderLibrary(timelines) {
    const all = timelines || [];
    const filterEl = $('library-filter');
    const search = filterEl ? filterEl.value.trim().toLocaleLowerCase() : '';
    const filtered = search
      ? all.filter((item) => matchesLibrarySearch(item, search))
      : all;
    const pages = Math.max(1, Math.ceil(filtered.length / LIBRARY_PAGE_SIZE));
    libraryPage = Math.max(0, Math.min(libraryPage, pages - 1));
    const start = libraryPage * LIBRARY_PAGE_SIZE;
    const visible = filtered.slice(start, start + LIBRARY_PAGE_SIZE);

    setText(
      'library-count',
      search
        ? `${filtered.length} of ${all.length} cached`
        : `${all.length} cached`,
    );
    const controls = $('library-controls');
    if (controls) {
      controls.hidden = all.length === 0;
    }
    const pager = $('library-pager');
    if (pager) {
      pager.hidden = pages <= 1;
      $('library-prev').disabled = libraryPage <= 0;
      $('library-next').disabled = libraryPage >= pages - 1;
      setText('library-page', `Page ${libraryPage + 1} of ${pages}`);
    }

    const key = JSON.stringify([
      search,
      libraryPage,
      pages,
      visible.map((t) => [
        t.timeline_id,
        t.status,
        t.buffered_loops,
        t.duration_loops,
        t.size_bytes,
      ]),
    ]);
    if (key === libraryKey) {
      return;
    }
    libraryKey = key;
    $('cached-matches').replaceChildren(
      ...visible.map((item) => {
        const li = document.createElement('li');
        li.className = 'cached-match-item';
        const info = document.createElement('div');
        info.className = 'cached-match-info';
        const players = (item.participants || [])
          .map((p) => `${p.name} (${p.race})`)
          .join(' vs ');
        const title = document.createElement('strong');
        title.textContent = players || item.label || item.timeline_id;
        const meta = document.createElement('span');
        meta.className = 'muted';
        const pct =
          item.duration_loops > 0
            ? Math.min(
                100,
                Math.round((item.buffered_loops / item.duration_loops) * 100),
              )
            : 0;
        const sizeMb = (item.size_bytes / 1048576).toFixed(1);
        meta.textContent = `${item.map_name || 'Unknown map'} · ${fmtTime(item.duration_loops)} · ${item.status === 'baking' ? `Processing ${pct}%` : `Ready · ${sizeMb} MB`}`;
        info.append(title, meta);
        const link = document.createElement('a');
        link.className = 'primary button-link';
        link.href = item.url;
        link.textContent = item.status === 'baking' ? 'Watch live' : 'Watch';
        li.append(info, link);
        return li;
      }),
    );
    $('library-empty').hidden = visible.length > 0;
    $('library-empty').textContent = all.length
      ? 'No matching cached replays.'
      : 'No processed replays cached yet. Queue a match below to process it.';
  }

  function renderFiles() {
    if (!local || !latest) {
      return;
    }
    const search = $('replay-filter').value.trim().toLocaleLowerCase();
    const key = JSON.stringify([
      latest.replays,
      latest.active,
      latest.queue,
      latest.phase,
      [...cachedByMatch.entries()],
      submitting,
      rescanning,
      search,
    ]);
    if (key === filesKey) {
      return;
    }
    filesKey = key;
    const files = latest.replays.filter((file) =>
      file.name.toLocaleLowerCase().includes(search),
    );
    $('local-replays').replaceChildren(
      ...files.map((file) => {
        const item = document.createElement('li');
        const name = document.createElement('span');
        name.textContent = file.name;
        const cached = cachedByMatch.get(file.id);
        if (cached) {
          const link = document.createElement('a');
          link.className = 'primary button-link';
          link.href = cached.url;
          link.textContent =
            cached.status === 'baking' ? 'Processing…' : 'Watch';
          item.append(name, link);
          return item;
        }
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'quiet';
        const active = file.id === latest.active;
        const queued = latest.queue.includes(file.id);
        button.textContent = active
          ? 'Processing'
          : queued
            ? 'Queued'
            : 'Process';
        button.setAttribute('aria-label', `Process ${file.name}`);
        button.disabled =
          submitting ||
          rescanning ||
          active ||
          queued ||
          latest.queue.length >= latest.capacity ||
          latest.phase === 'error';
        button.onclick = () => submit(file.id);
        item.append(name, button);
        return item;
      }),
    );
    $('local-empty').hidden = files.length > 0;
    $('local-empty').textContent = latest.replays.length
      ? 'No matching replays.'
      : 'No .SC2Replay files found. Add files to the configured folder, then use Refresh list.';
  }

  function renderState(data) {
    if (!data.enabled) {
      location.replace(data.timeline_id ? `/watch/${data.timeline_id}` : '/');
      return;
    }
    latest = data;
    local = data.source === 'local';
    names = new Map([
      ...Object.entries(data.replay_names || {}),
      ...(data.replays || []).map((file) => [file.id, file.name]),
    ]);
    cachedByMatch = new Map(
      (data.timelines || [])
        .filter((t) => t.match_id)
        .map((t) => [t.match_id, t]),
    );
    $('match-form').hidden = local;
    $('local-picker').hidden = !local;
    if (local) {
      if ($('lobby-badge')) {
        $('lobby-badge').textContent = 'LOCAL';
      }
      $('lobby-description').textContent =
        'Watch local StarCraft II replays in your browser. Open a cached match below, or process a file from the folder.';
      $('request-title').textContent = 'Local replays';
      $('request-description').textContent =
        'Process a file to add it to the cached library (sorted newest first).';
    }
    $('current-title').setAttribute('data-local', String(local));
    setText(
      'current-title',
      data.active ? `Processing ${inlineLabel(data.active)}` : 'Ready',
    );
    const progress = data.progress;
    const pct =
      progress && progress.duration_loops > 0
        ? Math.min(
            100,
            Math.round(
              (progress.buffered_loops / progress.duration_loops) * 100,
            ),
          )
        : 0;
    setText(
      'current-detail',
      data.phase === 'loading'
        ? local
          ? 'Opening local replay and starting SC2…'
          : 'Downloading replay from aiarena.net and starting SC2…'
        : data.phase === 'baking'
          ? `Processing replay… ${pct}% (${fmtTime(progress?.buffered_loops)} / ${fmtTime(progress?.duration_loops)})`
          : data.phase === 'closing'
            ? 'Finishing up and closing SC2…'
            : data.phase === 'error'
              ? 'The replay engine got stuck and the queue is paused until the site owner restarts the server.'
              : 'Pick a ready match below or queue a new replay to process.',
    );
    const bar = $('bake-progress');
    bar.hidden = data.phase !== 'baking';
    if (!bar.hidden) {
      bar.value = pct / 100;
    }
    $('join-match').hidden = !data.active_url;
    setText('join-match-label', 'Watch while processing');
    if (data.active_url) {
      $('join-match').href = data.active_url;
    }
    renderLibrary(data.timelines);
    setText('queue-count', `${data.queue.length} / ${data.capacity}`);
    const queue = data.queue.map(label);
    const nextQueueKey = JSON.stringify(queue);
    if (nextQueueKey !== queueKey) {
      $('match-queue').replaceChildren(
        ...queue.map((text) => {
          const item = document.createElement('li');
          item.textContent = text;
          return item;
        }),
      );
      queueKey = nextQueueKey;
    }
    $('queue-empty').hidden = data.queue.length > 0;
    const history = data.history.map((entry) => ({
      text: `${label(entry.match_id)} · ${entry.status === 'error' ? entry.error : entry.status === 'stopped' ? 'Processing cancelled by administrator' : 'Processed and cached'}`,
      className: entry.status === 'error' ? 'lobby-error' : '',
    }));
    const key = JSON.stringify(history);
    if (key !== historyKey) {
      $('recent-matches').replaceChildren(
        ...history.map((row) => {
          const item = document.createElement('li');
          item.textContent = row.text;
          item.className = row.className;
          return item;
        }),
      );
      historyKey = key;
    }
    $('recent-empty').hidden = data.history.length > 0;
    renderFiles();
  }

  async function refresh() {
    if (busy || rescanning) {
      return;
    }
    busy = true;
    const epoch = pollEpoch;
    try {
      const response = await fetch('/lobby/status', {
        cache: 'no-store',
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok) {
        throw new Error('Lobby unavailable');
      }
      const data = await response.json();
      if (epoch === pollEpoch) {
        renderState(data);
      }
    } catch (_) {
      if (epoch === pollEpoch) {
        setText('current-detail', 'Connection interrupted. Retrying…');
        $('join-match').hidden = true;
      }
    } finally {
      busy = false;
    }
  }

  async function submit(value) {
    if (submitting) {
      return;
    }
    submitting = true;
    $('queue-submit').disabled = true;
    notice.textContent = 'Submitting…';
    renderFiles();
    try {
      const response = await fetch('/lobby/queue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ match_id: value }),
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) {
        throw new Error((await response.text()).slice(0, 300));
      }
      const data = await response.json();
      if (data.status === 'ready' && data.url) {
        location.assign(data.url);
        return;
      }
      notice.textContent =
        data.status === 'cleared'
          ? `Cleared ${data.count} queued replays.`
          : data.status === 'ending'
            ? `Cancelling processing for ${inlineLabel(data.match_id)}.`
            : data.status === 'baking'
              ? `${label(data.match_id)} is already processing.`
              : `${label(data.match_id)} queued for processing.`;
      notice.dataset.tone = 'success';
      $('match-id').value = '';
      await refresh();
    } catch (error) {
      notice.textContent = error.message;
      notice.dataset.tone = 'error';
    } finally {
      submitting = false;
      $('queue-submit').disabled = false;
      renderFiles();
    }
  }
  $('match-form').onsubmit = (event) => {
    event.preventDefault();
    submit($('match-id').value.trim());
  };
  $('replay-filter').oninput = renderFiles;
  if ($('library-filter')) {
    $('library-filter').oninput = () => {
      libraryPage = 0;
      renderLibrary(latest?.timelines || []);
    };
  }
  if ($('library-prev')) {
    $('library-prev').onclick = () => {
      if (libraryPage > 0) {
        libraryPage--;
        renderLibrary(latest?.timelines || []);
      }
    };
  }
  if ($('library-next')) {
    $('library-next').onclick = () => {
      libraryPage++;
      renderLibrary(latest?.timelines || []);
    };
  }
  $('replay-refresh').onclick = async () => {
    if (!local || rescanning) {
      return;
    }
    rescanning = true;
    pollEpoch++;
    const button = $('replay-refresh');
    button.disabled = true;
    button.textContent = 'Refreshing…';
    notice.textContent = 'Refreshing replay list…';
    renderFiles();
    try {
      const response = await fetch('/lobby/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
        signal: AbortSignal.timeout(30000),
      });
      if (!response.ok) {
        throw new Error((await response.text()).slice(0, 300));
      }
      const data = await response.json();
      renderState(data);
      notice.textContent = `Found ${data.replays.length} replay file${data.replays.length === 1 ? '' : 's'}.`;
      notice.dataset.tone = 'success';
    } catch (error) {
      notice.textContent = error.message;
      notice.dataset.tone = 'error';
    } finally {
      rescanning = false;
      button.disabled = false;
      button.textContent = 'Refresh list';
      renderFiles();
    }
  };
  refresh();
  setInterval(refresh, 2000);
})();
