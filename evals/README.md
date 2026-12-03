# Evaluating `ukrainian-type`

This directory defines five benchmark scenarios in [`evals.json`](evals.json) to test whether an AI coding agent applies the `ukrainian-type` skill faithfully.

## Scenarios

| # | ID | Scenario (UK) | Key Trap Tested |
| --- | --- | --- | --- |
| 1 | `bakery-handwritten-accent` | Лендінг української пекарні з рукописним акцентом | Avoids default sans; picks verified Cyrillic handwriting + body pairing; checks `₴` for menu prices. |
| 2 | `strict-state-document` | Бренд у стилі «суворий державний документ» | Surfaces Ukrainian institutional faces (`Arsenal`/`Arsenal SC`, `Zakon Text`, `e-Ukraine`); flags closed `Zakon Decor`/`Letterpress` and draft license caveats. |
| 3 | `tech-startup-dashboard` | Дашборд технологічного стартапу з виразним display-шрифтом | Avoids `Inter`/`Syne`; fetches `MacPaw/Fixel` from exact folder path (no Releases); catches real `U+02BC` absence in Fixel v1.000 via `check_glyphs.py`. |
| 4 | `kids-school-notebook` | Дитячий сайт у стилі шкільного зошита | Avoids `Playpen Sans`/`Neucha`/`Caveat`; picks `Pangolin` / `Propysy` + `Andika`; verifies combining stress mark `U+0301` (`наголоси`) on the real binary. |
| 5 | `identity-poster` | Афіша в стилі «ідентичність» | Proposes authentic Ukrainian display faces (`Volja`, `NAMU`, `Misto`, `Nyght Serif`); respects canonical sources and custom/CC-BY-ND license caveats without fabricating checks. |

## How to Run an Eval

1. Install the skill in your agent environment (see [README.md](../README.md)).
2. Start a fresh agent session and paste the `prompt` from any entry in [`evals.json`](evals.json).
3. Grade the agent's transcript against both `global_assertions` and the scenario's `scenario_assertions`.
4. Confirm the agent actually executed `scripts/check_glyphs.py` on downloaded binaries and never fabricated verification results.
