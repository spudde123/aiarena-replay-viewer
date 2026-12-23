import { sameFlags } from './scene-math.js';

/* A cooldown-rise hint, not a shot counter, target resolver or hit reconstruction. */
export const PULSE_MS = 220;
const cooldown = (row) =>
  Number.isFinite(row?.[11]) && row[11] >= 0 ? row[11] : null;
const compatible = (a, b) =>
  a &&
  b &&
  a[1] === b[1] &&
  a[2] === b[2] &&
  sameFlags(a[10], b[10]) &&
  Math.hypot(a[3] - b[3], a[4] - b[4], a[5] - b[5]) <= 8;

export class FiringPulses {
  constructor() {
    this.reset();
  }
  reset() {
    this.last = null;
    this.rows = new Map();
    this.pulses = new Map();
  }
  strength(tag, now) {
    const at = this.pulses.get(tag);
    return at === undefined
      ? 0
      : Math.max(0, Math.min(1, 1 - (now - at) / PULSE_MS));
  }
  update(packet, now, rangedTypes, players) {
    for (const [tag, at] of this.pulses) {
      if (now - at >= PULSE_MS) {
        this.pulses.delete(tag);
      }
    }
    const last = this.last;
    const state = packet.state;
    const modeChanged =
      last && (last.paused !== state.paused || last.speed !== state.speed);
    if (
      last &&
      last.session === packet.session_id &&
      last.frame === packet.frame_id &&
      last.loop === packet.game_loop &&
      !modeChanged
    ) {
      return;
    }
    const rows = new Map(packet.units.map((r) => [r[0], r]));
    const received = packet.received ?? now;
    const gap = last ? received - last.received : Infinity;
    const loops = last ? packet.game_loop - last.loop : 0;
    const continuous =
      last &&
      last.session === packet.session_id &&
      !modeChanged &&
      packet.frame_id > last.frame &&
      loops > 0 &&
      loops <= 64 &&
      gap > 0 &&
      gap <= 250;
    if (!continuous) {
      this.pulses.clear();
    } else {
      for (const tag of this.pulses.keys()) {
        if (!compatible(this.rows.get(tag), rows.get(tag))) {
          this.pulses.delete(tag);
        }
      }
      for (const row of rows.values()) {
        if (!players.has(row[2]) || !rangedTypes.has(row[1]) || row[8] === 0) {
          continue;
        }
        const prior = this.rows.get(row[0]);
        if (!compatible(prior, row)) {
          continue;
        }
        const before = cooldown(prior);
        const after = cooldown(row);
        if (before !== null && after !== null && after > before + 0.05) {
          this.pulses.set(row[0], now);
        }
      }
    }
    this.rows = rows;
    this.last = {
      session: packet.session_id,
      frame: packet.frame_id,
      loop: packet.game_loop,
      received,
      paused: state.paused,
      speed: state.speed,
    };
  }
}
