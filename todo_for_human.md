# Human Verification Checklist (`todo_for_human.md`)

> **Policy:** An AI agent MUST NEVER set `license.verified_by_human: true` on its own.
> Every item below lists the exact checks a human maintainer should perform before flipping `verified_by_human: true`, setting `verified_date: "YYYY-MM-DD"`, or promoting a `draft` font to `status: "verified"` in [`data/fonts.json`](data/fonts.json).

---

## 1. Human License Sign-Off for Programmatically Verified Fonts (14 fonts)

These fonts already passed `scripts/check_glyphs.py` on real binaries from canonical GitHub/Fontsource repos and had their `OFL.txt` / `LICENSE.txt` read programmatically. A human still needs to sign off on `verified_by_human: true` and `verified_date`:

| ID | Family | SPDX | License Source | Glyph Check Caveats |
| --- | --- | --- | --- | --- |
| `arsenal` | Arsenal | OFL-1.1 | https://github.com/alexeiva/Arsenal/blob/master/OFL.txt | 100% OK (33+33, `ʼ`, `́`, `₴`) |
| `arsenal-sc` | Arsenal SC | OFL-1.1 | https://github.com/google/fonts/blob/main/ofl/arsenalsc/OFL.txt | 100% OK (33+33, `ʼ`, `́`, `₴`) |
| `fixel` | Fixel | OFL-1.1 | https://github.com/MacPaw/Fixel/blob/main/OFL.txt | 33+33 OK, `’` & `₴` OK; missing `ʼ` (U+02BC) & `́` (U+0301) in v1.000 |
| `playpen-sans` | Playpen Sans | OFL-1.1 | https://github.com/google/fonts/blob/main/ofl/playpensans/OFL.txt | 100% OK (33+33, `ʼ`, `́`, `₴`) |
| `caveat` | Caveat | OFL-1.1 | https://github.com/google/fonts/blob/main/ofl/caveat/OFL.txt | 100% OK (33+33, `ʼ`, `́`, `₴`) |
| `pacifico` | Pacifico | OFL-1.1 | https://github.com/google/fonts/blob/main/ofl/pacifico/OFL.txt | 100% OK (33+33, `ʼ`, `́`, `₴`) |
| `amatic-sc` | Amatic SC | OFL-1.1 | https://github.com/google/fonts/blob/main/ofl/amaticsc/OFL.txt | 100% OK (33+33, `ʼ`, `́`, `₴`) |
| `pangolin` | Pangolin | OFL-1.1 | https://github.com/google/fonts/blob/main/ofl/pangolin/OFL.txt | 100% OK (33+33, `ʼ`, `́`, `₴`) |
| `bad-script` | Bad Script | OFL-1.1 | https://github.com/google/fonts/blob/main/ofl/badscript/OFL.txt | 100% OK (33+33, `ʼ`, `́`, `₴`) |
| `marck-script` | Marck Script | OFL-1.1 | https://github.com/google/fonts/blob/main/ofl/marckscript/OFL.txt | 33+33 OK, `’` OK; missing `ʼ` (U+02BC), `́`, `₴` |
| `neucha` | Neucha | OFL-1.1 | https://github.com/google/fonts/blob/main/ofl/neucha/OFL.txt | 33+33 OK, `’` OK; missing `ʼ` (U+02BC), `́`, `₴` |
| `comforter` | Comforter | OFL-1.1 | https://github.com/google/fonts/blob/main/ofl/comforter/OFL.txt | 33+33 OK, `ʼ` & `́` OK; missing optional `₴` |
| `ibm-plex-mono` | IBM Plex Mono | OFL-1.1 | https://github.com/IBM/plex/blob/master/LICENSE.txt | 100% OK (33+33, `ʼ`, `́`, `₴`) |
| `bitter` | Bitter | OFL-1.1 | https://github.com/google/fonts/blob/main/ofl/bitter/OFL.txt | 100% OK (33+33, `ʼ`, `́`, `₴`) |

---

## 2. Draft Ukrainian Fonts Requiring Binary Download, Glyph Check & Legal Review (15 fonts)

These Ukrainian-designed fonts live on official foundry portals, government announcements, or login-gated Rentafont/MyFonts pages where automated binary download was not performed. For each font:
1. Download the official archive from the canonical source URL.
2. Read the bundled `LICENSE` / EULA file and confirm commercial & webfont (`@font-face` WOFF2) permissions.
3. Run `python3 scripts/check_glyphs.py <file>` and record the `glyph_check` block in `data/fonts.json`.
4. Promote `status` to `"verified"` once complete, and update `license.verified_by_human` / `verified_date`.

