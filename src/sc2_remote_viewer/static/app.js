const $ = (s) => document.querySelector(s);
const connection = $('#connection');
const notice = $('#command-status');
let state = null;
let savingClip = false;
let scrubbing = false;
const clipPlayer = window.ClipPlayer || null;
const timelinePlayer = clipPlayer ? null : window.TimelinePlayer;

function activePlayer() {
  return clipPlayer || timelinePlayer;
}

function enableControls() {
  const ready = Boolean(state);
  const canClip = Boolean(
    !clipPlayer && timelinePlayer?.currentCapture() && !savingClip,
  );
  $('#create-clip').disabled = !canClip;
  $('#pause').disabled = !ready;
  $('#pause').textContent = state?.paused ? 'Play' : 'Pause';
  $('#step').disabled = !ready;
  $('#step-back').disabled = !ready;
  $('#skip-back').disabled = !ready;
  $('#skip-forward').disabled = !ready;
  $('#speed').disabled = !ready;
  $('#timeline-scrubber').disabled = !ready;
}

function updateScrubber({ manifest, playheadLoop, buffering }) {
  if (!manifest) {
    return;
  }
  const total = Math.max(
    manifest.duration_loops || 0,
    manifest.buffered_loops || 0,
    1,
  );
  const bufferedRatio = Math.max(
    0,
    Math.min(1, (manifest.buffered_loops || 0) / total),
  );
  const playedRatio = Math.max(0, Math.min(1, (playheadLoop || 0) / total));
  const scrubber = $('#timeline-scrubber');
  scrubber.max = String(total);
  if (!scrubbing) {
    scrubber.value = String(Math.round(playheadLoop || 0));
  }
  const track = $('#scrubber-track');
  track.style.setProperty('--buffered', `${(bufferedRatio * 100).toFixed(2)}%`);
  track.style.setProperty('--played', `${(playedRatio * 100).toFixed(2)}%`);
  const pct = Math.round(bufferedRatio * 100);
  if (manifest.status === 'ready') {
    $('#buffer-status').textContent = 'Full match cached · drag to scrub';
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
  $('#time').textContent = ReplayPanels.time(value.game_loop);
  $('#playback-state').textContent =
    value.state === 'ended'
      ? 'Replay finished · press Play or drag scrubber'
      : `${value.state} · ${value.speed}× playback`;
  $('#session-badge').textContent = value.state.toUpperCase();
  $('#session-badge').dataset.state = value.state;
  $('#speed').value = String(value.speed);
  ReplayPanels.render(value);
  window.UnitInspector?.update(value, true);
  if (value.error) {
    notice.textContent = value.error;
    notice.dataset.tone = 'error';
  }
  enableControls();
}

function command(type, values = {}) {
  activePlayer()?.command(type, values);
}

document.addEventListener('scene-presented', (event) => {
  showState(event.detail);
});

document.addEventListener('inspect-command', (event) => {
  if (event.detail?.type === 'focus') {
    window.TacticalView?.focus(event.detail.tag);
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
    const response = await fetch('/clips', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(30000),
      body: JSON.stringify({
        timeline_id: capture.timeline_id,
        frame_id: capture.frame_id,
        seconds: Number($('#clip-seconds').value),
        camera: window.TacticalView.cameraView(),
      }),
    });
    if (!response.ok) {
      throw new Error(await response.text());
    }
    const clip = await response.json();
    const remembered = window.CreatedClips.add(clip);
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

$('#theater').onclick = () => {
  const active = document.body.classList.toggle('theater');
  $('#theater').setAttribute('aria-pressed', String(active));
  window.ReplayPanels?.layout?.();
};
$('#fullscreen').onclick = async () => {
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else {
      await $('#stage').requestFullscreen();
    }
  } catch (_) {
    notice.textContent = 'Fullscreen is not available in this browser.';
  }
};
document.addEventListener('fullscreenchange', () => {
  $('#fullscreen').textContent = document.fullscreenElement
    ? 'Exit fullscreen'
    : 'Fullscreen';
  window.ReplayPanels?.layout?.();
});

window.addEventListener('keydown', (event) => {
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
    state?.inspection?.selected_tag &&
    !event.target.closest('input,select,textarea')
  ) {
    event.preventDefault();
    command('select', { tag: null });
    return;
  }
  const viewKey = event.key.toLowerCase();
  const viewSelector =
    viewKey === 'f'
      ? '#fullscreen'
      : viewKey === 't'
        ? '#theater'
        : viewKey === 'h'
          ? '#dock-toggle'
          : null;
  if (viewSelector) {
    if (
      event.target.closest(
        'input,select,textarea,[role=textbox],[role=combobox]',
      )
    ) {
      return;
    }
    if (viewKey === 'h' && $('#match-dock').hidden) {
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

const tabs = [...document.querySelectorAll('[role="tab"]')];
function selectTab(tab, focus = false) {
  tabs.forEach((item) => {
    const selected = item === tab;
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
    document.getElementById(item.getAttribute('aria-controls')).hidden =
      !selected;
  });
  if (focus) {
    tab.focus();
  }
  document.dispatchEvent(
    new CustomEvent('viewer-tab-changed', { detail: tab.id }),
  );
}
document.addEventListener('viewer-tab', (event) => {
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
      window.TacticalView?.fail(String(error));
    }
    return;
  }
  const watchMatch = location.pathname.match(
    /^\/watch\/([A-Za-z0-9_-]{1,64})$/,
  );
  let timelineId = watchMatch ? watchMatch[1] : null;
  if (!timelineId) {
    try {
      const response = await fetch('/lobby/status', {
        cache: 'no-store',
        signal: AbortSignal.timeout(5000),
      });
      const info = await response.json();
      if (info.enabled) {
        location.replace('/');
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
    const msg = String(error);
    connection.textContent = 'Unavailable';
    $('#connection-dot').dataset.state = 'disconnected';
    notice.textContent = msg;
    notice.dataset.tone = 'error';
    $('#scene-empty').hidden = false;
    $('#scene-empty-title').textContent = 'Replay unavailable';
    $('#scene-empty-detail').textContent = msg;
    window.TacticalView?.fail(msg);
  }
}

enter();
window.addEventListener('pagehide', () => {
  timelinePlayer?.stop();
  window.TacticalView?.stop();
});
