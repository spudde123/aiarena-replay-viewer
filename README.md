# SC2 Remote Replay Viewer

Watch StarCraft II replays together in a browser — primarily built for the
StarCraft II 4.10 replays used by [AI Arena](https://aiarena.net/). Instead of
streaming game video, the browser renders the match in 3D directly from
StarCraft II's raw replay data using custom low-poly models, giving every viewer
their own camera, unit inspector, and match statistics (without unit animations,
projectiles, or spell effects).

## Features

- **Shared playback, independent views:** Everyone watches the same replay in
  sync while panning, zooming, and inspecting units independently.
- **Match insights:** Live economy, production queue, unit/building inventory,
  losses, chat, and per-unit vitals and orders.
- **Local & AI Arena lobbies:** Queue local `.SC2Replay` files from a folder or
  pull matches by ID from [AI Arena](https://aiarena.net/).
- **Shareable clips:** Save 10, 15, or 30-second highlights as standalone,
  scrubbable links that play back without StarCraft II.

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

Open **http://127.0.0.1:8080**, queue a file (listed newest first), and click
**Watch replay**. Use **Refresh list** to pick up new files without interrupting
playback.

Or open a single replay directly:

```sh
uv run sc2-remote-viewer local /path/to/match.SC2Replay --sc2 /path/to/StarCraftII
```

Then open **http://127.0.0.1:8080** and click **Connect**. You can set `SC2PATH`
instead of passing `--sc2`. Engine logs are written under `--data-dir/logs`
(default `data/logs`).

## AI Arena lobby

Copy `.env.example` to `.env` and fill in:

- `AI_ARENA_TOKEN`: your AI Arena API token
- `SECRET_WORD`: a nonnumeric secret word you can submit in the lobby's match ID
  field to clear the waiting queue (optional `END_MATCH_SECRET_WORD` ends the
  currently playing match)

Then start the lobby:

```sh
uv run sc2-remote-viewer arena --sc2 /path/to/StarCraftII
```

Open **http://127.0.0.1:8080**, enter a numeric AI Arena match ID, and join when
ready. One match runs at a time with up to five queued; the first viewer to join
controls playback while others spectate with their own camera and selection.

## Playback & controls

Playback supports pause, single-loop stepping, and speeds from `0.25×` to `16×`
(there is no seeking). By default, pauses auto-resume after 2 minutes and
matches end after 1 wall-clock hour. Open the **Controls** panel in the viewer
for keyboard shortcuts, or run `uv run sc2-remote-viewer <command> --help` for
all CLI options.

`.env` in the working directory is loaded automatically, with existing
environment variables taking precedence.

## Shareable clips

While watching a replay, the controlling viewer can save the last 10, 15, or 30
seconds of game time as a standalone clip. Each clip gets an unlisted
`/clips/<id>` link that anyone can watch, scrub, loop, and inspect without
needing StarCraft II running.

Clips are stored in `<data-dir>/clips/` (default `data/clips/`), keeping the
newest **50 clips** server-wide (saving a new one removes the oldest). The
lobby's **Your clips** section remembers links you created in that browser using
local storage.

## Hosting

The server binds to `127.0.0.1` by default. For public hosting, run a single
server process behind an HTTPS reverse proxy and pass
`--public-origin https://your-host`.

## Further reading

- [Docker Compose quickstart](docs/docker.md): running with Docker on Linux, macOS, and Windows
- [Control protocol](docs/control-protocol.md): HTTP routes, WebSockets, scene packets, and clip format
- [Renderer](docs/tactical-renderer.md): terrain, creep, interpolation, and display caveats
- [Editable assets](assets/README.md): Blender workflow and art contract
