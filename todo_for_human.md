# Human Verification Checklist (`todo_for_human.md`)

> **Policy:** An AI agent MUST NEVER set `license.verified_by_human: true` on its own.
> Catalog v2.1.0 contains **148 fonts**: **81 programmatically verified** on real WOFF2 binaries (`status: "verified"`) and **67 `draft`** entries (57 Ukrainian author/Rentafont fonts awaiting local archive check + 10 Google Fonts where `check_glyphs.py` detected missing Ukrainian glyphs in Fontsource WOFF2).

---

## 1. Priority Binary Findings — 10 Google Fonts Missing Ukrainian Glyphs in Fontsource WOFF2

During our automated WOFF2 audit of all 86 Fontsource packages, `scripts/check_glyphs.py` discovered **10 fonts from Google Fonts that lack `Є, І, Ї, Ґ` or Cyrillic in their Fontsource WOFF2 binaries**. They remain in `data/fonts.json` as `status: "draft"` with explicit warning badges so humans can decide whether to replace them, check newer upstream TTF releases, or remove them:

| ID | Family | Missing in Fontsource WOFF2 | Action Needed |
| --- | --- | --- | --- |
| `ibm-plex-sans-condensed` | IBM Plex Sans Condensed | No `cyrillic` subset in Fontsource package | Check upstream `IBM/plex` GitHub release for Cyrillic Condensed WOFF2 |
| `azeret-mono` | Azeret Mono | No `cyrillic` subset in Fontsource package | Check upstream Displaay GitHub release for Cyrillic support |
| `pixelify-sans` | Pixelify Sans | Missing uppercase `І`, `О`, `П` | Verify full Google Fonts TTF; remove or report upstream if broken |
| `bellota-text` | Bellota Text | Missing `Є є І і Ї ї Ґ ґ` (Russian Cyrillic only) | Consider removing from Ukrainian web catalog |
| `bellota` | Bellota | Missing `Є є І і Ї ї Ґ ґ` (Russian Cyrillic only) | Consider removing from Ukrainian web catalog |
| `dotgothic16` | DotGothic16 | Missing `Є є І і Ї ї Ґ ґ` | Consider removing from Ukrainian web catalog |
| `rampart-one` | Rampart One | Missing `Є є І і Ї ї Ґ ґ` | Consider removing from Ukrainian web catalog |
| `train-one` | Train One | Missing `Є є І і Ї ї Ґ ґ` | Consider removing from Ukrainian web catalog |
| `reggae-one` | Reggae One | Missing `Є є І і Ї ї Ґ ґ` | Consider removing from Ukrainian web catalog |
| `hachi-maru-pop` | Hachi Maru Pop | Missing `Є є І і Ї ї Ґ ґ` | Consider removing from Ukrainian web catalog |

---

## 2. Human License Sign-Off for 81 Programmatically Verified Fonts

All **81 `status: "verified"`** entries passed 33/33 uppercase + 33/33 lowercase Ukrainian letter checks on real WOFF2 binaries (`Fixel`, `Road UI`, `Road UA`, `Proba Nav2`, `Arsenal`, `Arsenal SC`, `Hack`, + 74 Fontsource Google Fonts).

- [ ] Review `OFL.txt` / `LICENSE` / `CC-BY-ND-4.0` / `CC-BY-NC-ND-4.0` (`Proba Nav2` is **non-commercial only**) terms and flip `license.verified_by_human: true` + `verified_date: "YYYY-MM-DD"`.
- [ ] Note `U+02BC` (`ʼ`) caveats already recorded in `data/fonts.json` (`Fixel v1.000`, `Proba Nav2 v2.001`, `Hack v3.003`, `Wix Madefor Text/Display`, `Yanone Kaffeesatz`, `Ruda`, `Advent Pro`, `Anonymous Pro`, `Gabriela`, `Kablammo` — all have `’` `U+2019` and full 33+33 Ukrainian letters, but omit `ʼ` `U+02BC`).

---

## 3. 57 Ukrainian Draft Entries Requiring Local Download, EULA Check & Preview Build (Variant A)

For each Ukrainian font hosted on Rentafont, Tunera, Kyiv Type Foundry, or author sites:
1. Download the official archive locally into a folder named `<input-dir>/<font-id>.zip` or `<input-dir>/<font-id>/` (never commit font binaries to this repo; remember Rentafont free download is free while Rentafont CDN hosting is paid). Run `python3 scripts/build_previews.py --list-targets` to see the exact 20 open-license CDN targets and 37 SVG-specimen targets.
2. Read the bundled `LICENSE` / EULA and confirm **commercial web (`@font-face` WOFF2)** rights (pay special attention to `CC-BY-ND-4.0` no-modification rules, Desktop-only promo weights like `Otoiwo Grotesk`, Demo cuts like `Epoch YP` and `Vernyhora`, and `Zakon Text` 2026 beta terms).
3. Run `python3 scripts/build_previews.py --input-dir <dir> --cdn-dir ../ua-fonts-cdn --cdn-repo getFrontend/ua-fonts-cdn --cdn-ref <SHA> --update-catalog` to run `check_glyphs.py`, export open-license WOFF2 to the separate CDN repo, generate vector SVG specimens in `assets/specimens/`, and update `data/fonts.json`.

- [ ] **Ukrainian fully free drafts (34):** `kyiv-type-sans`, `kyiv-type-serif`, `kyiv-type-titling`, `e-ukraine`, `work-sans-tsanko`, `mariupol`, `mars-type`, `nyght-serif`, `zakon-text`, `murs-memes`, `ktf-metro`, `uaf-memory`, `murs-gothic-wide-dark`, `nastup`, `brinky-mono`, `namu-pro`, `namu-old-style`, `namu-art-nouveau`, `namu-modernism`, `kyiv-region-type`, `dr-refunk-free`, `volja`, `holos`, `it-gaby-play`, `kavun`, `kharkiv-tone`, `misto`, `ermilov`, `lutsk-type`, `lugatype`, `kobzar-ks`, `koziyar`, `rutenia`, `propysy`.
- [ ] **Ukrainian free individual weights drafts (23):** `anglecia-pro`, `cy-grotesk-std`, `cy-grotesk`, `prostir-sans`, `grunt-grotesk`, `mak`, `irpin-type`, `fiorina-title`, `fiorina-text`, `fiorina-grande`, `accia-sans`, `accia-flare`, `accia-piano`, `accia-moderato`, `accia-forte`, `otoiwo-grotesk`, `geraldton`, `mazzard-m`, `zerno`, `dr-krapka-square`, `alexer-pro`, `epoch-yp`, `vernyhora`.
- [ ] **Charity candidate (optional note):** `Цибулька` by Anna Maslik (open license via 500 UAH donation — decide whether to add a `charity` license tier).
