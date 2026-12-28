# Hyreal project

This folder is a project of the Hyreal editor.

- `project.xpj` — project settings (`startScene`: the scene the editor opens; `resolution`: screen size [width, height] in px)
- `src/` — C++ scripts (.cpp) the runtime runs while it plays; see "src/*.cpp" below
- `Cache/` (hidden) — thumbnails and other data the editor can rebuild; do not edit, safe to delete
- `res/` — resources: `scenes/` (.gcp: the 3D scene), `models/` (.glb), `textures/`, `materials/` (.mat), `environments/` (.hdr), `animations/` (.anim)

The editor watches the scene file and `res/`: when you save a change, the open editor reloads it right away.

## res/scenes/main.gcp (a scene, JSON)

```json
{
  "version": 1,
  "environment": {
    "background": "#272730",
    "ambientColor": "#6f6f76",
    "ambientIntensity": 1,
    "exposure": 1,
    "toneMapping": "none",
    "fogColor": "#272730",
    "fogDensity": 0,
    "skyName": "builtin:sky",
    "skyIntensity": 1,
    "skyRotation": 0,
    "showSky": true
  },
  "entities": [
    { "id": 1, "kind": "plane", "name": "Floor", "parent": null,
      "position": [0, 0, 0], "rotation": [0, 0, 0], "scale": [12, 1, 12], "color": "#8a8b90" },
    { "id": 2, "kind": "cube", "name": "Box", "parent": null,
      "position": [0, 0.5, 0], "rotation": [0, 45, 0], "scale": [1, 1, 1], "color": "#3373e6",
      "material": "materials/blue.mat" },
    { "id": 3, "kind": "directionalLight", "name": "Sun", "parent": null,
      "position": [-2, 4, 2], "rotation": [-50, -30, 0], "scale": [1, 1, 1], "color": "#ffffff", "intensity": 3 },
    { "id": 4, "kind": "import", "asset": "models/robot.glb", "name": "Robot", "parent": null,
      "position": [2, 0, 0], "rotation": [0, 0, 0], "scale": [1, 1, 1] }
  ]
}
```

- `kind`: `cube`, `sphere`, `capsule`, `cylinder`, `cone`, `pyramid`, `torus`, `wedge` (ramp), `stairs`,
  `plane` (flat, faces up), `disc` (flat, faces up), `quad` (upright, faces +Z), `empty` (invisible parent), `directionalLight`, `pointLight`, `spotLight`, `areaLight`, `hemisphereLight`,
  `camera`, or `import` (a .glb file, named by `asset`, path relative to `res/`;
  `models/robot.glb?object=3` takes only glTF node 3, with its origin moved to its bottom center).
- `id`: any unique positive integer. `parent`: the `id` of the parent entity, or null.
- `position`, `rotation` (degrees, XYZ), `scale` are relative to the parent. Y is up, units are meters.
  Unit shapes are 1 m across and centered on their origin, so a cube resting on the floor has y = 0.5 * scale.y.
  Exceptions: `capsule` is 2 m tall and `torus` is 0.25 m tall. `wedge` and `stairs` rise toward -Z.
- `detail` (optional): how finely a shape is divided; leave it out for the defaults. Integers:
  `sphere` { segments: 3-128 (32), rings: 2-64 (16) }, `capsule` { segments: 3-128 (32), rings: 1-32 (10) },
  `cylinder`, `cone`, `disc` { segments: 3-128 (48) }, `torus` { segments: 3-128 (48), tubeSegments: 3-64 (20) },
  `stairs` { steps: 1-64 (5) }. Example: "detail": { "steps": 8 }.
- `color`: "#rrggbb". For lights it is the light color. `intensity` applies to lights (about 1 for directional, 0.5 for hemisphere, 8-20 for the others), `fov` (vertical, degrees), `near` (0.05) and `far` (1000, meters) to cameras; nothing closer than near or beyond far is drawn.
- More light values (optional, defaults shown). Lights shine toward the entity's -Z; rotation [-90, 0, 0] points straight down.
  `range` (0, meters; 0 = no limit) for point, spot and area; `angle` (45, full cone in degrees) and `softness` (0.2, 0-1) for spot;
  `width` (1) and `height` (1) for area; `groundColor` ("#6b5947", light from below) for hemisphere, whose `color` is the sky.
  `shadow` (true) for directional, point and spot, `shadowDistance` (150, meters from the camera) for directional. Every shadowed point and spot light casts shadows but only the first shadowed directional light does; area and hemisphere never do. A light placed inside a closed lamp mesh is blocked by it: put it just outside or set `shadow` to false.
  Only the first 16 visible lights are used.
