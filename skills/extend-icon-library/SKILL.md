---
name: extend-icon-library
description: Draw an icon that an existing open-source icon library is missing (Lucide, Heroicons, Tabler, Phosphor, Material Symbols, Iconoir, Hugeicons, or any folder of SVGs) so it looks like the library drew it itself, with the same grid, stroke, corners, padding, detail and file format, in each variant the library ships (outline, solid, fill, duotone). Use this whenever someone using an icon library needs an icon it doesn't have ("Heroicons has no CCTV icon", "add a tiffin icon in Lucide style", "make a Material Symbol for a receipt printer", "this Phosphor set needs a pressure cooker"), or wants a custom icon to sit next to library icons without looking out of place, even if they only say "add an icon for X" in a project that already uses one of these libraries.
metadata:
  homepage: https://github.com/svatsa159/extend-icon-library
---

# Extend an icon library

A new icon passes as the library's own when every number matches (grid, stroke width, caps, corner radii, padding, line weight as rendered, precision, file wrapper) *and* it is drawn the way that library draws things: its keyshapes, its level of detail, its viewing angle, its habits. The numbers come from measuring the library's real files with the scripts here. The habits come from reading 6–8 of its icons for related objects. Then you prove it by rendering the new icon among real ones.

This file is the method, and it is the same for every library. **Everything specific to one library is in that library's own file in [`libraries/`](libraries/README.md).** Read that one file and follow it alongside the steps below.

All scripts are in `scripts/` (Node 20.9+). Install once: `npm install --prefix <skill-dir>/scripts`. The commands below are written `node scripts/…`: run them from the project's folder with the full path to the skill's `scripts/`. They read the library from the project's `node_modules`, or download the package once with `npm pack` into `~/.cache/extend-icon-library` (no install scripts run). Their measurements are cached there too; set `EXTEND_ICON_CACHE=<folder>` to use another place. Nothing from a library is bundled with this skill.

## 1. Pin down the request, and find the library's file

- **Library and version:** from the request, or from the project's `package.json`. Then open its file: `libraries/<name>.md` ([the list](libraries/README.md)). Its `name` is what you pass to the scripts; its `aliases` are the other package names it goes by.
- **No file for this library?** Say so to the user, and tell them both ways forward. Then carry on with the first unless they ask for the second:
  - **Work from a folder of its SVGs now.** The folder is where its package keeps the `.svg` files: under the project's `node_modules/<package>/`, or run `npm pack <package>` in a scratch folder and unpack it. Read its LICENSE first. Every script takes `--dir <folder>`; write `x` where the library and the variant would go:
    ```bash
    node scripts/profile.mjs x x --dir <folder>
    node scripts/find.mjs x "cctv, camera" --dir <folder>
    node scripts/finalize.mjs x x drawn.svg <name>.svg --name <name> --dir <folder>   # add --one-line if its files are one line
    node scripts/check.mjs x x <name>.svg --dir <folder>
    node scripts/similar.mjs x x <name>.svg --dir <folder> --same <lib:variant:name>,...
    node scripts/lineup.mjs lineup.png x x --dir <folder> --new <name>.svg --neighbors a,b,c   # leave --new out to look at matches
    ```
    With no library file the scripts see no tags (search names with more synonyms), each SVG folder the package ships is one variant, and the notes a file would give you (how it draws, how a project uses an icon, the licence line) come from reading its icons, its README and its LICENSE.
  - **Add the library properly**, so the next icon starts from its rules: copy `libraries/_template.md` and follow "Contributing: add a library" in the repo's README.
- **Variants:** draw every variant the project uses. If it doesn't say, draw the default variants the library's file lists (`defaultVariants` in its block), at its default weight. (`defaultVariant`, singular, is only the one the scripts assume when you pass none. If the user asks for "the default variant", that is the one.)
- **The object:** what it is, and the form people recognise. "CCTV" is the wall-mounted bullet camera on a bracket, not a webcam.

## 2. Make sure it's really missing

```bash
node scripts/find.mjs <library> "cctv, security camera, surveillance camera, cam"
```

Give 3–6 names: the object, its synonyms, and the words a library would file it under. A strong match means the library may already have it under another name. `find.mjs` prints the folder the files are in. Look at the top matches before deciding:

```bash
node scripts/lineup.mjs matches.png <library> <variant> --neighbors <match>,<match>,<match>
```

