/* Render replay text as DOM text, never as trusted HTML from a replay archive. */

import { createEl, fmt, pretty, setText, time } from './format.js';

export function initPanels({
  document: doc = globalThis.document,
  window: win = globalThis.window,
  tacticalView = null,
} = {}) {
  const $ = (selector) => doc.querySelector(selector);
  const el = createEl(doc);
  const cache = new Map();
  const refCache = new Map();
  const view = () => tacticalView || win.TacticalView;
  const isNode = (value) =>
    value && typeof value === 'object' && 'parentNode' in value;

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
    const tbl = el('table');
    const head = el('thead');
    const hr = el('tr');
    headers.forEach((header) => {
      const th = el('th', '', header);
      th.scope = 'col';
      hr.append(th);
    });
    head.append(hr);
    tbl.append(head);
    const body = el('tbody');
    rows.forEach((cells) => {
      const row = el('tr');
      cells.forEach((value, index) => {
        const cell = el(index === 0 ? 'th' : 'td');
        if (index === 0) {
          cell.scope = 'row';
        }
        if (isNode(value)) {
          cell.append(value);
        } else {
          cell.textContent = value;
        }
        row.append(cell);
      });
      body.append(row);
    });
    tbl.append(body);
    wrapper.append(tbl);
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
      const cardView = playersView.cards[index];
      const sample = player.stats;
      // Tracker stats lag the picture by up to ~7s; say so without shouting.
      setText(cardView.sampleNode, sample ? '' : 'No data yet');
      const age = sample
        ? `Replay stats from ${time(sample.sample_loop)}, updated about every 7 seconds`
        : '';
      if (cardView.card.title !== age) {
        cardView.card.title = age;
      }
      const next = [
        fmt(sample?.minerals),
        fmt(sample?.vespene),
        fmt(sample?.workers),
        `${fmt(sample?.supply_used)} / ${fmt(sample?.supply_cap)}`,
      ];
      next.forEach((value, statIndex) => {
        setText(cardView.stats[statIndex], value);
      });
    });
  }

  let economyView = null;
  function economy(data) {
    const container = $('#economy-content');
    if (!data?.players?.length) {
      economyView = null;
      empty(
        container,
        'An SC2 replay adds resource banks, income, supply and worker counts for both players.',
      );
      return;
    }
    const key = JSON.stringify(
      data.players.map((p) => [p.id, p.name, p.color]),
    );
    if (economyView?.key !== key) {
      const wrapper = el('div', 'table-scroll');
      const tbl = el('table');
      const head = el('thead');
      const hr = el('tr');
      [
        'PLAYER',
        'RESOURCE BANK',
        'INCOME / MIN',
        'WORKERS',
        'SUPPLY',
        'SAMPLE',
      ].forEach((header) => {
        const th = el('th', '', header);
        th.scope = 'col';
        hr.append(th);
      });
      head.append(hr);
      tbl.append(head);
      const body = el('tbody');
      const rows = data.players.map((player) => {
        const row = el('tr');
        const playerCell = el('th');
        playerCell.scope = 'row';
        playerCell.append(identity(player));
        const makePairCell = () => {
          const td = el('td');
          const span = el('span', 'resource-pair');
          const min = el('span', 'mineral', '');
          const gas = el('span', 'gas', '');
          span.append(min, el('span', 'muted', ' / '), gas);
          td.append(span);
          return { td, min, gas };
        };
        const bank = makePairCell();
        const income = makePairCell();
        const workers = el('td', '', '');
        const supply = el('td', '', '');
        const sample = el('td', '', '');
        row.append(playerCell, bank.td, income.td, workers, supply, sample);
        body.append(row);
        return { bank, income, workers, supply, sample };
      });
      tbl.append(body);
      wrapper.append(tbl);
      const note = el('p', 'sample-note', '');
      container.replaceChildren(wrapper, note);
      economyView = { key, rows, note };
    }
    data.players.forEach((player, index) => {
      const s = player.stats;
      const row = economyView.rows[index];
      setText(row.bank.min, `${fmt(s?.minerals)} M`);
      setText(row.bank.gas, `${fmt(s?.vespene)} V`);
      setText(row.income.min, `${fmt(s?.mineral_income)} M`);
      setText(row.income.gas, `${fmt(s?.vespene_income)} V`);
      setText(row.workers, fmt(s?.workers));
      setText(row.supply, `${fmt(s?.supply_used)} / ${fmt(s?.supply_cap)}`);
      setText(row.sample, s ? time(s.sample_loop) : '—');
    });
    setText(
      economyView.note,
      data.error ||
        'Updated every ~7s from replay tracker data. "—" means unavailable.',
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
  const inventoryViews = new WeakMap();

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
    setText(row.name, pretty(job.name));
    setText(
      row.kind,
      job.kind === 'research'
        ? 'Research'
        : job.is_structure
          ? 'Structure'
          : 'Unit',
    );
    setText(row.count, `×${job.count}`);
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
      setText(bar.percent, percent ? `${percent}%` : '<1%');
    });
    if (job.unknown_progress) {
      if (!row.unknown) {
        row.unknown = el('p', 'unknown-progress');
        row.item.insertBefore(row.unknown, row.more);
      }
      setText(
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
      setText(row.more, `+${job.more} more active jobs`);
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
      const ownerView = productionView.owners.get(player.id);
      const jobs = activity.production.filter(
        (group) => group.player_id === player.id,
      );
      setText(
        ownerView.count,
        `${jobs.reduce((n, group) => n + group.count, 0)} resolved jobs`,
      );
      const keys = new Set(
        jobs.map((job) => JSON.stringify([job.kind, job.id])),
      );
      for (const [k, row] of ownerView.rows) {
        if (!keys.has(k)) {
          row.item.remove();
          ownerView.rows.delete(k);
        }
      }
      if (jobs.length && ownerView.empty) {
        ownerView.empty.remove();
        ownerView.empty = null;
      }
      jobs.forEach((job, index) => {
        const k = JSON.stringify([job.kind, job.id]);
        let row = ownerView.rows.get(k);
        if (!row) {
          row = productionRow();
          ownerView.rows.set(k, row);
        }
        updateProductionRow(row, job);
        if (ownerView.list.children[index] !== row.item) {
          ownerView.list.insertBefore(
            row.item,
            ownerView.list.children[index] || null,
          );
        }
      });
      if (!jobs.length && !ownerView.empty) {
        ownerView.empty = el(
          'li',
          'empty-state',
          'No resolved active production reported.',
        );
        ownerView.list.append(ownerView.empty);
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

  /* Unified incremental inventory renderer for both the main Analysis tab (interactive)
     and the theater/fullscreen Insights dock (compact, read-only). */
  function renderInventory(data, sessionId, container, { interactive }) {
    const activity = data?.activity;
    if (!activity?.available || !data.players.length) {
      inventoryViews.delete(container);
      empty(
        container,
        !activity?.available
          ? activity?.error ||
              (interactive
                ? 'Inventory requires an SC2 replay with game-data and raw observations.'
                : 'Observed inventory is unavailable.')
          : 'No participant metadata available for inventory.',
      );
      return;
    }
    const filter = interactive ? $('#inventory-filter').value : 'all';
    const matches = (group) =>
      filter === 'all' ||
      (filter === 'units' && group.is_structure === false) ||
      (filter === 'structures' && group.is_structure === true) ||
      (filter === 'unknown' && group.is_structure === null);
    let invView = inventoryViews.get(container);
    const key = JSON.stringify([
      sessionId,
      data.players.map((p) => [p.id, p.name, p.color]),
    ]);
    if (invView?.key !== key) {
      const grid = el('div', 'activity-grid');
      const owners = new Map();
      const warnings = el('div');
      const headers = interactive
        ? ['TYPE', 'CLASS', 'READY', 'PENDING JOBS']
        : ['Type', 'Ready', 'Pending'];
      data.players.forEach((player) => {
        const card = el('section', 'activity-player');
        const heading = el('div', 'activity-heading');
        const owner = el('h3');
        owner.append(identity(player));
        heading.append(owner);
        const tbl = el('table', interactive ? '' : 'dock-inventory-table');
        const head = el('thead');
        const labels = el('tr');
        const body = el('tbody');
        headers.forEach((label) => {
          const cell = el('th', '', label);
          cell.scope = 'col';
          labels.append(cell);
        });
        head.append(labels);
        tbl.append(head, body);
        if (interactive) {
          const scroll = el('div', 'table-scroll');
          scroll.append(tbl);
          card.append(heading, scroll);
        } else {
          card.append(heading, tbl);
        }
        grid.append(card);
        owners.set(player.id, { body, rows: new Map(), empty: null });
      });
      const children = [grid, warnings];
      if (interactive) {
        children.push(
          el(
            'p',
            'sample-note',
            'Counts currently visible completed units/structures and active jobs (excludes fog-of-war and research).',
          ),
        );
      }
      container.replaceChildren(...children);
      invView = { key, owners, warnings, warningKey: null };
      inventoryViews.set(container, invView);
    }
    data.players.forEach((player) => {
      const ownerView = invView.owners.get(player.id);
      const groups = activity.inventory.filter(
        (group) => group.player_id === player.id && matches(group),
      );
      const keys = new Set(groups.map((group) => group.id));
      for (const [k, row] of ownerView.rows) {
        if (!keys.has(k)) {
          row.item.remove();
          ownerView.rows.delete(k);
        }
      }
      if (groups.length && ownerView.empty) {
        ownerView.empty.remove();
        ownerView.empty = null;
      }
      groups.forEach((group, index) => {
        let row = ownerView.rows.get(group.id);
        if (!row) {
          const item = el('tr');
          const nameCell = el('th');
          nameCell.scope = 'row';
          if (interactive) {
            const button = el('button', 'inspect-type');
            button.dataset.player = String(player.id);
            button.dataset.type = String(group.id);
            button.onclick = () =>
              doc.dispatchEvent(
                new CustomEvent('inspect-type', {
                  detail: {
                    player_id: player.id,
                    type_id: group.id,
                    name: button.dataset.name,
                  },
                }),
              );
            nameCell.append(button);
            const clsCell = el('td');
            const clsSpan = el('span', 'type-label');
            clsCell.append(clsSpan);
            const readyCell = el('td');
            const readyNode = el('b', 'ready-count');
            readyCell.append(readyNode);
            const pendingCell = el('td');
            const pendingNode = el('span');
            pendingCell.append(pendingNode);
            item.append(nameCell, clsCell, readyCell, pendingCell);
            row = {
              item,
              button,
              cls: clsSpan,
              ready: readyNode,
              pending: pendingNode,
            };
          } else {
            const ready = el('td', 'ready-count');
            const pending = el('td');
            item.append(nameCell, ready, pending);
            row = { item, name: nameCell, ready, pending };
          }
          ownerView.rows.set(group.id, row);
        }
        const label = pretty(group.name);
        if (interactive) {
          row.button.dataset.name = group.name;
          setText(row.button, label);
          row.button.setAttribute(
            'aria-label',
            `Browse ${player.name} ${group.name} units`,
          );
          setText(
            row.cls,
            group.is_structure === null
              ? 'Unknown'
              : group.is_structure
                ? 'Structure'
                : 'Unit',
          );
        } else {
          setText(row.name, label);
          row.name.title = `${group.is_structure === null ? 'Unknown class' : group.is_structure ? 'Structure' : 'Unit'} · Type ${group.id}`;
        }
        setText(row.ready, fmt(group.ready));
        setText(row.pending, fmt(group.pending));
        row.pending.className = group.pending ? 'pending-count' : 'muted';
        if (ownerView.body.children[index] !== row.item) {
          ownerView.body.insertBefore(
            row.item,
            ownerView.body.children[index] || null,
          );
        }
      });
      if (!groups.length && !ownerView.empty) {
        ownerView.empty = el('tr');
        const cell = el(
          'td',
          'empty-state',
          interactive
            ? 'No observed types in this category.'
            : 'No observed types.',
        );
        cell.colSpan = interactive ? 4 : 3;
        ownerView.empty.append(cell);
        ownerView.body.append(ownerView.empty);
      }
    });
    const warningKey = JSON.stringify([
      activity.omitted_production,
      activity.omitted_inventory,
      activity.unresolved_orders,
    ]);
    if (invView.warningKey !== warningKey) {
      invView.warnings.replaceChildren(activityWarnings(activity));
      invView.warningKey = warningKey;
    }
  }

  let latestActivityData = null;
  let latestSessionId = null;
  $('#inventory-filter').onchange = () =>
    renderInventory(
      latestActivityData,
      latestSessionId,
      $('#inventory-content'),
      { interactive: true },
    );

  let replayHeaderKey = '';
  let latestDockState = null;
  let dockVisible = false;
  let dockMode = 'production';
  let dockCollapsed = false;
  let dockDrawerOpen = false;
  let dockEconomyView = null;
  const wide = win.matchMedia('(min-width: 1200px) and (min-height: 541px)');

  function isExpanded() {
    return (
      doc.body.classList.contains('theater') ||
      doc.fullscreenElement === $('#stage')
    );
  }

  function isDrawerMode() {
    return !wide.matches && isExpanded() && dockDrawerOpen;
  }

  function renderDockEconomy(data, sessionId, container) {
    if (!data?.players?.length) {
      dockEconomyView = null;
      empty(container, 'Player economy data appears with an SC2 replay.');
      return;
    }
    const key = JSON.stringify([
      sessionId,
      data.players.map((p) => [p.id, p.name, p.race, p.color]),
    ]);
    if (dockEconomyView?.key !== key) {
      const grid = el('div', 'activity-grid');
      const cards = data.players.map((player) => {
        const card = el('section', 'activity-player dock-economy-card');
        const heading = el('div', 'activity-heading');
        const owner = el('h3');
        owner.append(identity(player));
        const race = el('span', 'subtle', player.race || '');
        heading.append(owner, race);
        const list = el('dl', 'dock-economy-stats');
        const row = (label, valueClass = '') => {
          const item = el('div');
          const dt = el('dt', '', label);
          const dd = el('dd', valueClass, '—');
          item.append(dt, dd);
          list.append(item);
          return dd;
        };
        const makePair = (label) => {
          const item = el('div');
          const dt = el('dt', '', label);
          const dd = el('dd');
          const min = el('span', 'mineral', '—');
          const gas = el('span', 'gas', '—');
          dd.append(min, el('span', 'muted', ' / '), gas);
          item.append(dt, dd);
          list.append(item);
          return { min, gas };
        };
        const bank = makePair('Bank');
        const income = makePair('Income / min');
        const workers = row('Workers');
        const supply = row('Supply');
        card.append(heading, list);
        grid.append(card);
        return { bank, income, workers, supply };
      });
      container.replaceChildren(grid);
      dockEconomyView = { key, cards };
    }
    data.players.forEach((player, index) => {
      const s = player.stats;
      const card = dockEconomyView.cards[index];
      setText(card.bank.min, `${fmt(s?.minerals)} M`);
      setText(card.bank.gas, `${fmt(s?.vespene)} V`);
      setText(card.income.min, `${fmt(s?.mineral_income)} M`);
      setText(card.income.gas, `${fmt(s?.vespene_income)} V`);
      setText(card.workers, fmt(s?.workers));
      setText(card.supply, `${fmt(s?.supply_used)} / ${fmt(s?.supply_cap)}`);
    });
  }

  function renderDock() {
    if (
      !dockVisible ||
      (!isDrawerMode() && dockCollapsed) ||
      !latestDockState
    ) {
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
    } else if (dockMode === 'inventory') {
      changedActivity('dock-inventory', key, activity?.inventory, () =>
        renderInventory(panels, sessionId, $('#dock-inventory'), {
          interactive: false,
        }),
      );
    } else {
      const econKey = panels
        ? [
            sessionId,
            panels.error,
            panels.players.map((p) => [p.id, p.name, p.stats?.sample_loop]),
          ]
        : null;
      changed('dock-economy', econKey, () =>
        renderDockEconomy(panels, sessionId, $('#dock-economy')),
      );
    }
  }

  function render(state) {
    const replay = state.replay;
    const panels = state.panels;
    const sourceLabel = state.clip_mode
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
        doc.title = `${replay.map_name || 'SC2 Replay'} · Remote viewer`;
      } else {
        doc.title = 'SC2 Replay';
        $('#map-title').textContent = 'SC2 replay';
        $('#replay-description').textContent = 'Replay details unavailable.';
        $('#duration').textContent = '—';
        $('#info-duration').textContent = '—';
        $('#build-label').textContent = '—';
        $('#replay-file').textContent = '—';
      }
      $('#source-label').textContent = sourceLabel;
    }
    setText(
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
    latestSessionId = state.session_id;
    const activity = panels?.activity;
    const knownJobs =
      activity?.production.reduce((n, group) => n + group.count, 0) || 0;
    setText(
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
      () =>
        renderInventory(panels, state.session_id, $('#inventory-content'), {
          interactive: true,
        }),
    );
    latestDockState = state;
    renderDock();
  }

  function layout() {
    const expanded = isExpanded();
    if (!expanded || wide.matches) {
      dockDrawerOpen = false;
    }
    const drawerMode = !wide.matches && expanded && dockDrawerOpen;
    dockVisible = (wide.matches && expanded) || drawerMode;
    const dock = $('#match-dock');
    dock.hidden = !dockVisible;
    dock.dataset.drawer = drawerMode ? 'open' : 'off';
    $('#match-dock-content').hidden = drawerMode ? false : dockCollapsed;
    renderDock();
    view()?.invalidateLayout?.();
  }

  function setDockOpen(open) {
    dockDrawerOpen = Boolean(open) && !wide.matches && isExpanded();
    layout();
    return dockDrawerOpen;
  }

  for (const mode of ['production', 'inventory', 'economy']) {
    $(`#dock-show-${mode}`).onclick = () => {
      if (dockMode === mode) {
        return;
      }
      dockMode = mode;
      for (const name of ['production', 'inventory', 'economy']) {
        $(`#dock-show-${name}`).setAttribute(
          'aria-pressed',
          String(name === mode),
        );
        $(`#dock-${name}`).hidden = name !== mode;
      }
      $('#dock-caption').textContent =
        mode === 'production'
          ? 'Active jobs · reported progress'
          : mode === 'inventory'
            ? 'Observed types · ready / pending jobs'
            : 'Resource bank, income, workers & supply';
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
    view()?.invalidateLayout?.();
  };

  wide.addEventListener('change', layout);
  layout();
  return {
    render,
    time,
    layout,
    setDockOpen,
    isDockOpen: isDrawerMode,
  };
}
