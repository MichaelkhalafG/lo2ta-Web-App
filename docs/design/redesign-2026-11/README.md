# Redesign of 2026-11: Claude Design exports

Direction A "Gallery", softened (Michael, 2026-11-29). The exports are self-contained HTML files (each sub-board is
a nested bundle with its fonts, sample photos and scripts packed in), 37.6 MB together, so they stay out of git
(PLAN Q31): the files below sit in this folder on disk only (git-ignored) and a second copy is kept outside the
repository in `D:\coding\lokta-design-2026-11`. Open one in a browser to see the boards.

| File here | Exported as | Boards | sha256 |
|---|---|---|---|
| `shared-components.html` | Lokta — Public site.html | the shared components board | `c193dc6ff311252578e1654f0d37446c765944de302f2b894b7923aad08e6f6c` |
| `public-site-part1.html` | Lokta — Public site1.html | 17: home (AR, EN at 1280 and 390), the phone hero at 360, opportunities grid and list, unit page | `e91e00faa0c2a03fc9b731140592a80db9d1921d11bcd2f6b5ca6062a5516e27` |
| `public-site-part2a.html` | Lokta — Public site · part 2 (1 of 2).html | 36: opportunities filters, empty, loading; unit page accepts less, land, reserved, request form and errors, photo viewer | `5be8c7383e901a8b9940265ac319e6b007ce0ded53080ee3c20aa000ea781945` |
| `public-site-part2b.html` | Lokta — Public site · part 2 (2 of 2).html | 36: compounds index and page, calculator (buyer and seller, empty and result), sell, developers, signed-in header, phone menu | `4cac31b0dd7037a912852489390decbd0652c4e9b34a3a28650d1c0f31c5e618` |
| `public-site-part3.html` | Lokta — Public site · part 3.html | 58: about (with founders), buyers, how it works, FAQ, reports, contact (and errors, success, rate limited), 404, error, privacy, terms | `e60df72f99d29741c731f96877a985cec0932d84f6533d22a65c678215de2864` |

The words on the boards are a layout guide only: the site's texts come from the repository (Michael, 2026-11-29).
The identity changes table, the photo safeguards board and the per-board change lists were not part of the export;
the values used in the build are read from the boards themselves (PLAN Q32, 2.11).
