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

- `blender/sc2-stylized-library.blend`: editable Blender library, authored with
  Blender 5.1.2. It preserves the original startup scene and adds three scenes:
  - **SC2_Editable_Sources**: named per-model collections and primitive components.
  - **SC2_Export**: joined, ground-origin meshes named `Asset_<name>`. These are
    the meshes the game viewer uses; all are at the origin, so isolate one to edit.
  - **SC2_Gallery**: linked copies arranged by race, labels, studio lights/camera.
- `blender/build_pack.py`: reproducible Blender recipe. Requires `bpy`; do not
  run it in the project's ordinary Python environment.
- `../src/sc2_remote_viewer/static/stylized-units.glb`: local glTF binary pack.
- `../src/sc2_remote_viewer/static/stylized-units.json`: coverage, mode aliases,
  nominal building footprints, node names and triangle counts.

### Gallery

The race panels in **SC2_Gallery** are at X offsets 0, 52 and 104. Resources sit in
the final Terran row (geysers at X=35/42, Y=42); obstacles are at X=160..196,
Y=0..12. Move the camera by those offsets to render another panel.

## Rebuilding in Blender

Open the library or a new Blender file in Object mode. In Blender's Python console
(or the connected Blender tool), load the recipe without executing its main guard:

```python
from pathlib import Path

repo = Path("/path/to/aiarena-replay-viewer")
ns = {"__name__": "sc2_asset_recipe"}
exec(
    compile(
        (repo / "assets/blender/build_pack.py").read_text(), "build_pack.py", "exec"
    ),
    ns,
)
ns["build"](repo, replace_generated=True)
```

**Rebuild replaces generated scenes, not unrelated scenes. Save a copy before
rebuilding if you have manually edited any generated art.** A full rebuild can
take over a minute in interactive Blender. Blender backups (`*.blend1`, etc.) are
git-ignored; the `.blend` source is not.

For manual mesh edits, edit **SC2_Export**, keep `Asset_<name>` stable, then run:

```python
ns["reexport"](repo)
```

`reexport` does not regenerate meshes: changes to primitive source components
are not baked into export meshes. Either update the recipe and rebuild, or edit
the joined export mesh directly. The gallery links the export mesh data, so its
edits show there too.

To regenerate selected units from updated recipes without a full rebuild, use
`ns["refresh_readable_units"](repo, names=["SCV", "Marine"])` (omit `names` for all
readable units). It replaces only those units' export data and source components,
keeps object identities and gallery links, then exports and saves. Shared or
unmarked objects cause a preflight error rather than an overwrite. Back up
hand-edited art first.

`add_resources_and_turret`, `add_obstacles` and `add_geysers` only upgrade
libraries older than the committed `.blend`.

## Art / renderer contract

- Blender: Z up, +X forward, ground at Z=0, local origin at the unit/footprint
  center. glTF exports Y up; the viewer maps SC2 north to Three.js negative Z.
- Units normalize their horizontal envelope and scale using the reported radius.
  Buildings have nominal 2/3/5-cell bases and use the existing corrected footprint
  metadata. Add-ons remain independent 2×2 objects, not duplicate parent models.
- Known 5×5 town-hall foundations retain four whole one-cell corner cutouts.
  Mesh silhouettes are **not collision masks**; protrusions and symbolic heights
  are decorative. The viewer does not derive pathfinding from these meshes.
- Material names starting `SC2ART_team` identify tintable panels. Keep that prefix
  when editing. Fixed metal, chitin, gold, bone and energy colors remain unchanged
  while team panels are tinted per instance. Owned units/buildings have a team mark;
  neutral resources and obstacles deliberately have none.
- Lowered depots, completed tumors, burrowed units and unbuildable ground details
  use renderer pads/rings/outlines, not solid art. Burrowed variants reuse the
  regular mesh at 35% opacity, so they need no separate Blender meshes.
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
