/* Read-only roster and capture-paired unit popup. No SC2 unit commands. */
(() => {
  const $ = (selector) => document.querySelector(selector);
  const number = new Intl.NumberFormat('en', { maximumFractionDigits: 1 });
  const fmt = (value) => (value == null ? '—' : number.format(value));
  const pretty = (name) =>
    name
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/([a-zA-Z])([0-9])/g, '$1 $2')
      .replace(/\b(\w+)(?:\s+\1)+\b/gi, '$1');
  const el = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) {
      element.className = className;
    }
    if (text !== undefined) {
      element.textContent = text;
    }
    return element;
  };
  let state = null;
  let canControl = false;
  let ownerKey = '';
  let detailKey = '';
  let typeId = null;
  let page = 0;
  let pages = 1;
  let pending = null;
  let generation = 0;
  let searchTimer = null;
  const owner = (id) =>
    state?.replay?.participants.find((p) => p.id === id)?.name ||
    `Player ${id}`;
  const emit = (type, tag) =>
    document.dispatchEvent(
      new CustomEvent('inspect-command', { detail: { type, tag } }),
    );
  const active = () => !$('#panel-units').hidden;
  function controls() {
    const inspection = state?.inspection;
    const unit = inspection?.unit;
    $('#selection-focus').disabled = !canControl || !unit?.can_focus;
    $('#unit-clear').disabled = !canControl || !inspection?.selected_tag;
    $('#selection-status').hidden = !inspection?.selected_tag;
    $('#selection-summary').textContent = !unit
      ? `Selected #${inspection?.selected_tag} · ${inspection?.status === 'not_reported' ? 'not currently visible' : inspection?.error || 'unavailable'}`
      : `${pretty(unit.name)} · ${owner(unit.player_id)} · #${unit.tag}`;
    $('#selection-clear').disabled = $('#unit-clear').disabled;
    document.querySelectorAll('.unit-choice').forEach((button) => {
      button.disabled =
        !canControl || state?.inspection?.status === 'unavailable';
      button.setAttribute(
        'aria-pressed',
        String(button.dataset.tag === inspection?.selected_tag),
      );
    });
  }
  function coordinate(point) {
    return point
      ? `${fmt(point.x)}, ${fmt(point.y)}${point.z == null ? '' : `, ${fmt(point.z)}`}`
      : 'Not reported';
  }
  function facts(entries) {
    const list = el('dl', 'unit-facts');
    entries.forEach(([name, value]) => {
      const row = el('div');
      row.append(el('dt', '', name), el('dd', '', value));
      list.append(row);
    });
    return list;
  }
  function meter(label, value, maximum, kind) {
    const wrapper = el('div', `vital ${kind}`);
    const text = el('div', 'vital-label');
    text.append(
      el('span', '', label),
      el('strong', '', `${fmt(value)} / ${fmt(maximum)}`),
    );
    wrapper.append(text);
    if (value != null && maximum != null && maximum > 0) {
      const bar = el('progress');
      bar.max = maximum;
      bar.value = Math.min(maximum, Math.max(0, value));
      bar.setAttribute(
        'aria-label',
        `${label}: ${fmt(value)} of ${fmt(maximum)}`,
      );
      wrapper.append(bar);
    }
    return wrapper;
  }
  function detail() {
    const inspection = state?.inspection;
    const unit = inspection?.unit;
    const key = JSON.stringify([
      inspection?.status,
      inspection?.selected_tag,
      inspection?.error,
      unit,
    ]);
    controls();
    if (key === detailKey) {
      return;
    }
    detailKey = key;
    const container = $('#unit-detail');
    const sameTag =
      container.dataset.session === state?.session_id &&
      container.dataset.tag === inspection?.selected_tag;
    container.dataset.tag = inspection?.selected_tag || '';
    container.dataset.session = state?.session_id || '';
    if (!unit) {
      $('#unit-selected-title').textContent = inspection?.selected_tag
        ? `Tag ${inspection.selected_tag}`
        : 'No unit selected';
      container.replaceChildren(
        el(
          'p',
          'empty-state',
          inspection?.status === 'not_reported'
            ? 'Unit is not currently visible (may be hidden, in a transport, or destroyed).'
            : inspection?.status === 'unavailable'
              ? inspection.error
              : 'Choose a unit from the roster, or open a type from Inventory.',
        ),
      );
      return;
    }
    $('#unit-selected-title').textContent =
      `${pretty(unit.name)} · ${owner(unit.player_id)}`;
    const identity = el(
      'p',
      'unit-tag',
      `Tag ${unit.tag} · type ${unit.type_id}`,
    );
    const vitals = el('div', 'vitals');
    vitals.append(
      meter('Health', unit.vitals.health, unit.vitals.health_max, 'health'),
    );
    for (const [label, key, kind] of [
      ['Shields', 'shield', 'shields'],
      ['Energy', 'energy', 'energy'],
    ]) {
      if (unit.vitals[key] !== 0 || unit.vitals[`${key}_max`] !== 0) {
        vitals.append(
          meter(label, unit.vitals[key], unit.vitals[`${key}_max`], kind),
        );
      }
    }
    const flags = [
      unit.loaded && 'Loaded passenger',
      unit.flying && 'Flying',
      unit.burrowed && 'Burrowed',
      unit.hallucination && 'Hallucination',
    ]
      .filter(Boolean)
      .join(' · ');
    const rows = [
      [
        'Class',
        unit.is_structure == null
          ? 'Unclassified'
          : unit.is_structure
            ? 'Structure'
            : 'Unit',
      ],
      ['State', flags || 'None'],
      ['World position', coordinate(unit.position)],
      [
        'Construction',
        unit.build_progress == null
          ? 'Not reported'
          : unit.build_progress >= 1
            ? 'Complete'
            : `${fmt(unit.build_progress * 100)}% reported`,
      ],
      [
        'Upgrades · attack / armor / shields',
        `${fmt(unit.upgrades.attack)} / ${fmt(unit.upgrades.armor)} / ${fmt(unit.upgrades.shield)}`,
      ],
      [
        'Harvesters · assigned / ideal',
        `${fmt(unit.assigned_harvesters)} / ${fmt(unit.ideal_harvesters)}`,
      ],
      [
        'Cargo · used / capacity',
        `${fmt(unit.cargo_taken)} / ${fmt(unit.cargo_max)}`,
      ],
    ];
    if (unit.container_tag) {
      rows.push(['Transport tag', unit.container_tag]);
    }
    const heading = el('h4', 'unit-section-title', 'Reported orders');
    const orders = el('ol', 'unit-orders');
    if (unit.orders === null) {
      orders.append(
        el('li', 'subtle', 'Unavailable while inside a transport.'),
      );
    } else if (!unit.orders.length) {
      orders.append(el('li', 'subtle', 'No active orders.'));
    } else {
      unit.orders.forEach((order, index) => {
        const row = el('li');
        const title = el('strong', '', `${index + 1}. ${pretty(order.name)}`);
        row.append(
          title,
          el(
            'p',
            'subtle',
            `Ability ${order.ability_id} · ${order.progress == null ? 'progress not reported' : order.progress === 0 ? '0% (queued or progress not reported)' : `${fmt(order.progress * 100)}% reported`}`,
          ),
        );
        if (order.product) {
          row.append(
            el(
              'p',
              'subtle',
              `Product: ${pretty(order.product.name)} · ${order.product.kind}`,
            ),
          );
        }
        if (order.target_tag) {
          row.append(
            el(
              'p',
              'order-target',
              `${order.target_name ? pretty(order.target_name) : 'Unobserved target'} · tag ${order.target_tag}`,
            ),
          );
        }
        if (order.target_position) {
          row.append(
            el(
              'p',
              'order-target',
              `Target position: ${coordinate(order.target_position)}`,
            ),
          );
        }
        orders.append(row);
      });
    }
    let live = sameTag && container.querySelector('.unit-live');
    let more = sameTag && container.querySelector('.unit-more');
    let fields = sameTag && container.querySelector('.unit-more-facts');
    let extra = sameTag && container.querySelector('.unit-extra');
    if (!live || !more || !fields || !extra) {
      live = el('div', 'unit-live');
      more = el('details', 'unit-more');
      fields = el('div', 'unit-more-facts');
      extra = el('div', 'unit-extra');
      more.append(el('summary', '', 'Position, upgrades & cargo'), fields);
      container.replaceChildren(live, more, extra);
    }
    // Never detach the details/summary for this selection: a live capture can
    // arrive between pointer-down/up, or while the summary has keyboard focus.
    live.replaceChildren(identity, vitals, heading, orders);
    fields.replaceChildren(facts(rows));
    extra.replaceChildren();
    if (unit.omitted_orders) {
      extra.append(
        el(
          'p',
          'activity-warning',
          `${unit.omitted_orders} further orders omitted (limit 16).`,
        ),
      );
    }
    if (unit.passengers.length) {
      extra.append(
        el('h4', 'unit-section-title', 'Reported passenger tags'),
        el('p', 'unit-tag', unit.passengers.join(' · ')),
      );
    }
    if (unit.omitted_passengers) {
      extra.append(
        el(
          'p',
          'subtle',
          `${unit.omitted_passengers} further passenger tags omitted.`,
        ),
      );
    }
    if (unit.loaded) {
      extra.append(
        el(
          'p',
          'sample-note',
          'Inside a transport: only vitals are shown. Focus centers on the transport.',
        ),
      );
    }
    if (!sameTag) {
      container.scrollTop = 0;
    }
  }
  function renderRoster(data) {
    page = data.page;
    pages = data.pages;
    const list = $('#unit-roster');
    const top = list.scrollTop;
    const focused =
      document.activeElement?.closest('.unit-choice')?.dataset.tag;
    const keys = data.items.map((unit) => unit.tag).join(',');
    const stable = data.items.length > 0 && list.dataset.keys === keys;
    const existing = new Map(
      [...list.querySelectorAll('.unit-choice')].map((button) => [
        button.dataset.tag,
        button,
      ]),
    );
    const rows = data.items.map((unit) => {
      const li = el('li');
      const button = stable
        ? existing.get(unit.tag)
        : el('button', 'unit-choice');
      button.dataset.tag = unit.tag;
      button.setAttribute(
        'aria-label',
        `Inspect ${unit.name}, ${owner(unit.player_id)}, tag ${unit.tag}`,
      );
      const name = el('span', 'unit-choice-name', pretty(unit.name));
      const meta = el(
        'span',
        'unit-choice-meta',
        `${owner(unit.player_id)} · #${unit.tag}${unit.loaded ? ' · Loaded' : ''}`,
      );
      const hp = el(
        'span',
        'unit-choice-health',
        `${fmt(unit.health)} / ${fmt(unit.health_max)} HP`,
      );
      // Keep the button node stable while vitals/types change, so streaming
      // refreshes don't break an in-progress pointer click or keyboard focus.
      button.replaceChildren(name, hp, meta);
      button.onclick = () => emit('select', unit.tag);
      if (!stable) {
        li.append(button);
      }
      return li;
    });
    if (!rows.length) {
      rows.push(
        el(
          'li',
          'empty-state',
          data.available
            ? 'No currently reported units match these filters.'
            : data.error || 'Unit inspection is unavailable.',
        ),
      );
    }
    if (!stable) {
      list.replaceChildren(...rows);
    }
    list.dataset.keys = keys;
    if (!stable) {
      list.scrollTop = top;
    }
    const again = [...list.querySelectorAll('.unit-choice')].find(
      (button) => button.dataset.tag === focused,
    );
    if (focused && document.activeElement !== again) {
      (again || list).focus({ preventScroll: true });
    }
    $('#unit-roster-status').textContent = data.available
      ? `${data.total} units · loop ${fmt(data.game_loop)}${data.omitted_units ? ` · ${data.omitted_units} omitted by limit` : ''}`
      : data.error || 'Roster unavailable';
    $('#unit-page').textContent = data.available
      ? `Page ${page + 1} / ${pages}`
      : 'Unavailable';
    $('#unit-prev').disabled = page === 0;
    $('#unit-next').disabled = page + 1 >= pages;
    controls();
  }
  async function refresh() {
    if (!active() || pending || !state) {
      return;
    }
    const ownGeneration = generation;
    const ownSession = state.session_id;
    const controller = new AbortController();
    pending = controller;
    const timeout = setTimeout(() => controller.abort(), 5000);
    const query = new URLSearchParams({ page: String(page) });
    if ($('#unit-player').value) {
      query.set('player', $('#unit-player').value);
    }
    if (typeId !== null) {
      query.set('type', String(typeId));
    }
    const search = $('#unit-search').value.trim();
    if (search) {
      query.set('search', search);
    }
    try {
      const response = window.ClipPlayer
        ? { ok: true, json: async () => window.ClipPlayer.roster(query) }
        : await fetch(`/units?${query}`, {
            cache: 'no-store',
            signal: controller.signal,
          });
      if (!response.ok) {
        throw new Error(await response.text());
      }
      const data = await response.json();
      if (ownGeneration !== generation || data.session_id !== ownSession) {
        return;
      }
      renderRoster(data);
    } catch (error) {
      if (ownGeneration === generation) {
        $('#unit-roster-status').textContent =
          `Could not refresh roster: ${String(error)}`;
        // Old list entries are not selectable after a failed refresh.
        $('#unit-roster').replaceChildren(
          el('li', 'empty-state', 'Roster unavailable. Retry Refresh.'),
        );
        $('#unit-roster').dataset.keys = '';
      }
    } finally {
      clearTimeout(timeout);
      if (pending === controller) {
        pending = null;
      }
    }
  }
  function invalidate() {
    generation++;
    if (pending) {
      pending.abort();
    }
    pending = null;
    page = 0;
    refresh();
  }
  function update(value, connected) {
    const changedSession = state?.session_id !== value.session_id;
    state = value;
    canControl = connected;
    const people = value.replay?.participants || [];
    const key = JSON.stringify(people);
    if (key !== ownerKey) {
      ownerKey = key;
      const selected = $('#unit-player').value;
      $('#unit-player').replaceChildren(el('option', '', 'All players'));
      $('#unit-player').firstElementChild.value = '';
      people.forEach((player) => {
        const option = el('option', '', player.name);
        option.value = String(player.id);
        $('#unit-player').append(option);
      });
      $('#unit-player').value = people.some((p) => String(p.id) === selected)
        ? selected
        : '';
    }
    if (changedSession) {
      detailKey = '';
      typeId = null;
      $('#unit-type-scope').hidden = true;
      $('#unit-roster').replaceChildren();
      $('#unit-roster').dataset.keys = '';
      invalidate();
    }
    detail();
  }
  $('#unit-player').onchange = invalidate;
  $('#unit-search').oninput = () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(invalidate, 200);
  };
  $('#unit-refresh').onclick = () => {
    generation++;
    if (pending) {
      pending.abort();
    }
    pending = null;
    refresh();
  };
  $('#unit-prev').onclick = () => {
    if (page > 0) {
      page--;
      generation++;
      if (pending) {
        pending.abort();
      }
      pending = null;
      refresh();
    }
  };
  $('#unit-next').onclick = () => {
    if (page + 1 < pages) {
      page++;
      generation++;
      if (pending) {
        pending.abort();
      }
      pending = null;
      refresh();
    }
  };
  $('#unit-type-clear').onclick = () => {
    typeId = null;
    $('#unit-type-scope').hidden = true;
    invalidate();
  };
  $('#unit-clear').onclick = $('#selection-clear').onclick = () =>
    emit('select', null);
  $('#selection-focus').onclick = () => {
    if (state?.inspection?.selected_tag) {
      emit('focus', state.inspection.selected_tag);
    }
  };
  document.addEventListener('inspect-type', (event) => {
    typeId = event.detail.type_id;
    $('#unit-player').value = String(event.detail.player_id);
    $('#unit-search').value = '';
    $('#unit-type-label').textContent =
      `${owner(event.detail.player_id)} · ${pretty(event.detail.name)} · type ${typeId}`;
    $('#unit-type-scope').hidden = false;
    invalidate();
    document.dispatchEvent(new CustomEvent('viewer-tab', { detail: 'units' }));
  });
  document.addEventListener('viewer-tab-changed', refresh);
  setInterval(refresh, 1000);
  window.UnitInspector = {
    update,
    disconnected: () => {
      canControl = false;
      controls();
      $('#unit-popup').hidden = true;
    },
  };
})();
