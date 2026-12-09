# Material Symbols

Measured with `scripts/profile.mjs` on `@material-symbols/svg-400` 0.50 (December 2026), which packages Google's Material Symbols at weight 400. Re-run it on the version in front of you: libraries change.

```json library
{
  "name": "material",
  "title": "Material Symbols",
  "aliases": [
    "material-symbols",
    "@material-symbols/svg-400"
  ],
  "package": "@material-symbols/svg-400",
  "source": "https://github.com/google/material-design-icons",
  "licence": "Apache-2.0",
  "attribution": "Material Symbols by Google, Apache License 2.0",
  "built": "fill",
  "naming": "snake_case (camera_outdoor), -fill suffix",
  "defaultVariant": "outlined",
  "defaultVariants": [
    "outlined",
    "outlined-fill"
  ],
  "variants": {
    "outlined": {
      "dir": "outlined",
      "notSuffix": "-fill"
    },
    "outlined-fill": {
      "dir": "outlined",
      "suffix": "-fill"
    },
    "rounded": {
      "dir": "rounded",
      "notSuffix": "-fill"
    },
    "rounded-fill": {
      "dir": "rounded",
      "suffix": "-fill"
    },
    "sharp": {
      "dir": "sharp",
      "notSuffix": "-fill"
    },
    "sharp-fill": {
      "dir": "sharp",
      "suffix": "-fill"
    }
  },
  "write": {
    "oneLine": true
  },
  "copyCheck": {
    "sameObjectFail": 0.8,
    "anyIconFail": 0.98,
    "anyIconWarn": 0.8
  }
}
```

The block above is what the scripts read (`scripts/libs.mjs`). Everything below is for whoever draws.

## Rules

- **Grid:** `viewBox="0 -960 960 960"`. The y axis runs from -960 to 0.
- Shipped as **fills**: one `<path>`, no `fill` attribute (it inherits).
- **Line thickness at weight 400:** 60 units (`m0-60`, `h-60`). Rendered: median 1.64 px at 24 px.
- **Size:** median 0.83 of the canvas. The live area is about 80 to 880 on both axes.
- **Corner radius:** on big rectangles in `outlined`, 60 on the outside with a square inside corner (`videocam`: `q-24 0-42-18t-18-42` outside, `v-520` inside); rounder in `rounded`, square in `sharp`.

## Variants

Three styles, each with a filled twin: `outlined`, `rounded`, `sharp`, and `outlined-fill`, `rounded-fill`, `sharp-fill`. Draw `outlined` and `outlined-fill` by default. Weight 400 only; grade and optical size are not covered.

## How it draws

- Integers or 1 to 2 decimals. `h` and `v` for straight runs. Corners with `q` quadratic curves (`q0-24 18-42t42-18`), `t` for smooth continuation.
- `outlined` has **square line ends** and modest outer radii. `rounded` rounds every corner and end. `sharp` has square corners.
- Filled twin: interior spaces filled in, small details kept as holes.

## File and naming

- Root: `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 -960 960 960">`.
- The whole file is one line, with no line break at the end. `finalize.mjs` writes it that way.
- Names: snake_case (`camera_outdoor`, `print`). The filled twin is `<name>-fill.svg` in this package.

## Is it really missing?

The package ships no tags, so `find.mjs` matches names only. Try **product and brand names too**: Material files its security cameras as `nest_cam_*`, which a search for "cctv" never reaches. Those are pebble-shaped Nest products, not a bullet CCTV camera. The closest drawing is under yet another name: `speed_camera`, a tilted bullet camera on an L-shaped post, meant for traffic enforcement. When there is a near-miss like these, say so rather than silently drawing. Other objects hide under unexpected words too: the fridge is `kitchen`.

## Getting the real SVGs

The scripts read `@material-symbols/svg-400` from the project's `node_modules`. If it isn't installed they download it once with `npm pack @material-symbols/svg-400` into `~/.cache/extend-icon-library` (no install scripts run). The icons are in `outlined/`, `rounded/` and `sharp/`; filled twins end in `-fill.svg`. Nothing from the library is bundled with this skill.

## Drawing each variant

- **outlined, rounded, sharp:** line icons shipped as fills. Draw a *skeleton* as strokes 60 units wide on the `0 -960 960 960` canvas (square ends for `outlined`), then expand it with `node scripts/outline.mjs skeleton.svg out.svg`.
- **A big rectangle in `outlined`** has an outer corner radius of 60 and a square inner corner (`videocam`, `tv`). In a skeleton that is `rx="30"` on the centre line under the 60 stroke, with miter joins and butt caps.
- **-fill twins:** the body solid, small details as cut-outs. Body with `fill="currentColor"`, cut-outs with `data-cut="true"`, then `outline.mjs`. Two habits of the filled set: a line that divides a body becomes a gap 60 wide (`propane_tank-fill`, `multicooker-fill`), and a sheet of paper on a solid body stays hollow (`print-fill`, `adf_scanner-fill`).

## Copy check

Run `similar.mjs` on every new icon (SKILL.md step 5). For this library:

- **FAIL (a copy):** overlap of 0.80 or more with an icon of the *same object* (named with `--same`), or 0.98 or more with *any* icon.
- **WARN (look at it):** 0.80 to 0.98 with an unrelated icon. Put the pair on a lineup.
- **How its own icons score** (December 2026, about 160 icons per set): 12.5% (outlined) and 11.2% (fill) get at least one `check.mjs` FAIL. Closest unrelated icon: median overlap 0.74 outlined, 0.83 fill; 39% and 52% are at 0.80 or more; 4.2% and 12% at 0.95 or more.
- **Same-object icons to name with `--same`:** other libraries' versions of the object, plus any Material near-miss (for a CCTV camera: `material:outlined:speed_camera` and `material:outlined:nest_cam_outdoor`).

## Use it next to the library

An icon Material Symbols already has: with the font, `<span class="material-symbols-outlined">videocam</span>` (the name is the file name); with the SVG package, import the file itself, `@material-symbols/svg-400/outlined/videocam.svg` (the filled twin is `videocam-fill.svg`).

A new icon: inline the SVG, or add it to the icon font as a custom glyph.

## Licence and attribution

Apache License 2.0. Keep the licence with the project and add a NOTICE line for derived icons, for example: "These icons are original drawings made in the style of Material Symbols (Apache License 2.0). They are not part of Material Symbols and are not endorsed by Google." The package's licence file names no copyright holder, so don't print a copyright line you can't source.

## Examples

In the skill's repository (not in an installed copy of the skill), with lineups against real icons: [`examples/material/`](../../../examples/material/). A CCTV camera, a tiffin carrier and a receipt printer, each as `outlined` and `outlined-fill`, with a NOTICE file.

## Gotchas

- Keep every coordinate between -960 and 0 on y.
- 3,946 icons at this weight: `profile.mjs` measures a sample of about 650.
