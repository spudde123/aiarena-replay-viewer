# Replay VOD protocol

One application process runs at most one headless StarCraft II baker at a time.
Only the active bake task performs SC2 I/O and cleanup; HTTP handlers never
query SC2. Once a replay is baked into immutable compressed chunks, SC2 exits
and any number of viewers can watch, scrub, and inspect cached matches
concurrently.

## HTTP routes

| Route | Purpose |
| --- | --- |
| `GET /` | Match library & baker lobby (`arena` / `local DIR`); direct viewer (`local FILE` / `demo`) |
| `GET /watch/<timeline_id>` | Viewer page for a baked or currently-baking match timeline (`?embed=1` hides site chrome) |
| `GET /embed/<match_id>` | Arena lobby only: redirects (`302`) cached matches to `/watch/<tid>?embed=1`, or queues and polls until ready |
| `GET /lobby/status` | Bake queue, active bake progress, cached timeline library, and local catalog; `enabled:false` outside lobby modes |
| `POST /lobby/queue` | Request a match: JSON `{"match_id":"…"}` (returns `ready` immediately on cache hit, or queues a bake) |
| `POST /lobby/refresh` | Local-folder mode: rescan the directory (JSON `{}`); returns lobby status |
| `GET /status` | Current server mode, default timeline ID, and cached timeline summary |
| `GET /timelines/<id>/manifest` | Current bake status (`starting\|baking\|ready\|error`), buffered loops, and chunk index |
| `GET /timelines/<id>/bootstrap` | Immutable gzip JSON containing `terrain` and full `replay` tracker data |
| `GET /timelines/<id>/chunks/<n>` | Immutable gzip binary chunk (`SC2C` v2, ~15 game-seconds of columnar delta captures) |
| `POST /clips` | Slice a 10, 15, or 30s highlight clip from a baked timeline |
| `GET /clips/<id>`, `/clips/<id>/data` | Standalone clip player page and its gzip package |

Status, lobby status, manifests, and clip data are not cached (`no-store`).
Bootstrap and chunk endpoints are immutable (`Cache-Control: public, max-age=31536000, immutable`)
with `Content-Encoding: gzip`. Static assets are whitelisted; HTML/JS/CSS
revalidate and JS/CSS URLs carry content hashes. With `--public-origin`, pages
get canonical/Open Graph URLs without query strings.

POST bodies must be JSON (415 otherwise). Origin headers, when present on POSTs,
must match `--public-origin` or the request's scheme/host.

For iframe embedding, pass one or more `--embed-origin` flags to populate the
`Content-Security-Policy` `frame-ancestors` directive (which defaults to `'none'`).
Adding `?embed=1` to `/watch/<timeline_id>` (or `/`) hides the top navigation
chrome. In `arena` mode, `GET /embed/<match_id>` provides a single iframe entry
point: cached timelines immediately `302` redirect to `/watch/<tid>?embed=1`,
while unbaked matches are queued and served a lightweight waiting page
(`embed.js`) that polls `/lobby/status` and redirects once baking begins.

The embedded page fills its frame: the map takes the space the controls leave, so
playback and the timeline stay visible without scrolling from about 320×360 up.
Frames up to 1200 px wide show a slim player strip under the map, and those up to
900 px drop the theater button and game loop. Analysis and, in short frames, clip
creation are reached by scrolling.

## Embedded playback control (version 1)

The framed `/watch/<timeline_id>?embed=1` page accepts `postMessage` from its
**direct parent** at a configured `--embed-origin`. Only literal HTTP(S) origins
can control it; the waiting page, standalone viewer, and clips do not listen.
Playback changes affect only the addressed iframe. This protocol doesn't change
anything on the replay server or start a bake.

Send requests to the iframe's `contentWindow` with the exact **viewer** origin as
`targetOrigin` (not `"*"`). The reply is sent to the exact requesting origin.
The parent should check `event.origin`, `event.source` and the envelope before
accepting a reply. Use a new request ID when retrying, and discard pending
requests when changing or reloading the iframe.

```json
{"channel":"sc2-replay-control","version":1,"kind":"request","id":"probe-1","command":"get_state"}
```

