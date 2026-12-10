# SC2 remote replay viewer

Watch StarCraft II replays in a browser using a Three.js map, original low-poly
models, unit inspection and replay statistics. Playback is shared; each viewer
has an independent camera and selection. This is symbolic replay analysis, not
native game video.

## Docker

To run the viewer and the Linux SC2 client together in Docker, see the
[Docker Compose quickstart](docs/docker.md). Only the browser runs on the host.

## Native install

Use **Python 3.11** and [uv](https://docs.astral.sh/uv/):

```sh
uv sync --locked
```

Real replays require a native Linux SC2 installation with the replay's exact build,
data version and map available. Node and Blender are not needed to run the viewer.

## Local replays

Open a folder picker:

```sh
uv run sc2-remote-viewer local /path/to/replays --sc2 /path/to/StarCraftII
```

Visit **http://127.0.0.1:8080**, queue a file, then click **Watch replay**.
The list shows top-level `.SC2Replay` files, newest modification time first.
Click **Refresh list** to discover new files without restarting or stopping playback.

Or open one replay directly:

```sh
uv run sc2-remote-viewer local /path/to/match.SC2Replay --sc2 /path/to/StarCraftII
```

Open the same URL and click **Connect**. Set `SC2PATH` to omit `--sc2`.
SC2 logs go under `--data-dir/logs` (default `data/logs`).

## AI Arena lobby

Copy `.env.example` to `.env` and set your `AI_ARENA_TOKEN` and a nonnumeric
`SECRET_WORD`. Then run:

```sh
uv run sc2-remote-viewer arena --sc2 /path/to/StarCraftII
```

Open the same URL, queue a numeric match ID and join when ready. One replay runs
at a time, with up to five waiting. The first viewer to join controls playback;
others have their own camera and inspection. Local-folder mode uses the same
queue without AI Arena credentials. Completed lobby matches return to the picker.

## Shareable clips

The primary viewer can save the last 10, 15 or 30 seconds of **game time**, ending
at the displayed capture. Less history produces a shorter clip. Clips preserve
existing capture fidelity, terrain, statistics and available unit details/orders;
missing data stays unavailable. The creator's camera is the opening view.

Clips have unlisted `/clips/<random-id>` links, viewable without authentication or
SC2. Their player supports independent cameras, inspection, play/pause, speed,
looping and scrubbing. Sharing externally requires a reachable server, not localhost.

Compressed files persist in `<data-dir>/clips/` (default `data/clips/`; the demo
always uses `data/clips/` under the working directory). Small `.metadata.json` sidecars let clip pages render sharing previews without
expanding the capture data. Missing sidecars for existing clips are generated
automatically at server startup (unreadable clips are logged and skipped).
The pool is **50 clips server-wide**: creating another deletes the oldest file,
permanently invalidating its link. Keep that directory across server restarts;
multiple server processes should not share it concurrently.

The lobby's paginated **Your clips** section remembers links created in this
browser using local storage and marks removed clips unavailable. Clearing browser
storage loses the list, not the files. There is no public clip directory.

## Demo and options

```sh
uv run sc2-remote-viewer demo
uv run sc2-remote-viewer local --help
```

The demo needs neither SC2 nor a replay. Each command has its own `--help`;
options follow the command. `.env` is read from the working directory, with
existing environment variables taking precedence.

Playback supports pause, single-loop stepping and speeds from 0.25× to 16×; there
is no seeking. By default, pauses resume after two minutes and matches end after
one wall-clock hour. The viewer's **Controls** panel lists keyboard shortcuts.

## Hosting

The server binds to loopback by default. Public hosting requires an HTTPS reverse
proxy and `--public-origin https://your-host`. Run a single server process.

## Further reading

- [Control protocol](docs/control-protocol.md): HTTP routes, WebSockets, scene packets and clips
- [Renderer](docs/tactical-renderer.md): terrain, creep, interpolation and display caveats
- [Editable assets](assets/README.md): Blender workflow and art contract
