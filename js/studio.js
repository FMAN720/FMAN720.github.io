/**
 * FMAN720 / ALGO LOG — Studio Interactive Layer
 *
 * Features:
 *   1. Interactive Graph Shortest-Path Lab (Dijkstra / BFS) in the hero
 *   2. Daylight Paper <-> Midnight Desk theme toggle (localStorage + 'T' key)
 *   3. Reading progress hairline & floating circular Back-to-Top button
 *   4. Random Note ("随机翻一页") powered by /training-stats.json
 *   5. Homepage category filter pills
 *   6. Subtle cursor-tracking spotlight sheen & scroll-reveal
 *   7. Copy feedback toast, heading anchor link copy, and '/' search shortcut
 */
(function () {
  'use strict';

  var THEME_KEY = 'fman720-studio-theme';
  var statsCache = null;
  var statsPromise = null;
  var activeLabCleanup = null;
  var toastTimer = null;

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function isDark() {
    return document.documentElement.getAttribute('data-studio-theme') === 'dark';
  }

  function loadStats() {
    if (statsCache) return Promise.resolve(statsCache);
    if (!statsPromise) {
      statsPromise = fetch('/training-stats.json', { cache: 'no-cache' })
        .then(function (r) { return r.json(); })
        .then(function (data) { statsCache = data; return data; })
        .catch(function () { statsPromise = null; return null; });
    }
    return statsPromise;
  }

  /* ---------------- Toast ---------------- */

  function showToast(message) {
    var el = document.getElementById('studio-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'studio-toast';
      el.className = 'studio-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('is-visible');
    }, 2200);
  }

  /* ---------------- Theme Toggle ---------------- */

  function applyTheme(mode, announce) {
    var next = mode === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-studio-theme', next);
    try { localStorage.setItem(THEME_KEY, next); } catch (_) {}
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', next === 'dark' ? '#161513' : '#faf9f5');
    var btn = document.getElementById('studio-theme-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', next === 'dark' ? 'true' : 'false');
      btn.title = next === 'dark' ? '切换到白昼纸墨模式 (快捷键 T)' : '切换到深夜复盘模式 (快捷键 T)';
    }
    document.dispatchEvent(new CustomEvent('studio:themechange', { detail: { theme: next } }));
    if (announce) {
      showToast(next === 'dark' ? '☾ 已切换至「深夜复盘」模式' : '☀ 已切换至「白昼纸墨」模式');
    }
  }

  function initThemeToggle() {
    var saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (_) {}
    if (saved === 'dark' || saved === 'light') {
      applyTheme(saved, false);
    } else if (!document.documentElement.getAttribute('data-studio-theme')) {
      document.documentElement.setAttribute('data-studio-theme', 'light');
    }

    var btn = document.getElementById('studio-theme-toggle');
    if (btn && !btn.dataset.studioBound) {
      btn.dataset.studioBound = '1';
      btn.addEventListener('click', function () {
        applyTheme(isDark() ? 'light' : 'dark', true);
      });
    }
  }

  /* ---------------- Scroll Progress & Back-to-Top ---------------- */

  function ensureBackTop() {
    var btn = document.getElementById('studio-backtop');
    if (btn) return btn;
    btn = document.createElement('button');
    btn.id = 'studio-backtop';
    btn.type = 'button';
    btn.className = 'studio-backtop';
    btn.setAttribute('aria-label', '返回顶部');
    btn.title = '返回顶部';
    btn.innerHTML =
      '<svg viewBox="0 0 44 44" aria-hidden="true">' +
        '<circle class="studio-backtop__track" cx="22" cy="22" r="19" />' +
        '<circle class="studio-backtop__ring" cx="22" cy="22" r="19" />' +
      '</svg>' +
      '<span class="studio-backtop__arrow" aria-hidden="true">↑</span>';
    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    });
    document.body.appendChild(btn);
    return btn;
  }

  function updateScrollUI() {
    var doc = document.documentElement;
    var scrollTop = window.scrollY || doc.scrollTop || 0;
    var maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    var ratio = Math.min(1, Math.max(0, scrollTop / maxScroll));

    var bar = document.getElementById('studio-progress');
    if (bar) {
      bar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    }

    var nav = document.getElementById('nav');
    if (nav) {
      nav.classList.toggle('is-scrolled', scrollTop > 18);
    }

    var btn = ensureBackTop();
    btn.classList.toggle('is-visible', scrollTop > 320);
    var ring = btn.querySelector('.studio-backtop__ring');
    if (ring) {
      var circumference = 2 * Math.PI * 19;
      ring.style.strokeDasharray = circumference.toFixed(2);
      ring.style.strokeDashoffset = (circumference * (1 - ratio)).toFixed(2);
    }
  }

  /* ---------------- Random Note ---------------- */

  function initRandomNote() {
    var buttons = document.querySelectorAll('[data-studio-random]');
    buttons.forEach(function (btn) {
      if (btn.dataset.studioBound) return;
      btn.dataset.studioBound = '1';
      btn.addEventListener('click', function () {
        loadStats().then(function (data) {
          var list = data && Array.isArray(data.postPaths) ? data.postPaths : [];
          if (!list.length) {
            window.location.href = '/archives/';
            return;
          }
          var current = decodeURIComponent(window.location.pathname);
          var pool = list.filter(function (item) { return decodeURIComponent(item.path) !== current; });
          var pick = (pool.length ? pool : list)[Math.floor(Math.random() * (pool.length ? pool.length : list.length))];
          showToast('✦ 正在翻开：' + (pick.title || '随机笔记'));
          setTimeout(function () {
            if (window.pjax && typeof window.pjax.loadUrl === 'function') {
              window.pjax.loadUrl(pick.path);
            } else {
              window.location.href = pick.path;
            }
          }, 140);
        });
      });
    });
  }

  /* ---------------- Homepage Category Filter ---------------- */

  function initEntryFilters() {
    var bar = document.querySelector('.log-filter-bar');
    if (!bar || bar.dataset.studioBound) return;
    bar.dataset.studioBound = '1';

    var list = document.getElementById('recent-posts');
    var pills = Array.prototype.slice.call(bar.querySelectorAll('.log-filter-pill'));

    function applyFilter(kind) {
      if (!list) return;
      var items = Array.prototype.slice.call(list.querySelectorAll('.recent-post-item[data-log-group]'));
      var visible = 0;
      items.forEach(function (item) {
        var match = kind === 'all' || item.getAttribute('data-log-group') === kind;
        item.classList.toggle('is-filtered-out', !match);
        if (match) visible += 1;
      });

      var empty = list.querySelector('.log-filter-empty');
      if (visible === 0) {
        if (!empty) {
          empty = document.createElement('div');
          empty.className = 'log-filter-empty';
          empty.innerHTML = '当前这一页没有该类别的文章，可以前往 <a href="/archives/">归档</a> 或 <a href="/categories/">分类索引</a> 查看全部。';
          var pagination = document.getElementById('pagination');
          if (pagination && pagination.parentNode === list) {
            list.insertBefore(empty, pagination);
          } else {
            list.appendChild(empty);
          }
        }
      } else if (empty) {
        empty.remove();
      }
    }

    pills.forEach(function (pill) {
      pill.addEventListener('click', function () {
        var kind = pill.getAttribute('data-log-filter') || 'all';
        pills.forEach(function (p) {
          var active = p === pill;
          p.classList.toggle('is-active', active);
          p.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        applyFilter(kind);
      });
    });
  }

  /* ---------------- Spotlight Hover ---------------- */

  function initSpotlight() {
    if (prefersReducedMotion()) return;
    var cards = document.querySelectorAll('.log-spotlight');
    cards.forEach(function (card) {
      if (card.dataset.spotlightBound) return;
      card.dataset.spotlightBound = '1';
      card.addEventListener('pointermove', function (e) {
        var rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
        card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
      });
    });
  }

  /* ---------------- Scroll Reveal ---------------- */

  function initReveal() {
    var nodes = Array.prototype.slice.call(document.querySelectorAll('.log-reveal'));
    if (!nodes.length) return;
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      nodes.forEach(function (n) { n.classList.add('is-revealed'); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });

    nodes.forEach(function (n) {
      if (!n.classList.contains('is-revealed')) observer.observe(n);
    });
  }

  /* ---------------- Copy & Heading Anchors ---------------- */

  function initCopyEnhancements() {
    // Heading anchor link copy inside articles
    var container = document.querySelector('.post-content.article-container');
    if (container && !container.dataset.anchorsBound) {
      container.dataset.anchorsBound = '1';
      var headings = container.querySelectorAll('h2[id], h3[id]');
      headings.forEach(function (h) {
        if (h.querySelector('.studio-heading-anchor')) return;
        var a = document.createElement('a');
        a.className = 'studio-heading-anchor';
        a.href = '#' + h.id;
        a.textContent = '#';
        a.title = '复制该小节链接';
        a.setAttribute('aria-label', '复制小节链接');
        a.addEventListener('click', function (e) {
          e.preventDefault();
          var fullUrl = window.location.origin + window.location.pathname + '#' + h.id;
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(fullUrl).then(function () {
              showToast('已复制小节链接');
            }).catch(function () {});
          }
          try { history.replaceState(null, '', '#' + h.id); } catch (_) {}
        });
        h.appendChild(a);
      });
    }
  }

  /* ---------------- Interactive Graph Shortest-Path Lab ---------------- */

  function initAlgoLab() {
    if (typeof window.initStudioLab === 'function') {
      window.initStudioLab();
    }
  }

  /* ---------------- Time-Aware Motto & 10-Year Progress ---------------- */

  var MOTTOS = [
    '精准大于力量，时机胜过速度',
    '远方盛大，先把今天这一题写完',
    '白天刷题，深夜复盘，慢慢变强',
    '无限进步，无限行动',
    '把每一次推导，沉淀成长期复利',
  ];

  function initMotto() {
    var btn = document.getElementById('studio-motto');
    if (!btn || btn.dataset.studioBound) return;
    btn.dataset.studioBound = '1';

    var h = new Date().getHours();
    var phase = h < 5 ? '深夜复盘时段' : (h < 9 ? '清晨训练' : (h < 12 ? '上午编码' : (h < 18 ? '午后构建' : (h < 23 ? '晚间复盘' : '深夜复盘时段'))));
    var idx = h % MOTTOS.length;

    function render() {
      btn.textContent = phase + ' · ' + MOTTOS[idx];
    }
    render();
    btn.addEventListener('click', function () {
      idx = (idx + 1) % MOTTOS.length;
      render();
    });
  }

  function initDecadeProgress() {
    var start = new Date('2025-09-08T00:00:00+08:00').getTime();
    var end = new Date('2029-06-30T23:59:59+08:00').getTime();
    var now = Date.now();
    var totalDays = Math.round((end - start) / 86400000);
    var elapsed = Math.max(0, Math.min(totalDays, Math.floor((now - start) / 86400000) + 1));
    var pct = Math.max(0, Math.min(100, ((now - start) / (end - start)) * 100));

    var stat = document.getElementById('studio-decade-stat');
    var fill = document.getElementById('studio-decade-fill');
    if (stat) stat.textContent = '第 ' + elapsed + ' / ' + totalDays + ' 天 · ' + pct.toFixed(2) + '%';
    if (fill) {
      requestAnimationFrame(function () {
        fill.style.width = pct.toFixed(2) + '%';
      });
    }

    // Also hydrate the About page's 4-year rule bar if present
    var aboutRule = document.querySelector('.player-dossier__rule span');
    if (aboutRule) {
      aboutRule.style.width = pct.toFixed(2) + '%';
      aboutRule.title = '大学四年已完成 ' + pct.toFixed(2) + '%（第 ' + elapsed + ' 天）';
    }

    // Hydrate compact 60-day mini heatmap pulse inside the homepage 4-year card
    var miniHeat = document.getElementById('studio-mini-heat');
    if (miniHeat && !miniHeat.dataset.hydrated) {
      miniHeat.dataset.hydrated = '1';
      loadStats().then(function (data) {
        if (!data || !data.days) return;
        var last = data.lastDate ? new Date(data.lastDate + 'T00:00:00Z') : new Date();
        var cellsWrap = document.createElement('span');
        cellsWrap.className = 'log-mini-heat__cells';
        for (var i = 59; i >= 0; i--) {
          var d = new Date(last.getTime() - i * 86400000);
          var iso = d.toISOString().slice(0, 10);
          var cnt = data.days[iso] || 0;
          var cell = document.createElement('i');
          cell.className = 'log-mini-heat__cell' + (cnt >= 3 ? ' lv3' : (cnt === 2 ? ' lv2' : (cnt === 1 ? ' lv1' : '')));
          cell.title = iso + ' · ' + (cnt ? cnt + ' 篇' : '休息');
          cellsWrap.appendChild(cell);
        }
        var meta = document.createElement('span');
        meta.className = 'log-mini-heat__meta';
        meta.textContent = '活跃 ' + data.activeDays + ' 天 · 最长连更 ' + (data.streak ? data.streak.longest : 0) + ' 天';
        miniHeat.innerHTML = '';
        miniHeat.appendChild(cellsWrap);
        miniHeat.appendChild(meta);
      });
    }
  }

  /* ---------------- Command Palette (Ctrl+K / ⌘K) ---------------- */

  var cmdState = { open: false, items: [], selected: 0 };

  function navigateTo(path) {
    if (window.pjax && typeof window.pjax.loadUrl === 'function') {
      window.pjax.loadUrl(path);
    } else {
      window.location.href = path;
    }
  }

  function ensureCmdPalette() {
    var backdrop = document.getElementById('studio-cmd-backdrop');
    if (backdrop) return backdrop;
    backdrop = document.createElement('div');
    backdrop.id = 'studio-cmd-backdrop';
    backdrop.className = 'studio-cmd-backdrop';
    backdrop.innerHTML =
      '<div class="studio-cmd" role="dialog" aria-modal="true" aria-label="快捷命令面板">' +
        '<div class="studio-cmd__input-wrap">' +
          '<span class="studio-cmd__prompt">&gt;_</span>' +
          '<input type="text" class="studio-cmd__input" id="studio-cmd-input" placeholder="搜索文章标题，或输入命令（主题 / 随机 / 专注 / 归档）…" autocomplete="off" />' +
          '<span class="studio-cmd__esc">ESC</span>' +
        '</div>' +
        '<div class="studio-cmd__list" id="studio-cmd-list"></div>' +
        '<div class="studio-cmd__foot"><span>↑↓ 选择 · Enter 打开</span><span>Ctrl+K / ⌘K 呼出</span></div>' +
      '</div>';

    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) closeCmdPalette();
    });
    document.body.appendChild(backdrop);

    var input = document.getElementById('studio-cmd-input');
    input.addEventListener('input', function () {
      cmdState.selected = 0;
      renderCmdList(input.value);
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeCmdPalette();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (cmdState.items.length) {
          cmdState.selected = (cmdState.selected + 1) % cmdState.items.length;
          highlightCmdItem();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (cmdState.items.length) {
          cmdState.selected = (cmdState.selected - 1 + cmdState.items.length) % cmdState.items.length;
          highlightCmdItem();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        var item = cmdState.items[cmdState.selected];
        if (item && typeof item.run === 'function') {
          closeCmdPalette();
          item.run();
        }
      }
    });

    return backdrop;
  }

  function highlightCmdItem() {
    var listEl = document.getElementById('studio-cmd-list');
    if (!listEl) return;
    var btns = listEl.querySelectorAll('.studio-cmd__item');
    btns.forEach(function (b, i) {
      var active = i === cmdState.selected;
      b.classList.toggle('is-selected', active);
      if (active) b.scrollIntoView({ block: 'nearest' });
    });
  }

  function renderCmdList(query) {
    var listEl = document.getElementById('studio-cmd-list');
    if (!listEl) return;
    var q = String(query || '').trim().toLowerCase();

    var actions = [
      { group: 'ACTIONS', title: isDark() ? '☀ 切换至「白昼纸墨」模式' : '☾ 切换至「深夜复盘」模式', hint: '快捷键 T', keywords: 'theme dark light 主题 深夜 白昼', run: function () { applyTheme(isDark() ? 'light' : 'dark', true); } },
      { group: 'ACTIONS', title: '✦ 随机翻开一篇笔记', hint: 'RANDOM', keywords: 'random 随机 漫游', run: function () { var btn = document.querySelector('[data-studio-random]'); if (btn) { btn.click(); } else { loadStats().then(function (d) { var ps = (d && d.postPaths) || []; if (ps.length) navigateTo(ps[Math.floor(Math.random() * ps.length)].path); }); } } },
      { group: 'ACTIONS', title: '◈ 抽一张「今日训练签」', hint: 'FORTUNE', keywords: 'fortune 抽签 运势 签筒', run: openFortuneModal },
      { group: 'ACTIONS', title: '>_ 打开互动终端（Terminal）', hint: '快捷键 `', keywords: 'terminal cli shell 终端 命令行', run: toggleTerminal },
      { group: 'ACTIONS', title: '⏱ 开启 / 关闭 25 分钟刷题番茄钟', hint: 'POMODORO', keywords: 'pomodoro timer 番茄 专注 计时', run: togglePomodoro },
      { group: 'ACTIONS', title: '🌧 开启 / 切换深夜白噪音电台（雨声/潮汐/炭火）', hint: 'AMBIENT', keywords: 'rain sound noise ambient 白噪音 雨声 潮汐 电台', run: toggleAmbientSound },
      { group: 'ACTIONS', title: '⌨ 算法代码打字热身（Code Sprint）', hint: 'TYPING', keywords: 'type typing code sprint 打字 热身 测速', run: openCodeSprint },
      { group: 'ACTIONS', title: '🪪 查看我的阅读足迹护照', hint: 'PASSPORT', keywords: 'passport read badge 护照 足迹 成就', run: showReaderPassport },
      { group: 'ACTIONS', title: '🎉 触发 ACCEPTED 礼花庆祝', hint: 'AC!', keywords: 'ac accepted confetti 礼花 庆祝', run: triggerAcceptedCelebration },
      { group: 'NAVIGATE', title: '🏠 返回首页 · ALGO LOG', hint: '/', keywords: 'home 首页', run: function () { navigateTo('/'); } },
      { group: 'NAVIGATE', title: '🗂 全部文章归档与训练热力图', hint: '/archives/', keywords: 'archives 归档 热力图', run: function () { navigateTo('/archives/'); } },
      { group: 'NAVIGATE', title: '🧩 分类索引', hint: '/categories/', keywords: 'categories 分类', run: function () { navigateTo('/categories/'); } },
      { group: 'NAVIGATE', title: '🪪 选手卡与大学四年', hint: '/about/', keywords: 'about 选手卡 关于 大学四年', run: function () { navigateTo('/about/'); } },
      { group: 'NAVIGATE', title: '🎬 影音室 · 电影札记', hint: '/movies/', keywords: 'movies cinema 影音 电影', run: function () { navigateTo('/movies/'); } },
    ];

    var bookmarks = getBookmarks().filter(function (b) {
      if (!q) return true;
      return String(b.title || '').toLowerCase().indexOf(q) !== -1;
    }).map(function (b) {
      return { group: 'BOOKMARKS', title: '★ ' + b.title, hint: '重温 ↗', run: function () { navigateTo(b.path); } };
    });

    var matchedActions = actions.filter(function (a) {
      if (!q) return true;
      return (a.title + ' ' + a.keywords).toLowerCase().indexOf(q) !== -1;
    });

    var posts = (statsCache && Array.isArray(statsCache.postPaths)) ? statsCache.postPaths : [];
    var matchedPosts = posts.filter(function (p) {
      if (!q) return true;
      return String(p.title || '').toLowerCase().indexOf(q) !== -1;
    }).slice(0, q ? 12 : 6).map(function (p) {
      return {
        group: 'NOTES',
        title: p.title,
        hint: '阅读 ↗',
        run: function () { navigateTo(p.path); },
      };
    });

    cmdState.items = bookmarks.concat(matchedActions, matchedPosts);
    listEl.innerHTML = '';

    if (!cmdState.items.length) {
      listEl.innerHTML = '<div class="studio-cmd__empty">没有找到匹配的笔记或命令</div>';
      return;
    }

    var lastGroup = '';
    cmdState.items.forEach(function (item, idx) {
      if (item.group !== lastGroup) {
        lastGroup = item.group;
        var g = document.createElement('div');
        g.className = 'studio-cmd__group';
        g.textContent = item.group;
        listEl.appendChild(g);
      }
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'studio-cmd__item' + (idx === cmdState.selected ? ' is-selected' : '');
      btn.innerHTML = '<span class="studio-cmd__item-title"></span><span class="studio-cmd__item-hint"></span>';
      btn.querySelector('.studio-cmd__item-title').textContent = item.title;
      btn.querySelector('.studio-cmd__item-hint').textContent = item.hint;
      btn.addEventListener('mouseenter', function () {
        cmdState.selected = idx;
        highlightCmdItem();
      });
      btn.addEventListener('click', function () {
        closeCmdPalette();
        item.run();
      });
      listEl.appendChild(btn);
    });
  }

  function openCmdPalette() {
    var backdrop = ensureCmdPalette();
    cmdState.open = true;
    cmdState.selected = 0;
    backdrop.classList.add('is-open');
    var input = document.getElementById('studio-cmd-input');
    input.value = '';
    loadStats().then(function () {
      if (cmdState.open) renderCmdList(input.value);
    });
    renderCmdList('');
    setTimeout(function () { input.focus(); }, 20);
  }

  function closeCmdPalette() {
    var backdrop = document.getElementById('studio-cmd-backdrop');
    if (backdrop) backdrop.classList.remove('is-open');
    cmdState.open = false;
  }

  function initCmdTrigger() {
    var btn = document.getElementById('studio-cmd-trigger');
    if (btn && !btn.dataset.studioBound) {
      btn.dataset.studioBound = '1';
      btn.addEventListener('click', openCmdPalette);
    }
  }

  /* ---------------- Selection Popover (Copy / Copy with Citation) ---------------- */

  var selectionBar = null;
  var lastSelectedText = '';

  function ensureSelectionBar() {
    if (selectionBar) return selectionBar;
    selectionBar = document.createElement('div');
    selectionBar.className = 'studio-selection-bar';
    selectionBar.innerHTML =
      '<button type="button" data-sel-action="copy">复制</button>' +
      '<span class="studio-selection-bar__sep" aria-hidden="true"></span>' +
      '<button type="button" data-sel-action="cite">带出处复制</button>';

    selectionBar.addEventListener('mousedown', function (e) {
      e.preventDefault(); // Keep text selection intact while clicking
    });
    selectionBar.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-sel-action]');
      if (!btn || !lastSelectedText) return;
      var action = btn.getAttribute('data-sel-action');
      var payload = lastSelectedText;
      if (action === 'cite') {
        var titleEl = document.querySelector('#post-info .post-title, h1');
        var title = titleEl ? titleEl.textContent.trim() : document.title;
        payload = '「' + lastSelectedText + '」\n—— FMAN720《' + title + '》 ' + window.location.href;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(payload).then(function () {
          showToast(action === 'cite' ? '已带出处复制到剪贴板' : '已复制到剪贴板');
        }).catch(function () {});
      }
      hideSelectionBar();
    });
    document.body.appendChild(selectionBar);
    return selectionBar;
  }

  function hideSelectionBar() {
    if (selectionBar) selectionBar.classList.remove('is-visible');
  }

  function updateSelectionBar() {
    var sel = window.getSelection ? window.getSelection() : null;
    if (!sel || sel.isCollapsed || !sel.rangeCount) {
      hideSelectionBar();
      return;
    }
    var text = String(sel).trim();
    if (text.length < 2) {
      hideSelectionBar();
      return;
    }
    var anchor = sel.anchorNode && (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement);
    if (!anchor || !anchor.closest('.article-container')) {
      hideSelectionBar();
      return;
    }
    var rect = sel.getRangeAt(0).getBoundingClientRect();
    if (!rect || (!rect.width && !rect.height)) {
      hideSelectionBar();
      return;
    }
    lastSelectedText = text;
    var bar = ensureSelectionBar();
    var left = Math.min(window.innerWidth - 96, Math.max(96, rect.left + rect.width / 2));
    var top = Math.max(54, rect.top);
    bar.style.left = left + 'px';
    bar.style.top = top + 'px';
    bar.classList.add('is-visible');
  }

  /* ---------------- Article Reading Dock (Bookmarks + Font Size + Zen) ---------------- */

  var BOOKMARK_KEY = 'fman720-studio-bookmarks';
  var FONT_KEY = 'fman720-studio-fontsize';

  function getBookmarks() {
    try {
      var raw = localStorage.getItem(BOOKMARK_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) { return []; }
  }

  function saveBookmarks(list) {
    try { localStorage.setItem(BOOKMARK_KEY, JSON.stringify(list)); } catch (_) {}
  }

  function applyArticleFontSize(delta) {
    var container = document.querySelector('.post-content.article-container');
    if (!container) return;
    var cur = 16;
    try { cur = parseInt(localStorage.getItem(FONT_KEY) || '16', 10) || 16; } catch (_) {}
    if (delta) {
      cur = Math.min(21, Math.max(14, cur + delta));
      try { localStorage.setItem(FONT_KEY, String(cur)); } catch (_) {}
      showToast('正文字号：' + cur + 'px');
    }
    container.style.fontSize = cur + 'px';
    container.querySelectorAll('p, li').forEach(function (el) { el.style.fontSize = cur + 'px'; });
  }

  function toggleZenMode() {
    var active = document.documentElement.classList.toggle('studio-zen');
    var btn = document.getElementById('studio-zen-btn');
    if (btn) {
      btn.textContent = active ? '退出专注' : '专注';
      btn.classList.toggle('is-active', active);
    }
    showToast(active ? '已进入专注阅读模式 (按 Z 退出)' : '已退出专注阅读模式');
  }

  function initZenButton() {
    var existing = document.getElementById('studio-article-dock');
    var onPost = !!document.querySelector('.post-content.article-container');
    if (!onPost) {
      document.documentElement.classList.remove('studio-zen');
      if (existing) existing.remove();
      return;
    }
    applyArticleFontSize(0);
    if (existing) existing.remove();

    var path = window.location.pathname;
    var titleEl = document.querySelector('#post-info .post-title, h1');
    var title = titleEl ? titleEl.textContent.trim() : document.title;
    var saved = getBookmarks().some(function (b) { return b.path === path; });

    var dock = document.createElement('div');
    dock.id = 'studio-article-dock';
    dock.className = 'studio-article-dock';
    dock.innerHTML =
      '<button type="button" data-font-dec title="缩小字号">A-</button>' +
      '<button type="button" data-font-inc title="放大字号">A+</button>' +
      '<span class="studio-article-dock__sep" aria-hidden="true"></span>' +
      '<button type="button" id="studio-bookmark-btn" class="' + (saved ? 'is-active' : '') + '" title="收藏这篇笔记（在 Ctrl+K 中随时查看）">' + (saved ? '★ 已收藏' : '☆ 收藏') + '</button>' +
      '<span class="studio-article-dock__sep" aria-hidden="true"></span>' +
      '<button type="button" id="studio-sharecard-btn" title="生成这篇笔记的精美 PNG 分享卡片">◰ 卡片</button>' +
      '<span class="studio-article-dock__sep" aria-hidden="true"></span>' +
      '<button type="button" id="studio-zen-btn" title="切换沉浸专注阅读模式 (快捷键 Z)">专注</button>';

    dock.querySelector('[data-font-dec]').addEventListener('click', function () { applyArticleFontSize(-1); });
    dock.querySelector('[data-font-inc]').addEventListener('click', function () { applyArticleFontSize(1); });
    dock.querySelector('#studio-sharecard-btn').addEventListener('click', openShareCardModal);
    dock.querySelector('#studio-zen-btn').addEventListener('click', toggleZenMode);
    dock.querySelector('#studio-bookmark-btn').addEventListener('click', function (e) {
      var list = getBookmarks();
      var idx = list.findIndex(function (b) { return b.path === path; });
      if (idx !== -1) {
        list.splice(idx, 1);
        saveBookmarks(list);
        e.currentTarget.textContent = '☆ 收藏';
        e.currentTarget.classList.remove('is-active');
        showToast('已从收藏夹移除');
      } else {
        list.unshift({ title: title, path: path });
        saveBookmarks(list.slice(0, 30));
        e.currentTarget.textContent = '★ 已收藏';
        e.currentTarget.classList.add('is-active');
        showToast('★ 已收藏，按 Ctrl+K 可随时重温');
      }
    });
    document.body.appendChild(dock);
  }

  /* ---------------- Shareable Note Card PNG Generator ---------------- */

  function openShareCardModal() {
    var existing = document.getElementById('studio-card-modal');
    if (existing) existing.remove();

    var titleEl = document.querySelector('#post-info .post-title, h1');
    var title = titleEl ? titleEl.textContent.trim() : document.title;
    var pEl = document.querySelector('.post-content.article-container p');
    var excerpt = pEl ? pEl.textContent.replace(/\s+/g, ' ').trim() : '记录算法的推导、工程的实践，以及银幕之外的思考。';
    if (excerpt.length > 110) excerpt = excerpt.slice(0, 108) + '…';

    var modal = document.createElement('div');
    modal.id = 'studio-card-modal';
    modal.className = 'studio-card-modal';
    modal.innerHTML =
      '<div class="studio-card-box" role="dialog" aria-modal="true" aria-label="笔记分享卡片">' +
        '<canvas id="studio-share-canvas" width="960" height="580"></canvas>' +
        '<div class="studio-card-box__actions">' +
          '<button type="button" class="studio-fortune__btn" data-card-download>下载 PNG 卡片 ↓</button>' +
          '<button type="button" class="studio-fortune__btn studio-fortune__btn--close" data-card-close>关闭</button>' +
        '</div>' +
      '</div>';
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.remove(); });
    modal.querySelector('[data-card-close]').addEventListener('click', function () { modal.remove(); });
    document.body.appendChild(modal);

    var canvas = document.getElementById('studio-share-canvas');
    var ctx = canvas.getContext('2d');
    var dark = isDark();
    var bg = dark ? '#191815' : '#faf9f5';
    var ink = dark ? '#ede9df' : '#24231f';
    var muted = dark ? '#a19c90' : '#69685f';
    var accent = dark ? '#e07a5f' : '#b85035';
    var rule = dark ? '#2f2c27' : '#deddd4';

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 960, 580);

    // Subtle dot grid
    ctx.fillStyle = dark ? 'rgba(237,233,223,0.05)' : 'rgba(36,35,31,0.055)';
    for (var gx = 28; gx < 960; gx += 28) {
      for (var gy = 28; gy < 580; gy += 28) ctx.fillRect(gx, gy, 1.5, 1.5);
    }

    // Top accent bar
    ctx.fillStyle = accent;
    ctx.fillRect(56, 54, 48, 4);

    // Header
    ctx.font = '600 16px "Cascadia Mono", Consolas, monospace';
    ctx.fillStyle = muted;
    ctx.fillText('FMAN720 / ALGO LOG · STUDY NOTE', 56, 94);

    // Wrap title
    function wrapText(text, x, y, maxW, lineH, maxLines) {
      var chars = Array.from(text);
      var line = '';
      var lines = [];
      for (var i = 0; i < chars.length; i++) {
        var test = line + chars[i];
        if (ctx.measureText(test).width > maxW && line) {
          lines.push(line);
          line = chars[i];
          if (lines.length >= maxLines) break;
        } else {
          line = test;
        }
      }
      if (line && lines.length < maxLines) lines.push(line);
      lines.forEach(function (ln, idx) { ctx.fillText(ln, x, y + idx * lineH); });
      return y + lines.length * lineH;
    }

    ctx.font = '600 38px "Source Han Serif SC", "Noto Serif CJK SC", Georgia, serif';
    ctx.fillStyle = ink;
    var nextY = wrapText(title, 56, 162, 848, 56, 3);

    // Divider
    ctx.strokeStyle = rule;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(56, nextY + 18);
    ctx.lineTo(904, nextY + 18);
    ctx.stroke();

    // Excerpt
    ctx.font = '400 20px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = muted;
    wrapText(excerpt, 56, nextY + 62, 848, 36, 3);

    // Footer signature
    ctx.font = '600 15px "Cascadia Mono", Consolas, monospace';
    ctx.fillStyle = accent;
    ctx.fillText('保持好奇，持续构建 · Keep learning, keep building.', 56, 514);
    ctx.fillStyle = muted;
    ctx.font = '400 13px "Cascadia Mono", Consolas, monospace';
    ctx.fillText(window.location.origin + decodeURIComponent(window.location.pathname).slice(0, 48), 56, 540);

    modal.querySelector('[data-card-download]').addEventListener('click', function () {
      var a = document.createElement('a');
      a.download = 'FMAN720-note-card.png';
      a.href = canvas.toDataURL('image/png');
      a.click();
      showToast('已下载 PNG 笔记分享卡片');
    });
  }

  /* ---------------- Procedural Ambient Focus Soundscape (Web Audio) ---------------- */

  var ambient = { ctx: null, src: null, gain: null, lfo: null, el: null, modeIdx: 0, active: false };
  var AMBIENT_MODES = [
    { name: '🌧 深夜细雨', freq: 720, q: 0.7, vol: 0.08, lfoHz: 0 },
    { name: '🌊 极简潮汐', freq: 420, q: 1.2, vol: 0.09, lfoHz: 0.14 },
    { name: '🔥 暖炉炭火', freq: 240, q: 0.9, vol: 0.11, lfoHz: 0.35 },
  ];

  function stopAmbientAudio() {
    try { if (ambient.src) ambient.src.stop(); } catch (_) {}
    try { if (ambient.lfo) ambient.lfo.stop(); } catch (_) {}
    ambient.src = null;
    ambient.lfo = null;
    ambient.active = false;
  }

  function startAmbientAudio() {
    stopAmbientAudio();
    var m = AMBIENT_MODES[ambient.modeIdx];
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { showToast('当前浏览器不支持 Web Audio'); return; }
      if (!ambient.ctx) ambient.ctx = new AC();
      if (ambient.ctx.state === 'suspended') ambient.ctx.resume();

      var sr = ambient.ctx.sampleRate;
      var buf = ambient.ctx.createBuffer(1, sr * 3, sr);
      var out = buf.getChannelData(0);
      var last = 0;
      for (var i = 0; i < out.length; i++) {
        var white = Math.random() * 2 - 1;
        last = (last + 0.04 * white) / 1.04; // smooth brownian noise
        out[i] = last * 3.2;
      }

      var src = ambient.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      var filter = ambient.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = m.freq;
      filter.Q.value = m.q;

      var gain = ambient.ctx.createGain();
      gain.gain.value = m.vol;

      if (m.lfoHz > 0) {
        var lfo = ambient.ctx.createOscillator();
        var lfoGain = ambient.ctx.createGain();
        lfo.frequency.value = m.lfoHz;
        lfoGain.gain.value = m.freq * 0.42;
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);
        lfo.start();
        ambient.lfo = lfo;
      }

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ambient.ctx.destination);
      src.start();
      ambient.src = src;
      ambient.gain = gain;
      ambient.active = true;
    } catch (_) {}
  }

  function renderAmbientPill() {
    if (!ambient.el) return;
    ambient.el.querySelector('[data-amb-label]').textContent = AMBIENT_MODES[ambient.modeIdx].name;
  }

  function toggleAmbientSound() {
    if (ambient.active) {
      stopAmbientAudio();
      if (ambient.el) { ambient.el.remove(); ambient.el = null; }
      showToast('已关闭深夜白噪音电台');
      return;
    }
    startAmbientAudio();
    if (!ambient.el) {
      var el = document.createElement('div');
      el.className = 'studio-ambient';
      el.innerHTML =
        '<span data-amb-label></span>' +
        '<button type="button" data-amb-next>切音景</button>' +
        '<button type="button" data-amb-stop>停</button>';
      el.querySelector('[data-amb-next]').addEventListener('click', function () {
        ambient.modeIdx = (ambient.modeIdx + 1) % AMBIENT_MODES.length;
        startAmbientAudio();
        renderAmbientPill();
        showToast('已切换白噪音：' + AMBIENT_MODES[ambient.modeIdx].name);
      });
      el.querySelector('[data-amb-stop]').addEventListener('click', toggleAmbientSound);
      document.body.appendChild(el);
      ambient.el = el;
    }
    renderAmbientPill();
    showToast('已开启白噪音：' + AMBIENT_MODES[ambient.modeIdx].name);
  }

  /* ---------------- Movies Page Tonight's Pick Randomizer ---------------- */

  function initMovieRandomizer() {
    var grid = document.querySelector('.movie-grid');
    if (!grid || document.getElementById('studio-movie-bar')) return;
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.movie-card'));
    if (!cards.length) return;

    var bar = document.createElement('div');
    bar.id = 'studio-movie-bar';
    bar.className = 'studio-movie-bar';
    bar.innerHTML =
      '<span>片单共收录 <b>' + cards.length + '</b> 部电影 · 选择困难症？交给命运吧</span>' +
      '<button type="button" id="studio-movie-pick">🎬 今晚看什么？随机抽一部</button>';
    grid.parentNode.insertBefore(bar, grid);

    bar.querySelector('#studio-movie-pick').addEventListener('click', function () {
      cards.forEach(function (c) { c.classList.remove('is-cinema-picked'); });
      var steps = 10;
      var cur = 0;
      var winner = cards[Math.floor(Math.random() * cards.length)];
      var timer = setInterval(function () {
        cards.forEach(function (c) { c.classList.remove('is-cinema-picked'); });
        var target = cur < steps ? cards[Math.floor(Math.random() * cards.length)] : winner;
        target.classList.add('is-cinema-picked');
        if (cur >= steps) {
          clearInterval(timer);
          var nameEl = winner.querySelector('h3');
          var name = nameEl ? nameEl.textContent.trim() : '这部电影';
          winner.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
          showToast('🎬 今晚推荐观看：' + name);
        }
        cur++;
      }, 75);
    });
  }

  /* ---------------- Algorithm Code Typing Sprint ("⌨ 热身") ---------------- */

  var CODE_SNIPPETS = [
    { name: 'C++ 快速幂 qpow', code: 'long long qpow(long long a, long long b, long long mod) { long long res = 1; while (b) { if (b & 1) res = res * a % mod; a = a * a % mod; b >>= 1; } return res; }' },
    { name: 'C++ 并查集路径压缩', code: 'int find(int x) { return fa[x] == x ? x : fa[x] = find(fa[x]); }' },
    { name: 'C++ 二分查找模板', code: 'while (l < r) { int mid = l + ((r - l) >> 1); if (check(mid)) r = mid; else l = mid + 1; }' },
    { name: 'Java SpringBoot 接口', code: '@GetMapping("/api/notes") public List<Note> listNotes() { return noteService.findRecent(); }' },
  ];

  function openCodeSprint() {
    var existing = document.getElementById('studio-sprint-modal');
    if (existing) existing.remove();
    var item = CODE_SNIPPETS[Math.floor(Math.random() * CODE_SNIPPETS.length)];
    var target = item.code;
    var startTs = 0;

    var modal = document.createElement('div');
    modal.id = 'studio-sprint-modal';
    modal.className = 'studio-card-modal';
    modal.innerHTML =
      '<div class="studio-card-box" role="dialog" aria-modal="true" aria-label="算法代码打字热身">' +
        '<div class="studio-fortune__head"><span>CODE SPRINT · ' + item.name + '</span><span id="sprint-wpm">WPM 0 · ACC 100%</span></div>' +
        '<div class="studio-sprint-code" id="sprint-display"></div>' +
        '<input type="text" class="studio-sprint-input" id="sprint-input" placeholder="直接在这里敲下上面的代码模板…" autocomplete="off" spellcheck="false" />' +
        '<div class="studio-sprint-stats"><span>打完一整段模板即可触发 AC 庆祝</span><div class="studio-card-box__actions"><button type="button" class="studio-fortune__btn" data-sprint-next>换一题 ↻</button><button type="button" class="studio-fortune__btn studio-fortune__btn--close" data-sprint-close>关闭</button></div></div>' +
      '</div>';
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.remove(); });
    modal.querySelector('[data-sprint-close]').addEventListener('click', function () { modal.remove(); });
    modal.querySelector('[data-sprint-next]').addEventListener('click', openCodeSprint);
    document.body.appendChild(modal);

    var display = document.getElementById('sprint-display');
    var input = document.getElementById('sprint-input');
    var statEl = document.getElementById('sprint-wpm');

    function render(val) {
      var html = '';
      var ok = 0;
      for (var i = 0; i < target.length; i++) {
        var ch = target[i].replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        if (i < val.length) {
          if (val[i] === target[i]) { ok++; html += '<span class="is-ok">' + ch + '</span>'; }
          else html += '<span class="is-err">' + ch + '</span>';
        } else if (i === val.length) {
          html += '<span class="is-cur">' + ch + '</span>';
        } else {
          html += '<span class="is-rest">' + ch + '</span>';
        }
      }
      display.innerHTML = html;
      if (val.length > 0) {
        if (!startTs) startTs = Date.now();
        var mins = Math.max(0.02, (Date.now() - startTs) / 60000);
        var wpm = Math.round((ok / 5) / mins);
        var acc = Math.round((ok / val.length) * 100);
        statEl.textContent = 'WPM ' + wpm + ' · ACC ' + acc + '%';
        if (val === target) {
          modal.remove();
          triggerAcceptedCelebration();
          showToast('⌨ 代码热身完成！' + wpm + ' WPM · 100% 准确');
        }
      }
    }

    render('');
    input.addEventListener('input', function () { render(input.value); });
    setTimeout(function () { input.focus(); }, 25);
  }

  /* ---------------- Reader Passport & Reading Achievements ---------------- */

  var READ_KEY = 'fman720-studio-read-posts';

  function getReadPosts() {
    try {
      var raw = localStorage.getItem(READ_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (_) { return []; }
  }

  function recordCurrentPostRead() {
    if (!document.querySelector('.post-content.article-container')) return;
    var path = window.location.pathname;
    var list = getReadPosts();
    if (list.indexOf(path) === -1) {
      list.push(path);
      try { localStorage.setItem(READ_KEY, JSON.stringify(list)); } catch (_) {}
    }
  }

  function rankFor(count) {
    if (count >= 25) return 'ALGO MASTER · 殿堂级读者';
    if (count >= 12) return '深夜复盘家';
    if (count >= 5) return '图论探索者';
    if (count >= 2) return '题海潜行者';
    return '初入训练场';
  }

  function showReaderPassport() {
    var readCount = getReadPosts().length;
    var bmCount = getBookmarks().length;
    showToast('🪪 阅读护照：' + rankFor(readCount) + ' · 已读 ' + readCount + ' 篇 · 收藏 ' + bmCount + ' 篇');
  }

  function initSprintTriggers() {
    document.querySelectorAll('[data-studio-sprint]').forEach(function (btn) {
      if (btn.dataset.studioBound) return;
      btn.dataset.studioBound = '1';
      btn.addEventListener('click', openCodeSprint);
    });
  }

  /* ---------------- ACCEPTED Confetti Celebration ("ac" / Konami) ---------------- */

  function triggerAcceptedCelebration() {
    showToast('✓ ACCEPTED! 0ms · 100% Beats');
    // Soft victory triad arpeggio via Web Audio
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        var ac = new AC();
        [523.25, 659.25, 783.99, 1046.5].forEach(function (freq, i) {
          var osc = ac.createOscillator();
          var g = ac.createGain();
          var t = ac.currentTime + i * 0.08;
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, t);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(0.09, t + 0.015);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
          osc.connect(g);
          g.connect(ac.destination);
          osc.start(t);
          osc.stop(t + 0.45);
        });
      }
    } catch (_) {}

    if (prefersReducedMotion()) return;
    var c = document.createElement('canvas');
    c.className = 'studio-confetti-canvas';
    c.width = window.innerWidth;
    c.height = window.innerHeight;
    document.body.appendChild(c);
    var ctx = c.getContext('2d');
    var colors = ['#b85035', '#466b52', '#d4a659', '#6c5378', '#e07a5f'];
    var parts = Array.from({ length: 72 }, function () {
      var ang = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
      var spd = 7 + Math.random() * 11;
      return {
        x: c.width / 2 + (Math.random() - 0.5) * 180,
        y: c.height * 0.72,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 3,
        w: 6 + Math.random() * 5,
        h: 4 + Math.random() * 4,
        rot: Math.random() * 6.28,
        vr: (Math.random() - 0.5) * 0.25,
        col: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1,
      };
    });
    var frames = 0;
    function tick() {
      frames++;
      ctx.clearRect(0, 0, c.width, c.height);
      var alive = 0;
      parts.forEach(function (p) {
        p.vy += 0.34;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        if (frames > 60) p.alpha -= 0.025;
        if (p.alpha > 0 && p.y < c.height + 20) {
          alive++;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.fillStyle = p.col;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      });
      if (alive > 0 && frames < 140) requestAnimationFrame(tick);
      else c.remove();
    }
    requestAnimationFrame(tick);
  }

  /* ---------------- Mini Focus Pomodoro Timer ---------------- */

  var pomo = { el: null, seconds: 25 * 60, running: false, timer: null };

  function renderPomo() {
    if (!pomo.el) return;
    var m = String(Math.floor(pomo.seconds / 60)).padStart(2, '0');
    var s = String(pomo.seconds % 60).padStart(2, '0');
    pomo.el.querySelector('.studio-pomodoro__time').textContent = m + ':' + s;
    pomo.el.querySelector('[data-pomo-toggle]').textContent = pomo.running ? '暂停' : '开始';
    pomo.el.classList.toggle('is-running', pomo.running);
  }

  function togglePomodoro() {
    if (pomo.el) {
      clearInterval(pomo.timer);
      pomo.running = false;
      pomo.el.remove();
      pomo.el = null;
      showToast('已关闭专注番茄钟');
      return;
    }
    var el = document.createElement('div');
    el.className = 'studio-pomodoro';
    el.innerHTML =
      '<span class="studio-pomodoro__dot" aria-hidden="true"></span>' +
      '<span class="studio-pomodoro__time">25:00</span>' +
      '<button type="button" data-pomo-toggle>开始</button>' +
      '<button type="button" data-pomo-reset>重置</button>' +
      '<button type="button" data-pomo-close title="关闭">×</button>';
    el.querySelector('[data-pomo-toggle]').addEventListener('click', function () {
      pomo.running = !pomo.running;
      if (pomo.running) {
        pomo.timer = setInterval(function () {
          if (pomo.seconds > 0) {
            pomo.seconds -= 1;
            renderPomo();
          } else {
            clearInterval(pomo.timer);
            pomo.running = false;
            renderPomo();
            showToast('⏱ 25 分钟专注完成！休息一下吧');
          }
        }, 1000);
      } else {
        clearInterval(pomo.timer);
      }
      renderPomo();
    });
    el.querySelector('[data-pomo-reset]').addEventListener('click', function () {
      clearInterval(pomo.timer);
      pomo.running = false;
      pomo.seconds = 25 * 60;
      renderPomo();
    });
    el.querySelector('[data-pomo-close]').addEventListener('click', togglePomodoro);
    document.body.appendChild(el);
    pomo.el = el;
    renderPomo();
    showToast('⏱ 25 分钟刷题番茄钟已就绪');
  }

  /* ---------------- Daily Training Fortune Card ("今日训练签") ---------------- */

  var FORTUNES = [
    { tier: '上上签 · AC 一次过', good: '推一道状态压缩 / 期望 DP，思路顺畅', avoid: '忘开 long long 与数组越界', quote: '精准大于力量，时机胜过速度。' },
    { tier: '上吉签 · 灵感涌现', good: '复盘一道曾卡壳的图论题，会有新解法', avoid: '不看数据范围直接写 O(n²)', quote: '远方盛大，先把今天这一题写完。' },
    { tier: '中吉签 · 稳步构建', good: '梳理后端架构与数据库索引，写一篇笔记', avoid: '深夜盲目重构没有测试的代码', quote: '慢慢来，但每一次都要真的往前走一点。' },
    { tier: '上上签 · 深夜顿悟', good: '关掉干扰开 25 分钟番茄钟，攻克难题', avoid: '复制粘贴不看边界条件', quote: '把每一次推导，沉淀成长期复利。' },
    { tier: '小吉签 · 银幕松弛', good: '刷完两题后去影音室看一部老电影', avoid: '熬夜硬刚一道卡了三小时的构造题', quote: '银幕之外，再想一会儿。' },
    { tier: '上吉签 · 工程手感', good: '写一个小工具自动化重复流程', avoid: '忘记 git commit 就大改配置', quote: '无限进步，无限行动。' },
  ];

  function openFortuneModal() {
    var existing = document.getElementById('studio-fortune-backdrop');
    if (existing) existing.remove();

    var pick = FORTUNES[Math.floor(Math.random() * FORTUNES.length)];
    var today = new Date();
    var stamp = today.getFullYear() + '.' + String(today.getMonth() + 1).padStart(2, '0') + '.' + String(today.getDate()).padStart(2, '0');

    var backdrop = document.createElement('div');
    backdrop.id = 'studio-fortune-backdrop';
    backdrop.className = 'studio-fortune-backdrop';
    backdrop.innerHTML =
      '<div class="studio-fortune" role="dialog" aria-modal="true" aria-label="今日训练签">' +
        '<div class="studio-fortune__head"><span>FMAN720 · TRAINING FORTUNE</span><span>' + stamp + '</span></div>' +
        '<div class="studio-fortune__tier">' + pick.tier + '</div>' +
        '<div class="studio-fortune__rows">' +
          '<div class="studio-fortune__row"><span class="studio-fortune__tag studio-fortune__tag--good">宜</span><p>' + pick.good + '</p></div>' +
          '<div class="studio-fortune__row"><span class="studio-fortune__tag studio-fortune__tag--avoid">忌</span><p>' + pick.avoid + '</p></div>' +
        '</div>' +
        '<blockquote class="studio-fortune__quote">“' + pick.quote + '”</blockquote>' +
        '<div class="studio-fortune__pick" id="studio-fortune-pick">正在为你挑选今日推荐笔记…</div>' +
        '<div class="studio-fortune__actions">' +
          '<button type="button" class="studio-fortune__btn" data-fortune-redraw>再抽一签 ↻</button>' +
          '<button type="button" class="studio-fortune__btn studio-fortune__btn--close" data-fortune-close>收下签文</button>' +
        '</div>' +
      '</div>';

    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) backdrop.remove();
    });
    backdrop.querySelector('[data-fortune-close]').addEventListener('click', function () {
      backdrop.remove();
    });
    backdrop.querySelector('[data-fortune-redraw]').addEventListener('click', function () {
      openFortuneModal();
    });
    document.body.appendChild(backdrop);
    requestAnimationFrame(function () { backdrop.classList.add('is-open'); });

    loadStats().then(function (data) {
      var box = document.getElementById('studio-fortune-pick');
      if (!box) return;
      var list = (data && Array.isArray(data.postPaths)) ? data.postPaths : [];
      if (!list.length) {
        box.textContent = '去归档翻一翻你的历史笔记吧。';
        return;
      }
      var post = list[Math.floor(Math.random() * list.length)];
      box.innerHTML = '<span>今日推荐翻开：</span><a href="' + post.path + '">' + post.title + ' ↗</a>';
      var link = box.querySelector('a');
      if (link) {
        link.addEventListener('click', function (e) {
          e.preventDefault();
          backdrop.remove();
          navigateTo(post.path);
        });
      }
    });
  }

  function initFortuneTrigger() {
    document.querySelectorAll('[data-studio-fortune]').forEach(function (btn) {
      if (btn.dataset.studioBound) return;
      btn.dataset.studioBound = '1';
      btn.addEventListener('click', openFortuneModal);
    });
  }

  /* ---------------- Interactive Mini Terminal (`~` Drawer) ---------------- */

  var termState = { open: false, history: [], hIdx: -1 };

  function ensureTerminal() {
    var el = document.getElementById('studio-terminal');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'studio-terminal';
    el.className = 'studio-terminal';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'FMAN720 互动终端');
    el.innerHTML =
      '<div class="studio-terminal__bar">' +
        '<span>FMAN720@algo-log:~ $ &nbsp;(输入 help 查看指令)</span>' +
        '<button type="button" data-term-close aria-label="关闭终端">×</button>' +
      '</div>' +
      '<div class="studio-terminal__out" id="studio-term-out"></div>' +
      '<form class="studio-terminal__form" id="studio-term-form">' +
        '<span class="studio-terminal__prompt">fman720$</span>' +
        '<input type="text" class="studio-terminal__input" id="studio-term-input" autocomplete="off" spellcheck="false" placeholder="help / stats / ls / open 1 / fortune / theme" />' +
      '</form>';
    document.body.appendChild(el);

    el.querySelector('[data-term-close]').addEventListener('click', toggleTerminal);
    var out = document.getElementById('studio-term-out');
    var input = document.getElementById('studio-term-input');

    function print(text, cls) {
      var line = document.createElement('div');
      line.className = 'studio-terminal__line' + (cls ? ' ' + cls : '');
      line.textContent = text;
      out.appendChild(line);
      out.scrollTop = out.scrollHeight;
    }

    print('Welcome to FMAN720 / ALGO LOG interactive shell. Type "help" to explore.', 'is-muted');

    document.getElementById('studio-term-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var raw = input.value.trim();
      input.value = '';
      if (!raw) return;
      termState.history.unshift(raw);
      termState.hIdx = -1;
      print('fman720$ ' + raw, 'is-cmd');

      var parts = raw.split(/\s+/);
      var cmd = parts[0].toLowerCase();
      var arg = parts.slice(1).join(' ');

      if (cmd === 'help') {
        print('  whoami        — 选手档案与大学四年进度');
        print('  stats         — 全站训练统计与各平台题量条形图');
        print('  ls            — 列出最近 10 篇日志');
        print('  bookmarks     — 查看本地收藏夹里的文章');
        print('  open <n|词>   — 按编号或关键词打开对应文章');
        print('  random        — 随机翻开一篇笔记');
        print('  fortune       — 抽一张今日训练签');
        print('  sound         — 开启 / 关闭深夜白噪音电台');
        print('  type          — 打开算法代码打字热身（Code Sprint）');
        print('  passport      — 查看你的阅读足迹护照与称号');
        print('  ac            — 触发 ACCEPTED 礼花庆祝');
        print('  theme         — 切换白昼纸墨 / 深夜复盘模式');
        print('  clear / exit  — 清屏 / 关闭终端');
      } else if (cmd === 'clear') {
        out.innerHTML = '';
      } else if (cmd === 'exit' || cmd === 'quit') {
        toggleTerminal();
      } else if (cmd === 'ac') {
        print('✓ Status: ACCEPTED · Time: 0ms · Memory: 128KB', 'is-accent');
        triggerAcceptedCelebration();
      } else if (cmd === 'sound') {
        toggleAmbientSound();
        print(ambient.active ? ('Playing: ' + AMBIENT_MODES[ambient.modeIdx].name) : 'Ambient sound stopped.', 'is-accent');
      } else if (cmd === 'type') {
        toggleTerminal();
        openCodeSprint();
      } else if (cmd === 'passport') {
        var rc = getReadPosts().length;
        print('Rank: ' + rankFor(rc) + ' | Read: ' + rc + ' posts | Bookmarks: ' + getBookmarks().length, 'is-accent');
      } else if (cmd === 'bookmarks') {
        var bms = getBookmarks();
        if (!bms.length) { print('收藏夹还是空的，去任意文章右下角点「☆ 收藏」即可添加。', 'is-muted'); }
        else { bms.forEach(function (b, i) { print('  ★ [' + (i + 1) + '] ' + b.title); }); }
      } else if (cmd === 'theme') {
        applyTheme(isDark() ? 'light' : 'dark', true);
        print('Switched theme to: ' + (isDark() ? 'midnight-desk' : 'daylight-paper'), 'is-accent');
      } else if (cmd === 'whoami') {
        print('FMAN720 · 算法训练 / 后端工程 / 电影札记 / 深夜复盘');
        print('Main Quest: Java + Spring Boot + MySQL + AI Agent');
        print('University Four-Year Pledge: 2025.09.08 -> 2029.06.30 (无限进步，无限行动)');
      } else if (cmd === 'fortune') {
        var f = FORTUNES[Math.floor(Math.random() * FORTUNES.length)];
        print('[' + f.tier + '] 宜：' + f.good + ' | 忌：' + f.avoid, 'is-accent');
      } else if (cmd === 'random') {
        loadStats().then(function (d) {
          var ps = (d && d.postPaths) || [];
          if (!ps.length) return;
          var pick = ps[Math.floor(Math.random() * ps.length)];
          print('Opening: ' + pick.title + ' ...', 'is-accent');
          toggleTerminal();
          navigateTo(pick.path);
        });
      } else if (cmd === 'stats') {
        loadStats().then(function (d) {
          if (!d) { print('Failed to load /training-stats.json'); return; }
          print('Total: ' + d.total + ' posts | Active: ' + d.activeDays + ' days | Longest Streak: ' + d.streak.longest + ' days', 'is-accent');
          (d.categoryOrder || []).forEach(function (k) {
            var n = (d.byOJ || {})[k] || 0;
            if (!n) return;
            var label = ((d.labels || {})[k] || k).padEnd(11, ' ');
            var bar = '█'.repeat(Math.min(24, Math.max(1, Math.round(n / 2))));
            print('  ' + label + ' ' + bar + ' ' + n);
          });
        });
      } else if (cmd === 'ls') {
        loadStats().then(function (d) {
          var ps = ((d && d.postPaths) || []).slice().reverse().slice(0, 10);
          ps.forEach(function (p, i) {
            print('  [' + (i + 1) + '] ' + (p.date || '') + '  ' + p.title);
          });
          print('提示：输入 open 1 或 open 关键词 即可直接跳转。', 'is-muted');
        });
      } else if (cmd === 'open') {
        loadStats().then(function (d) {
          var ps = ((d && d.postPaths) || []).slice().reverse();
          var target = null;
          var num = parseInt(arg, 10);
          if (!isNaN(num) && num >= 1 && num <= ps.length) {
            target = ps[num - 1];
          } else if (arg) {
            var q = arg.toLowerCase();
            target = ps.find(function (p) { return String(p.title || '').toLowerCase().indexOf(q) !== -1; });
          }
          if (!target) { print('未找到匹配文章：' + arg); return; }
          print('Jumping to: ' + target.title, 'is-accent');
          toggleTerminal();
          navigateTo(target.path);
        });
      } else {
        print('command not found: ' + cmd + ' (type "help")');
      }
    });

    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { toggleTerminal(); }
      else if (e.key === 'ArrowUp' && termState.history.length) {
        e.preventDefault();
        termState.hIdx = Math.min(termState.history.length - 1, termState.hIdx + 1);
        input.value = termState.history[termState.hIdx];
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        termState.hIdx = Math.max(-1, termState.hIdx - 1);
        input.value = termState.hIdx >= 0 ? termState.history[termState.hIdx] : '';
      }
    });

    return el;
  }

  function toggleTerminal() {
    var el = ensureTerminal();
    termState.open = !termState.open;
    el.classList.toggle('is-open', termState.open);
    if (termState.open) {
      setTimeout(function () {
        var inp = document.getElementById('studio-term-input');
        if (inp) inp.focus();
      }, 40);
    }
  }

  function initTerminalTriggers() {
    document.querySelectorAll('[data-studio-terminal]').forEach(function (btn) {
      if (btn.dataset.studioBound) return;
      btn.dataset.studioBound = '1';
      btn.addEventListener('click', toggleTerminal);
    });
  }

  /* ---------------- Global Shortcuts & Copy Feedback ---------------- */

  function printConsoleEasterEgg() {
    if (window.__studioConsolePrinted) return;
    window.__studioConsolePrinted = true;
    try {
      console.log(
        '%c FMAN720 / ALGO LOG %c 保持好奇，持续构建 · Ctrl+K 呼出命令面板 · T 切换深夜复盘 ',
        'background:#24231f;color:#faf9f5;padding:4px 8px;border-radius:4px 0 0 4px;font-weight:700;',
        'background:#b85035;color:#faf9f5;padding:4px 8px;border-radius:0 4px 4px 0;'
      );
    } catch (_) {}
  }

  function bindGlobalEvents() {
    if (window.__studioGlobalBound) return;
    window.__studioGlobalBound = true;

    window.addEventListener('scroll', function () {
      updateScrollUI();
      hideSelectionBar();
    }, { passive: true });

    document.addEventListener('mouseup', function () {
      setTimeout(updateSelectionBar, 10);
    });
    document.addEventListener('selectionchange', function () {
      var sel = window.getSelection ? window.getSelection() : null;
      if (!sel || sel.isCollapsed) hideSelectionBar();
    });

    document.addEventListener('copy', function () {
      var sel = window.getSelection ? String(window.getSelection()).trim() : '';
      if (sel.length > 0) {
        showToast('已复制 ' + sel.length + ' 字到剪贴板');
      }
    });

    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        if (cmdState.open) closeCmdPalette();
        else openCmdPalette();
        return;
      }
      if (cmdState.open && e.key === 'Escape') {
        closeCmdPalette();
        return;
      }

      var tag = (e.target && e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || (e.target && e.target.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === '/') {
        var searchTrigger = document.querySelector('#search-button a, .search');
        if (searchTrigger) {
          e.preventDefault();
          searchTrigger.click();
        }
      } else if (e.key === '`') {
        e.preventDefault();
        toggleTerminal();
      } else if (e.key === 't' || e.key === 'T') {
        applyTheme(isDark() ? 'light' : 'dark', true);
      } else if ((e.key === 'z' || e.key === 'Z') && document.querySelector('.post-content.article-container')) {
        toggleZenMode();
      }
    });
  }

  function boot() {
    printConsoleEasterEgg();
    bindGlobalEvents();
    initThemeToggle();
    initCmdTrigger();
    initFortuneTrigger();
    initTerminalTriggers();
    initSprintTriggers();
    recordCurrentPostRead();
    initMotto();
    initDecadeProgress();
    initZenButton();
    initMovieRandomizer();
    updateScrollUI();
    initRandomNote();
    initEntryFilters();
    initSpotlight();
    initReveal();
    initCopyEnhancements();
    initAlgoLab();
    if (typeof window.initKnowledgeConstellation === 'function') {
      window.initKnowledgeConstellation(loadStats());
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
  document.addEventListener('pjax:complete', boot);
})();