- `get_state` doubles as the readiness check. Retry it after iframe load, with
  a deadline: the embed waiting page does not answer, and the watch page returns
  `not_ready` until it has drawn a capture. `match_id` is the Arena match ID as
  a string (or `null` for non-Arena timelines). `state.commands` lists the
  control commands supported by this viewer build.
- `seek_and_pause` also takes `timeline_id` from `get_state` and an integer `loop`
  in StarCraft II game loops (22.4 per game-second). It succeeds only once the
  paused capture is displayed. `game_loop` is the actual displayed capture; it
  may precede `loop` because replay captures are discrete. The requested loop
  must be in the buffered range; incomplete bakes do not silently clamp it.
- `set_paused` takes `timeline_id` and boolean `paused`, and waits until a
  capture with that `paused` value is presented (or returns `not_presented`).
- `step` takes `timeline_id` and `delta` (`1` or `-1`), pauses playback, steps
  by one capture across chunks if needed, and waits until the paused capture is
  presented.
- `focus_point` takes `timeline_id`, finite SC2 map coordinates `x` and `y`
  within terrain bounds, and either optional `zoom` (`0.35`–`20`) or optional
  `span` (`0`–`256` map cells to fit in view, with some margin, whatever the frame
  size), panning the camera to that spot without changing playback. Sending both
  `zoom` and `span` is an `invalid_arg`.
- `get_combat_bounds` is read-only (allowed while a seek is pending; it moves
  neither playback nor the camera). It takes `timeline_id` and integer
  `start_loop` and `end_loop` inside the buffered range, at most 672 loops (30
  game-seconds) apart, and attaches `bounds` to the reply; see below.
- `get_roster` is read-only (allowed while a seek is pending). It takes
  `timeline_id` and optional `search` (string, max 64 chars), `player`, `type`,
  and `page` (non-negative safe integers), and attaches a paginated `roster`
  object (40 items per page, exact decimal string tags) to the reply.
- `focus_unit` takes `timeline_id`, exact decimal string `tag` (1–20 digits),
  and optional boolean `select` (default `false`). It returns `unit_not_found`
  if the unit has no reported scene position in the displayed frame; it only
  updates the viewer selection when `select` is `true` and the unit was found.

```json
{"channel":"sc2-replay-control","version":1,"kind":"request","id":"jump-1","command":"seek_and_pause","timeline_id":"a101_s8_p0","loop":19}
{"channel":"sc2-replay-control","version":1,"kind":"result","id":"jump-1","ok":true,"state":{"timeline_id":"a101_s8_p0","match_id":"101","frame_id":3,"game_loop":16,"paused":true,"speed":1,"buffered_loops":160,"duration_loops":640,"bake_status":"baking","commands":["get_state","seek_and_pause","set_paused","step","focus_point","get_roster","focus_unit","get_combat_bounds"]},"error":null}
```

`bounds` says where units fought in that window, in SC2 map coordinates, or is
`null` when nothing was found. `center` is the middle of the `min`/`max` box and
`span` its longer side, so `center` and `span` can go straight to `focus_point`:

```json
{"bounds":{"start_loop":8000,"end_loop":8336,"center":{"x":76.5,"y":88},"min":{"x":69,"y":81},"max":{"x":84,"y":95},"span":15,"events":23}}
```

- Consecutive captures are compared. One event is counted each time an army unit
  has fewer health or shield points than in the capture before, and once for every
  unit, worker or structure that vanished and has a matching owner, type and time
  in the replay's reported `deaths`.
- Not counted: damage to workers and structures (Terran structures burn on their
  own), units that merely vanish (into gas structures or transports), and
  units that end by themselves, such as MULEs, larvae, broodlings and locusts.
- Only events within 15 cells of the busiest spot form the box, so simultaneous
  fights elsewhere on the map are left out.
- It is a framing aid, not a battle log. Self-inflicted losses such as Stimpack
  count, attacks on structures count only once something dies, and without
  reported deaths only damage is used.

