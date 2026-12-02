# Terra · image slots

Terra is the **grinder** line. 58 / 64 / 83 is the flat burr diameter in mm.

Placeholder PNGs sit here under the **final filenames**. Drop the real files in with the same
name and the pages pick them up with no HTML edit. Keep transparent PNG for the renders. If a
detail shot ships as JPG, change the extension in the matching `<img>` tag.

| File | Used in | Size | Background |
| --- | --- | --- | --- |
| `terra-58-cover.png` | hero stage · line-up card · og:image | 1068 × 740 px | light (ivory) |
| `terra-58-side.png` | 04 · technical data, 3:4 portrait frame | 900 × 1200 px | light (ivory) |
| `terra-58-detail-1.png` | 02 · burr set | 1200 × 900 px | light (ivory) |
| `terra-58-detail-2.png` | 02 · adjustment collar | 1200 × 900 px | light (ivory) |
| `terra-58-detail-3.png` | 02 · display & controls | 1200 × 900 px | light (ivory) |
| `terra-58-burr-geometry.png` | 03 · left card | 900 × 900 px | **dark** (#1d1d1b) |
| `terra-58-motor.png` | 03 · right card | 900 × 900 px | **dark** (#1d1d1b) |
| `terra-58-burrs.png` | 03 · grinding chamber | 1200 × 1200 px | **dark** (#0d0d0c) |

Same eight files for `terra-64-*` and `terra-83-*`, 24 in total.

The three dark slots sit on near-black panels, so those renders need a light subject or a
transparent background, not a white one.

## Status (2026-11-19)

Real files, generated from the official renders (`RCW *.png`, white background removed,
soft shadow kept) and from `font.png` (TFT display close-up):

- **Real** — `terra-58-cover/side`, `terra-64-cover/side`, `terra-83-cover/side` (transparent PNG);
  `terra-{58,64,83}-detail-2/3.jpg` (collar & TFT crops — note the **.jpg** extension);
  `terra-{58,64,83}-detail-1.jpg` (stopgap: crops of the burr size-comparison stock photo,
  size labels cropped out — the 83 slot actually shows the 98 mm burr).
- **Still placeholder** — every dark slot (`burr-geometry`, `motor`, `burrs`).
- `terra-64-cover.png` = `terra-83-cover.png` (Instant body is shared; burrs differ inside).
- `terra-58-detail-2/3.jpg` = copies of the 64 crops. The 58 actually ships an LCD, not the
  TFT shown — swap in a real 58 shot under the same name when one exists.
- Source files kept here: `RCW 58 instant.png`, `RCW 64 doser.png`, `RCW 64-83 I.png`, `font.png`,
  `flat-burr-coffee-grinder-size-comparison_*.webp` (source of the detail-1 crops).
  The catalogue moved to `assets/docs/terra-catalogo.pdf` (linked as the brochure download).
- Placeholders are generated in the catalogue skin style (mono type, red accent), 2026-11-20.

Pages: `terra-58.html` · `terra-64.html` · `terra-83.html`
Styles: `assets/css/terra.css`
