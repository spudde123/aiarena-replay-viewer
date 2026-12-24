/* Render replay text as DOM text, never as trusted HTML from a replay archive. */
(() => {
  const $ = (selector) => document.querySelector(selector);
  const cache = new Map();
  const refCache = new Map();
  const number = new Intl.NumberFormat('en', { maximumFractionDigits: 1 });
  const fmt = (value) =>
    value === null || value === undefined ? '—' : number.format(value);
  const time = (loop) => {
    const seconds = Math.floor(((loop || 0) * 5) / 112);
    return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  };
  function el(tag, className, value) {
    const element = document.createElement(tag);
    if (className) {
      element.className = className;
    }
    if (value !== undefined) {
      element.textContent = value;
    }
    return element;
  }
  function accent(element, player) {
    if (/^#[0-9a-f]{6}$/i.test(player.color)) {
      element.style.setProperty('--player-color', player.color);
    }
    return element;
  }
  function identity(player) {
    const cell = accent(el('span', 'player-cell'), player);
    cell.append(el('i', 'player-dot'), el('span', '', player.name));
    return cell;
  }
  function pair(value) {
    const span = el('span', 'resource-pair');
    span.append(
      el('span', 'mineral', `${fmt(value?.minerals)} M`),
      el('span', 'muted', ' / '),
      el('span', 'gas', `${fmt(value?.vespene)} V`),
    );
    return span;
  }
  function empty(container, message) {
    container.replaceChildren(el('p', 'empty-state', message));
  }
  function changed(key, value, render) {
    const signature = JSON.stringify(value);
    if (cache.has(key) && cache.get(key) === signature) {
      return;
    }
    cache.set(key, signature);
    render();
  }
  function changedActivity(key, headerKey, listRef, render) {
    const prev = refCache.get(key);
    if (prev && prev.headerKey === headerKey && prev.listRef === listRef) {
      return;
    }
    const sig = `${headerKey}|${JSON.stringify(listRef)}`;
    if (prev && prev.sig === sig) {
      prev.headerKey = headerKey;
      prev.listRef = listRef;
      return;
    }
    refCache.set(key, { headerKey, listRef, sig });
    render();
  }
  function table(headers, rows) {
    const wrapper = el('div', 'table-scroll');
    const table = el('table');
    const head = el('thead');
    const hr = el('tr');
    headers.forEach((header) => {
      const th = el('th', '', header);
      th.scope = 'col';
      hr.append(th);
    });
    head.append(hr);
    table.append(head);
    const body = el('tbody');
    rows.forEach((cells) => {
      const row = el('tr');
      cells.forEach((value, index) => {
        const cell = el(index === 0 ? 'th' : 'td');
        if (index === 0) {
          cell.scope = 'row';
        }
        if (value instanceof Node) {
          cell.append(value);
        } else {
          cell.textContent = value;
        }
        row.append(cell);
      });
      body.append(row);
    });
    table.append(body);
    wrapper.append(table);
    return wrapper;
  }
  let playersView = null;
  function players(values) {
    const container = $('#players');
    if (!values?.length) {
      if (playersView !== 'empty') {
        playersView = 'empty';
        container.replaceChildren(
          el('div', 'empty-card', 'Player details unavailable.'),
        );
      }
      return;
    }
    const key = JSON.stringify(
      values.map((p) => [p.id, p.name, p.race, p.color]),
    );
    if (playersView?.key !== key) {
      const cards = values.map((player) => {
        const card = accent(el('article', 'player-card'), player);
        const heading = el('div', 'player-identity');
        const title = el('div');
        title.append(
          el('h2', 'player-name', player.name),
          el('p', 'player-race', `${player.race} · Player ${player.id}`),
        );
        const sampleNode = el('span', 'player-sample', '');
        heading.append(
          el('span', 'race-monogram', player.race?.charAt(0) || '?'),
          title,
          sampleNode,
        );
        const numbers = el('div', 'player-numbers');
        const stats = [
          ['MINERALS', 'mineral'],
          ['VESPENE', 'gas'],
          ['WORKERS', ''],
          ['SUPPLY', ''],
        ].map(([label, color]) => {
          const item = el('div');
          const valueNode = el('span', `stat-number ${color}`, '');
          item.append(valueNode, el('span', 'stat-label', label));
          numbers.append(item);
          return valueNode;
        });
        card.append(heading, numbers);
        return { card, sampleNode, stats };
      });
      container.replaceChildren(...cards.map((entry) => entry.card));
      playersView = { key, cards };
    }
    values.forEach((player, index) => {
      const view = playersView.cards[index];
      const sample = player.stats;
      // Tracker stats lag the picture by up to ~7s; say so without shouting.
      text(view.sampleNode, sample ? '' : 'No data yet');
      const age = sample
        ? `Replay stats from ${time(sample.sample_loop)}, updated about every 7 seconds`
        : '';
      if (view.card.title !== age) {
        view.card.title = age;
      }
      const next = [
        fmt(sample?.minerals),
        fmt(sample?.vespene),
        fmt(sample?.workers),
        `${fmt(sample?.supply_used)} / ${fmt(sample?.supply_cap)}`,
      ];
      next.forEach((value, statIndex) => {
        text(view.stats[statIndex], value);
      });
    });
  }
  function economy(data) {
    const container = $('#economy-content');
    if (!data?.players?.length) {
      empty(
        container,
        'An SC2 replay adds resource banks, income, supply and worker counts for both players.',
      );
      return;
    }
    const rows = data.players.map((player) => {
      const s = player.stats;
      return [
        identity(player),
        pair(s ? { minerals: s.minerals, vespene: s.vespene } : null),
        pair(
          s ? { minerals: s.mineral_income, vespene: s.vespene_income } : null,
        ),
        fmt(s?.workers),
        `${fmt(s?.supply_used)} / ${fmt(s?.supply_cap)}`,
        s ? time(s.sample_loop) : '—',
      ];
    });
    container.replaceChildren(
      table(
        [
          'PLAYER',
          'RESOURCE BANK',
          'INCOME / MIN',
          'WORKERS',
          'SUPPLY',
          'SAMPLE',
        ],
        rows,
      ),
      el(
        'p',
        'sample-note',
        data.error ||
          'Updated every ~7s from replay tracker data. "—" means unavailable.',
      ),
    );
  }
  function losses(data) {
    const container = $('#losses-content');
    if (!data?.players?.length) {
      empty(
        container,
        'Resource losses and recent deaths appear with an SC2 replay.',
      );
      return;
    }
    const rows = data.players.map((player) => [
      identity(player),
      ...['army', 'economy', 'technology'].map((category) =>
        pair(player.stats?.losses?.[category]),
      ),
      pair(player.stats?.total_losses),
    ]);
    const heading = el('div', 'section-heading');
    heading.append(
      el('h3', '', 'Recent deaths'),
      el('span', 'subtle', 'LAST 15 GAME SECONDS'),
    );
    const groups = el('div', 'loss-groups');
    if (data.recent_deaths === null) {
      groups.append(
        el(
          'p',
          'empty-state',
          'Recent deaths are unavailable for this replay’s tracker.',
        ),
      );
    } else {
      data.players.forEach((player) => {
        const group = el('section', 'death-group');
        const h = el('h4');
        h.append(identity(player));
        const list = el('ul', 'death-list');
        const deaths = data.recent_deaths.filter(
          (d) => d.player_id === player.id,
        );
        deaths.forEach((death) => {
          const li = el('li');
          li.append(
            el('span', '', death.name.replace(/([a-z])([A-Z])/g, '$1 $2')),
            el('b', '', `×${death.count}`),
          );
          list.append(li);
        });
        if (!deaths.length) {
          list.append(
            el('li', 'empty-state', 'No recorded deaths in this window.'),
          );
        }
        group.append(h, list);
        groups.append(group);
      });
    }
    container.replaceChildren(
      table(['PLAYER', 'ARMY', 'ECONOMY', 'TECH', 'TOTAL'], rows),
      el(
        'p',
        'sample-note',
        'Total resources lost (M = minerals, V = vespene).',
      ),
      heading,
      groups,
      el(
        'p',
        'sample-note',
        'Deaths in the last 15 game seconds (includes structures and cancelled builds).',
      ),
    );
  }
  function chat(data) {
    const container = $('#chat-content');
    $('#chat-count').textContent = String(data?.chat?.length || 0);
    if (!data || data.chat === null) {
      empty(container, 'Replay chat is unavailable.');
      return;
    }
    if (!data.chat.length) {
      empty(container, 'No chat messages at this point in the replay.');
      return;
    }
    const list = el('ol', 'chat-list');
    data.chat.forEach((message) => {
      const player = data.players.find((p) => p.id === message.player_id);
      const row = el('li');
      const body = el('div');
      const author = el('span', 'chat-author', player?.name || 'Observer');
      body.append(
        author,
        el(
          'span',
          'chat-channel',
          message.channel === 0
            ? 'ALL'
            : message.channel === 1
              ? 'TEAM'
              : `CHANNEL ${message.channel}`,
        ),
        el(
          'p',
          'chat-message',
          message.message + (message.truncated ? '… [truncated]' : ''),
        ),
      );
      row.append(el('time', 'chat-time', time(message.game_loop)), body);
      list.append(row);
    });
    container.replaceChildren(list);
    if (data.chat_omitted) {
      container.append(
        el(
          'p',
          'sample-note',
          `${data.chat_omitted} older messages omitted. Showing the latest 128.`,
        ),
      );
    }
  }
  const productName = (name) =>
    name
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/([a-zA-Z])([0-9])/g, '$1 $2');
  function activityWarnings(activity) {
    const notes = [];
    if (activity.omitted_production) {
      notes.push(
        `${activity.omitted_production} production jobs omitted by the group limit.`,
      );
    }
    if (activity.omitted_inventory) {
      notes.push(
        `${activity.omitted_inventory} inventory items omitted by the group limit.`,
      );
    }
    if (activity.unresolved_orders) {
      notes.push(
        `${activity.unresolved_orders} active production orders have unresolved or ambiguous products.`,
      );
    }
    return notes.length
      ? el('p', 'activity-warning', notes.join(' '))
      : el('span');
  }
  const productionViews = new WeakMap();
  function text(node, value) {
    if (node.textContent !== value) {
      node.textContent = value;
    }
  }
  function productionRow() {
    const item = el('li', 'production-job');
    const title = el('div', 'job-title');
    const label = el('div');
    const name = el('span', 'job-name');
    const kind = el('span', 'job-kind');
    const count = el('b', 'job-count');
    label.append(name, kind);
    title.append(label, count);
    item.append(title);
    return { item, name, kind, count, bars: [], unknown: null, more: null };
  }
  function updateProductionRow(row, job) {
    text(row.name, productName(job.name));
    text(
      row.kind,
      job.kind === 'research'
        ? 'Research'
        : job.is_structure
          ? 'Structure'
          : 'Unit',
    );
    text(row.count, `×${job.count}`);
    while (row.bars.length > job.progress.length) {
      row.bars.pop().item.remove();
    }
    job.progress.forEach((progress, index) => {
      let bar = row.bars[index];
      if (!bar) {
        const item = el('div', 'job-progress');
        const meter = el('progress');
        const percent = el('span');
        meter.max = 1;
        item.append(meter, percent);
        row.item.insertBefore(item, row.unknown || row.more);
        bar = { item, meter, percent };
        row.bars.push(bar);
      }
      if (bar.meter.value !== progress) {
        bar.meter.value = progress;
      }
      const percent = Math.floor(progress * 100);
      bar.meter.setAttribute(
        'aria-label',
        `${job.name}: ${percent || 'less than 1'} percent`,
      );
      text(bar.percent, percent ? `${percent}%` : '<1%');
    });
    if (job.unknown_progress) {
      if (!row.unknown) {
        row.unknown = el('p', 'unknown-progress');
        row.item.insertBefore(row.unknown, row.more);
      }
      text(
        row.unknown,
        `${job.unknown_progress} job${job.unknown_progress === 1 ? '' : 's'} · progress not reported`,
      );
    } else if (row.unknown) {
      row.unknown.remove();
      row.unknown = null;
    }
    if (job.more) {
      if (!row.more) {
        row.more = el('p', 'subtle');
        row.item.append(row.more);
      }
      text(row.more, `+${job.more} more active jobs`);
    } else if (row.more) {
      row.more.remove();
      row.more = null;
    }
  }
  function production(data, sessionId, container = $('#production-content')) {
    const activity = data?.activity;
    let productionView = productionViews.get(container);
    if (!activity?.available || !data.players.length) {
      productionViews.delete(container);
      empty(
        container,
        !activity?.available
          ? activity?.error ||
              'Live production requires an SC2 replay with game-data and raw observations.'
          : 'No participant metadata available for production.',
      );
      return;
    }
    const key = JSON.stringify([
      sessionId,
      data.players.map((p) => [p.id, p.name, p.color]),
    ]);
    if (productionView?.key !== key) {
      const grid = el('div', 'activity-grid');
      const owners = new Map();
      const warnings = el('div');
      data.players.forEach((player) => {
        const card = el('section', 'activity-player');
        const heading = el('div', 'activity-heading');
        const owner = el('h3');
        const count = el('span', 'subtle');
        const list = el('ul', 'production-list');
        owner.append(identity(player));
        heading.append(owner, count);
        list.dataset.player = String(player.id);
        list.tabIndex = 0;
        list.setAttribute('aria-label', `${player.name} production jobs`);
        card.append(heading, list);
        grid.append(card);
        owners.set(player.id, { list, count, rows: new Map(), empty: null });
      });
      container.replaceChildren(
        grid,
        warnings,
        el(
          'p',
          'sample-note',
          'Active construction, training, morphs, and research (up to 3 progress bars per type).',
        ),
      );
      productionView = { key, owners, warnings, warningKey: null };
      productionViews.set(container, productionView);
    }
    // Keep the scroller, touch targets and progress bars attached during live updates.
    // Restoring scrollTop/focus on replacement lists interrupts touch momentum.
    data.players.forEach((player) => {
      const view = productionView.owners.get(player.id);
      const jobs = activity.production.filter(
        (group) => group.player_id === player.id,
      );
      text(
        view.count,
        `${jobs.reduce((n, group) => n + group.count, 0)} resolved jobs`,
      );
      const keys = new Set(
        jobs.map((job) => JSON.stringify([job.kind, job.id])),
      );
      for (const [key, row] of view.rows) {
        if (!keys.has(key)) {
          row.item.remove();
          view.rows.delete(key);
        }
      }
      if (jobs.length && view.empty) {
        view.empty.remove();
        view.empty = null;
      }
      jobs.forEach((job, index) => {
        const key = JSON.stringify([job.kind, job.id]);
        let row = view.rows.get(key);
        if (!row) {
          row = productionRow();
          view.rows.set(key, row);
        }
        updateProductionRow(row, job);
        if (view.list.children[index] !== row.item) {
          view.list.insertBefore(row.item, view.list.children[index] || null);
        }
      });
      if (!jobs.length && !view.empty) {
        view.empty = el(
          'li',
          'empty-state',
          'No resolved active production reported.',
        );
        view.list.append(view.empty);
      }
    });
    const warningKey = JSON.stringify([
      activity.omitted_production,
      activity.omitted_inventory,
      activity.unresolved_orders,
    ]);
    if (productionView.warningKey !== warningKey) {
      productionView.warnings.replaceChildren(activityWarnings(activity));
      productionView.warningKey = warningKey;
    }
  }
  let latestActivityData = null;
  function inventory(data) {
    const container = $('#inventory-content');
    const activity = data?.activity;
    const focused = document.activeElement?.closest('.inspect-type');
    const focusKey =
      focused && container.contains(focused)
        ? `${focused.dataset.player}:${focused.dataset.type}`
        : null;
    if (!activity?.available) {
      empty(
        container,
        activity?.error ||
          'Inventory requires an SC2 replay with game-data and raw observations.',
      );
      return;
    }
    if (!data.players.length) {
      empty(container, 'No participant metadata available for inventory.');
      return;
    }
    const filter = $('#inventory-filter').value;
    const matches = (group) =>
      filter === 'all' ||
      (filter === 'units' && group.is_structure === false) ||
      (filter === 'structures' && group.is_structure === true) ||
      (filter === 'unknown' && group.is_structure === null);
    const grid = el('div', 'activity-grid');
    data.players.forEach((player) => {
      const groups = activity.inventory.filter(
        (group) => group.player_id === player.id && matches(group),
      );
      const card = el('section', 'activity-player');
      const heading = el('div', 'activity-heading');
      const owner = el('h3');
      owner.append(identity(player));
      heading.append(owner);
      card.append(heading);
      if (groups.length) {
        card.append(
          table(
            ['TYPE', 'CLASS', 'READY', 'PENDING JOBS'],
            groups.map((group) => {
              const inspect = el(
                'button',
                'inspect-type',
                productName(group.name),
              );
              inspect.dataset.player = String(player.id);
              inspect.dataset.type = String(group.id);
              inspect.setAttribute(
                'aria-label',
                `Browse ${player.name} ${group.name} units`,
              );
              inspect.onclick = () =>
                document.dispatchEvent(
                  new CustomEvent('inspect-type', {
                    detail: {
                      player_id: player.id,
                      type_id: group.id,
                      name: group.name,
                    },
                  }),
                );
              return [
                inspect,
                el(
                  'span',
                  'type-label',
                  group.is_structure === null
                    ? 'Unknown'
                    : group.is_structure
                      ? 'Structure'
                      : 'Unit',
                ),
                el('b', 'ready-count', fmt(group.ready)),
                el(
                  'span',
                  group.pending ? 'pending-count' : 'muted',
                  fmt(group.pending),
                ),
              ];
            }),
          ),
        );
      } else {
        card.append(
          el('p', 'empty-state', 'No observed types in this category.'),
        );
      }
      grid.append(card);
    });
    container.replaceChildren(
      grid,
      activityWarnings(activity),
      el(
        'p',
        'sample-note',
        'Counts currently visible completed units/structures and active jobs (excludes fog-of-war and research).',
      ),
    );
    if (focusKey) {
      const button = [...container.querySelectorAll('.inspect-type')].find(
        (item) => `${item.dataset.player}:${item.dataset.type}` === focusKey,
      );
      (button || $('#inventory-filter')).focus({ preventScroll: true });
    }
  }
  $('#inventory-filter').onchange = () => inventory(latestActivityData);
  let replayHeaderKey = '';
  function render(state) {
    const replay = state.replay;
    const panels = state.panels;
    const sourceLabel = window.ClipPlayer
      ? 'Saved clip'
      : state.source === 'demo'
        ? 'Demo mode'
        : 'SC2 replay';
    const nextHeaderKey = JSON.stringify([replay, sourceLabel]);
    if (nextHeaderKey !== replayHeaderKey) {
      replayHeaderKey = nextHeaderKey;
      if (replay) {
        $('#map-title').textContent = replay.map_name || 'SC2 replay';
        $('#replay-description').textContent = replay.participants
          .map((p) => `${p.name} · ${p.race}`)
          .join('  vs  ');
        $('#duration').textContent = replay.duration_loops
          ? time(replay.duration_loops)
          : '—';
        $('#info-duration').textContent = replay.duration_loops
          ? time(replay.duration_loops)
          : '—';
        $('#build-label').textContent = String(replay.build || '—');
        $('#replay-file').textContent = replay.filename;
        document.title = `${replay.map_name || 'SC2 Replay'} · Remote viewer`;
      } else {
        document.title = 'SC2 Replay';
        $('#map-title').textContent = 'SC2 replay';
        $('#replay-description').textContent = 'Replay details unavailable.';
        $('#duration').textContent = '—';
        $('#info-duration').textContent = '—';
        $('#build-label').textContent = '—';
        $('#replay-file').textContent = '—';
      }
      $('#source-label').textContent = sourceLabel;
    }
    text(
      $('#panel-timing'),
      panels
        ? `Latest capture · loop ${panels.game_loop.toLocaleString('en')}`
        : 'No tracker data in synthetic demo',
    );
    players(panels?.players);
    // Update samples only when values change; don't repeatedly rebuild chat or
    // loss lists while the user is reading/selecting text in those panels.
    const sampleKey = panels
      ? [
          state.session_id,
          panels.error,
          panels.players.map((p) => [p.id, p.name, p.stats?.sample_loop]),
        ]
      : null;
    changed('economy', sampleKey, () => economy(panels));
    changed('losses', [sampleKey, panels?.recent_deaths], () => losses(panels));
    changed(
      'chat',
      [
        panels?.chat,
        panels?.chat_omitted,
        panels?.players.map((p) => [p.id, p.name]),
      ],
      () => chat(panels),
    );
    latestActivityData = panels;
    const activity = panels?.activity;
    const knownJobs =
      activity?.production.reduce((n, group) => n + group.count, 0) || 0;
    text(
      $('#production-count'),
      activity?.available
        ? `${knownJobs}${activity.omitted_production || activity.unresolved_orders ? '+' : ''}`
        : '—',
    );
    const activityKey = JSON.stringify([
      state.session_id,
      panels?.players.map((p) => [p.id, p.name, p.color]),
      activity?.available,
      activity?.error,
      activity?.omitted_production,
      activity?.omitted_inventory,
      activity?.unresolved_orders,
    ]);
    changedActivity('production', activityKey, activity?.production, () =>
      production(panels, state.session_id),
    );
    changedActivity(
      'inventory',
      `${activityKey}|${$('#inventory-filter').value}`,
      activity?.inventory,
      () => inventory(panels),
    );
    latestDockState = state;
    renderDock();
  }
  let latestDockState = null;
  let dockVisible = false;
  let dockMode = 'production';
  let dockCollapsed = false;
  let dockInventoryView = null;
  const wide = window.matchMedia('(min-width: 1200px)');

  function dockInventory(data, sessionId) {
    const container = $('#dock-inventory');
    const activity = data?.activity;
    if (!activity?.available || !data.players.length) {
      dockInventoryView = null;
      empty(container, activity?.error || 'Observed inventory is unavailable.');
      return;
    }
    const key = JSON.stringify([
      sessionId,
      data.players.map((p) => [p.id, p.name, p.color]),
    ]);
    if (dockInventoryView?.key !== key) {
      const grid = el('div', 'activity-grid');
      const owners = new Map();
      const warnings = el('div');
      data.players.forEach((player) => {
        const card = el('section', 'activity-player');
        const heading = el('div', 'activity-heading');
        const owner = el('h3');
        owner.append(identity(player));
        heading.append(owner);
        const table = el('table', 'dock-inventory-table');
        const head = el('thead');
        const labels = el('tr');
        const body = el('tbody');
        ['Type', 'Ready', 'Pending'].forEach((label) => {
          const cell = el('th', '', label);
          cell.scope = 'col';
          labels.append(cell);
        });
        head.append(labels);
        table.append(head, body);
        card.append(heading, table);
        grid.append(card);
        owners.set(player.id, { body, rows: new Map(), empty: null });
      });
      container.replaceChildren(grid, warnings);
      dockInventoryView = { key, owners, warnings, warningKey: null };
    }
    data.players.forEach((player) => {
      const view = dockInventoryView.owners.get(player.id);
      const groups = activity.inventory.filter(
        (group) => group.player_id === player.id,
      );
      const keys = new Set(groups.map((group) => group.id));
      for (const [key, row] of view.rows) {
        if (!keys.has(key)) {
          row.item.remove();
          view.rows.delete(key);
        }
      }
      if (groups.length && view.empty) {
        view.empty.remove();
        view.empty = null;
      }
      groups.forEach((group, index) => {
        let row = view.rows.get(group.id);
        if (!row) {
          const item = el('tr');
          const name = el('th');
          const ready = el('td', 'ready-count');
          const pending = el('td');
          name.scope = 'row';
          item.append(name, ready, pending);
          row = { item, name, ready, pending };
          view.rows.set(group.id, row);
        }
        text(row.name, productName(group.name));
        row.name.title = `${group.is_structure === null ? 'Unknown class' : group.is_structure ? 'Structure' : 'Unit'} · Type ${group.id}`;
        text(row.ready, fmt(group.ready));
        text(row.pending, fmt(group.pending));
        row.pending.className = group.pending ? 'pending-count' : 'muted';
        if (view.body.children[index] !== row.item) {
          view.body.insertBefore(row.item, view.body.children[index] || null);
        }
      });
      if (!groups.length && !view.empty) {
        view.empty = el('tr');
        const cell = el('td', 'empty-state', 'No observed types.');
        cell.colSpan = 3;
        view.empty.append(cell);
        view.body.append(view.empty);
      }
    });
    const warningKey = JSON.stringify([
      activity.omitted_production,
      activity.omitted_inventory,
      activity.unresolved_orders,
    ]);
    if (dockInventoryView.warningKey !== warningKey) {
      dockInventoryView.warnings.replaceChildren(activityWarnings(activity));
      dockInventoryView.warningKey = warningKey;
    }
  }
  function renderDock() {
    if (!dockVisible || dockCollapsed || !latestDockState) {
      return;
    }
    const { panels, session_id: sessionId } = latestDockState;
    const activity = panels?.activity;
    const key = JSON.stringify([
      sessionId,
      panels?.players.map((p) => [p.id, p.name, p.color]),
      activity?.available,
      activity?.error,
      activity?.omitted_production,
      activity?.omitted_inventory,
      activity?.unresolved_orders,
    ]);
    if (dockMode === 'production') {
      changedActivity('dock-production', key, activity?.production, () =>
        production(panels, sessionId, $('#dock-production')),
      );
    } else {
      changedActivity('dock-inventory', key, activity?.inventory, () =>
        dockInventory(panels, sessionId),
      );
    }
  }
  function layout() {
    dockVisible =
      wide.matches &&
      (document.body.classList.contains('theater') ||
        document.fullscreenElement === $('#stage'));
    $('#match-dock').hidden = !dockVisible;
    renderDock();
    window.TacticalView?.invalidateLayout?.();
  }
  for (const mode of ['production', 'inventory']) {
    $(`#dock-show-${mode}`).onclick = () => {
      if (dockMode === mode) {
        return;
      }
      dockMode = mode;
      for (const name of ['production', 'inventory']) {
        $(`#dock-show-${name}`).setAttribute(
          'aria-pressed',
          String(name === mode),
        );
        $(`#dock-${name}`).hidden = name !== mode;
      }
      $('#dock-caption').textContent =
        mode === 'production'
          ? 'Active jobs · reported progress'
          : 'Observed types · ready / pending jobs';
      renderDock();
      $('.match-dock-scroll').scrollTop = 0; // Explicit view switch only, never on capture updates.
    };
  }
  $('#dock-toggle').onclick = () => {
    dockCollapsed = !dockCollapsed;
    $('#match-dock').dataset.collapsed = String(dockCollapsed);
    $('#match-dock-content').hidden = dockCollapsed;
    $('#dock-toggle').setAttribute('aria-expanded', String(!dockCollapsed));
    $('#dock-toggle').textContent = dockCollapsed ? 'Show' : 'Hide';
    renderDock();
    window.TacticalView?.invalidateLayout?.();
  };
  wide.addEventListener('change', layout);
  window.ReplayPanels = { render, time, layout };
  layout();
})();
