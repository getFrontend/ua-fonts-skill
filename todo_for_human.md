# Human Verification Checklist (`todo_for_human.md`)

> **Policy:** An AI agent MUST NEVER set `license.verified_by_human: true` on its own.
> Catalog v2.2.0 contains **148 fonts**: **104 programmatically verified** on real font binaries (`status: "verified"`) and **44 `draft`** entries (34 Ukrainian Rentafont/login-gated fonts awaiting archive download + 10 Google Fonts where `check_glyphs.py` detected missing Ukrainian glyphs in Fontsource WOFF2).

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

## 2. Human License Sign-Off for 104 Programmatically Verified Fonts

All **104 `status: "verified"`** entries passed 33/33 uppercase + 33/33 lowercase Ukrainian letter checks on real binaries (`Fixel`, `Road UI`, `Road UA`, `Proba Nav2`, `Arsenal`, `Arsenal SC`, `Hack`, + 23 Ukrainian fonts verified in Batch 1: `Kyiv*Type` × 3, `e-Ukraine`, `Nyght Serif`, `Murs Memes`, `Murs Gothic Wide Dark`, `Brinky Mono`, `NAMU` × 4, `Kyiv Region Type`, `DR Refunk FREE`, `Rutenia`, `Mak`, `Work Sans (TsankoType)`, `Mariupol`, `Zakon Text`, `Kharkiv Tone`, `Misto`, `Ermilov`, `Koziyar`, + 74 Fontsource Google Fonts).

- [ ] Review `OFL.txt` / `LICENSE` / `CC-BY-ND-4.0` / `CC-BY-NC-ND-4.0` (`Proba Nav2` is **non-commercial only**) terms and flip `license.verified_by_human: true` + `verified_date: "YYYY-MM-DD"`.
- [ ] Note `U+02BC` (`ʼ`) caveats already recorded in `data/fonts.json` (`Fixel v1.000`, `Proba Nav2 v2.001`, `Mariupol`, `Kharkiv Tone`, `Misto`, `Ermilov`, `Mak`, `Hack v3.003`, `Wix Madefor Text/Display`, `Yanone Kaffeesatz`, `Ruda`, `Advent Pro`, `Anonymous Pro`, `Gabriela`, `Kablammo` — all have `’` `U+2019` and full 33+33 Ukrainian letters, but omit `ʼ` `U+02BC`).

---

## 3. Remaining 34 Ukrainian Draft Entries (Login-Gated on Rentafont / KTF / Vseosvita)

23 Ukrainian fonts with public official downloads are already verified and live in the gallery (16 open-license WOFF2 via `getFrontend/ua-fonts-cdn` + 7 vector SVG specimens in `assets/specimens/`). The remaining **34** require an account login on Rentafont (32), Kyiv Type Foundry checkout (`ktf-metro`), or Vseosvita (`propysy`):

1. Download the official archive locally into `<input-dir>/<font-id>.zip` or `<input-dir>/<font-id>/` (run `python3 scripts/build_previews.py --list-targets` for the exact 34 IDs and URLs).
2. Read the bundled `LICENSE` / EULA and confirm **commercial web (`@font-face` WOFF2)** rights (pay special attention to `CC-BY-ND-4.0` for `UAF Memory`, Desktop-only promo weights like `Otoiwo Grotesk`, and Demo cuts like `Epoch YP` and `Vernyhora`).
3. Run `python3 scripts/build_previews.py --input-dir <dir> --cdn-dir ../ua-fonts-cdn --cdn-repo getFrontend/ua-fonts-cdn --cdn-ref <SHA> --update-catalog`.

- [ ] **Remaining open-license CDN targets (4):** `mars-type`, `uaf-memory`, `nastup`, `grunt-grotesk`.
- [ ] **Remaining Ukrainian freeware SVG targets (9):** `ktf-metro`, `volja`, `holos`, `it-gaby-play`, `kavun`, `lutsk-type`, `lugatype`, `kobzar-ks`, `propysy`.
- [ ] **Remaining Ukrainian free individual weights SVG targets (21):** `anglecia-pro`, `cy-grotesk-std`, `cy-grotesk`, `prostir-sans`, `irpin-type`, `fiorina-title`, `fiorina-text`, `fiorina-grande`, `accia-sans`, `accia-flare`, `accia-piano`, `accia-moderato`, `accia-forte`, `otoiwo-grotesk`, `geraldton`, `mazzard-m`, `zerno`, `dr-krapka-square`, `alexer-pro`, `epoch-yp`, `vernyhora`.
- [ ] **Charity candidate (optional note):** `Цибулька` by Anna Maslik (open license via 500 UAH donation — decide whether to add a `charity` license tier).
