# Three.js renderer

The browser renders raw SC2 units and numeric terrain/creep, not game video.
Models are static symbolic miniatures; animation, hits, projectiles, spells and
other missing gameplay facts are not reconstructed. Wire formats are in the
[control protocol](control-protocol.md); model conventions are in the
[asset guide](../assets/README.md#art--renderer-contract).

## Build and assets

`frontend/` holds all browser ES modules (Three.js renderer and UI controllers under
`frontend/ui/`). `npm run build` bundles them with pinned Three.js into three local
entries under `src/sc2_remote_viewer/static/`: `tactical.bundle.js` (viewer + clips),
`lobby.js`, and `embed.js`. All assets are local, and runtime users need neither Node
nor Blender.

`GLTFLoader` loads `static/stylized-units.glb`; `stylized-units.json` maps type
names, aliases, footprints and nodes. Each model's materials merge into one
vertex-colored geometry, team panels are tinted per instance, and each visible
type has a bounded, growing instance buffer. A second draw of the same instances
adds a thin dark outline (`model-outline.js`). Uncovered types, or a failed asset
load, fall back to glyphs.

The server gzips static assets for browsers that accept it. Terrain, shadows and
outlines are computed in the browser, so they add no download.

## Terrain

Height cells become a mesh, not native SC2 geometry. Neighbors up to one world unit
apart share averaged corners, so ramps read as slopes; larger steps are cliffs.
Cliff corners slide up to 0.4 cells to smooth stair-stepped outlines, and the lower
side steps out up to 0.45 more so faces show from above. Tier heights are unchanged,
but a drawn cliff edge is therefore not an exact cell boundary.

`terrain-shade.js` bakes cliff shadows, height tiers and softened walkability once
per map. Low ground is cool, high ground warm, and blocked ground darker. A
map-seeded texture adds grain, and non-walkable backdrop fades into the background.
Seams every four cells give scale. All of it is cosmetic, not fog or terrain data.

One directional shadow map follows the visible area (`sun-shadow.js`). Destructible
rocks on ramps are sheared vertically to sit on the slope; their horizontal
footprint stays exact.

## Creep and perspective

On tested Base75689 replays, observer 0 (`--player 0`) reports all units, but its
raw creep and visibility grids are all zero. Observer creep therefore comes from
numeric feature layers: a **1×1 screen** (required to enable the interface) and a
**256×256 uncropped minimap**, without RGB, cheating layers or camera actions.

The square minimap is north-to-south, top-left aligned and scaled by the longest
world dimension, so the shorter axis is padded. Sampling at world-cell centers
with a vertical flip yields the bottom-left world grid; do not stretch rectangular
maps. Calibration buffers are in `tests/fixtures/creep-minimap.json`. Boundary
pixels can quantize, and other maps/builds are not guaranteed to behave the same.

Missing or malformed feature creep clears the tint; it never falls back to the
misleading all-zero raw mask. A genuinely empty feature mask is valid. Creep is
never inferred from units or buildings. Its drawn edge is rounded and slightly
irregular within about a cell of the reported boundary. Visibility shading is disabled.

Positive `--player` perspectives keep raw surface grids but restrict reported
units. Tracker panels remain omniscient replay analysis, not that player's
knowledge. Demo surfaces are synthetic.

## Tactical effects

`frontend/effects.js` draws non-pickable ground overlays (matching smoothed
terrain tiles) for Scanner Sweeps and Liberator target zones, plus instanced
hexagonal domes for Force Fields. They ignore unit scaling, follow the presented
capture, and animate strictly from replay `game_loop`. Reported radii are used
when positive; Base75689 reports zero for spells, so visual guides default to 13
(Scanner Sweep), 5 (Liberator targeting/active), and 1.5 (Force Field).

On Base75689, observer 0 reports Force Fields as units (owner attributed via
`replay.tracker.events`) but omits raw/spatial spell effects. Single-pass
observer baking therefore reconstructs Scanner Sweeps (`replay.game.events`
confirmed by Orbital Command 50-energy drops, 197-loop duration) and Liberator
zones (live `LiberatorAG` / `LiberatorMorphtoAG` state paired with
`replay.game.events` or live `LiberatorAGTarget` orders; omitted if no
plausible target is known). Native `raw.effects` take precedence when present.
Game-event ability links are build-gated (currently Base75689).

## Interpolation

During forward playback of both full timelines and saved clips, unit positions
interpolate smoothly at 60 fps between adjacent captures (`fraction` from `0` to
`1`), only for compatible units (same tag, type, owner, and flags, within 64
loops and eight world units). Pauses, stepping, scrubbing, morphs, state
changes, births/removals and teleports snap cleanly to the exact capture
boundary. Stats, health, orders, creep grids and lifecycle facts always change
only at capture boundaries.

Both the timeline player and clip player materialize creep masks per capture so
scrubbing backwards always restores the exact earlier surface state.

## Display caveats

- **Facing:** reported facing rotates unit meshes; buildings and resources stay
  grid-aligned. Facing is not derived from movement or orders.
- **Unit size** (1–3×, default 1.5×, stored in the browser) scales mobile player
  units, picking and overlays, not buildings, resources, ground rings or radii.
  The full factor applies up to radius 0.5; larger units gain the same absolute
  width instead, so a tank at 2× grows from 1.75 to 2.75 cells, not 3.5. Weapons,
  wings and legs may reach 1.3× past the body diameter.
- **Geysers** under a reported grounded gas building at the same site are hidden.
  This is a display rule, not an inference that the resource was removed.
- **Ground markers** are flat painted decals (`ground-decals.js`), never raised art:
  lowered depots are sunken hatches filling their exact 2×2 cells, tumors are small
  growths that widen as they build, and unbuildable plates are faint paving. A
  lowered depot reported active, or with no reported state, has an amber frame
  because its passability is not known.
- **Burrowed** variants show the regular mesh half transparent and partly sunk into
  churned earth; the team-colored ring marks the reported radius. `WidowMineBurrowed`
  gets this look even though Base75689 reports a false burrow flag; raw rows and
  inspection are unchanged.
- **Cloaked** units (as reported by SC2) are see-through with a bright rim and slow
  shimmer; those reported as detected are more solid with an amber rim. They cast no
  shadow. Burrowed units keep the burrowed look. Timelines baked before cloak was
  recorded show such units as normal; cloak is never guessed from the unit type.
- **Health bars** show HP only. Unknown HP shows no bar; zero HP shows an empty
  bar without implying death.
- **Order arrows** show only the first reported order's straight-line target.
  Missing or loaded targets get no invented position. They are hints, not routes.
- **Likely-fired hint:** a 220ms amber ring marks a weapon-cooldown rise on a
  ranged-capable type (finite range >1). It requires a continuous unit (same
  tag/type/owner/flags, within 64 loops / 250ms / eight world units) and a rise
  above 0.05 loops. It is not a projectile, target, hit or shot count; fast
  playback can miss pulses, and missing cooldown/range data disables them.

## Development

See `AGENTS.md` for build and test commands. Node tests cover geometry,
decoding, instancing and presentation rules; shader changes also need a look in
the browser.
