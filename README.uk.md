# Ukrainian Type (`ukrainian-type`)

**Open-source Agent Skill, який вчить ШІ-агентів підбирати, перевіряти й інтегрувати виразні українські та повнокириличні шрифти замість шаблонних Inter, Roboto і Montserrat.**

[English version (README.md)](README.md) · [Інтерактивна галерея (GitHub Pages)](https://getfrontend.github.io/ua-fonts-skill/) · [Специфікація Agent Skills](https://agentskills.io/specification)

![Порівняння до і після використання скілу ukrainian-type](assets/hero-before-after.png)

---

## У чому проблема

Коли ви просите ШІ-агента створити сайт, бренд, афішу чи документ українською мовою, він майже завжди обирає **Inter, Roboto або Montserrat**:

- Існуючі інструменти фільтрують шрифти лише за ознакою «підтримує кирилицю» — вони не знають про гарнітури українських дизайнерів (**Arsenal, Fixel, Zakon Text, KyivType, Kobzar KS, Volja, NAMU, Nyght Serif, e-Ukraine, Misto, Ermilov, Kharkiv Tone**) і майже не пропонують рукописних шрифтів.
- У каталозі Google Fonts повну кирилицю мають лише ~290 із 1 923 шрифтів (популярні *Syne*, *Archivo* та *Space Grotesk* її не мають), а рукописних із кирилицею — усього ~15.
- Агенти рідко перевіряють реальні файли на українські гліфи (`Ґ/ґ`, `Є/є`, `І/і`, `Ї/ї`, апостроф `ʼ` `U+02BC`, наголос `U+0301`, гривню `₴`) і часто не звіряють фактичний текст ліцензії.

## Принцип роботи

Репозиторій **не зберігає жодного шрифтового файлу**. Він містить лише метадані, процедуру, скрипти перевірки й сайт-галерею:

1. **`SKILL.md`** — 9-крокова процедура за відкритим стандартом [Agent Skills](https://agentskills.io/specification).
2. **`data/fonts.json`** — курований каталог із джерелом для кожного факту (29 гарнітур: 18 від українських дизайнерів, 14 програмно перевірених на реальних файлах, плюс 9 рукописних із повною кирилицею), що проходить валідацію за `data/fonts.schema.json`.
3. **`scripts/check_glyphs.py`** — перевіряє реальні TTF, OTF, WOFF, WOFF2 і змінні шрифти на всі 33+33 літери української абетки, апострофи (`U+02BC` та `U+2019`), лапки (`«»`, `„“`), тире (`—`, `–`), а також опційні наголос (`U+0301`) і гривню (`₴`).
4. **`scripts/validate_catalog.py`** — перевіряє JSON-схему, `source_url` для фактів, канонічність джерел, чорний список дзеркал і правило людського підтвердження ліцензій.
5. **`index.html` + `gallery/`** — статичний шрифтовий зразківник для GitHub Pages, який читає `data/fonts.json` напряму й ледаче підвантажує шрифти з канонічних CDN через `IntersectionObserver`.

---

## Встановлення

Скіл оформлено за офіційною специфікацією [Agent Skills](https://agentskills.io/specification) (`SKILL.md` із YAML frontmatter).

### Варіант 1: через `npx skills` (рекомендовано — Claude Code, Cursor, Codex, OpenCode та 75+ агентів)

За офіційною документацією [`vercel-labs/skills`](https://github.com/vercel-labs/skills) (потрібен Node.js 22.20+):

```bash
# Встановити в поточний проєкт
npx skills add getFrontend/ua-fonts-skill

# Або глобально для всіх проєктів
npx skills add getFrontend/ua-fonts-skill -g
```

### Варіант 2: ручне встановлення для Claude Code

За офіційною документацією [Claude Code Skills](https://code.claude.com/docs/en/skills) скопіюйте папку скілу до `.claude/skills/` проєкту або до `~/.claude/skills/`:

```bash
# Для конкретного проєкту (можна закомітити для команди)
git clone --depth 1 https://github.com/getFrontend/ua-fonts-skill.git .claude/skills/ukrainian-type

# Персонально для всіх ваших проєктів
git clone --depth 1 https://github.com/getFrontend/ua-fonts-skill.git ~/.claude/skills/ukrainian-type
```

### Залежності Python для скриптів перевірки

```bash
pip install -r requirements.txt
```

Приклади запуску:

```bash
python3 scripts/check_glyphs.py path/to/font.woff2
python3 scripts/check_glyphs.py --json path/to/font.woff2
python3 scripts/validate_catalog.py
```

---

## Як перевірити ліцензію шрифту

Агент **ніколи** не ставить `license.verified_by_human: true` самостійно. Перед комерційним використанням або підтвердженням запису людина має:

1. Завантажити шрифт виключно з канонічного джерела (`npm`, закріплений шлях у `GitHub` або `official_site` — без VK, Archive.org і сторонніх агрегаторів).
2. Прочитати файл `LICENSE`, `OFL.txt` або EULA саме з цього пакета/архіву.
3. Перевірити чотири моменти:
   - чи дозволене **комерційне використання**;
   - чи дозволений **self-host вебшрифтів через `@font-face` (WOFF2)**;
   - чи дозволена **конвертація або сабсетинг** (наприклад, `CC-BY-ND-4.0` у NAMU забороняє модифікацію файлів шрифту);
   - чи безкоштовна вся гарнітура, чи лише окремі накреслення (як `Bandera Text` Medium/Medium Italic або `Irpin Type` Regular/Bold).
4. Вказати прямий `license_url`, проставити `verified_by_human: true` та дату `verified_date: "YYYY-MM-DD"`.

Повний список того, що очікує людської перевірки, зібрано в [`todo_for_human.md`](todo_for_human.md).

---

## Як додати свій шрифт у каталог

1. Переконайтеся, що шрифт має **канонічне джерело** (`npm`, `github`, `google_fonts` або `official_site`). Не додавайте файли шрифтів у репозиторій.
2. Завантажте файл локально (поза репозиторієм) і перевірте гліфи:
   ```bash
   python3 scripts/check_glyphs.py /path/to/Font.woff2
   ```
3. Додайте запис до [`data/fonts.json`](data/fonts.json):
   - для кожного фактичного поля (`designers`, `foundry`, `country_of_origin`, `year`, `ukrainian_features`, `license`) вкажіть `source_url` у `fact_sources`;
   - ставте `status: "verified"` лише після реального запуску `check_glyphs.py` і звірки ліцензії, інакше — `status: "draft"`;
   - ставте `license.verified_by_human: true` лише після особистої перевірки EULA разом із `verified_date` та `license_url`.
4. Проженіть валідатор каталогу:
   ```bash
   python3 scripts/validate_catalog.py
   ```
5. Відкрийте Pull Request із посиланням на канонічне джерело й виводом `check_glyphs.py`.

---

## Оцінювання (Evals)

У теці [`evals/`](evals/) описано 5 сценаріїв для перевірки поведінки агента:
1. Лендінг української пекарні з рукописним акцентом.
2. Бренд у стилі «суворий державний документ».
3. Дашборд технологічного стартапу з виразним display-шрифтом.
4. Дитячий сайт у стилі шкільного зошита (з перевіркою наголосу `U+0301`).
5. Афіша в стилі «ідентичність».

---

## Ліцензія

- **Код, скрипти, інструкції скілу та сайт-галерея:** [MIT License](LICENSE).
- **Метадані каталогу (`data/fonts.json`, `data/fonts.schema.json`):** [Creative Commons Attribution 4.0 International (CC BY 4.0)](LICENSE-DATA).
- **Сторонні шрифти в каталозі:** кожна гарнітура поширюється за власною ліцензією, вказаною в `data/fonts.json`. Цей репозиторій не зберігає й не роздає шрифтові файли.
