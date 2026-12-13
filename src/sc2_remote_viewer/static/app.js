const $ = (s) => document.querySelector(s);
const connect = $('#connect');
const disconnect = $('#disconnect');
const connection = $('#connection');
const notice = $('#command-status');
let socket = null;
let generation = 0;
let state = null;
let isController = false;
let lobbyMode = false;
let endSession = null;
let viewerToken = null;
let savingClip = false;
const clipPlayer = window.ClipPlayer;
$('#create-clip').onclick = async () => {
  if (!viewerToken || !state || !isController || savingClip) {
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
        token: viewerToken,
        frame_id: state.frame_id,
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
function updateRole(value) {
  isController = value.is_controller === true;
  lobbyMode = value.lobby === true;
  $('#viewer-role').textContent = isController
    ? 'Controller · shared playback'
    : 'Spectator · local camera and selection';
}
const pending = new Map();
const speedRequests = new Map();
let controlSpeed = null;
function syncSpeed(fallback = state?.speed) {
  $('#speed').value = String(
    [...speedRequests.values()].at(-1) ?? controlSpeed ?? fallback,
  );
}
function acknowledgeCommand(data) {
  const kind = pending.get(data.id);
  if (speedRequests.has(data.id)) {
    if (data.status === 'applied') {
      controlSpeed = speedRequests.get(data.id);
    }
    speedRequests.delete(data.id);
  }
  pending.delete(data.id);
  syncSpeed();
  enableControls();
  notice.textContent =
    data.status === 'error'
      ? data.error
      : kind === 'end'
        ? 'Match ended. Returning to the lobby…'
        : 'Controls synced';
  notice.dataset.tone = data.status === 'error' ? 'error' : 'success';
}
document.addEventListener('scene-presented', (event) => {
  if (socket || clipPlayer) {
    showState(event.detail);
  }
});
function enableControls() {
  const ready =
    Boolean(clipPlayer && state) ||
    (socket?.readyState === WebSocket.OPEN &&
      state &&
      isController &&
      !['error', 'ended', 'closed'].includes(state.state));
  $('#create-clip').disabled =
    !viewerToken || !isController || !state?.scene_available || savingClip;
  $('#pause').disabled = !ready;
  $('#pause').textContent = state?.paused ? 'Resume' : 'Pause';
  $('#step').disabled = !ready || !state.paused;
  $('#speed').disabled = !ready;
  $('#end-match').hidden = !lobbyMode;
  const ending = [...pending.values()].includes('end');
  $('#end-match').disabled = !ready || !lobbyMode || ending;
  $('#end-match').textContent = ending ? 'Ending…' : 'End match';
  $('#end-match-confirm').disabled = $('#end-match').disabled;
  if ($('#end-match').disabled && $('#end-match-dialog').open) {
    $('#end-match-dialog').close();
  }
}
function stop() {
  generation++;
  window.TacticalView?.stop();
  if (socket) {
    socket.close();
  }
  viewerToken = null;
  socket = null;
  state = null;
  isController = false;
  pending.clear();
  speedRequests.clear();
  controlSpeed = null;
  $('#viewer-role').textContent = 'Not connected';
  connect.disabled = false;
  disconnect.disabled = true;
  connection.textContent = 'Disconnected';
  window.UnitInspector?.disconnected();
  $('#connection-dot').dataset.state = 'disconnected';
  $('#scene-empty').hidden = false;
  $('#session-badge').textContent = 'DISCONNECTED';
  $('#session-badge').dataset.state = 'disconnected';
  enableControls();
}
function returnToLobby() {
  stop(); // Invalidate callbacks before navigation, including an in-flight scene handshake.
  location.replace('/?finished=1');
}
function showState(value) {
  state = value; // Presented captures must not overwrite current control-stream permissions.
  $('#time').textContent = ReplayPanels.time(value.game_loop);
  $('#playback-state').textContent =
    value.state === 'ended'
      ? {
          controller: 'Match ended by controller',
          admin: 'Match ended by administrator',
          duration_limit: 'Match ended · wall-clock limit reached',
        }[value.end_reason] || 'Replay ended'
      : `${value.state} · ${value.speed}× playback`;
  $('#session-badge').textContent = value.state.toUpperCase();
  $('#session-badge').dataset.state = value.state;
  ReplayPanels.render(value);
  window.UnitInspector?.update(
    value,
    Boolean(clipPlayer) ||
      (socket?.readyState === WebSocket.OPEN &&
        !['error', 'closed'].includes(value.state)),
  );
  syncSpeed(value.speed);
  if (value.error) {
    notice.textContent = value.error;
    notice.dataset.tone = 'error';
  }
  if (!value.scene_available) {
    notice.textContent = value.scene_error || 'Scene unavailable';
    notice.dataset.tone = 'error';
    window.TacticalView?.fail(notice.textContent);
  }
  enableControls();
}
function command(type, values = {}) {
  if (clipPlayer) {
    return clipPlayer.command(type, values);
  }
  if (socket?.readyState !== WebSocket.OPEN) {
    return;
  }
  const id = crypto.randomUUID
    ? crypto.randomUUID()
    : `r_${Date.now()}_${Math.random().toString(36).slice(2)}`;
  pending.set(id, type);
  if (type === 'speed') {
    speedRequests.set(id, values.speed);
    syncSpeed();
  }
  socket.send(JSON.stringify({ id, type, ...values }));
  enableControls();
}
document.addEventListener('inspect-command', (event) => {
  if (event.detail?.type === 'focus') {
    window.TacticalView?.focus(event.detail.tag);
    $('#stage').scrollIntoView({ block: 'nearest' });
  } else if (event.detail?.type === 'select') {
    command('select', { tag: event.detail.tag });
  }
});
disconnect.onclick = () => {
  stop();
  if (lobbyMode) {
    location.assign('/');
  }
};
$('#pause').onclick = () => command('pause', { paused: !state.paused });
$('#step').onclick = () => command('step');
$('#end-match').onclick = () => {
  enableControls();
  if ($('#end-match').disabled) {
    return;
  }
  endSession = state.session_id;
  $('#end-match-dialog').showModal();
  window.TacticalView?.setInputBlocked?.(true);
};
$('#end-match-cancel').onclick = () => $('#end-match-dialog').close();
$('#end-match-dialog').onclose = () => {
  const open = $('#end-match-dialog').open;
  if (!open) {
    endSession = null;
  }
  window.TacticalView?.setInputBlocked?.(open);
};
$('#end-match-confirm').onclick = () => {
  enableControls();
  if ($('#end-match').disabled || endSession !== state?.session_id) {
    $('#end-match-dialog').close();
    return;
  }
  $('#end-match-dialog').close();
  command('end');
  notice.textContent = 'Ending match for everyone…';
  notice.dataset.tone = 'pending';
};
$('#speed').onchange = (event) =>
  command('speed', { speed: Number(event.target.value) });
connect.onclick = async () => {
  stop();
  notice.textContent = '';
  const ownGeneration = generation;
  const match = new URLSearchParams(location.search).get('match');
  const ws = new WebSocket(
    `${location.protocol === 'https:' ? 'wss:' : 'ws:'}//${location.host}/control${match ? `?match=${encodeURIComponent(match)}` : ''}`,
  );
  socket = ws;
  connect.disabled = true;
  disconnect.disabled = false;
  connection.textContent = 'Connecting…';
  try {
    const token = await new Promise((resolve, reject) => {
      let settled = false;
      const finish = (fn, arg) => {
        if (!settled) {
          settled = true;
          clearTimeout(timeout);
          fn(arg);
        }
      };
      const timeout = setTimeout(
        () => finish(reject, new Error('Controller handshake timed out')),
        10000,
      );
      ws.onmessage = (event) => {
        if (generation !== ownGeneration) {
          return;
        }
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'match_end') {
            clearTimeout(timeout);
            returnToLobby();
            return;
          } else if (data.type === 'hello') {
            updateRole(data.state);
            controlSpeed = data.state.speed;
            showState(data.state);
            finish(resolve, data.token);
          } else if (data.type === 'state') {
            controlSpeed = data.speed;
            syncSpeed(data.speed);
            updateRole(data);
            enableControls();
            if (
              !window.TacticalView?.next ||
              !data.scene_available ||
              ['error', 'closed'].includes(data.state)
            ) {
              showState(data);
            }
          } else if (data.type === 'result') {
            acknowledgeCommand(data);
          }
        } catch (error) {
          if (!settled) {
            finish(reject, error);
          } else {
            notice.textContent = String(error);
            notice.dataset.tone = 'error';
          }
        }
      };
      ws.onerror = () => {
        finish(
          reject,
          new Error(
            'Viewer connection failed; return to the lobby and try again.',
          ),
        );
      };
      ws.onclose = (event) => {
        if (event.code === 4001 && generation === ownGeneration) {
          returnToLobby();
          return;
        }
        finish(reject, new Error('Control connection closed'));
        if (generation === ownGeneration) {
          stop();
          connection.textContent =
            'Disconnected; reconnect to the current replay';
        }
      };
    });
    if (generation !== ownGeneration) {
      return;
    }
    viewerToken = token;
    await window.TacticalView.start(token);
    if (generation !== ownGeneration) {
      return;
    }
    connection.textContent = 'Connected';
    $('#scene-empty').hidden = true;
    $('#connection-dot').dataset.state = 'connected';
  } catch (error) {
    if (generation === ownGeneration) {
      stop();
      connection.textContent = String(error);
    }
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
  if ($('#end-match-dialog').open) {
    return; // Let dialog Escape/keyboard behavior win.
  }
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
let previewPending = false;
async function preview() {
  if (clipPlayer || socket || previewPending) {
    return;
  }
  previewPending = true;
  const ownGeneration = generation;
  try {
    const response = await fetch('/status', {
      signal: AbortSignal.timeout(5000),
    });
    if (response.ok) {
      const data = await response.json();
      if (!socket && ownGeneration === generation) {
        showState(data);
      }
    }
  } catch (_) {
    /* Server startup/offline; connection button can retry. */
  } finally {
    previewPending = false;
  }
}
async function enter() {
  if (clipPlayer) {
    try {
      await clipPlayer.start();
    } catch (error) {
      notice.textContent = String(error);
      window.TacticalView?.fail(String(error));
    }
    return;
  }
  try {
    const response = await fetch('/lobby/status', {
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
    const info = await response.json();
    if (info.enabled) {
      lobbyMode = true;
      const requested = new URLSearchParams(location.search).get('match');
      if (!info.joinable || (requested && requested !== info.active)) {
        location.replace('/');
        return;
      }
      connect.click();
    } else if (location.pathname === '/watch') {
      connect.click();
    } else {
      preview();
    }
  } catch (_) {
    preview();
  }
}
enter();
setInterval(preview, 2000);
window.addEventListener('pagehide', stop);
