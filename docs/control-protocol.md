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
| `GET /watch/<timeline_id>` | Viewer page for a baked or currently-baking match timeline |
| `GET /lobby/status` | Bake queue, active bake progress, cached timeline library, and local catalog; `enabled:false` outside lobby modes |
| `POST /lobby/queue` | Request a match: JSON `{"match_id":"…"}` (returns `ready` immediately on cache hit, or queues a bake) |
| `POST /lobby/refresh` | Local-folder mode: rescan the directory (JSON `{}`); returns lobby status |
| `GET /status` | Current server mode, default timeline ID, and cached timeline summary |
| `GET /timelines/<id>/manifest` | Current bake status (`starting\|baking\|ready\|error`), buffered loops, and chunk index |
| `GET /timelines/<id>/bootstrap` | Immutable gzip JSON containing `terrain` and full `replay` tracker data |
| `GET /timelines/<id>/chunks/<n>` | Immutable gzip JSON chunk (~15 game-seconds of keyframe + delta captures) |
| `POST /clips` | Slice a 10, 15, or 30s highlight clip from a baked timeline |
| `GET /clips/<id>`, `/clips/<id>/data` | Standalone clip player page and its gzip package |

Status, lobby status, manifests, and clip data are not cached (`no-store`).
Bootstrap and chunk endpoints are immutable (`Cache-Control: public, max-age=31536000, immutable`)
with `Content-Encoding: gzip`. Static assets are whitelisted; HTML/JS/CSS
revalidate and JS/CSS URLs carry content hashes. With `--public-origin`, pages
get canonical/Open Graph URLs without query strings.

POST bodies must be JSON (415 otherwise). Origin headers, when present on POSTs,
must match `--public-origin` or the request's scheme/host.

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

- `version`: `1`
- `timeline_id`, `source` (`sc2|demo`), `step`
- `terrain`: `session_id`, `heights`/`pathing`/`placement` (`u8-base64`),
  `playable` bounds, `types`, `footprints`, `ranged_types`, `perspective`,
  `creep_source` (`feature_minimap|raw|synthetic`), `height_scale`, `height_offset`
- `replay`: metadata (`filename`, `map_name`, `build`, `duration_loops`,
  `participants`) plus complete `timelines` (economy/losses samples), `deaths`,
  and `chat` so the browser evaluates analysis panels at any `game_loop` locally.

## Chunk format & scene rows

Each chunk (`GET /timelines/<id>/chunks/<n>`) spans ~15 game-seconds (336 loops)
and is self-contained so seeking to any timestamp only fetches that chunk:

- Frame `0` is a full keyframe: full `units` rows, `creep` (`u1-base64` 1-bit
  MSB-first packed mask when available), `activity` (production/inventory), and
  full `details` (compact `compact-v1` positional arrays with unit positions
  deduplicated against `units` rows so moving units do not churn detail deltas).
- Frames `1..k` store compact exact diffs against the preceding frame in the
  chunk: `units_delta: {set, del}`, `details_delta: {set, del}`, `creep` only
  when changed, and `activity_unchanged: true` when unchanged.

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
  saving a self-contained version-1 gzip clip under `<data-dir>/clips/` (newest
  50 retained) with a `.metadata.json` sidecar for link previews.