- [ ] **`nyght-serif`** — Download v0.5 from https://www.tunera.xyz/fonts/nyght-serif/ (or https://gitlab.com/mkobuzan/nyght-serif/), verify `OFL.txt`, run `check_glyphs.py`.
- [ ] **`zakon-text`** — Replace temporary announcement URL with the permanent official Ministry of Culture of Ukraine (`mcsc.gov.ua`) page for Zakon Text; read the official beta license text in the folder (confirm commercial use vs state-only terms; keep `Zakon Decor` & `Zakon Letterpress` excluded as closed-license); run `check_glyphs.py` on `Zakon Text` OTF/TTF.
- [ ] **`e-ukraine`** & **`e-ukraine-head`** — Reconcile the licensing discrepancy: Rentafont and Ministry portal pages state `CC-BY-4.0`, while Dmytro Rastvortsev's 2022 Medium post states free use for government and non-commercial charitable purposes. Check the LICENSE/NOTICE inside the official Ministry of Digital Transformation archive and run `check_glyphs.py`.
- [ ] **`kyiv-type-sans`** & **`kyiv-type-serif`** — Download from https://rentafont.com/fonts/kyiv-type-sans / MyFonts ($0.00), confirm bundled Freeware EULA allows self-hosted `@font-face` commercial use, run `check_glyphs.py`.
- [ ] **`kobzar-ks`** — Download OTF from https://rentafont.com/fonts/kobzarks, read Kyivstar's Kobzar KS EULA (verify commercial & web-embedding clauses), run `check_glyphs.py`.
- [ ] **`bandera-text`** — Verify MyFonts license terms for the two `$0.00` weights (`Medium` & `Medium Italic`) on https://www.myfonts.com/collections/bandera-text-cyrillic-font-andrijtype (desktop vs webfont pricing may differ!), run `check_glyphs.py`.
- [ ] **`volja`** — Download Regular & Stencil from https://rentafont.com/fonts/volja, check Marchela Mozhyna's bundled license text for commercial/web embedding, run `check_glyphs.py` (expect full Ukrainian 33+33 letters; note `ы`/`ё` are intentionally Tryzub).
- [ ] **`namu`** — Download from https://rentafont.com/fonts/namu-pro, confirm `CC-BY-ND-4.0` archive terms (especially whether WOFF2 conversion without glyph changes is allowed under `ND`), run `check_glyphs.py`.
- [ ] **`ermilov`** — Download free `Ermilov Bold` from https://rentafont.com/fonts/ermilov (do not confuse with paid `Ermilov Pro`), verify commercial webfont terms, run `check_glyphs.py`.
- [ ] **`kharkiv-tone`** — Download from https://rentafont.com/fonts/kharkiv-tone, confirm commercial & webfont terms in the archive, run `check_glyphs.py`.
- [ ] **`misto`** — Download from https://rentafont.com/fonts/misto-font, inspect the custom Freeware EULA (including the geographic restriction forbidding use in Russia), run `check_glyphs.py`.
- [ ] **`mariupol`** — Download from https://rentafont.com/fonts/mariupol, inspect the free license terms for web embedding, run `check_glyphs.py`.
- [ ] **`irpin-type`** — Download free Regular & Bold cuts from https://rentafont.com/fonts/irpin-type, verify commercial webfont terms (and document paid weights cleanly), run `check_glyphs.py`.

---

## 3. Additional Ukrainian Font Candidates to Research Next

Worth investigating from *Шрифтова Абетка української ідентичності* (`abetkaua.com`), Rentafont's free Ukrainian collection, and Luc Devroye's Ukrainian index:

- [ ] **Lutsk Type** (Inner Space / Kyrylo Tkachov — verify exact author & license on https://rentafont.com/fonts/lutsk-type)
- [ ] **Kyiv Region Type** (Dmytro Rastvortsev, 2021 — verify free/commercial license on Rentafont)
- [ ] **UAF Sans** & **UAF Memory** (Dmytro Rastvortsev — verify whether open for civilian/public use or restricted to Armed Forces of Ukraine!)
- [ ] **Dnipro City** (Andrii Shevchenko & Kyrylo Tkachov — verify free municipal license)
- [ ] **Zvin Serif**, **Mak**, **Univermag**, **Grunt Grotesk** (check official author pages & licenses — avoid non-canonical download portals)
- [ ] **Country of origin** for the 11 international OFL-1.1 fonts currently marked `country_of_origin: null` (fill only from official foundry/author pages)
