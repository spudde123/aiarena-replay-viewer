# Replay control protocol

One application process owns one shared replay. Only its replay task performs
SC2 I/O and cleanup; browsers control playback, not SC2 units or cameras. HTTP
handlers never query SC2.

## HTTP routes

| Route | Purpose |
| --- | --- |
| `GET /` | Lobby for `arena` / `local DIR`; viewer for single-file / demo |
| `GET /watch?match=<id>` | Viewer for the requested active replay |
| `GET /lobby/status` | Queue/catalog, active replay, joinability, history and viewer count; `enabled:false` outside lobby modes |
| `POST /lobby/queue` | Admit a replay: JSON `{"match_id":"…"}` |
| `POST /lobby/refresh` | Local-folder mode: rescan the directory (JSON `{}`); returns lobby status |
| `GET /status` | Current replay snapshot; an idle lobby has none |
| `GET /terrain.json` | Immutable per-session terrain bootstrap, or 404 |
| `GET /units` | Paginated latest-capture roster |
| `/control`, `/scene` | Control and read-only scene WebSockets |
| `POST /clips` | Controller saves a clip (see [Clips](#clips)) |
| `GET /clips/<id>`, `/clips/<id>/data` | Clip player page and its gzip package |

Status, roster, terrain and clip data are not cached. Static assets are
whitelisted; HTML/JS/CSS revalidate and JS/CSS URLs carry content hashes. With
`--public-origin`, pages get canonical/Open Graph URLs without query strings.

POST bodies must be JSON (415 otherwise). Origin headers, when present on
WebSockets and POSTs, must match `--public-origin` or the request's scheme/host.
These checks and anonymous connection tokens are not account authentication.

## Lobby

Status contains `phase` (`idle|loading|playing|closing|error`), nullable `active`,
`joinable`, `queue` (ID strings), `capacity:5`, `viewers` and up to ten `history`
entries. All of it is in memory and resets on restart.

- **Admission** is atomic. Duplicates or a full queue (five waiting, not counting
  the active replay) return 400; nothing replaces the active replay. Success is
  `{"status":"queued","match_id":"…"}`, not a promise that startup will succeed.
  The worker prepares and starts replays one at a time (120s / 180s timeouts).
- **AI Arena** IDs are canonical positive Int32 strings. Cached replays are used
  before the API; downloads are capped at 64 MiB and validated before committing.
  Above the cache threshold (`--replay-cache-mb`, default 200), a new download
  prunes up to ten lowest-numbered IDs. This is not LRU or a hard quota.
- **Local folder** mode adds `source:"local"`, the full catalog
  `replays:[{"id":"…","name":"…"}]` (top-level `.SC2Replay` files, newest mtime
  first), and `replay_names` (last-known names for removed files still referenced
  in active/queue/history). Requests use catalog IDs, never paths. Refresh
  rescans atomically without touching playback or the queue; errors keep the old
  list.
- **Admin words** (Arena only): submitting `SECRET_WORD` as the match ID clears
  the queue (`{"status":"cleared","count":N}`). The optional, distinct
  `END_MATCH_SECRET_WORD` ends the playing replay (`{"status":"ending",…}`); it
  cannot cancel a startup. Never put secrets in URLs or public state.
- **History** entries have `status` `finished`, `stopped` or `error`; stops add
  `reason:"admin"|"duration_limit"`. If cleanup itself fails, the lobby halts in
  `phase:"error"` for operator intervention.

At completion viewers receive `{"type":"match_end"}`, then close code **4001**,
and return to `/?finished=1`. Each match needs an explicit join and has a fresh
session ID. Shutdown uses close code 1001. Single-file/demo keep the final capture.

## Connections and roles

1. Open `/control`. Hello is `{"type":"hello","token":"…","state":{…}}`. The
   first viewer is the controller; others spectate.
2. Fetch `/terrain.json`, open `/scene` and send `{"token":"<hello token>"}`
   within five seconds. The token is never a URL parameter. One scene stream per
   viewer; any later message closes it.
3. `/control` sends state at roughly 5 Hz plus command results. `/scene` sends at
   most 15 packets/s, each with capture-paired state. Display that paired state
   with the geometry, not newer control-stream metadata.

When the controller disconnects, control passes to the oldest remaining viewer.
Closing control closes its scene stream; selection resets on reconnect. Slow
viewers get bounded queues and skip intermediate captures.

## Commands

Send JSON with a unique `id` of 1–80 ASCII letters, digits, `_` or `-`:

```json
{"id":"pause1","type":"pause","paused":true}
{"id":"speed1","type":"speed","speed":4}
{"id":"step1","type":"step"}
{"id":"end1","type":"end"}
{"id":"pick1","type":"select","tag":"9007199254740993"}
{"id":"clear1","type":"select","tag":null}
```

Extra fields and non-finite or boolean numbers are rejected. Speeds are
`0.25,0.5,1,2,4,8,16` (1× is 22.4 game loops/s; each tick advances at most 16
game loops, so high speeds scale with `--fps`). Pause, speed, step and end are
controller-only; step requires pause; end is lobby-only and stops the replay for
everyone. Select is per-viewer metadata, not an SC2 action: tags are canonical
uint64 decimal strings in the current detail set, and null clears. Camera and
focus are browser-local.

Results are `{"type":"result","id":"…","status":"applied|error","game_loop":123,
"frame_id":42,"error":"…"}`; errors may omit capture IDs. Applied does not imply
a new capture.

By default a pause resumes at 1× after 120s, and playback ends 3600 wall-clock
seconds after readiness (`--pause-timeout-seconds`, `--max-match-seconds`).
Repeated pauses, speed changes or steps do not reset these deadlines.

## Snapshots, roster and inspection

Snapshots include `session_id`, `state`, `error`, `end_reason`, `source`
(`sc2|demo`), `scene_available`, `scene_error`, `paused`, `speed`, `frame_id`,
`game_loop`, `replay`, `panels`, `inspection`, `is_controller` and `lobby`. `/status` has no
viewer, so its `inspection` never has a selection.

`replay` has filename/map/build/duration/participants. `panels` pairs tracker
statistics/chat and runtime production/inventory with the capture ID/loop.
Missing data stays unavailable, never a fabricated zero.

`GET /units` accepts only `player`, `type`, `search` and `page`. Search ignores
name separators and supports exact `#tag`. It reads the latest capture, not the
presented one.

Inspection has `selected_tag`, a status (`none|reported|not_reported|unavailable`),
capture identity and nullable `unit`. Units missing from a capture are not
presumed dead; loaded passengers have no pose or orders of their own.

## Terrain bootstrap

`GET /terrain.json` returns `session_id`, height/pathing/placement grids, playable
bounds, type labels, footprint hints, `ranged_types`, perspective and
`creep_source` (`feature_minimap|raw|synthetic`). Pathing/placement are initial
map data, not current collision masks.

Grids are `{width,height,encoding:"u8-base64",origin:"bottom_left",data}`:
row-major unsigned bytes, 1..1024 per side. Height is `z = -16 + 32 * value / 255`.
SC2 `(x east, y north, z up)` maps to Three.js `(x, z, -y)`.

## Scene packets

Each packet has `type:"scene"`, `session_id`, per-stream `sequence`, `frame_id`,
`game_loop`, capture-paired `state` and full `units` rows (not deltas):

```text
[tag_string, type_id, owner_id, x, y, z, radius, facing_or_null,
 health_fraction_or_null, build_fraction_or_null, flags, weapon_cooldown_or_null]
```

Tags are exact decimal strings. Numbers round to three decimals (facing to four);
cooldown is remaining game loops, not an attack event.

| Flag bit | Meaning |
| --- | --- |
| 1 | Flying |
| 2 | Burrowed |
| 4 | Structure |
| 8 / 16 | Mineral / gas |
| 32 | Pass-through structure state hint |
| 64 | Lowered depot, active/unknown |
| 128 | Uprooted crawler |
| 256 | Creep tumor |
| 512 | Unbuildable/pathable ground detail |

Flags guide art; they are not a passability solver. Rows cover visible non-blip
units including neutral props; loaded passengers are not rows. `omitted_units`
counts records beyond the 8192 scene limit; only the first 2048 records are
inspectable.

`visibility` / `creep` carry a grid on the first packet or when it changes,
otherwise null; `*_available` distinguishes unchanged from unavailable.

## Clips

The replay task keeps about 40 game-seconds of capture history. The controller
posts `{"token","frame_id","seconds","camera"}` to `/clips`, with `seconds` 10, 15
or 30 and `frame_id` the presented capture; the 201 reply includes `id` and `url`.
Saving never queries SC2. Clip creation is rate-limited.

Packages are version-1 gzip JSON: terrain once, then capture-paired panels,
scene rows, changed surface grids and available inspection records. A small
`.metadata.json` sidecar supplies sharing previews.

`/clips/<id>/data` needs no authentication; links are unlisted, not private. The
clip player opens no WebSockets and never requests live rosters or terrain. The
server keeps the newest 50 clips.
