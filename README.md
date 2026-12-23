# SC2 Remote Replay Viewer

Watch StarCraft II replays together in a browser — primarily built for the
StarCraft II 4.10 replays used by [AI Arena](https://aiarena.net/). Instead of
streaming game video, the browser renders the match in 3D directly from
StarCraft II's raw replay data using custom low-poly models, giving every viewer
their own camera, unit inspector, and match statistics (without unit animations,
projectiles, or spell effects).

## Features

- **Full-match scrubbing & independent playback:** Headless StarCraft II
  processes each replay into compact compressed chunks in the background and
  then exits. Every viewer gets their own timeline scrubber, play/pause, speed,
  camera, and unit inspector.
- **Persistent match library:** Processed timelines are stored in an LRU disk
  cache (default 500 MB) so viewers can browse, filter, and watch cached matches
  concurrently while SC2 processes the next queued replay.
- **Match insights:** Economy, production queue, unit/building inventory,
  losses, chat, and per-unit vitals and orders synchronized to any scrubbed
  timestamp.
- **Local & AI Arena lobbies:** Pick local `.SC2Replay` files from a folder or
  pull matches by ID from [AI Arena](https://aiarena.net/).
- **Shareable clips:** Save 10, 15, or 30-second highlights as standalone,
  unlisted links sliced directly from baked timelines.

## Quick start (Docker)

The easiest way to run the viewer — including on macOS and Windows — is Docker
Compose. See the [Docker Compose quickstart](docs/docker.md) for setup with the
Linux StarCraft II client.

To try the UI right away without downloading StarCraft II, run the built-in
synthetic demo and open **http://127.0.0.1:8080**:

```sh
docker build -t sc2-remote-viewer .
docker run --rm -p 127.0.0.1:8080:8080 sc2-remote-viewer
```

## Native install

Requires **Python 3.11** and [uv](https://docs.astral.sh/uv/) (Node and Blender
are only needed if you edit the 3D frontend or models):

```sh
uv sync --locked
```

Try the demo without StarCraft II:

```sh
uv run sc2-remote-viewer demo
```

Real replays require a native Linux StarCraft II installation with the replay's
exact build, data version, and map available.

## Local replays

Serve a folder of replays with a lobby picker:

```sh
uv run sc2-remote-viewer local /path/to/replays --sc2 /path/to/StarCraftII
```

Open **http://127.0.0.1:8080**, process a file (listed newest first), or open
any previously cached match from **Ready to watch**. Use **Refresh list** to
pick up new files without interrupting active processing.

Or open a single replay directly:

```sh
uv run sc2-remote-viewer local /path/to/match.SC2Replay --sc2 /path/to/StarCraftII
```

Then open **http://127.0.0.1:8080** — playback starts as soon as the first chunk
is ready while the rest processes in the background. You can set `SC2PATH`
instead of passing `--sc2`. Engine logs are written under `--data-dir/logs`
(default `data/logs`).

## AI Arena lobby

Copy `.env.example` to `.env` and fill in:

- `AI_ARENA_TOKEN`: your AI Arena API token
- `SECRET_WORD`: a nonnumeric secret word you can submit in the lobby's match ID
  field to clear the processing queue (optional `END_MATCH_SECRET_WORD` cancels
  the currently processing match)

Then start the lobby:

```sh
uv run sc2-remote-viewer arena --sc2 /path/to/StarCraftII
```

Open **http://127.0.0.1:8080**, enter a numeric aiarena.net match ID to process
(or open immediately if already cached), or pick any match from **Ready to
watch**. One SC2 engine runs at a time with up to five queued; viewers can watch
any cached or currently processing match concurrently.

## Playback & controls

Playback supports scrubbing forward and backward across all buffered chunks,
skip ±10s (`←`/`→`), previous/next capture (`,`/`.`), pause (`Space`), and
speeds from `0.25×` to `16×`. Use `--bake-step` (`1, 2, 4, 8, 16`; default `8`)
and `--timeline-cache-mb` (default `500`) to tune capture density and cache
size. Open the **Controls** panel in the viewer for keyboard shortcuts, or run
`uv run sc2-remote-viewer <command> --help` for all CLI options.

`.env` in the working directory is loaded automatically, with existing
environment variables taking precedence.

## Shareable clips

While watching any timeline, click **Create clip** to save the last 10, 15, or
30 seconds of game time as a standalone clip. Each clip gets an unlisted
`/clips/<id>` link that anyone can watch, scrub, loop, and inspect without
needing the full timeline cached.

Clips are stored in `<data-dir>/clips/` (default `data/clips/`), keeping the
newest **50 clips** server-wide (saving a new one removes the oldest). The
lobby's **Your clips** section remembers links you created in that browser using
local storage.

## Hosting

The server binds to `127.0.0.1` by default. For public hosting, run a single
server process behind an HTTPS reverse proxy and pass
`--public-origin https://your-host`. To allow embedding the viewer inside an
`<iframe>` on another site, pass one or more `--embed-origin https://app.example`
flags (by default `frame-ancestors 'none'` blocks framing).

## Further reading

- [Docker Compose quickstart](docs/docker.md): running with Docker on Linux, macOS, and Windows
- [Control protocol](docs/control-protocol.md): HTTP routes, chunked timeline format, scene rows, and clip format
- [Renderer](docs/tactical-renderer.md): terrain, creep, interpolation, and display caveats
- [Editable assets](assets/README.md): Blender workflow and art contract