IDs are 1–64 ASCII letters, digits, underscores, or hyphens. Invalid envelopes
and untrusted senders are ignored. An unsuccessful reply has `ok:false` and an
`error` code: `not_ready`, `unavailable`, `not_buffered`, `invalid_loop`,
`invalid_arg`, `invalid_point`, `invalid_tag`, `unit_not_found`,
`wrong_timeline`, `unsupported_command`, `busy` (another remote playback action
is pending), `superseded` (e.g. a manual transport action), or `not_presented`
(the renderer did not confirm the capture within five seconds of issuing it).
`state` is the most recently displayed playback state, or `null` if there is
none. While a seek is underway, normal playback controls remain available.

## Bake queue & persistent LRU library

Lobby status contains `phase` (`idle|loading|baking|closing|error`), nullable
`active`, `active_timeline_id`, `active_url` (once chunk 0 is written),
`progress` (`buffered_loops`, `duration_loops`, `chunks`), `queue` (ID strings),
`capacity:5`, up to ten `history` entries, and `timelines` (all ready and
currently-baking matches in the persistent cache).

- **Background baking:** The single baker worker runs SC2 headlessly with
  `realtime=False`, stepping by `--bake-step` game loops per capture (default
  `8`; valid `1, 2, 4, 8, 16`) and writing self-contained ~15s chunks to
  `<data-dir>/timelines/<timeline_id>/`. As soon as the replay finishes, SC2
  exits immediately and the baker advances to the next queued replay without
  interrupting anyone watching prior matches.
- **Persistent LRU cache:** Ready timelines persist across restarts up to
  `--timeline-cache-mb` (default `500` decimal MB). Least-recently-accessed
  timelines are evicted when a new bake exceeds the threshold. Incomplete
  `baking` directories left behind by a crash are deleted automatically on
  startup.
- **Cache-hit fast path:** Requesting a match ID that is already cached for the
  active `--bake-step` and `--player` returns `{"status":"ready","timeline_id":…,"url":"/watch/…"}`
  immediately without queueing SC2.
- **AI Arena:** Match IDs are canonical positive Int32 strings. Cached replays
  are used before the API; downloads are capped at 64 MiB and validated before
  committing. Above `--replay-cache-mb` (default `200`), a new download prunes
  up to ten lowest-numbered IDs.
- **Local folder:** Adds `source:"local"`, `replays:[{"id":"…","name":"…"}]`
  (top-level `.SC2Replay` files, newest mtime first), and `replay_names`
  (last-known names for removed files still referenced in queue/history).
  Timeline IDs hash filename, size, mtime, and file header so replaced files
  automatically re-bake.
- **Admin words (Arena only):** Submitting `SECRET_WORD` clears the waiting bake
  queue (`{"status":"cleared","count":N}`). The optional, distinct
  `END_MATCH_SECRET_WORD` cancels an active bake (`{"status":"ending",…}`).
- **Cleanup safety:** If owned SC2 cleanup fails, the lobby halts in
  `phase:"error"` for operator intervention rather than spawning a second engine.

## Bootstrap format

`GET /timelines/<id>/bootstrap` returns gzip JSON:

- `version`: `2`
- `timeline_id`, `source` (`sc2|demo`), `step`
- `terrain`: `session_id`, `heights`/`pathing`/`placement` (`u8-base64`),
  `playable` bounds, `types`, `footprints`, `ranged_types`, `perspective`,
  `creep_source` (`feature_minimap|raw|synthetic`), `height_scale`, `height_offset`
- `replay`: metadata (`filename`, `map_name`, `build`, `duration_loops`,
  `participants`) plus complete `timelines` (economy/losses samples), `deaths`,
  and `chat` so the browser evaluates analysis panels at any `game_loop` locally.

## Chunk format & scene rows

Each timeline chunk (`GET /timelines/<id>/chunks/<n>`, stored on disk as
`chunk-NNNN.bin.gz`) spans ~15 game-seconds (336 loops) and is self-contained
so seeking to any timestamp only fetches that chunk. It is served with
`Content-Type: application/octet-stream` and `Content-Encoding: gzip`
(`SC2C` v2 binary columnar format, 100% lossless at 3-decimal / 4-decimal
facing precision):

