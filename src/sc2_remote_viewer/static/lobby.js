/* Shared lobby. Secrets are submitted only in a same-origin JSON body, never URLs. */
(() => {
  const $ = (id) => document.getElementById(id);
  const notice = $('queue-notice');
  const setText = (id, text) => {
    const element = $(id);
    if (element.textContent !== text) {
      element.textContent = text;
    }
  };
  if (new URLSearchParams(location.search).has('finished')) {
    notice.textContent = 'That replay has ended. Choose another below.';
  }
  let busy = false;
  let submitting = false;
  let rescanning = false;
  let pollEpoch = 0;
  let latest = null;
  let filesKey = '';
  let historyKey = '';
  let queueKey = '';
  let local = false;
  let names = new Map();
  const label = (id) =>
    local ? names.get(id) || 'Unavailable replay' : `Match #${id}`;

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
        const button = document.createElement('button');
        name.textContent = file.name;
        button.type = 'button';
        button.className = 'quiet';
        const active = file.id === latest.active;
        const queued = latest.queue.includes(file.id);
        button.textContent = active ? 'On screen' : queued ? 'Queued' : 'Queue';
        button.setAttribute('aria-label', `Queue ${file.name}`);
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
      location.replace('/watch');
      return;
    }
    latest = data;
    local = data.source === 'local';
    names = new Map([
      ...Object.entries(data.replay_names || {}),
      ...(data.replays || []).map((file) => [file.id, file.name]),
    ]);
    $('match-form').hidden = local;
    $('local-picker').hidden = !local;
    if (local) {
      $('lobby-description').textContent =
        'Choose a local replay, or join the replay already on screen.';
      $('request-title').textContent = 'Local replays';
      $('request-description').textContent =
        'Queue a file, then join above. Up to 5 can wait (sorted newest first).';
    }
    $('current-title').setAttribute('data-local', String(local));
    setText(
      'current-title',
      data.active ? label(data.active) : 'No active match',
    );
    setText(
      'current-detail',
      data.phase === 'loading'
        ? local
          ? 'Opening the local replay and starting SC2…'
          : 'Loading match and starting SC2…'
        : data.phase === 'playing'
          ? `${data.viewers} viewer${data.viewers === 1 ? '' : 's'}`
          : data.phase === 'closing'
            ? 'Closing the previous replay…'
            : data.phase === 'error'
              ? 'Replay engine cleanup failed. An operator must restart the server.'
              : 'Select or queue a replay below.',
    );
    $('join-match').hidden = !data.joinable;
    setText('join-match-label', local ? 'Watch replay' : 'Join match');
    $('join-match').href = data.joinable
      ? `/watch?match=${encodeURIComponent(data.active)}`
      : '/watch';
    setText('queue-count', `${data.queue.length} / ${data.capacity}`);
    const queue = data.queue.map(label);
    const nextQueueKey = JSON.stringify(queue);
    // Keep selection intact when polling returns the same displayed queue.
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
      text: `${label(entry.match_id)} · ${entry.status === 'error' ? entry.error : entry.status === 'stopped' ? ({ admin: 'Ended by administrator', duration_limit: 'Wall-clock limit reached' }[entry.reason] || 'Ended by controller') : 'Replay finished'}`,
      className: entry.status === 'error' ? 'lobby-error' : '',
    }));
    const key = JSON.stringify(history);
    // Preserve selectable text nodes across polls when the displayed history is unchanged.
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
      notice.textContent =
        data.status === 'cleared'
          ? `Cleared ${data.count} waiting matches. The current match is unaffected.`
          : data.status === 'ending'
            ? `Ending ${label(data.match_id)}. Waiting matches are unchanged.`
            : `${label(data.match_id)} queued. Join above when it is ready.`;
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
