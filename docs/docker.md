# Try a replay with Docker Compose

Run commands from the **repository root** (the folder containing `compose.yaml`).
Use Docker Engine with Compose v2 or newer on Linux, or Docker Desktop in Linux
container mode on Windows or Mac. The engine is x86-64; Apple Silicon needs
[an extra setup step](#apple-silicon-experimental). Host Python, Node, Blender,
a GPU and a display server are not required.

To check Docker before getting SC2, run the synthetic demo (the image's default
command) and open **http://127.0.0.1:8080**:

```sh
docker build -t sc2-remote-viewer .
docker run --rm -p 127.0.0.1:8080:8080 sc2-remote-viewer
```

## Local replays

1. Get the [Blizzard Linux SC2 package](https://github.com/Blizzard/s2client-proto#linux-packages)
   for your replay (4.10 for `Base75689`), review and accept Blizzard's terms,
   and extract it. The image does **not** contain or download Blizzard's files.
   Use the **Linux** package even on Windows or Mac, not a Battle.net desktop
   installation. On Windows, extracting inside your WSL2 Linux filesystem with
   `unzip` and running Compose there preserves executable permissions.
2. Put the extracted installation at `data/StarCraftII/` and create `data/replays/`.
   Put at least one `.SC2Replay` directly in `data/replays/`. The expected paths
   look like this (both directories are ignored by Git):

   ```text
   data/StarCraftII/Versions/Base75689/SC2_x64
   data/StarCraftII/SC2Data/
   data/StarCraftII/Battle.net/
   data/replays/match.SC2Replay
   ```

   Keep the full installation, including the matching map/cache data. Linux SC2
   doesn't fetch missing replay dependencies. If you have the exact loose map,
   you can also supply it with `--map` (example below).
3. Run:

   ```sh
   docker compose up --build
   ```

   Open **http://127.0.0.1:8080**, queue a replay to process, open **Watch
   while processing** (or any cached match from **Ready to watch**), and check
   that the game clock advances and units appear. Docker publishes only the
   viewer's HTTP port on loopback; SC2's own port stays private.

**Already have the files elsewhere?** Set the following in your shell or add
these lines to the repository's local `.env` (do not overwrite existing secrets):

```dotenv
SC2_LINUX_DIR=/absolute/path/to/StarCraftII
REPLAY_DIR=/absolute/path/to/replays
VIEWER_PORT=8080
```

If using Docker Desktop from PowerShell, use paths such as `C:/sc2/StarCraftII`.
The paths must exist and be accessible to Docker. The container runs as UID
1000 and needs read access to replays and execute permission on `SC2_x64`.
The two host directories are mounted read-only. Logs, clips, baked timelines
and the Arena replay cache live separately in the writable `viewer-data` Docker
volume.
`docker compose down` stops the viewer and keeps that volume; `down -v` deletes it.

To try one replay with an explicit map, **stop the running viewer first**, then
use container paths (adjust both filenames and the map directory's case):

```sh
docker compose run --rm --service-ports viewer local /replays/match.SC2Replay --sc2 /opt/StarCraftII --map /opt/StarCraftII/maps/Example.SC2Map --data-dir /data --host 0.0.0.0
```

For startup errors, check `docker compose logs viewer`. While the viewer is
running, `docker compose exec viewer ls -l /data/logs` lists the per-replay
engine logs. A missing `Versions/Base…/SC2_x64` means the installation root or
build is wrong; a failure at map load can mean missing map or cache data.

## AI Arena lobby (optional)

Configure the credentials as described in the [README](../README.md#ai-arena-lobby).
Only the Arena override passes them to the container; none are used at build time.
Use the same SC2 installation and keep the `data/replays/` mount directory in place
(it may be empty). Start the lobby **instead of** the local viewer:

```sh
docker compose -f compose.yaml -f compose.arena.yaml up --build
```

## Apple Silicon (experimental)

The SC2 executable is `linux/amd64`, not ARM-native. AI Arena reports a crash
at map load under Rosetta with SC2 4.10 and provides an [upstream compatibility
helper](https://github.com/aiarena/local-play-bootstrap#apple-silicon-m1m2m3m4-macs).
It isn't bundled in this image. To try their workaround:

1. In Docker Desktop, enable **Settings → General → Use Rosetta for x86_64/amd64
   emulation on Apple Silicon** and restart Docker if prompted. With Colima, use
   `--vm-type vz --vz-rosetta` instead.
2. In a separate checkout of `aiarena/local-play-bootstrap`, review and run
   `./apple-silicon/build.sh`. It builds a **Linux amd64** `alignmutex.so` using
   Docker:

   ```sh
   git clone https://github.com/aiarena/local-play-bootstrap.git ../local-play-bootstrap
   ../local-play-bootstrap/apple-silicon/build.sh
   ```

3. In this viewer's `.env`, set `SC2_ROSETTA_LIB` to the absolute path of that
   trusted `apple-silicon/alignmutex.so`, for example:

   ```dotenv
   SC2_ROSETTA_LIB=/absolute/path/to/local-play-bootstrap/apple-silicon/alignmutex.so
   ```

   From the viewer checkout run:

   ```sh
   docker compose -f compose.yaml -f compose.rosetta.yaml up --build
   ```

The override mounts the helper read-only and preloads it only in the SC2 child,
not the Python server. For Arena mode add `-f compose.arena.yaml` before `up`.
Local replay playback with SC2 4.10 was tested successfully on Apple Silicon
using Rosetta and this helper; the upstream project also tested a bot match.
