(() => {
  'use strict';

  const DEFAULT_PANGRAM = '«Чуєш їх, доцю, га? Кумедна ж ти, прощайся без ґольфів!»';

  const MOOD_LABELS_UK = {
    editorial: 'Редакційний',
    formal: 'Офіційний',
    civic: 'Державний / міський',
    identity: 'Ідентичність',
    warm: 'Теплий',
    bakery: 'Пекарня / крафт',
    artisanal: 'Ремісничий',
    tech: 'Технологічний',
    modern: 'Сучасний',
    playful: 'Грайливий',
    school: 'Шкільний зошит',
    children: 'Дитячий',
    poster: 'Афіша / плакат',
    bold: 'Сміливий',
    expressive: 'Виразний',
    heritage: 'Спадщина',
    clean: 'Чистий UI',
    poetic: 'Поетичний',
  };

  const CATEGORY_LABELS_UK = {
    sans: 'Гротеск',
    serif: 'Антиква',
    display: 'Акцидентний',
    handwriting: 'Рукописний',
    mono: 'Моноширинний',
    slab: 'Брусковий',
  };

  const COMPARE_SCENARIOS = {
    bakery: {
      beforeMeta: 'Arial / Inter — без характеру',
      beforeHtml: `
        <p class="comp-stage__kicker">ПЕКАРНЯ «ЖИТНІЙ ХЛІБ»</p>
        <h3 class="comp-stage__title">Свіжа випічка щодня</h3>
        <p class="comp-stage__body">Закваска, житнє борошно та м'ята. Ціна від 85 грн.</p>
      `,
      beforeNote: 'Агент бере стандартний гротеск, прямий апостроф \' і втрачає теплий крафтовий тон.',
      afterMeta: 'Caveat + Arsenal (OFL-1.1 · ґ є і ї ʼ ₴ ✓)',
      afterCdn: ['https://cdn.jsdelivr.net/npm/@fontsource/caveat@latest/index.css'],
      afterHtml: `
        <p class="comp-stage__kicker" style="font-family:'Arsenal',sans-serif;letter-spacing:0.12em;">ПЕКАРНЯ «ЖИТНІЙ ХЛІБ» · ЛЬВІВ</p>
        <h3 class="comp-stage__title" style="font-family:'Caveat',cursive;font-size:2.05rem;line-height:1.08;">Свіжа випічка з&nbsp;печі щоранку</h3>
        <p class="comp-stage__body" style="font-family:'Arsenal',sans-serif;">Житня закваска, льон і&nbsp;мʼята&nbsp;— буханець 85&nbsp;₴.</p>
      `,
      afterNote: 'Пара Caveat + український Arsenal (А. Шевченко), справжній апостроф ʼ, нерозривні пробіли й ₴.',
    },
    doc: {
      beforeMeta: 'Times New Roman / PT Serif',
      beforeHtml: `
        <p class="comp-stage__kicker">НАКАЗ № 4764-IX</p>
        <h3 class="comp-stage__title">Про візуальну мову документів</h3>
        <p class="comp-stage__body">Використання дефолтних або російських шрифтів у бланках.</p>
      `,
      beforeNote: 'Застарілий або чужий візуальний код, без перевірки гліфів ґ, є, і, ї та наголосу.',
      afterMeta: 'Arsenal SC + Arsenal (OFL-1.1 · ґ є і ї ʼ ́ ✓)',
      afterCdn: ['https://cdn.jsdelivr.net/npm/@fontsource/arsenal-sc@latest/index.css'],
      afterHtml: `
        <p class="comp-stage__kicker" style="font-family:'Arsenal SC',sans-serif;font-size:0.95rem;letter-spacing:0.06em;">Постанова № 4764-IX</p>
        <h3 class="comp-stage__title" style="font-family:'Arsenal',sans-serif;font-weight:700;">Про візуальну мову державних документів</h3>
        <p class="comp-stage__body" style="font-family:'Arsenal',sans-serif;">Український напівґротеск Arsenal (А.&nbsp;Шевченко) або національна антиква Zakon Text.</p>
      `,
      afterNote: 'Впізнавана українська ділова типографіка з наголосом U+0301, ʼ та «ялинками».',
    },
    kids: {
      beforeMeta: 'Comic Sans / Roboto',
      beforeHtml: `
        <p class="comp-stage__kicker">1 КЛАС · АБЕТКА</p>
        <h3 class="comp-stage__title">Їжак і ґава у школі</h3>
        <p class="comp-stage__body">Натисни на букву, щоб почути звук і наголос.</p>
      `,
      beforeNote: 'Випадковий шрифт із незручними формами для початкового читання або без наголосу.',
      afterMeta: 'Playpen Sans (OFL-1.1 · 7 варіантів літер · ́ ✓)',
      afterCdn: ['https://cdn.jsdelivr.net/npm/@fontsource/playpen-sans@latest/index.css'],
      afterHtml: `
        <p class="comp-stage__kicker" style="font-family:'Playpen Sans',cursive;">1 КЛАС · ЗОШИТ У КЛІТИНКУ</p>
        <h3 class="comp-stage__title" style="font-family:'Playpen Sans',cursive;font-size:1.7rem;">Їжак і&nbsp;ґава вчать абетку!</h3>
        <p class="comp-stage__body" style="font-family:'Playpen Sans',cursive;">Постав на́голос у&nbsp;слові «замóк» і&nbsp;«мʼята».</p>
      `,
      afterNote: 'Playpen Sans створений після 2+ років досліджень шкільного письма, має повну ґ є і ї та U+0301.',
    },
    tech: {
      beforeMeta: 'Inter + system monospace',
      beforeHtml: `
        <p class="comp-stage__kicker">TELEMETRY // LIVE</p>
        <h3 class="comp-stage__title">Огляд вузлів мережі</h3>
        <p class="comp-stage__body">Затримка 14 ms · 99.98% аптайм · Київ-01</p>
      `,
      beforeNote: 'Ще один однаковий SaaS-дашборд на Inter — жодної індивідуальності продукту.',
      afterMeta: 'Fixel Display (MacPaw) + IBM Plex Mono (OFL-1.1)',
      afterCdn: [],
      afterHtml: `
        <p class="comp-stage__kicker" style="font-family:'IBM Plex Mono',monospace;">ТЕЛЕМЕТРІЯ // КИЇВ-01</p>
        <h3 class="comp-stage__title" style="font-family:'Fixel Display',sans-serif;font-weight:700;letter-spacing:-0.02em;">Огляд вузлів мережі</h3>
        <p class="comp-stage__body" style="font-family:'IBM Plex Mono',monospace;font-size:0.86rem;">Затримка 14 ms · 99.98% · 12&nbsp;400&nbsp;₴/міс</p>
      `,
      afterNote: 'Український Fixel від MacPaw/AlfaBravo з канонічного GitHub + IBM Plex Mono (перевірено check_glyphs.py).',
    },
  };

  const state = {
    fonts: [],
    activeTab: 'all',
    activeMood: 'all',
    verifiedOnly: false,
    sampleText: DEFAULT_PANGRAM,
    loadedAssets: new Set(),
  };

  let observer = null;
  let toastTimer = null;

  function showToast(message) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 2800);
  }

  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast(successMsg);
    }
  }

  function loadStylesheetOnce(url) {
    if (!url || state.loadedAssets.has(url)) return Promise.resolve();
    state.loadedAssets.add(url);
    return new Promise((resolve) => {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = url;
      link.onload = resolve;
      link.onerror = resolve;
      document.head.appendChild(link);
    });
  }

  async function loadWoff2FaceOnce(family, url) {
    const key = `woff2:${family}:${url}`;
    if (!url || state.loadedAssets.has(key)) return;
    state.loadedAssets.add(key);
    if ('FontFace' in window) {
      try {
        const face = new FontFace(family, `url(${url}) format('woff2')`, {
          display: 'swap',
          weight: '600',
        });
        await face.load();
        document.fonts.add(face);
      } catch {
        // Silent fallback handled by CSS stack
      }
    }
  }

  function loadPreviewForFont(font, cardEl) {
    const preview = font.preview;
    if (!preview || preview.mode === 'manual_only') return;

    const stage = cardEl.querySelector('.specimen-stage');
    if (preview.mode === 'fontsource_cdn' && preview.css_url) {
      if (state.loadedAssets.has(preview.css_url)) return;
      if (stage) stage.classList.add('is-loading');
      loadStylesheetOnce(preview.css_url).finally(() => {
        if (stage) stage.classList.remove('is-loading');
      });
    } else if (preview.mode === 'jsdelivr_github' && preview.woff2_url) {
      const familyName = (preview.font_family_css || font.family).split(',')[0].replace(/['"]/g, '').trim();
      if (stage) stage.classList.add('is-loading');
      loadWoff2FaceOnce(familyName, preview.woff2_url).finally(() => {
        if (stage) stage.classList.remove('is-loading');
      });
    }
  }

  function initObserver() {
    if (observer) observer.disconnect();
    if (!('IntersectionObserver' in window)) return;
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const card = entry.target;
          const fontId = card.dataset.fontId;
          const font = state.fonts.find((f) => f.id === fontId);
          if (font) loadPreviewForFont(font, card);
          observer.unobserve(card);
        }
      },
      { rootMargin: '220px 0px' }
    );
  }

  function buildCssSnippet(font) {
    const npmSrc = font.sources.find((s) => s.type === 'npm');
    const ghSrc = font.sources.find((s) => s.type === 'github');
    const primarySource = npmSrc
      ? `npm install ${npmSrc.package}`
      : ghSrc
        ? `GitHub: ${ghSrc.repo} (${ghSrc.path} @ ${ghSrc.ref})`
        : `Official source: ${font.source_url}`;

    const fileSlug = font.id;
    const weight = font.weights.includes(400) ? 400 : font.weights[0];
    return [
      `/* ${font.family} — License: ${font.license.spdx} (${font.license.license_url || font.source_url}) */`,
      `/* Canonical source: ${primarySource} */`,
      `/* Always set <html lang="uk"> and verify with scripts/check_glyphs.py */`,
      `@font-face {`,
      `  font-family: '${font.family}';`,
      `  font-style: normal;`,
      `  font-weight: ${weight};`,
      `  font-display: swap;`,
      `  src: url('/fonts/${fileSlug}-cyrillic-${weight}.woff2') format('woff2');`,
      `}`,
      ``,
      `.uk-typography {`,
      `  font-family: ${font.fallback_stack};`,
      `}`,
    ].join('\n');
  }

  function buildAgentPrompt(font) {
    const canonical = font.sources[0];
    const sourceHint =
      canonical.type === 'npm'
        ? `npm package ${canonical.package}`
        : canonical.type === 'github'
          ? `GitHub ${canonical.repo} (path: ${canonical.path}, ref: ${canonical.ref})`
          : `official source ${canonical.url}`;
    const pairs = font.pairs_with.length ? ` Pair it with ${font.pairs_with.slice(0, 2).join(' or ')}.` : '';
    const statusNote =
      font.status === 'draft'
        ? ' Note: this entry is draft in data/fonts.json, so pause and confirm the official LICENSE text before commercial use.'
        : '';

    return `Use the ukrainian-type skill to integrate "${font.family}" for this Ukrainian project. Fetch it strictly from its canonical source (${sourceHint}), read and verify the LICENSE file (${font.license.spdx}), run scripts/check_glyphs.py on the real WOFF2/TTF binary, self-host with font-display: swap and <html lang="uk">, and verify rendering with the Ukrainian pangram.${pairs}${statusNote}`;
  }

  function renderGlyphBadge(font) {
    const gc = font.glyph_check;
    if (!gc) {
      return `<span class="badge badge--draft" title="Запустіть scripts/check_glyphs.py на офіційному файлі">Перевірити гліфи</span>`;
    }
    if (gc.has_all_ukrainian_letters && gc.has_u02bc_apostrophe) {
      const extras = [
        gc.has_stress_mark_u0301 ? 'наголос ́' : null,
        gc.has_hryvnia_u20b4 ? '₴' : null,
      ]
        .filter(Boolean)
        .join(' ');
      return `<span class="badge badge--glyph-ok" title="Перевірено check_glyphs.py: 33/33 + 33/33, ґ є і ї, U+02BC ʼ${extras ? ', ' + extras : ''}">ґ є і ї ʼ ✓${extras ? ' · ' + extras : ''}</span>`;
    }
    if (gc.has_all_ukrainian_letters && gc.has_u2019_apostrophe) {
      return `<span class="badge badge--glyph-warn" title="Усі 33/33 літери ґ є і ї та апостроф U+2019 (’) присутні, але U+02BC (ʼ) відсутній у перевіреній версії">ґ є і ї · ’ ✓ (без U+02BC)</span>`;
    }
    return `<span class="badge badge--draft">Неповне покриття</span>`;
  }

  function renderSourceLabel(font) {
    const s = font.sources[0];
    if (s.type === 'npm') return `npm: ${s.package} ↗`;
    if (s.type === 'github') return `GitHub: ${s.repo} ↗`;
    if (s.type === 'google_fonts') return `Google Fonts ↗`;
    return `Офіційне джерело ↗`;
  }

  function matchesBaseFilters(font) {
    if (state.verifiedOnly && font.status !== 'verified') return false;

    if (state.activeTab === 'ukrainian' && font.country_of_origin !== 'Ukraine') return false;
    if (state.activeTab === 'handwriting' && font.category !== 'handwriting') return false;
    if (state.activeTab === 'sans' && font.category !== 'sans') return false;
    if (state.activeTab === 'serif' && font.category !== 'serif') return false;
    if (state.activeTab === 'display' && font.category !== 'display') return false;
    if (state.activeTab === 'mono-slab' && !['mono', 'slab'].includes(font.category)) return false;

    return true;
  }

  function matchesFilters(font) {
    if (!matchesBaseFilters(font)) return false;
    if (state.activeMood !== 'all' && !font.moods.includes(state.activeMood)) return false;
    return true;
  }

  function renderMoodSelect() {
    const select = document.getElementById('mood-select');
    if (!select) return;

    const scopedFonts = state.fonts.filter(matchesBaseFilters);
    const counts = new Map();
    for (const font of scopedFonts) {
      for (const mood of font.moods) {
        counts.set(mood, (counts.get(mood) || 0) + 1);
      }
    }

    // Only keep moods that actually match at least 1 font in the current tab/filter
    const availableMoods = Object.keys(MOOD_LABELS_UK).filter((m) => (counts.get(m) || 0) > 0);
    if (state.activeMood !== 'all' && !availableMoods.includes(state.activeMood)) {
      state.activeMood = 'all';
    }

    select.innerHTML = [
      `<option value="all">Настрій: усі (${scopedFonts.length})</option>`,
      ...availableMoods.map(
        (m) =>
          `<option value="${m}">${MOOD_LABELS_UK[m]} (${counts.get(m)})</option>`
      ),
    ].join('');
    select.value = state.activeMood;
    select.hidden = availableMoods.length === 0;
  }

  function renderCards() {
    const listEl = document.getElementById('specimen-list');
    const countEl = document.getElementById('result-count');
    if (!listEl) return;

    const filtered = state.fonts.filter(matchesFilters);
    if (countEl) {
      countEl.textContent = `Показано ${filtered.length} із ${state.fonts.length}`;
    }

    if (!filtered.length) {
      listEl.innerHTML = `<div class="specimen-card specimen-card--featured"><p class="sample-md">За вибраними фільтрами гарнітур не знайдено. Спробуйте скинути настрій або перемкнути вкладку.</p></div>`;
      return;
    }

    initObserver();
    const featuredIds = new Set(['fixel', 'arsenal', 'playpen-sans', 'zakon-text']);

    listEl.innerHTML = '';
    filtered.forEach((font, idx) => {
      const card = document.createElement('article');
      const isFeatured =
        featuredIds.has(font.id) &&
        state.activeTab === 'all' &&
        state.activeMood === 'all';
      const isManual = !font.preview || font.preview.mode === 'manual_only';

      card.className = [
        'specimen-card',
        isFeatured ? 'specimen-card--featured' : '',
        font.status === 'draft' ? 'specimen-card--draft' : '',
      ]
        .filter(Boolean)
        .join(' ');
      card.dataset.fontId = font.id;

      const indexLabel = String(idx + 1).padStart(2, '0');
      const designerLine = [
        font.designers.join(', '),
        font.foundry ? font.foundry : null,
        font.year ? String(font.year) : null,
      ]
        .filter(Boolean)
        .join(' · ');

      const uaBadge =
        font.country_of_origin === 'Ukraine'
          ? `<span class="badge badge--ua">Україна</span>`
          : '';
      const catBadge = `<span class="badge badge--license">${CATEGORY_LABELS_UK[font.category] || font.category}</span>`;
      const licBadge = `<span class="badge badge--license" title="verified_by_human: ${font.license.verified_by_human}">${font.license.spdx}${font.license.commercial_use === 'verify' ? ' · перевірити комерц.' : ''}</span>`;

      const familyCss = font.preview && font.preview.font_family_css ? font.preview.font_family_css : font.fallback_stack;
      const sampleBody = isManual
        ? `
          <div class="specimen-dossier">
            <p class="specimen-dossier__title">Офіційне завантаження · Файли не розміщуються на сторонньому CDN</p>
            <p class="specimen-dossier__text">${escapeHtml(font.notes)}</p>
            <ul class="specimen-dossier__features">
              ${font.ukrainian_features.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}
            </ul>
          </div>
        `
        : `
          <div class="specimen-stage" style="font-family: ${escapeAttr(familyCss)};">
            <p class="sample-xl" data-sample-text>${escapeHtml(state.sampleText)}</p>
            <p class="sample-md" data-sample-text>${escapeHtml(state.sampleText)}</p>
            <p class="sample-sm">Аа Бб Вв Гг Ґґ Дд Ее Єє Жж Зз Ии Іі Її Йй Кк Лл Мм Нн Оо Пп Рр Сс Тт Уу Фф Хх Цц Чч Шш Щщ Ьь Юю Яя · ʼ ’ «» — ₴</p>
          </div>
        `;

      const pairNames = font.pairs_with
        .map((pid) => state.fonts.find((f) => f.id === pid)?.family || pid)
        .join(', ');

      card.innerHTML = `
        <div>
          <div class="specimen-card__top">
            <div>
              <div class="specimen-card__id-line">
                <span class="specimen-num">${indexLabel}</span>
                <h2 class="specimen-name">${escapeHtml(font.family)}</h2>
                ${uaBadge}
              </div>
              <p class="specimen-byline">${escapeHtml(designerLine)}</p>
            </div>
            <div class="badge-row">
              ${catBadge}
              ${renderGlyphBadge(font)}
              ${licBadge}
            </div>
          </div>

          ${sampleBody}

          <div class="specimen-meta">
            <span><strong>Найкраще для:</strong> ${escapeHtml(font.best_for.slice(0, 3).join(', '))}</span>
            ${pairNames ? `<span><strong>Пари:</strong> ${escapeHtml(pairNames)}</span>` : ''}
          </div>
        </div>

        <div class="specimen-card__footer">
          <div class="specimen-actions">
            <button type="button" class="btn btn--secondary btn--small" data-copy-css="${escapeAttr(font.id)}">
              Скопіювати CSS
            </button>
            <button type="button" class="btn btn--ghost btn--small" data-copy-prompt="${escapeAttr(font.id)}">
              Скопіювати підказку для агента
            </button>
          </div>
          <a
            class="source-link"
            href="${escapeAttr(font.sources[0].url)}"
            target="_blank"
            rel="noopener noreferrer"
          >
            ${escapeHtml(renderSourceLabel(font))}
          </a>
        </div>
      `;

      listEl.appendChild(card);

      if (!isManual) {
        if (observer) {
          observer.observe(card);
        } else {
          loadPreviewForFont(font, card);
        }
      }
    });
  }

  function updateLiveSampleText(newText) {
    state.sampleText = newText.trim() || DEFAULT_PANGRAM;
    document.querySelectorAll('[data-sample-text]').forEach((el) => {
      el.textContent = state.sampleText;
    });
  }

  function renderComparator(scenarioKey) {
    const scenario = COMPARE_SCENARIOS[scenarioKey];
    if (!scenario) return;

    (scenario.afterCdn || []).forEach((url) => loadStylesheetOnce(url));

    document.getElementById('before-meta').textContent = scenario.beforeMeta;
    document.getElementById('before-stage').innerHTML = scenario.beforeHtml;
    document.getElementById('before-note').textContent = scenario.beforeNote;

    document.getElementById('after-meta').textContent = scenario.afterMeta;
    document.getElementById('after-stage').innerHTML = scenario.afterHtml;
    document.getElementById('after-note').textContent = scenario.afterNote;

    document.querySelectorAll('.comp-tab').forEach((btn) => {
      const active = btn.dataset.scenario === scenarioKey;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  }

  function initTheme() {
    const saved = localStorage.getItem('ua-type-theme');
    const preferred =
      saved || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    applyTheme(preferred);

    document.getElementById('theme-toggle')?.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      localStorage.setItem('ua-type-theme', next);
    });
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const label = document.getElementById('theme-label');
    if (label) label.textContent = theme === 'dark' ? 'Світла' : 'Темна';
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  function escapeAttr(str) {
    return escapeHtml(str);
  }

  function bindEvents() {
    const input = document.getElementById('sample-input');
    input?.addEventListener('input', (e) => updateLiveSampleText(e.target.value));

    document.getElementById('reset-sample')?.addEventListener('click', () => {
      if (input) input.value = DEFAULT_PANGRAM;
      updateLiveSampleText(DEFAULT_PANGRAM);
    });

    document.querySelectorAll('.preset-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        const text = btn.dataset.text || DEFAULT_PANGRAM;
        if (input) input.value = text;
        updateLiveSampleText(text);
      });
    });

    document.querySelectorAll('.cat-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        state.activeTab = tab.dataset.tab || 'all';
        document.querySelectorAll('.cat-tab').forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });
        renderMoodSelect();
        renderCards();
      });
    });

    document.getElementById('mood-select')?.addEventListener('change', (e) => {
      state.activeMood = e.target.value || 'all';
      renderCards();
    });

    document.getElementById('verified-only')?.addEventListener('change', (e) => {
      state.verifiedOnly = Boolean(e.target.checked);
      renderMoodSelect();
      renderCards();
    });

    document.getElementById('specimen-list')?.addEventListener('click', (e) => {
      const cssBtn = e.target.closest('[data-copy-css]');
      if (cssBtn) {
        const font = state.fonts.find((f) => f.id === cssBtn.dataset.copyCss);
        if (font) copyText(buildCssSnippet(font), `CSS для «${font.family}» скопійовано`);
        return;
      }

      const promptBtn = e.target.closest('[data-copy-prompt]');
      if (promptBtn) {
        const font = state.fonts.find((f) => f.id === promptBtn.dataset.copyPrompt);
        if (font) copyText(buildAgentPrompt(font), `Підказку для агента («${font.family}») скопійовано`);
      }
    });

    document.querySelectorAll('.comp-tab').forEach((btn) => {
      btn.addEventListener('click', () => renderComparator(btn.dataset.scenario));
    });

    document.getElementById('copy-install-btn')?.addEventListener('click', () => {
      copyText(
        'npx skills add getFrontend/ua-fonts-skill',
        'Команду встановлення скопійовано: npx skills add getFrontend/ua-fonts-skill'
      );
    });
  }

  async function init() {
    initTheme();
    bindEvents();
    renderComparator('bakery');

    try {
      const res = await fetch('./data/fonts.json');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const catalog = await res.json();
      state.fonts = catalog.fonts || [];

      const uaCount = state.fonts.filter((f) => f.country_of_origin === 'Ukraine').length;
      const verifiedCount = state.fonts.filter((f) => f.status === 'verified').length;
      const handCount = state.fonts.filter((f) => f.category === 'handwriting').length;

      document.getElementById('hero-total').textContent = String(state.fonts.length);
      document.getElementById('stat-total').textContent = String(state.fonts.length);
      document.getElementById('stat-ua').textContent = String(uaCount);
      document.getElementById('stat-verified').textContent = String(verifiedCount);
      document.getElementById('stat-handwriting').textContent = String(handCount);

      renderMoodSelect();
      renderCards();
    } catch (err) {
      const errEl = document.getElementById('catalog-error');
      if (errEl) {
        errEl.hidden = false;
        errEl.textContent =
          `Не вдалося завантажити data/fonts.json (${err.message}). ` +
          `Якщо ви відкрили index.html локально через file://, запустіть локальний HTTP-сервер (наприклад: python3 -m http.server).`;
      }
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
