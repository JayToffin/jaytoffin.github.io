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
| `terra-58-burr-geometry.jpg` | 03 · left card | 900 × 900 px | **dark** (#1d1d1b) |
| `Terra_58_Instant_Cutaway.png` | 03 · right card + grinding chamber | 2000 × 2000 px | **dark** (#1d1d1b / #0d0d0c) |

Same eight files for `terra-64-*` and `terra-83-*`, 24 in total.

The three dark slots sit on near-black panels, so those renders need a light subject or a
transparent background, not a white one.

## Status (2026-12-03)

Real files, generated from the official renders (`RCW *.png`, white background removed,
soft shadow kept) and from `font.png` (TFT display close-up):

- **Real** — `terra-58-cover/side`, `terra-64-cover/side`, `terra-83-cover/side` (transparent PNG);
  `terra-{58,64,83}-detail-2/3.jpg` (collar & TFT crops — note the **.jpg** extension);
  `terra-{58,64,83}-detail-1.jpg` (stopgap: crops of the burr size-comparison stock photo,
  size labels cropped out — the 83 slot actually shows the 98 mm burr).
- **Section 03, 2026-12-03** — cutaway renders now fill the two engine slots on each page:
  `Terra_58_Instant_Cutaway.png` (58, both slots), `Terra_83_64_motor.png` (83 both slots, and
  the 64 motor card), `terra-64-grinding-chamber.png` (64 Doser, chamber slot).
  **These three ship on an opaque white background** — the only files here that do — so they
  read as white tiles on the near-black panels. Re-export them with a transparent background
  (or ask for a cut-out) when there is time.
  The left card now uses `terra-{58,64,83}-burr-geometry.jpg`: 1:1 crops of the same stock
  photo as `detail-1`, taken from the 1024 px source so the square is not a crop of a crop.
- `terra-64-side.png` re-centred 2026-12-03: the render sat 114 px left of centre because its
  drop shadow falls to the right and the whole group (body + shadow) had been centred, not the
  grinder. Canvas rebuilt around the body, shadow kept whole, exported 900 × 1200 again —
  the machine now reads ~8 % smaller in the frame, the price of not clipping the shadow.
  `terra-58-side.png` and `terra-83-side.png` were already within 2 %, left untouched.
- `terra-64-cover.png` = `terra-83-cover.png` (Instant body is shared; burrs differ inside).
- `terra-58-detail-2/3.jpg` = copies of the 64 crops. The 58 actually ships an LCD, not the
  TFT shown — swap in a real 58 shot under the same name when one exists.

## Cleanup (2026-12-03)

Every file in this folder is now referenced by a page. Deleted in the sweep: the old dark-slot
placeholders (`terra-{58,64,83}-motor.png`, `terra-{58,83}-burrs.png`,
`terra-{58,64,83}-burr-geometry.png`, `terra-64-grinding-chamber111.png`) and, on Rendi's call,
**the source material that used to live here**: `RCW 58 instant.png`, `RCW 64 doser.png`,
`RCW 64-83 I.png`, `font.png` (TFT close-up), `flat-burr-coffee-grinder-size-comparison_*.webp`
(source of the detail-1 and burr-geometry crops), plus `assets/docs/terra-catalogo.pdf`.

They were tracked, so git still has every byte. To get one back:

```sh
git log --oneline -- "Officine-Allegra-V2/assets/images/terra/font.png"   # find the last commit that had it
git checkout <commit>^ -- "Officine-Allegra-V2/assets/images/terra/font.png"
```

Re-exporting a render or re-cropping a burr means pulling the source back first.

Pages: `terra-58.html` · `terra-64.html` · `terra-83.html`
Styles: `assets/css/terra.css`