- **Header:** magic `SC2C`, format version `2`, flags (bit 0 enables spell metadata; otherwise zero), `chunk_index`,
  `start_loop`, `end_loop`, `num_frames`, `num_streams` (`26`), and 26 varint
  stream lengths followed by the concatenated streams.
- **Tables (`S0..S3`):** chunk-local interned UTF-8 strings, products,
  abilities, and delta-encoded uint64 unit tags (decoded via `BigInt` in JS so
  tags above `2^53` stay exact decimal strings).
- **Per-frame metadata (`S4`):** delta-encoded `frame_id` / `game_loop`,
  availability/change flags, optional effect replacement, optional `details_error`,
  and omission counts. With header bit 0, frame flag 64 replaces the full
  effect list (initially empty): unsigned varint count, then per position
  unsigned varint kind, signed varint owner and three signed milliscale
  varints (x, y, radius). Count zero clears the list; no replacement carries
  the previous list within that chunk.
- **Units (`S5..S16`):** field-level columnar diffs (`u_del`, `u_add`,
  `u_upd_id`, `u_upd_mask`, `u_dx`, `u_dy`, `u_dz`, `u_df`, `u_dhp`, `u_dbp`,
  `u_dcd`, `u_other`) with 2nd-order velocity deltas for `x`/`y` and linear
  signed deltas for `z`/facing/vitals/cooldowns.
- **Details (`S17..S23`):** field-level diffs with `player_id`, `type_id`, and
  `build_progress` synced from the live unit row when identical; inline
  order encoding (`S22`) keeps identical group orders contiguous for gzip and
  omits duplicate `target_name` / `target_position` when synced to a visible
  target unit.
- **Activity (`S24`):** compact binary production/inventory deltas (emitted
  only when changed, with full reset on availability transitions).
- **Creep (`S25`):** MSB-first 1-bit packed mask on first/changed appearance,
  with XOR byte diffs against the previous frame's mask thereafter.

Saved clips (`version: 2`) continue to embed a single `compact-v1` JSON chunk
sliced from the decoded binary timeline chunks. Each decoded frame and new
clip frame has `effects: [[kind, owner, x, y, radius], ...]`; missing in older
clips means no annotations. Kinds `6` (Scanner Sweep), `8` (Liberator
Defender Mode targeting), and `9` (Liberator Defender Mode active) use raw SC2
`EffectId` numbers; `135` is reserved for visible Force Field units, excluded
from normal unit rows and inspection. Zero radius means SC2 supplied no
positive radius, not a measured zero.

Unit rows have 12 elements:

```text
[tag_string, type_id, owner_id, x, y, z, radius, facing_or_null,
 health_fraction_or_null, build_fraction_or_null, flags, weapon_cooldown_or_null]
```

Tags are exact decimal strings. Numbers round to three decimals (facing to
four); cooldown is remaining game loops, not an attack event.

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
| 1024 | Reported cloaked |
| 2048 | Cloaked and reported detected |

Grids are `{width,height,encoding,origin:"bottom_left",data}` with
`encoding:"u8-base64"` (terrain height/pathing/placement and legacy clips) or
`encoding:"u1-base64"` (MSB-first 1-bit packed creep masks). SC2
`(x east, y north, z up)` maps to Three.js `(x, z, -y)`.

## Playback, inspection & clips

- Playback is 100% browser-local: play/pause (`Space`), speed `0.25×..16×`
  (`-`/`+`), prev/next capture (`,`/`.`), skip ±10s (`←`/`→`), and direct
  timeline scrubbing across all buffered chunks.
- Unit inspection and the Units roster filter the current capture's decoded
  `details` locally (supporting name search and exact `#tag`).
- `POST /clips` accepts `{"timeline_id","frame_id","seconds","camera"}` with
  `seconds` in `10, 15, 30`, slicing the baked chunks off the event loop and
  saving a self-contained version-2 compact gzip clip (one `compact-v1` JSON
  chunk sliced from the binary timeline chunks + trimmed replay tracker export;
  legacy version-1 clips remain readable) under `<data-dir>/clips/` (newest 50
  retained) with a `.metadata.json` sidecar for link previews.