- `visible` (optional, default true) and `locked` (optional, default false) also apply to all descendants.
  A locked entity cannot be picked or moved in the editor; leave it alone unless asked.
- `material` (optional): a .mat file, path relative to `res/`. Its `baseColor` replaces `color`
  (`color` is what the entity goes back to when the material is removed).
- `partMaterials` (optional, `import` only): materials for parts of the model, e.g. { "0": "materials/blue.mat" }.
  Keys count the nodes inside the .glb depth first from 0.
- `components` (optional): what is attached beyond what `kind` already says. An entity can have several. Leave out values to get the defaults shown:
  - { "type": "rigidbody", "mass": 1, "drag": 0, "angularDrag": 0.05, "useGravity": true, "kinematic": false,
    "freezePosition": [false, false, false], "freezeRotation": [false, false, false] } falls and gets pushed while the runtime plays. At most one.
  - { "type": "boxCollider", "center": [0, 0, 0], "size": [1, 1, 1] }, { "type": "sphereCollider", "center": [0, 0, 0], "radius": 0.5 },
    { "type": "capsuleCollider", "center": [0, 0, 0], "radius": 0.5, "height": 2, "axis": 1 } (axis 0 X, 1 Y, 2 Z),
    { "type": "meshCollider", "convex": false } (the shape of the mesh itself). All colliders also take
    "trigger": false, "friction": 0.6, "bounciness": 0 (0-1). Sizes are in local space, so the entity's scale applies to them.
    A collider moves with the nearest rigidbody on itself or an ancestor; with none it is a fixed obstacle.
    Nothing collides without a collider, so give the floor one too (a plane: size [1, 0.1, 1], center [0, -0.05, 0]).
  - { "type": "constantForce", "force": [0, 0, 0], "torque": [0, 0, 0], "relative": false } needs a rigidbody. At most one.
  - { "type": "sprite", "texture": null, "color": "#ffffff", "opacity": 1, "flipX": false, "flipY": false } an unlit picture on a
    `quad` entity (`kind`: "quad"); `texture` is an image path relative to `res/`. At most one.
  - { "type": "image", "texture": null, "opacity": 1, "x": 0, "y": 0, "width": 128, "height": 128 } a UI picture drawn over the screen,
    usually on an `empty` entity. `x`, `y` are pixels from the screen center to the picture center (+y up). At most one.
  - { "type": "light", "light": "point" / "directional" / "spot" / "area" / "hemisphere", "color": "#fff5e6", "intensity": 8, ...the light values above } and { "type": "camera", "fov": 60, "near": 0.05, "far": 1000 }
    on an entity whose `kind` is not already that. At most one each.
  - { "type": "animator", "play": "", "autoplay": true, "loop": true, "speed": 1, "blend": 0.2, "clips": [], "clipFiles": [], "controller": null } moves the entity
    and its descendants over time. `clipFiles` lists .anim files (paths relative to `res/`) shared between entities; `clips` holds clips of this
    entity alone, each written like a .anim file plus a "name". Clips inside a .glb are found by themselves. `play` is the clip to start with
    (a .anim file's clip is named after the file); empty means the first one. Scripts call `entity.playAnimation("name")`. `controller` is a .controller file (path relative to `res/`):
    when set, its state machine picks the clips instead of `play`. At most one.
- `partComponents` (optional, `import` only): the same lists for parts of the model, keyed like `partMaterials`.
- `defaultCamera` (optional, next to `environment`): the `id` of the camera entity the runtime views through. Without it the first camera is used.
- `environment.toneMapping`: "none" or "aces". `environment.skyName`: a Radiance .hdr file, path relative to `res/`, "builtin:sky" for the sky built into the editor, or null for none.

Keep the file valid JSON. If it cannot be read, the editor keeps the scene it has and logs the reason.

## Canvases (flat 2D UI)

A canvas is an ordinary entity (`"kind": "empty"`) that also has `"canvas": { "nodes": [...] }`: HUDs, gauges, labels.
Its transform places it in the editor's 3D view (100 px = 1 m, centered on the entity). While the runtime plays it is
drawn over the 3D scene, fitted to the screen, ignoring the transform. `visible`, `locked` and `name` are the entity's.

```json
{
  "version": 1,
  "environment": { },
  "entities": [
    {
      "id": 1, "kind": "empty", "name": "HUD", "parent": null, "position": [0, 3.6, 0],
      "canvas": {
        "nodes": [
          { "id": 1, "kind": "rect", "name": "Panel", "anchor": "bottom", "position": [0, -24], "size": [640, 96],
            "color": "#101018", "radius": 48, "opacity": 0.6 },
          { "id": 2, "kind": "arc", "name": "SpeedDial", "anchor": "left", "position": [80, 0], "size": [360, 360],
            "color": "#4cc2ff", "thickness": 14, "startAngle": 135, "sweep": 270, "value": 0.4, "track": 0.15 },
          { "id": 3, "kind": "text", "name": "Speed", "anchor": "left", "position": [80, 0], "size": [360, 120],
            "color": "#ffffff", "text": "0", "fontSize": 96, "fontWeight": 600, "align": "center" },
          { "id": 4, "kind": "image", "name": "Logo", "anchor": "top-right", "position": [-24, 24], "size": [96, 96],
            "texture": "textures/logo.png" }
        ]
      }
    }
  ]
}
```

- All lengths are px at the project's `resolution`. That frame is fitted into the viewport keeping its aspect ratio and drawn over the 3D scene.
- Nodes are drawn in order (later on top). `id` is a unique positive integer; `name` is what scripts look up.
- `anchor`: `top-left`, `top`, `top-right`, `left`, `center`, `right`, `bottom-left`, `bottom`, `bottom-right`. `position` is the
  offset (y down) from that point of the screen to the same point of the node, so `"anchor": "bottom-right", "position": [-24, -24]`
  keeps a node 24 px inside the corner at any aspect ratio.
- Every node: `size` [w, h], `rotation` (degrees, clockwise, about its center), `scale` [x, y] (default [1, 1]; stretches the content, keeping the anchor point of the node in place), `opacity` (0–1), `visible`.
- `kind`: `rect` (`color`, `radius`, `strokeColor`, `strokeWidth`), `ellipse` (`color`, `strokeColor`, `strokeWidth`),
  `text` (`color`, `text` with "\n" for lines, `fontSize`, `fontWeight` 100–900, `align`: left/center/right; centered vertically in its box),
  `image` (`texture`: image path relative to `res/`), `arc` (a gauge: `color`, `thickness`, `startAngle` and `sweep` in degrees with
  0 = right and clockwise positive, `value` 0–1 = filled fraction, `track` 0–1 = opacity of the unfilled part). Colors are "#rrggbb".
- Canvases hold only these flat 2D nodes. Sprites (pictures on a plane in the world) stay in the 3D scene as a `sprite` component.
- Put static layout here and drive it from scripts with `ui::find`; keep `ui::` immediate drawing for procedural effects.

## src/*.cpp (C++ scripts)

When the runtime starts (the Run button; Esc stops), the editor compiles every `.cpp` / `.cc` / `.cxx` file under `src/`
together into one WebAssembly module (Emscripten `em++`, C++20, `-fno-exceptions -fno-rtti`) and runs it while the runtime plays.
Compile errors go to the editor's output log and nothing runs. Stop and run again after editing. Scripts are C++ only.

```cpp
#include "hyreal.h"
using namespace hyreal;

void start() {}                 // once, when the runtime starts
void update(float dt) {         // every frame; dt = seconds since the last frame
  if (Entity box = scene::find("Box")) box.setRotation({0, float(time()) * 90, 0});
  ui::fillColor("#ffffff");
  ui::font("600 24px system-ui");
  ui::fillText("Hello", 24, 40);
}
```

- Define `void start()` and `void update(float dt)` once in the whole project (both optional). Any number of files and headers;
  the C and C++ standard libraries are available (`<cmath>`, `<cstdio>`, `<string>`, `<vector>` …). `printf` goes to the output log.
- `src/hyreal.h` is the whole API, with comments. The editor rewrites it; read it, do not edit it.
- `scene::find(name)` gives an `Entity` (false when there is none): `position()`, `rotation()` (degrees), `scale()`, `visible()` and
  `setPosition({x, y, z})`, `setRotation`, `setScale`, `setVisible`. Values are relative to the parent, as in the scene file.
- `ui::` draws 2D over the viewport like an HTML canvas (paths, arcs, text, gradients, shadows), in px from the top left.
  It is cleared before every `update`, so draw everything each frame.
- `ui::find(name)` gives a `ui::Node` of a canvas (false when there is none): `setText`, `setValue` (arc, 0–1),
  `setPosition(x, y)`, `setSize`, `setRotation`, `setOpacity`, `setVisible`, `setColor` and the matching getters. Units are the canvas
  scene's reference px. Nodes are drawn under what `ui::` draws. Changes last until the runtime stops.
- `time()`, `width()` / `height()` (viewport px), `key("ArrowUp")` (`KeyboardEvent.code`), `localTime()`, `log(text)`.
- `pointer()` is the mouse (left button) or the first finger: `x`, `y` in the same px as `ui::`, `down`, and `pressed` / `released`, true only in the
  first `update` after it happened. Hit-test buttons with it (`ui::Node` positions are in canvas px, fitted to the viewport).
- The module runs in a sandbox: no files, no network, no threads. Everything a script moves or hides goes back to where it
  was when the runtime stops; nothing is saved to the scene.
- A crash (trap) is logged and stops the script.

## res/**/*.controller (an animation state machine, JSON)

```json
{
  "version": 1, "type": "animation-controller", "entry": "idle",
  "parameters": [
    { "name": "speed", "type": "number", "value": 0 },
    { "name": "grounded", "type": "bool", "value": true },
    { "name": "jump", "type": "trigger" }
  ],
  "states": [
    { "id": "idle", "name": "Idle", "clip": "Idle", "loop": true, "speed": 1, "x": 0, "y": 0 },
    { "id": "run", "name": "Run", "clip": "Run", "loop": true, "speed": 1, "x": 260, "y": 0 },
    { "id": "jump", "name": "Jump", "clip": "Jump", "loop": false, "speed": 1, "x": 130, "y": 140 }
  ],
  "transitions": [
    { "id": "t1", "from": "idle", "to": "run", "conditions": [{ "parameter": "speed", "op": "greater", "value": 0.1 }], "blend": 0.2, "afterClip": false },
    { "id": "t2", "from": "run", "to": "idle", "conditions": [{ "parameter": "speed", "op": "less", "value": 0.1 }], "blend": 0.2, "afterClip": false },
    { "id": "t3", "from": "any", "to": "jump", "conditions": [{ "parameter": "jump" }], "blend": 0.1, "afterClip": false },
    { "id": "t4", "from": "jump", "to": "idle", "conditions": [{ "parameter": "grounded", "op": "equal", "value": true }], "blend": 0.2, "afterClip": true }
  ]
}
```

- Set it on an animator (`"controller": "animations/hero.controller"`). The runtime starts in `entry` and plays that state's `clip` (a clip
  name the animator can play: one of its clips, a .anim file's name, or a clip inside its .glb).
- Each frame the transitions are checked in file order and the first one that holds is taken (one per frame). `from` is a state id or "any".
  All `conditions` must hold; `afterClip` also waits until the clip of the state being left has played once. `blend` is the cross-fade in seconds.
- `op` is "greater", "less", "equal" or "notEqual". Bools compare with true/false; a trigger holds while set and is cleared when a transition uses it.
- Scripts set parameters: `entity.setAnimationNumber("speed", v)`, `entity.setAnimationBool("grounded", true)`, `entity.triggerAnimation("jump")`
  (the entity that has the animator). `x`/`y` only place the boxes in the editor.

## res/animations/*.anim (an animation clip, JSON)

```json
{
  "version": 1, "type": "animation", "duration": 2,
  "tracks": [
    { "target": ["Hinge"], "property": "rotation", "keys": [
      { "time": 0, "value": [0, 0, 0], "easing": "smooth" },
      { "time": 2, "value": [0, 90, 0], "easing": "linear" }
    ] }
  ]
}
```

- `target`: names of the children to walk down from the entity with the animator; [] is that entity itself. The same file works on every
  entity whose children have the same names.
- `property`: "position", "rotation" (degrees, interpolated as written, so 0 to 720 is two turns) or "scale", relative to the parent.
- `easing` is how the value goes on to the next key: "linear", "smooth" or "step". Times are in seconds.

## res/materials/*.mat (a material, JSON)

```json
{
  "version": 1, "type": "material",
  "baseColor": "#ffffff", "baseColorTexture": "textures/wood.png",
  "metallic": 0, "metallicTexture": null,
  "roughness": 0.5, "roughnessTexture": null,
  "normalTexture": null, "normalScale": 1,
  "occlusionTexture": null, "occlusionStrength": 1,
  "emissive": "#000000", "emissiveIntensity": 1, "emissiveTexture": null,
  "tiling": [1, 1], "offset": [0, 0],
  "alphaMode": "opaque", "opacity": 1, "alphaCutoff": 0.5,
  "doubleSided": null
}
```

- Every key is optional; the values above (with `baseColorTexture`: null) are the defaults.
- Textures are .png, .jpg or .webp files, path relative to `res/`, or null. Each one multiplies the value next to it,
  so set `metallic`, `roughness` and `emissive` to 1 / "#ffffff" to use a texture as it is.
- `metallicTexture` is read from the blue channel, `roughnessTexture` from green, `occlusionTexture` from red
  (a packed ORM image can be used for all three; grayscale images also work).
- `normalTexture`: tangent space, OpenGL style (green points up).
- `tiling` repeats and `offset` moves all textures (U, V).
- `alphaMode`: "opaque", "mask" (cut out where alpha < `alphaCutoff`) or "blend" (see-through, uses `opacity`).
- `doubleSided`: true, false, or null to draw both sides only on flat shapes.
