# Stylized Blender asset pack

An original, deliberately simplified set of static low-poly miniatures for
Terran, Zerg, Protoss and neutral resources/props, including mode variants. The
manifest (`stylized-units.json`) lists every model and its triangle count. These
are not extracted SC2 meshes or faithful reproductions. No animations, rigs,
image textures or reference images are included.

Favor large identifying features over fine detail (single-rifle Marine, squat
drill/claw SCV, round Baneling versus long Infestor). Silhouettes help when zoomed
in; full-map views still show small colored shapes, so review changes in
Blender and the browser.

## Files

- `blender/build_pack.py`: builds the scenes, GLB and manifest. Requires `bpy`; do
  not run it in the project's ordinary Python environment.
- `blender/kit.py`: palette and low-poly primitives (`box`, `tube`, `hull`, `wing`, …).
- `blender/terran.py`, `zerg.py`, `protoss.py`, `neutral.py`: one short function per
  model.
- `blender/sc2-stylized-library.blend`: editable library, saved with Blender 5.2 LTS.
  It preserves the original startup scene and adds three scenes:
  - **SC2_Editable_Sources**: named per-model collections and primitive components.
  - **SC2_Export**: joined, ground-origin meshes named `Asset_<name>`. These are
    the meshes the game viewer uses; all are at the origin, so isolate one to edit.
  - **SC2_Gallery**: linked copies arranged by race (X offsets 0, 52, 104 and 156),
    with labels, studio lights and a camera.
- `../src/sc2_remote_viewer/static/stylized-units.glb`: local glTF binary pack.
- `../src/sc2_remote_viewer/static/stylized-units.json`: coverage, mode aliases,
  nominal building footprints, node names and triangle counts.

## Rebuilding in Blender

From the repository root (takes a few seconds):

```sh
blender --background assets/blender/sc2-stylized-library.blend \
  --python-exit-code 1 --python assets/blender/build_pack.py
```

Or from Blender's Python console, in Object mode:

```python
import sys

repo = "/path/to/aiarena-replay-viewer"
sys.path.insert(0, f"{repo}/assets/blender")
import build_pack

build_pack.build(repo, replace_generated=True)
```

**Rebuild replaces generated scenes, not unrelated scenes. Save a copy before
rebuilding if you have manually edited any generated art.** Blender backups
(`*.blend1`, etc.) are git-ignored; the `.blend` source is not.

- `build_pack.refresh(repo, ["SCV", "Marine"])` regenerates only the named models.
- `build_pack.reexport(repo)` writes manual edits made in **SC2_Export** without
  regenerating meshes. Keep `Asset_<name>` stable. Edits to primitive source
  components are not baked into export meshes.

## Art / renderer contract

- Blender: Z up, +X forward, ground at Z=0, local origin at the unit/footprint
  center. glTF exports Y up; the viewer maps SC2 north to Three.js negative Z.
- **Units** are authored in radius units: a body about 2 wide, matching the reported
  diameter (`fit` in the manifest). Weapons, wings and claws may reach
  to 1.3× that diameter; beyond it the whole model is scaled down to fit.
- **Buildings and neutral objects are authored in map cells and must show their exact
  footprint**: the base fills the 2×2, 3×3, 5×5, 2×1 or 6×6 cells and nothing
  overhangs them. The build fails otherwise, and a Node test checks the exported pack.
  Add-ons remain independent 2×2 objects, not duplicate parent models.
- Grounded buildings never rotate, so the build turns their +X front toward the viewer
  (south), except the models listed in `SIDE_ON`.
- Known 5×5 town-hall foundations retain four whole one-cell corner cutouts.
  Mesh silhouettes are **not collision masks**; protrusions and symbolic heights
  are decorative. The viewer does not derive pathfinding from these meshes.
- The camera looks down from about 53°. Give each model one identifying shape visible
  from above, and keep large team-colored areas on top.
- The GLB stores quantized positions on a 1/1024-cell grid and no normals or UVs; the
  browser derives flat normals, outlines and ground shading. Materials in `GLOWING`
  export as emissive and are drawn self-lit. A test caps the compressed pack at 250 kB.
- Material names starting `SC2ART_team` identify tintable panels. Keep that prefix
  when editing. Fixed metal, chitin, gold, bone and energy colors remain unchanged
  while team panels are tinted per instance. Owned units/buildings have a team mark;
  neutral resources and obstacles deliberately have none.
- Lowered depots, completed tumors, burrowed units and unbuildable ground details
  use the renderer's flat ground decals, not solid art. Burrowed variants reuse the
  regular mesh, half transparent and partly sunk, so they need no separate Blender meshes.
- Aliases reuse geometry instead of adding meshes: e.g. `XelNagaHealingShrine` →
  XelNagaTower, `OverlordCocoon`/`TransportOverlordCocoon` → Overlord. Raw type
  names stay unchanged in the protocol and inspector.
- Unknown types keep the renderer's geometric fallbacks.

### Neutral resources and obstacles

- Geysers have fixed **3×3** footprints; minerals have fixed **2×1** bases. Both
  keep fixed colors and orientation and ignore the unit-size slider. Normal/rich
  geysers and blue/gold minerals have their own models; other variants
  (space-platform, Purifier, Shakuras, depleted, lab…) reuse them.
- Rock, debris and ice obstacles stretch to the supplied footprint dimensions;
  separate 6×6 versions keep the four corner cells empty. Collapsible towers
  cover standing forms and debris forms reuse low piles, with no collapse
  animation. Ultralove's `CollapsibleTerranTowerDiagonal` uses the industrial tower.
- XelNagaTower has no ownership color, capture animation or vision overlay.

After asset changes, rebuild/export, then run the checks in `AGENTS.md`. The
Python wheel ships the GLB and manifest; Blender is not needed at runtime.

## Visual references

Reference images were viewed from Liquipedia's unit/building tech-tree icons:

- https://liquipedia.net/starcraft2/Units_(Legacy_of_the_Void)
- https://liquipedia.net/starcraft2/Zerg_Units_(Legacy_of_the_Void)
- https://liquipedia.net/starcraft2/Buildings
- https://liquipedia.net/starcraft2/File:VespeneGeyser.png
- https://liquipedia.net/starcraft2/File:RichVespeneGeyser.png

They guided distinguishing features only and are **not distributed**. StarCraft
names and designs belong to their owners; these meshes are original geometry, not
Blizzard game assets.
