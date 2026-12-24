# Repository guidance

## Python quality checks

- Use the project's Python 3.11 environment via `uv` (`uv sync --locked`).
- After editing Python, run Ruff before handing work back:
  ```sh
  uv run ruff check . --fix
  uv run ruff format .
  uv run ruff check .
  uv run ruff format --check .
  ```
- Review automatic fixes and keep changes scoped to the task.
- Run `uv run pytest -q` after code changes. Real SC2 tests are opt-in: set
  `SC2_SMOKE_ROOT` (installation) and `SC2_SMOKE_REPLAY` (any local replay of a
  build that installation has). Report any skipped checks.
- basedpyright (not a dev dependency; run it with `uvx basedpyright` or from the
  editor) uses project-level `basic` mode. Existing typing diagnostics are not a
  clean baseline; do not claim it passes or broadly suppress rules to silence
  errors. Prefer accurate annotations and explicit guards.

## Browser renderer

- All browser JS source (Three.js renderer and UI controllers under `frontend/ui/`)
  is in `frontend/`; dependencies are locked by npm.
- After JS/CSS edits, run Biome (`npm run format` / `npm run check`), `npm run build`
  (when `frontend/` changes), and `npm test` (run `npm ci` first if needed).
  Include the updated generated bundles under `src/sc2_remote_viewer/static/`
  (`tactical.bundle.js`, `lobby.js`, `embed.js`) and `three-LICENSE.txt`; users
  should not need Node to run the Python package. Do not edit generated bundles
  by hand.
- Keep assets local, not CDN-hosted.
- Blender art is documented in `assets/README.md`. Preserve unrelated Blender
  scenes, rebuild/export GLB + manifest after model changes, and keep the editable
  `.blend` source. Do not replace lowered/burrowed/pathable markers with solid art.
  `bpy` is available in Blender, not the project's Python venv. Validate the pack
  with the Node asset tests and inspect the result in Blender/browser.
- See `docs/control-protocol.md` for HTTP routes, chunked timeline format and
  scene rows, and `docs/tactical-renderer.md` for observer creep/surface-grid
  limitations and display caveats. Update them when the contract changes.

## Replay safety

- Keep SC2 protocol I/O and cleanup owned by the single replay task.
- Stop only processes created by this application; never globally kill SC2
  processes, and never modify installed dependencies in site-packages.
- Do not fabricate unavailable data. Keep popup/orders tied to the presented capture.
