/* Lightweight embed waiting page poller for /embed/<match_id>. */

export function initEmbed({
  document: doc = globalThis.document,
  location: loc = globalThis.location,
  fetch: fetchFn = (...args) => globalThis.fetch(...args),
  setTimeout: setTimer = (...args) => globalThis.setTimeout(...args),
} = {}) {
  const tid = doc.body.dataset.embedTimeline;
  const match = doc.body.dataset.embedMatch;
  const title = doc.getElementById('embed-title');
  const detail = doc.getElementById('embed-detail');
  let seen = false;

  const go = () => {
    loc.replace(`/watch/${encodeURIComponent(tid)}?embed=1`);
  };

  async function poll() {
    try {
      const res = await fetchFn('/lobby/status', {
        cache: 'no-store',
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) {
        throw new Error(`Status ${res.status}`);
      }
      const state = await res.json();
      const mine = (state.timelines || []).find((t) => t.timeline_id === tid);
      if (mine?.status === 'ready' || mine?.status === 'baking') {
        go();
        return;
      }
      if (state.phase === 'error') {
        title.textContent = 'Replay processing failed';
        detail.textContent = 'The replay engine needs a restart.';
        return;
      }
      const queue = state.queue || [];
      const pos = queue.indexOf(match);
      if (state.active === match) {
        seen = true;
        detail.textContent = 'Processing replay…';
      } else if (pos >= 0) {
        seen = true;
        detail.textContent = `Queued (#${pos + 1})…`;
      } else {
        const entry = (state.history || []).find((h) => h.match_id === match);
        if (entry && (entry.status === 'error' || entry.status === 'stopped')) {
          title.textContent =
            entry.status === 'stopped'
              ? 'Replay processing stopped'
              : 'Replay processing failed';
          detail.textContent =
            entry.error || 'Replay processing was stopped before completion.';
          return;
        }
        if (seen) {
          title.textContent = 'Replay removed from queue';
          detail.textContent = 'Reload to queue this match again.';
          return;
        }
        detail.textContent = 'Waiting for the replay engine…';
      }
    } catch (error) {
      detail.textContent = String(error);
    }
    setTimer(poll, 1500);
  }

  poll();
}