- **It exists:** tell the user its exact name and how to import it (the library's file, "Use it next to the library"), and stop, unless they still want a new drawing. If they do, don't open or render the library's own version, or its relatives (`-off`, `-filled`, `-2`), until yours is final: you would copy it.
- **Several icons fit:** show them, and recommend the one that fits what the user is building.
- **It exists in one variant only:** `find.mjs` searches the library's default variant. Run it again with `--variant <v>` for each variant the project uses. If the icon is there in some and missing in others, say which, and offer to draw the missing variant to match the existing one.

The library's file says whether it ships tags. Without tags `find.mjs` only matches names, so try more synonyms, and **product and brand names too**. When a library has a near-miss (a branded product where you need the generic object), say so to the user rather than silently drawing.

## 3. Learn the library

```bash
node scripts/profile.mjs <library> <variant>
```

This measures the variant's real files: viewBox, root tag, stroke width, caps and joins, which elements and attributes it uses, opacities, number precision, and how its icons render (line weight, size, edge margin, ink coverage, balance) as percentiles. Keep the output: these are the rules, and `check.mjs` holds you to them. The library's file has the same numbers for the version it was written against; trust the fresh ones.

Then pick **6–8 neighbours**: icons for objects related to yours, from the same category (for CCTV: camera, video camera, TV, phone, printer; for a tiffin: cooking pot, bowl, cup, package). Find them with `find.mjs`, which also prints the folder the files are in. **Read their source** (`cat` them) and write down what the numbers don't say:

- **Keyshapes and sizes:** how big a main body is on the grid, and its typical corner radii.
- **How details are made:** drawn lines, dots, cut-outs, or gaps.
- **Detail level:** how many parts a neighbour of similar complexity has. Match it; don't out-detail the library.
- **View:** straight-on, or the library's own three-quarter angle.
- **Code habits:** one path or many elements; absolute or relative commands; arcs or beziers for corners; where `stroke-*` attributes sit (root or each path).

The library's file has these notes ("How it draws"). Confirm them against the neighbours: libraries drift between versions.

Never type path data from memory. You will not always notice you're doing it: popular libraries are in your training data, and a "fresh" drawing of an object the library already ships can come out as that icon, byte for byte. That's why step 5 has a copy gate. For objects the library genuinely lacks there's nothing to recall, but the same object in *another* library is: don't let one library's version leak into another's.

If you do remember how a library draws this object, don't steer by the memory in either direction, neither towards it nor away from it. Decide each choice from the object first, then from a neighbour. Choose your drawing by eye before you run the copy gate: nudging coordinates until the number drops under the limit defeats the gate.

## 4. Draw

Work in the library's own units. First find the **one feature that makes the object recognisable at 24px**, and give it room. For a tiffin it's the stack of tiers with rims sticking out at each joint; without them it reads as a backpack or a box. For a receipt printer it's the torn receipt coming out of the top. Then plan the drawing on the grid: the object's silhouette as 2–4 keyshapes, sized like the neighbours' keyshapes. Then write the geometry, with code for anything you would otherwise approximate (circles on a slant, arcs, parallel offsets). A throwaway Node script that prints path data is fine.

How each variant is built is in the library's file ("Drawing each variant"). There are four ways:

- **Stroke-built variants:** write the SVG directly, the way the neighbours are written.
- **Line icons shipped as fills:** draw a *skeleton*: the same line drawing, as strokes at the library's line thickness in its units, with its caps and joins. Then expand it: `node scripts/outline.mjs skeleton.svg out.svg`.
- **Solid variants:** the body becomes one filled silhouette, and the details the outline drew as lines become cut-outs at least 1 display px wide. Draw the body with `fill="currentColor"` and the cut-outs with `data-cut="true"` in a skeleton, then run `outline.mjs`. The silhouette alone must still read as the object.
- **Duotone:** the regular icon, plus the main body as a separate path at the library's opacity, drawn first.

A skeleton is a plain SVG in the library's viewBox. Stroke settings on the root apply to every element; a filled dot says so itself, or it inherits the stroke and comes out fatter:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round">
  <rect x="40" y="48" width="176" height="160" rx="16"/>               <!-- a body, as a line -->
  <line x1="40" y1="96" x2="216" y2="96"/>                             <!-- a detail line -->
  <circle cx="80" cy="72" r="12" fill="currentColor" stroke="none"/>   <!-- a filled dot -->
</svg>
```

`outline.mjs` reads `path`, `rect`, `circle`, `ellipse`, `line`, `polyline` and `polygon`. Add `data-cut="true"` to an element to subtract it from the others (a stroked cut leaves a gap of its width; a filled cut leaves a hole). A cut is taken out of everything on its layer, so nothing can be drawn inside one. `<g>` and `transform` are not read: write a tilt into the coordinates.

For all of them:

- Draw shared parts once and reuse their exact coordinates across variants, so the outline and solid versions line up.
- Optical size: circles a little larger than squares; balance asymmetric objects by their mass, not their bounding box. Match the neighbours' live area, and aim for the library's **median** size (`profile.mjs`), not just inside its range. Drawings made from habit come out small. If the two disagree, a neighbour of the same kind wins: a boxed appliance is sized like the library's other boxed appliances, not like its median icon.
- **Where one stroke ends on another, end it exactly on the other stroke's centre line.** With round caps, an end that sits even a fifth of a unit inside the far edge shows as a bump. Look at every joint at large size: `lineup.mjs … --big 480` draws each tile that large.

Then give it the library's wrapper, precision and path syntax (paths from `outline.mjs` are rewritten in the library's command style: absolute or relative, its separators, its precision). One limit: curves that come out of `outline.mjs` stay cubic béziers where the library itself would write arcs. The render matches; the source does not read quite like the library's. The input needs only an `<svg>` root with the library's viewBox, and your shapes; the root tag is replaced, and anything the library puts in every file is added for you (its file says what):

```bash
node scripts/finalize.mjs <library> <variant> drawn.svg <name>.svg --name <name>
```

Name the file in the library's naming style (its file, "File and naming").

## 5. Check by numbers, then by eye

```bash
node scripts/check.mjs <library> <variant> <name>.svg
node --expose-gc --max-old-space-size=512 scripts/similar.mjs <library> <variant> <name>.svg --same <lib:variant:name>,...
node scripts/lineup.mjs lineup.png <library> <variant> --new <name>.svg --neighbors a,b,c,d,e,f [--dark]
```

`check.mjs` compares the file with the library's rules and its rendered metrics with the library's own spread. FAIL means fix it: wrong viewBox, stroke width, caps, opacities, colours, foreign elements, or a line weight, size or margin outside what the library itself does. WARN means look at that point on the lineup. For scale, about 1 in 8 of a library's *own* icons FAILs at least one metric, so a FAIL on a metric is a strong hint, not proof. Look before you redraw. One known case: where many of a library's icons share the lowest or highest value of a metric (a set where a quarter of the icons touch the canvas edge, say), `check.mjs` FAILs an icon at that same value. If the real neighbours of the same kind get the identical FAIL, match the neighbours and say so in your report.

`similar.mjs` is the copy gate. It measures rendered overlap with every icon in the library, and with `--same` icons of the same object: the library's own if it has one, and every other library's version. Find those by running `find.mjs` on each library with the object's synonyms; a library without tags may file it under another word, and its file says so where that is known. The form is `lib:variant:name`, and an empty variant means that library's default one: `--same lucide::cctv,tabler:outline:device-cctv,phosphor:regular:security-camera`. Each name must exist in the variant you give it (solid sets are small, so check with `find.mjs --variant`), and one list covers every file you pass. **FAIL = a copy: same-object overlap ≥ 0.80, or ≥ 0.98 with any icon. Draw it again from the object.** A FAIL here is never fine, whatever `check.mjs` says. A reproduced icon passes every style check, because it *is* the library's style. 0.80–0.98 with an unrelated icon is a WARN: real icons share shapes, so put the pair on a lineup and look. The thresholds, and how the library's own icons score against them, are in its file ("Copy check"). Run it with the node flags shown; it caches the library's masks on first use.

Read the lineup PNG. Check:

- In the toolbar strip at real size, does any icon jump out? Squint: is the new one as dark, as big and as busy as its neighbours?
- Large: same corner radii, same cap shapes, same gap widths, same angle as the neighbours? Is every joint clean?
- Small: is every gap open at display size? Can you name the object without its label?
- Solid next to outline: same silhouette, same position?
- On `--dark`, does it hold up?

Fix and re-run until neither script FAILs and nothing jumps out. Every variant goes on a lineup before you report it. Save the final lineup PNGs with the icons: they are the proof.

## 6. Hand it over

- Put the SVGs where the project keeps its own icons, never inside `node_modules`.
- Show how to use them next to the library: the snippet is in its file ("Use it next to the library"). With no library file, take it from the package's README.
- **Licence:** the icon is your own drawing in the library's style. Keep the library's licence notice with the project's third-party notices; the exact line, and anything that must not be imitated, is in its file ("Licence and attribution"). With no library file, take the notice from the package's LICENSE.
- **Record it** in `EXTENDED-ICONS.md` at the project root (in the icons' folder, if there is no project), so the next icon matches this one: library and version; variants; the profile numbers you drew to; the neighbours used; your notes from step 3; and each icon added, with any decision a later session might "fix" without knowing why.
- Report with the lineup images, and say plainly if any check stayed WARN and why. If the library had no file, say in the report that it can be added from the template ("Contributing: add a library" in the repo's README), so the next icon starts from its rules.

## Gotchas

These hold for every library. Each library's own are at the end of its file.

- `find.mjs` matching "camera" is not the object being there. Look at the matches.
- Library icons of a device are often drawn at an angle. That's a per-icon choice, not a rule. Copy the angle only if neighbours of the same kind use it. When the object itself is normally seen at an angle (a wall camera points down) and the library draws its devices flat, either is defensible: choose one, and tell the user the other is on offer.
- Match the element types `profile.mjs` lists, or `check.mjs` will WARN.
- An icon that comes out too heavy (ink coverage FAILs) has too many parts or too much fill for its size. Run `check.mjs` on the real neighbours' files to see how they score, then drop a part or open up the largest filled area.
- Don't fix a "too light" icon with a heavier stroke. Stroke width is fixed per library. Fill more of the live area, use a bigger keyshape, or add a part the neighbours would have.
- `<mask>`, `<clipPath>`, gradients and filters are refused unless the library itself uses them. Cut-outs are compound paths (`fill-rule="evenodd"`) or booleans from `outline.mjs`.
- Letters and numbers inside icons blur at small sizes and don't translate. Avoid them unless the library does it for this kind of object.
- A solid variant hides a bad joint, because it is all filled. Check joints on the line variant.
