(() => {
  'use strict';

  const STORE_KEY = 'gsat_english_v1';
  const TRACK_VIEWS = [
    'u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8',
    'cheat', 'exam115', 'exam114', 'exam113', 'exam112', 'mock1', 'mock2', 'mock3'
  ];

  const VIEW_ORDER = [
    'home', 'u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8',
    'cheat', 'exam115', 'exam114', 'exam113', 'exam112', 'mock1', 'mock2', 'mock3', 'wrongbook'
  ];

  const VIEW_LABELS = {
    home: '總覽',
    u1: '01 閱讀測驗', u2: '02 英文作文',
    u3: '03 詞彙辨析', u4: '04 綜合測驗',
    u5: '05 文意選填', u6: '06 篇章結構',
    u7: '07 混合題組', u8: '08 中譯英',
    cheat: '考前急救箱',
    exam115: '115 真題', exam114: '114 真題', exam113: '113 真題', exam112: '112 真題',
    mock1: '模擬第一回', mock2: '模擬第二回', mock3: '模擬第三回',
    wrongbook: '錯題本'
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return { theme: 'light', done: {}, rates: {}, quizzes: {}, wrongbook: {} };
  }

  let state = loadState();
  function saveState() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function fmtNum(n) {
    return Number.isInteger(n) ? String(n) : String(Number(n.toFixed(2)));
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[c]);
  }

  function levenshtein(a, b) {
    const m = a.length, n = b.length;
    const dp = Array.from({ length: m + 1 }, (_, i) => [i]);
    for (let j = 1; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        dp[i][j] = a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
    }
    return dp[m][n];
  }

  // =========================================================================
  // Theme & Mobile Drawer
  // =========================================================================
  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    saveState();
    requestAnimationFrame(() => redrawAllLabs());
  }

  function toggleTheme() {
    applyTheme(state.theme === 'dark' ? 'light' : 'dark');
  }

  function closeDrawer() {
    document.getElementById('sidebar')?.classList.remove('open');
    document.getElementById('backdrop')?.classList.remove('on');
  }

  // =========================================================================
  // View Navigation, TOC & Footer
  // =========================================================================
  function updateProgressUI() {
    const completed = TRACK_VIEWS.filter((v) => state.done[v]).length;
    const pct = Math.round((completed / TRACK_VIEWS.length) * 100);
    const progText = document.getElementById('progText');
    const progFill = document.getElementById('progFill');
    if (progText) progText.textContent = `${completed} / ${TRACK_VIEWS.length}`;
    if (progFill) progFill.style.width = pct + '%';

    document.querySelectorAll('.nav-btn[data-go]').forEach((btn) => {
      const slug = btn.getAttribute('data-go');
      btn.classList.toggle('done', !!state.done[slug]);
    });

    const wbCnt = Object.keys(state.wrongbook || {}).length;
    const wbEl = document.getElementById('wbCount');
    if (wbEl) wbEl.textContent = String(wbCnt);

    const homeProg = document.getElementById('homeProgVal');
    if (homeProg) homeProg.textContent = `${completed} / ${TRACK_VIEWS.length}`;
    const homeWb = document.getElementById('homeWbVal');
    if (homeWb) homeWb.textContent = String(wbCnt);
  }

  function goView(slug, scrollTop = true) {
    const target = document.getElementById('v-' + slug);
    if (!target) return;
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('on'));
    target.classList.add('on');

    document.querySelectorAll('.nav-btn[data-go]').forEach((b) => {
      b.classList.toggle('on', b.getAttribute('data-go') === slug);
    });

    closeDrawer();
    if (scrollTop) window.scrollTo({ top: 0, behavior: 'auto' });
    if (slug === 'wrongbook') renderWrongbook();
    requestAnimationFrame(() => redrawAllLabs(target));
  }

  function jumpTo(id) {
    const el = document.getElementById(id);
    if (!el) return;
    const view = el.closest('.view');
    if (view && view.id.startsWith('v-')) {
      goView(view.id.slice(2), false);
    }
    const ownerStage = el.getAttribute('data-stage-owner');
    if (ownerStage && view && typeof view._setStage === 'function') {
      view._setStage(ownerStage);
    }
    requestAnimationFrame(() => {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function buildTocAndFooter() {
    const STAGE_DEFS = [
      { key: 'concepts', label: '① 核心觀念' },
      { key: 'practice', label: '② 迷思與打底' },
      { key: 'exams', label: '③ 真題與測驗' },
      { key: 'all', label: '全部展開' },
    ];

    document.querySelectorAll('.view').forEach((view) => {
      const slug = view.id.replace(/^v-/, '');
      const children = Array.from(view.children);
      const h2s = children.filter((el) => el.tagName === 'H2');
      const hasStages = h2s.some((h) => h.hasAttribute('data-stage'));

      if (hasStages) {
        let curStage = 'concepts';
        children.forEach((el) => {
          if (el.tagName === 'H2' && el.hasAttribute('data-stage')) {
            curStage = el.getAttribute('data-stage');
          }
          if (!el.classList.contains('folio-head') && !el.classList.contains('ed-header') && !el.classList.contains('masthead-split') && !el.classList.contains('foot')) {
            el.setAttribute('data-stage-owner', curStage);
            el.querySelectorAll('[id]').forEach((desc) => desc.setAttribute('data-stage-owner', curStage));
          }
        });
      }

      if (h2s.length >= 2 && !view.querySelector('.toc')) {
        const toc = document.createElement('div');
        toc.className = 'toc';
        h2s.forEach((h2, idx) => {
          if (!h2.id) h2.id = `${slug}-sec-${idx + 1}`;
          const a = document.createElement('a');
          a.href = `#${h2.id}`;
          a.textContent = h2.getAttribute('data-toc') || h2.textContent;
          if (h2.hasAttribute('data-stage')) {
            a.setAttribute('data-stage-link', h2.getAttribute('data-stage'));
          }
          a.addEventListener('click', (e) => {
            e.preventDefault();
            if (typeof view._setStage === 'function') {
              const targetSt = h2.getAttribute('data-stage');
              if (targetSt && view._activeStage !== 'all' && view._activeStage !== targetSt) {
                view._setStage(targetSt);
              }
            }
            h2.scrollIntoView({ behavior: 'smooth', block: 'start' });
          });
          toc.appendChild(a);
        });
        const headAnchor = view.querySelector('.masthead-split, .folio-head, .ed-header');
        if (headAnchor && headAnchor.nextSibling) {
          view.insertBefore(toc, headAnchor.nextSibling);
        } else {
          view.prepend(toc);
        }
      }

      if (hasStages && !view.querySelector('.stage-bar')) {
        const bar = document.createElement('div');
        bar.className = 'stage-bar';
        const nextRow = document.createElement('div');
        nextRow.className = 'stage-next';

        const setStage = (key) => {
          view._activeStage = key;
          bar.querySelectorAll('.stage-btn').forEach((b) => {
            b.classList.toggle('on', b.getAttribute('data-stage-btn') === key);
          });
          Array.from(view.children).forEach((el) => {
            const owner = el.getAttribute('data-stage-owner');
            if (!owner) return;
            el.classList.toggle('stage-hidden', key !== 'all' && owner !== key);
          });
          const toc = view.querySelector('.toc');
          if (toc) {
            toc.querySelectorAll('a[data-stage-link]').forEach((a) => {
              const st = a.getAttribute('data-stage-link');
              a.classList.toggle('stage-hidden', key !== 'all' && st !== key);
            });
          }
          nextRow.innerHTML = '';
          if (key === 'concepts') {
            nextRow.innerHTML = `<button type="button" class="btn primary" data-next-stage="practice">下一步：② 迷思辨析與打底例題 →</button>`;
          } else if (key === 'practice') {
            nextRow.innerHTML = `<button type="button" class="btn" data-next-stage="concepts">← 回到 ① 核心觀念</button><button type="button" class="btn primary" data-next-stage="exams">下一步：③ 歷屆真題與隨堂測驗 →</button>`;
          } else if (key === 'exams') {
            nextRow.innerHTML = `<button type="button" class="btn" data-next-stage="practice">← 回到 ② 迷思與打底</button>`;
          }
          requestAnimationFrame(() => redrawAllLabs(view));
        };

        STAGE_DEFS.forEach((d) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'stage-btn';
          b.setAttribute('data-stage-btn', d.key);
          b.textContent = d.label;
          b.addEventListener('click', () => setStage(d.key));
          bar.appendChild(b);
        });

        nextRow.addEventListener('click', (e) => {
          const btn = e.target.closest('[data-next-stage]');
          if (!btn) return;
          setStage(btn.getAttribute('data-next-stage'));
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });

        const headAnchor = view.querySelector('.masthead-split, .folio-head, .ed-header');
        if (headAnchor && headAnchor.nextSibling) {
          view.insertBefore(bar, headAnchor.nextSibling);
        } else {
          view.prepend(bar);
        }
        view.appendChild(nextRow);
        view._setStage = setStage;
        setStage('concepts');
      }

      if (!view.querySelector('.foot')) {
        const foot = document.createElement('div');
        foot.className = 'foot';
        const idx = VIEW_ORDER.indexOf(slug);
        const prev = idx > 0 ? VIEW_ORDER[idx - 1] : null;
        const next = idx >= 0 && idx < VIEW_ORDER.length - 1 ? VIEW_ORDER[idx + 1] : null;

        let leftHtml = '';
        if (TRACK_VIEWS.includes(slug)) {
          const checked = state.done[slug] ? 'checked' : '';
          leftHtml = `<label class="done-check"><input type="checkbox" data-done-slug="${slug}" ${checked}> 標記「${VIEW_LABELS[slug] || slug}」已讀畢</label>`;
        } else {
          leftHtml = `<span style="color:var(--ink3);font-size:13px">學測英文科 編輯式離線複習全書</span>`;
        }

        const prevBtn = prev ? `<button type="button" class="btn" data-go="${prev}">← ${VIEW_LABELS[prev]}</button>` : '';
        const nextBtn = next ? `<button type="button" class="btn primary" data-go="${next}">${VIEW_LABELS[next]} →</button>` : '';
        foot.innerHTML = `${leftHtml}<div class="foot-nav">${prevBtn}${nextBtn}</div>`;
        view.appendChild(foot);
      }
    });
  }

  // =========================================================================
  // Step-by-Step Solution Engine (.sol)
  // =========================================================================
  function initSolBars() {
    document.querySelectorAll('.sol').forEach((sol) => {
      if (sol.querySelector('.solbar')) return;
      const steps = Array.from(sol.querySelectorAll('.step'));
      if (!steps.length) return;

      steps.forEach((step) => {
        if (!step.querySelector('.step-content')) {
          const kicker = step.querySelector('.step-kicker');
          const wrap = document.createElement('div');
          wrap.className = 'step-content';
          const nodes = Array.from(step.childNodes).filter((n) => n !== kicker);
          nodes.forEach((n) => wrap.appendChild(n));
          step.appendChild(wrap);
        }
      });

      let shown = 0;
      const bar = document.createElement('div');
      bar.className = 'solbar';
      const btnNext = document.createElement('button');
      btnNext.type = 'button';
      btnNext.className = 'primary';
      btnNext.textContent = '看第一步';

      const btnAll = document.createElement('button');
      btnAll.type = 'button';
      btnAll.textContent = `展開全部 (${steps.length} 步)`;

      const btnHide = document.createElement('button');
      btnHide.type = 'button';
      btnHide.textContent = '收起';
      btnHide.style.display = 'none';

      function sync() {
        steps.forEach((s, i) => s.classList.toggle('show', i < shown));
        if (shown === 0) {
          btnNext.textContent = '看第一步';
          btnNext.style.display = '';
          btnAll.style.display = '';
          btnHide.style.display = 'none';
        } else if (shown < steps.length) {
          btnNext.textContent = `下一步 (${shown}/${steps.length})`;
          btnNext.style.display = '';
          btnAll.style.display = '';
          btnHide.style.display = '';
        } else {
          btnNext.style.display = 'none';
          btnAll.style.display = 'none';
          btnHide.style.display = '';
        }
      }

      btnNext.addEventListener('click', () => {
        if (shown < steps.length) { shown++; sync(); }
      });
      btnAll.addEventListener('click', () => {
        shown = steps.length;
        sync();
      });
      btnHide.addEventListener('click', () => {
        shown = 0;
        sync();
      });

      bar.append(btnNext, btnAll, btnHide);
      sol.prepend(bar);
    });
  }

  // =========================================================================
  // Wrongbook Management
  // =========================================================================
  function addWrongItem(id, title, unit, subj, source, targetId) {
    state.wrongbook[id] = {
      id,
      title,
      unit: unit || '綜合',
      subj: subj || '英文',
      source: source || '練習',
      targetId: targetId || id,
      ts: Date.now()
    };
    saveState();
    updateProgressUI();
  }

  function removeWrongItem(id) {
    if (state.wrongbook[id]) {
      delete state.wrongbook[id];
      saveState();
      updateProgressUI();
    }
  }

  function renderWrongbook() {
    const listEl = document.getElementById('wbList');
    if (!listEl) return;
    const filterVal = document.getElementById('wbUnitFilter')?.value || 'ALL';
    const items = Object.values(state.wrongbook || {}).sort((a, b) => b.ts - a.ts);
    const filtered = filterVal === 'ALL'
      ? items
      : items.filter((it) => it.subj === filterVal || it.unit === filterVal);

    if (!filtered.length) {
      listEl.innerHTML = `<div class="ed-block emphasis"><div class="block-label">STATUS / EMPTY</div><p>目前沒有符合條件的待複習錯題。凡是在隨堂測驗答錯、歷屆試題標記「小失誤／需重練」，或任一回模擬考未滿分的題目，皆會自動彙整至此。</p></div>`;
      return;
    }

    listEl.innerHTML = filtered.map((it, idx) => `
      <div class="ledger-item">
        <div class="ledger-meta">
          <div class="ledger-no">${String(idx + 1).padStart(2, '0')}</div>
          <span class="ledger-tag">${escapeHtml(it.subj)} ・ ${escapeHtml(it.unit)}</span>
          <span class="ledger-tag accent">${escapeHtml(it.source)}</span>
        </div>
        <div class="ledger-body">
          <h4>${escapeHtml(it.title)}</h4>
          <div class="solbar">
            <button type="button" class="primary" data-jump="${escapeHtml(it.targetId)}">前往原題複習 →</button>
            <button type="button" data-wb-del="${escapeHtml(it.id)}">✓ 已掌握，移出</button>
          </div>
        </div>
      </div>
    `).join('');
  }

  // =========================================================================
  // Quiz Engine (.quiz)
  // =========================================================================
  function initQuizzes() {
    document.querySelectorAll('.quiz').forEach((quiz) => {
      const qid = quiz.id;
      const opts = Array.from(quiz.querySelectorAll('.opts li'));
      const unit = quiz.getAttribute('data-unit') || '隨堂測驗';
      const subj = quiz.getAttribute('data-subj') || '閱讀測驗';
      const titleEl = quiz.querySelector('.q');
      const titleText = titleEl ? titleEl.textContent.trim().slice(0, 60) : qid;

      function applyPick(idx, fromLoad = false) {
        opts.forEach((li) => li.classList.remove('picked-ok', 'picked-bad'));
        const picked = opts[idx];
        if (!picked) return;
        const isOk = picked.hasAttribute('data-ok');
        picked.classList.add(isOk ? 'picked-ok' : 'picked-bad');
        if (!isOk) {
          const okLi = opts.find((li) => li.hasAttribute('data-ok'));
          if (okLi) okLi.classList.add('picked-ok');
          if (!fromLoad) addWrongItem(qid, `隨堂測驗：${titleText}`, unit, subj, '單元隨堂測驗', qid);
        } else if (!fromLoad) {
          removeWrongItem(qid);
        }
        quiz.classList.add('answered');
        state.quizzes[qid] = idx;
        if (!fromLoad) saveState();
      }

      opts.forEach((li, idx) => {
        li.addEventListener('click', () => applyPick(idx, false));
      });

      if (state.quizzes[qid] !== undefined) {
        applyPick(state.quizzes[qid], true);
      }
    });
  }

  // =========================================================================
  // Past Exam Filters, Self-Rating & Timers (100 min = 6000s)
  // =========================================================================
  function initTimers() {
    document.querySelectorAll('.exambar').forEach((bar) => {
      const clock = bar.querySelector('[data-timer]');
      const btnCtl = bar.querySelector('[data-tctl]');
      const btnRst = bar.querySelector('[data-trst]');
      if (!clock || !btnCtl || !btnRst) return;

      const totalSec = parseInt(clock.getAttribute('data-timer'), 10) || 6000;
      let rem = totalSec;
      let handle = null;

      function renderClock() {
        const m = String(Math.floor(rem / 60)).padStart(2, '0');
        const s = String(rem % 60).padStart(2, '0');
        clock.textContent = `${m}:${s}`;
      }

      btnCtl.addEventListener('click', () => {
        if (handle) {
          clearInterval(handle);
          handle = null;
          btnCtl.textContent = '繼續計時';
        } else {
          btnCtl.textContent = '暫停計時';
          handle = setInterval(() => {
            if (rem > 0) {
              rem--;
              renderClock();
            } else {
              clearInterval(handle);
              handle = null;
              btnCtl.textContent = '時間到';
            }
          }, 1000);
        }
      });

      btnRst.addEventListener('click', () => {
        if (handle) { clearInterval(handle); handle = null; }
        rem = totalSec;
        renderClock();
        btnCtl.textContent = '開始計時';
      });
      renderClock();
    });
  }

  function initFiltersAndRatings() {
    document.querySelectorAll('.filter-bar').forEach((bar) => {
      const view = bar.closest('.view');
      bar.querySelectorAll('.fbtn').forEach((btn) => {
        btn.addEventListener('click', () => {
          bar.querySelectorAll('.fbtn').forEach((b) => b.classList.remove('on'));
          btn.classList.add('on');
          const mode = btn.getAttribute('data-filter');
          view.querySelectorAll('.pcard, .wcard').forEach((card) => {
            if (mode === 'all') {
              card.style.display = '';
            } else if (mode.startsWith('tier:')) {
              card.style.display = card.getAttribute('data-tier') === mode.slice(5) ? '' : 'none';
            } else if (mode.startsWith('subj:')) {
              card.style.display = card.getAttribute('data-subj') === mode.slice(5) ? '' : 'none';
            } else if (mode.startsWith('unit:')) {
              card.style.display = card.getAttribute('data-unit') === mode.slice(5) ? '' : 'none';
            }
          });
          view.querySelectorAll('.passage-box').forEach((box) => {
            if (mode === 'all') {
              box.style.display = '';
            } else {
              const bSubj = box.getAttribute('data-subj');
              box.style.display = (bSubj && mode === 'subj:' + bSubj) ? '' : 'none';
            }
          });
        });
      });
    });

    document.querySelectorAll('.rate').forEach((rate) => {
      const key = rate.getAttribute('data-rate');
      const card = rate.closest('.pcard, .wcard, .ledger-item');
      const unit = card?.getAttribute('data-unit') || '歷屆';
      const subj = card?.getAttribute('data-subj') || '英文';
      const title = card?.querySelector('h4')?.textContent?.trim() || key;
      const source = card?.closest('.view')?.id?.replace('v-', '').toUpperCase() || '歷屆';

      function syncUI() {
        const cur = state.rates[key];
        rate.querySelectorAll('button[data-r]').forEach((b) => {
          b.classList.toggle('on', b.getAttribute('data-r') === cur);
        });
        const bar = rate.closest('.view')?.querySelector('.exambar .rate-stat');
        if (bar) {
          const allRates = Array.from(rate.closest('.view').querySelectorAll('.rate'));
          const g = allRates.filter((r) => state.rates[r.getAttribute('data-rate')] === 'g').length;
          const b = allRates.filter((r) => ['m', 'b'].includes(state.rates[r.getAttribute('data-rate')])).length;
          bar.textContent = `已掌握 ${g} 題 ／ 待加強 ${b} 題`;
        }
      }

      rate.querySelectorAll('button[data-r]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const val = btn.getAttribute('data-r');
          state.rates[key] = state.rates[key] === val ? '' : val;
          saveState();
          if (state.rates[key] === 'm' || state.rates[key] === 'b') {
            addWrongItem(key, title, unit, subj, source, card.id || key);
          } else {
            removeWrongItem(key);
          }
          syncUI();
        });
      });
      syncUI();
    });
  }

  // =========================================================================
  // Multi-Round Mock Exam Grading Engine (100 Points Direct Scale)
  // Part 1 (62) + Part 2 Mixed (10) + Part 3 Non-MC (28) = 100
  // 115 Official Interval: 6.09733
  // =========================================================================
  function getLevelLabel(score100) {
    if (score100 > 85.36) return '15 級分（滿級分水準，超越 115 頂標）';
    if (score100 > 79.27) return '14 級分（高分衝頂，超越 115 頂標 73.17）';
    if (score100 > 73.17) return '13 級分（達 115 頂標 Top 12% 門檻）';
    if (score100 > 67.07) return '12 級分（穩居前標之上，逼近頂標）';
    if (score100 > 60.97) return '11 級分（達 115 前標 Top 25% 門檻）';
    if (score100 > 54.88) return '10 級分（穩定中上，衝刺前標中）';
    if (score100 > 48.78) return '9 級分（高於均標）';
    if (score100 > 42.68) return '8 級分（達 115 均標 Top 50% 門檻）';
    if (score100 > 36.58) return '7 級分（接近均標）';
    if (score100 > 30.49) return '6 級分（高於後標）';
    if (score100 > 24.39) return '5 級分（達 115 後標 Top 75% 門檻）';
    if (score100 > 12.19) return '3–4 級分（達底標以上）';
    return '2 級分以下（建議先鎖定核心字彙與篇章關鍵句）';
  }

  function normEng(s) {
    return String(s || '').trim().toLowerCase().replace(/[.,!?;:"'()]+$/g, '').replace(/\s+/g, ' ');
  }

  function initMockExams() {
    // Live English word counter for practice textareas
    document.querySelectorAll('.writing-pad').forEach((ta) => {
      const cntEl = ta.nextElementSibling;
      if (!cntEl || (!cntEl.classList.contains('word-cnt') && !cntEl.classList.contains('char-cnt'))) return;
      const minW = parseInt(ta.getAttribute('data-minwords') || '0', 10);
      function updateCnt() {
        const words = (ta.value.trim().match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g) || []).length;
        const paras = ta.value.trim() ? ta.value.trim().split(/\n\s*\n/).filter(Boolean).length : 0;
        if (minW > 0) {
          cntEl.textContent = `目前英文單詞數：${words} words（建議至少 ${minW} words，段落數：${paras} 段${words > 0 && words < minW ? ' — 尚未達 120 字門檻' : ''}）`;
          cntEl.style.color = (words > 0 && (words < minW || paras < 2)) ? 'var(--accent)' : 'var(--ink2)';
        } else {
          cntEl.textContent = `目前英文單詞數：${words} words`;
          cntEl.style.color = 'var(--ink2)';
        }
      }
      ta.addEventListener('input', updateCnt);
      updateCnt();
    });

    const MOCK_CTRL_SEL = 'input[type="radio"], input[type="checkbox"], input.fill-input, textarea.writing-pad, select';
    function getMockControlKey(el, fallbackIdx) {
      const card = el.closest('.mcard');
      if (card && card.id) {
        const siblings = Array.from(card.querySelectorAll(MOCK_CTRL_SEL));
        return `${card.id}#${siblings.indexOf(el)}`;
      }
      return `loose#${fallbackIdx}`;
    }

    document.querySelectorAll('.mock-view').forEach((view) => {
      const btnGrade = view.querySelector('[data-mock-grade]');
      const btnReset = view.querySelector('[data-mock-reset]');
      const report = view.querySelector('.report-panel');
      const roundLabel = view.getAttribute('data-round') || '模擬考';
      const viewKey = view.id || roundLabel;
      if (!btnGrade || !report) return;

      function saveMockState(gradedFlag) {
        state.mocks = state.mocks || {};
        const prev = state.mocks[viewKey] || {};
        const inputs = {};
        Array.from(view.querySelectorAll(MOCK_CTRL_SEL)).forEach((el, idx) => {
          const key = getMockControlKey(el, idx);
          if (el.type === 'radio' || el.type === 'checkbox') {
            if (el.checked) inputs[key] = true;
          } else if (el.value !== '') {
            inputs[key] = el.value;
          }
        });
        state.mocks[viewKey] = {
          graded: gradedFlag !== undefined ? gradedFlag : Boolean(prev.graded),
          inputs
        };
        saveState();
      }

      function restoreMockState() {
        const saved = state.mocks && state.mocks[viewKey];
        if (!saved) return false;
        const inputs = saved.inputs || {};
        Array.from(view.querySelectorAll(MOCK_CTRL_SEL)).forEach((el, idx) => {
          const key = getMockControlKey(el, idx);
          if (el.type === 'radio' || el.type === 'checkbox') {
            el.checked = Boolean(inputs[key]);
          } else {
            el.value = inputs[key] !== undefined ? inputs[key] : '';
            if (el.classList.contains('writing-pad')) {
              el.dispatchEvent(new Event('input'));
            }
          }
        });
        return Boolean(saved.graded);
      }

      function gradeMock(fromLoad = false) {
        let p1Pts = 0, p2Pts = 0, p3Pts = 0;
        let maxP1 = 0, maxP2 = 0, maxP3 = 0;
        const subjStats = {};
        const unitStats = {};

        view.querySelectorAll('.mcard').forEach((card) => {
          const qid = card.id;
          const type = card.getAttribute('data-qtype');
          const part = card.getAttribute('data-part') || 'part1';
          const ans = card.getAttribute('data-ans') || '';
          const stem = card.getAttribute('data-stem') || '';
          const maxPts = parseFloat(card.getAttribute('data-pts')) || 1;
          const unit = card.getAttribute('data-unit') || '綜合';
          const subj = card.getAttribute('data-subj') || '閱讀測驗';
          const title = card.querySelector('h4')?.textContent?.trim() || qid;
          const resEl = card.querySelector('.mock-res');

          if (!subjStats[subj]) subjStats[subj] = { earned: 0, max: 0 };
          subjStats[subj].max += maxPts;
          if (!unitStats[unit]) unitStats[unit] = { earned: 0, max: 0 };
          unitStats[unit].max += maxPts;

          let earned = 0;
          let msg = '';
          let cls = 'bad';

          if (type === 'single') {
            const checked = card.querySelector('input[type="radio"]:checked');
            const picked = checked ? checked.value : '';
            if (picked === ans) {
              earned = maxPts;
              cls = 'ok';
              msg = `✓ 答對。得 ${fmtNum(earned)} / ${maxPts} 分。`;
            } else {
              cls = 'bad';
              msg = `✕ ${picked ? `選 (${picked})` : '未作答'}，正確答案為 (${ans})。得 0 分。`;
            }
          } else if (type === 'multi') {
            const boxes = Array.from(card.querySelectorAll('input[type="checkbox"]'));
            const n = parseInt(card.getAttribute('data-nopts'), 10) || boxes.length || 6;
            const expected = ans.split(',').map((s) => s.trim()).filter(Boolean).sort();
            const picked = boxes.filter((el) => el.checked).map((el) => el.value).sort();
            if (picked.length === 0) {
              earned = 0;
              cls = 'bad';
              msg = `✕ 未作答。正確答案為 (${expected.join(', ')})，得 0 分。`;
            } else {
              const allVals = boxes.map((el) => el.value);
              let k = 0;
              for (const val of allVals) {
                if (expected.includes(val) !== picked.includes(val)) k++;
              }
              earned = Math.max(0, maxPts * ((n - 2 * k) / n));
              cls = k === 0 ? 'ok' : earned > 0 ? 'mid' : 'bad';
              msg = k === 0
                ? `✓ 全對。得 ${fmtNum(earned)} 分。`
                : `△ 錯 ${k} 個選項（選 (${picked.join(',')})，正解 (${expected.join(',')})），依大考公式 (${n}−2k)/${n}×${maxPts} 得 ${fmtNum(earned)} / ${maxPts} 分。`;
            }
          } else if (type === 'word') {
            const inp = card.querySelector('input.fill-input');
            const userVal = normEng(inp ? inp.value : '');
            const accepted = ans.split('|').map(normEng).filter(Boolean);
            const stems = stem.split('|').map(normEng).filter(Boolean);
            if (!userVal) {
              earned = 0;
              cls = 'bad';
              msg = `✕ 未填寫。參考滿分答案：${ans.split('|')[0]}（得 0 / ${maxPts} 分）。`;
            } else if (accepted.includes(userVal)) {
              earned = maxPts;
              cls = 'ok';
              msg = `✓ 完全正確！得 ${fmtNum(earned)} / ${maxPts} 分。`;
            } else if (
              stems.includes(userVal) ||
              accepted.some((acc) => !acc.includes(' ') && !userVal.includes(' ') && levenshtein(acc, userVal) <= 1) ||
              accepted.some((acc) => acc.includes(' ') && userVal.includes(acc))
            ) {
              earned = Math.min(maxPts, 1);
              cls = 'mid';
              msg = `△ 字形變化或拼字略有誤差（輸入 "${userVal}"，標準答案為 "${ans.split('|')[0]}"）。依官方評分原則給 1 / ${maxPts} 分。`;
            } else {
              earned = 0;
              cls = 'bad';
              msg = `✕ 答案不符（輸入 "${userVal}"，標準答案為 "${ans.split('|')[0]}"）。得 0 / ${maxPts} 分。`;
            }
          } else if (type === 'rubric') {
            const checks = Array.from(card.querySelectorAll('.rubric-box input[type="checkbox"]:checked'));
            earned = Math.min(maxPts, checks.reduce((sum, c) => sum + (parseFloat(c.value) || 0), 0));
            cls = earned >= maxPts - 1e-6 ? 'ok' : earned > 0 ? 'mid' : 'bad';
            msg = `自評得分：${fmtNum(earned)} / ${maxPts} 分（可展開下方詳解與範文對照）。`;
          }

          if (part === 'part1') { maxP1 += maxPts; p1Pts += earned; }
          else if (part === 'mixed') { maxP2 += maxPts; p2Pts += earned; }
          else { maxP3 += maxPts; p3Pts += earned; }

          subjStats[subj].earned += earned;
          unitStats[unit].earned += earned;

          if (resEl) {
            resEl.className = `mock-res show ${cls}`;
            resEl.textContent = msg;
          }

          if (earned + 1e-6 < maxPts && part !== 'write') {
            addWrongItem(qid, `${roundLabel}｜${title}`, unit, subj, roundLabel, qid);
          } else if (part !== 'write') {
            removeWrongItem(qid);
          } else if (earned < maxPts * 0.7) {
            addWrongItem(qid, `${roundLabel}｜${title}`, unit, subj, roundLabel, qid);
          } else {
            removeWrongItem(qid);
          }
        });

        const total = p1Pts + p2Pts + p3Pts;
        const band = getLevelLabel(total);
        const estNote = p3Pts === 0
          ? `<div style="margin-top:6px;font-size:13px;color:var(--accent)">提醒：第參部分（中譯英 8 分＋英文作文 20 分）尚未勾選自評（目前計 0 分）。若非選穩拿中上（19/28），總分將達 <strong>${fmtNum(p1Pts + p2Pts + 19)}</strong>（${getLevelLabel(p1Pts + p2Pts + 19)}）；若達優等（23/28）則為 <strong>${fmtNum(p1Pts + p2Pts + 23)}</strong>！</div>`
          : '';

        const subjOrder = ['閱讀測驗', '英文作文', '詞彙辨析', '綜合測驗', '文意選填', '篇章結構', '混合題組', '中譯英'];
        const subjBarsHtml = subjOrder
          .filter((s) => subjStats[s])
          .map((s) => {
            const st = subjStats[s];
            const pct = st.max ? Math.round((st.earned / st.max) * 100) : 0;
            return `<div class="drow"><span><strong>${escapeHtml(s)}</strong></span><div class="dtrack"><div class="dfill" style="width:${pct}%"></div></div><span>${fmtNum(st.earned)}/${st.max}</span></div>`;
          }).join('');

        const unitBarsHtml = Object.entries(unitStats).map(([u, st]) => {
          const pct = st.max ? Math.round((st.earned / st.max) * 100) : 0;
          return `<div class="drow"><span>${escapeHtml(u)}</span><div class="dtrack"><div class="dfill" style="width:${pct}%"></div></div><span>${fmtNum(st.earned)}/${st.max}</span></div>`;
        }).join('');

        report.innerHTML = `
          <div class="score-hero">
            <div class="score-big">${fmtNum(total)} <small style="font-size:16px;font-weight:400;color:var(--ink2)">/ 100 總分</small></div>
            <div>
              <div><strong>115 五標落點評估：</strong>${band}</div>
              <div style="font-size:13.5px;color:var(--ink2)">第壹部分選擇 ${fmtNum(p1Pts)} / ${maxP1} ＋ 第貳部分混合 ${fmtNum(p2Pts)} / ${maxP2} ＋ 第參部分非選 ${fmtNum(p3Pts)} / ${maxP3}</div>
              ${estNote}
            </div>
          </div>
          <div style="margin-top:8px"><strong>八大題型能力得分診斷：</strong></div>
          <div class="diag-bars">${subjBarsHtml}</div>
          <div style="margin-top:14px"><strong>各細項考點掌握度（未滿分題目已收錄至個人錯題本）：</strong></div>
          <div class="diag-bars">${unitBarsHtml}</div>
        `;
        report.classList.add('show');
        if (!fromLoad) {
          saveMockState(true);
          report.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }

      view.addEventListener('change', (e) => {
        if (e.target.matches(MOCK_CTRL_SEL)) saveMockState();
      });
      view.addEventListener('input', (e) => {
        if (e.target.matches('input.fill-input, textarea.writing-pad')) saveMockState();
      });

      btnGrade.addEventListener('click', () => gradeMock(false));
      btnReset?.addEventListener('click', () => {
        view.querySelectorAll('input[type="radio"], input[type="checkbox"]').forEach((el) => { el.checked = false; });
        view.querySelectorAll('input.fill-input').forEach((el) => { el.value = ''; });
        view.querySelectorAll('.writing-pad').forEach((ta) => {
          ta.value = '';
          ta.dispatchEvent(new Event('input'));
        });
        view.querySelectorAll('.mock-res').forEach((el) => { el.className = 'mock-res'; el.textContent = ''; });
        report.classList.remove('show');
        if (state.mocks) {
          delete state.mocks[viewKey];
          saveState();
        }
      });

      if (restoreMockState()) gradeMock(true);
    });
  }

  // =========================================================================
  // 8 Editorial-Palette Interactive Canvas Labs (Ink + Accent + Neutrals only)
  // =========================================================================
  function prepCanvas(canvas) {
    if (!canvas || canvas.clientWidth === 0) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight || 310;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cs = getComputedStyle(document.documentElement);
    return {
      ctx, w, h,
      bg: cs.getPropertyValue('--bg').trim() || '#f7f5f0',
      surface: cs.getPropertyValue('--surface').trim() || '#eeebe4',
      ink: cs.getPropertyValue('--ink').trim() || '#141413',
      ink2: cs.getPropertyValue('--ink2').trim() || '#5c5850',
      rule: cs.getPropertyValue('--rule').trim() || '#d5d0c5',
      accent: cs.getPropertyValue('--accent').trim() || '#b5382a',
    };
  }

  function drawIsoAxes(env, cx, cy, yHalfSpan, gridStep = 1) {
    const { ctx, w, h, rule, ink2 } = env;
    const scale = h / (2 * yHalfSpan);
    const xHalfSpan = w / (2 * scale);
    const xMin = cx - xHalfSpan, xMax = cx + xHalfSpan;
    const yMin = cy - yHalfSpan, yMax = cy + yHalfSpan;
    const toX = (x) => w / 2 + (x - cx) * scale;
    const toY = (y) => h / 2 - (y - cy) * scale;

    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = rule;
    ctx.lineWidth = 0.7;
    for (let x = Math.ceil(xMin / gridStep) * gridStep; x <= xMax; x += gridStep) {
      const px = toX(x);
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, h); ctx.stroke();
    }
    for (let y = Math.ceil(yMin / gridStep) * gridStep; y <= yMax; y += gridStep) {
      const py = toY(y);
      ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(w, py); ctx.stroke();
    }
    ctx.strokeStyle = ink2;
    ctx.lineWidth = 1.1;
    if (yMin <= 0 && yMax >= 0) {
      ctx.beginPath(); ctx.moveTo(0, toY(0)); ctx.lineTo(w, toY(0)); ctx.stroke();
    }
    if (xMin <= 0 && xMax >= 0) {
      ctx.beginPath(); ctx.moveTo(toX(0), 0); ctx.lineTo(toX(0), h); ctx.stroke();
    }
    return { toX, toY, scale, xMin, xMax, yMin, yMax };
  }

  const labDrawers = [];

  // U1: 115 #38 南極 Weddell Sea 航線 1:1 等比歐氏地圖空間模擬室 (drawIsoAxes)
  function setupLabRoute() {
    const lab = document.getElementById('lab-route');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const sStep = lab.querySelector('[data-k="step"]');
    const out = lab.querySelector('.lab-readout');

    const WAYPOINTS = [
      { x: 1.5, y: 2.35, label: 'South Georgia (起點)', desc: '1914.11.05 抵達南喬治亞島，文明世界最後一站；兩天後進入浮冰區。' },
      { x: 2.35, y: 0.45, label: '遇浮冰受困 (Dec 1914)', desc: '離開南喬治亞向南駛入威德爾海，遭密集浮冰層圍困。' },
      { x: 1.6, y: -1.75, label: '隨冰向南漂流 9 個月', desc: '船身先隨流冰向南漂移，再被海冰推進向北擠壓船板。' },
      { x: 0.65, y: -0.2, label: '棄船與堅忍號沉沒 (1915.10)', desc: '船員於浮冰紮營 5 個月；數週後目睹 Endurance 沉入威德爾海海底。' },
      { x: -1.15, y: 1.15, label: 'Elephant Island (救生艇)', desc: '冰層破裂後乘救生艇航行 7 天百餘哩至無人象島。' },
      { x: 1.5, y: 2.35, label: '800 哩返抵南喬治亞求援', desc: 'Shackleton 率 5 名船員頂風浪 16 天航行 800 哩返抵南喬治亞捕鯨站，全員獲救！' }
    ];

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const step = parseInt(sStep.value, 10);
      lab.querySelector('[data-v="step"]').textContent = `階段 ${step} / 5`;

      const { toX, toY, scale } = drawIsoAxes(env, 0.3, 0.1, 3.0, 1);
      const { ctx, w, h } = env;

      // Schematic Antarctic Peninsula on left + Antarctica shelf on bottom
      ctx.fillStyle = env.surface;
      ctx.strokeStyle = env.ink2;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(toX(-4.0), toY(-3.0));
      ctx.lineTo(toX(-2.6), toY(-1.2));
      ctx.lineTo(toX(-1.8), toY(0.45));
      ctx.lineTo(toX(-1.55), toY(0.85));
      ctx.lineTo(toX(-2.15), toY(0.5));
      ctx.lineTo(toX(-3.1), toY(-1.15));
      ctx.lineTo(toX(-3.5), toY(-2.2));
      ctx.lineTo(toX(3.8), toY(-2.35));
      ctx.lineTo(toX(3.8), toY(-3.0));
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = env.ink2;
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('ANTARCTICA', toX(0.4), toY(-2.68));
      ctx.fillText('WEDDELL SEA', toX(-0.1), toY(-0.95));

      // Fixed landmarks
      ctx.fillStyle = env.ink;
      ctx.beginPath(); ctx.arc(toX(1.5), toY(2.35), 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillText('South Georgia', toX(1.5) + 8, toY(2.35) + 4);

      ctx.beginPath(); ctx.arc(toX(-1.15), toY(1.15), 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillText('Elephant Island', toX(-1.15) - 96, toY(1.15) + 4);

      // Equal-distance radar circle around Elephant Island showing 800-mi arc
      ctx.strokeStyle = env.rule;
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1;
      const dist = Math.hypot(1.5 - (-1.15), 2.35 - 1.15);
      ctx.beginPath(); ctx.arc(toX(-1.15), toY(1.15), dist * scale, -0.9, 0.2); ctx.stroke();
      ctx.setLineDash([]);

      // Draw Endurance path up to step (0..4) + rescue arc if step==5
      for (let i = 0; i < Math.min(step, 4); i++) {
        const a = WAYPOINTS[i], b = WAYPOINTS[i + 1];
        ctx.strokeStyle = i === step - 1 ? env.accent : env.ink;
        ctx.lineWidth = i === step - 1 ? 2.4 : 1.6;
        ctx.beginPath(); ctx.moveTo(toX(a.x), toY(a.y)); ctx.lineTo(toX(b.x), toY(b.y)); ctx.stroke();

        // Direction arrow at midpoint
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        const ang = Math.atan2(toY(b.y) - toY(a.y), toX(b.x) - toX(a.x));
        ctx.fillStyle = ctx.strokeStyle;
        ctx.beginPath();
        ctx.moveTo(toX(mx) + 7 * Math.cos(ang), toY(my) + 7 * Math.sin(ang));
        ctx.lineTo(toX(mx) - 5 * Math.cos(ang - 0.5), toY(my) - 5 * Math.sin(ang - 0.5));
        ctx.lineTo(toX(mx) - 5 * Math.cos(ang + 0.5), toY(my) - 5 * Math.sin(ang + 0.5));
        ctx.closePath();
        ctx.fill();
      }

      if (step === 5) {
        ctx.strokeStyle = env.accent;
        ctx.lineWidth = 2.2;
        ctx.setLineDash([5, 3]);
        ctx.beginPath();
        ctx.moveTo(toX(-1.15), toY(1.15));
        ctx.lineTo(toX(1.5), toY(2.35));
        ctx.stroke();
        ctx.setLineDash([]);
      }

      const cur = WAYPOINTS[step];
      ctx.fillStyle = env.accent;
      ctx.beginPath(); ctx.arc(toX(cur.x), toY(cur.y), 6.5, 0, Math.PI * 2); ctx.fill();
      ctx.font = 'bold 11.5px sans-serif';
      const tw = ctx.measureText(cur.label).width;
      const lx = Math.min(w - tw / 2 - 8, Math.max(tw / 2 + 8, toX(cur.x)));
      const ly = cur.y > 1.8 ? toY(cur.y) + 20 : Math.max(20, toY(cur.y) - 14);
      ctx.fillStyle = env.bg;
      ctx.fillRect(lx - tw / 2 - 4, ly - 12, tw + 8, 16);
      ctx.fillStyle = env.accent;
      ctx.textAlign = 'center';
      ctx.fillText(cur.label, lx, ly);
      ctx.textAlign = 'left';

      out.innerHTML =
        `<strong>${cur.label}</strong><br>${cur.desc}<br>` +
        `115 #38 解題關鍵：注意堅忍號是「先南下→向北被冰推擠→沉沒後乘救生艇抵象島」（對應圖 <strong>(C)</strong> 只畫出南下轉北後停於威德爾海的船隻路徑，不應畫成從大西洋橫穿整圈或直接繞南極大陸！）。`;
    }

    sStep.addEventListener('input', draw);
    lab.querySelectorAll('[data-preset]').forEach((b) => {
      b.addEventListener('click', () => {
        sStep.value = b.getAttribute('data-preset');
        draw();
      });
    });
    labDrawers.push(draw);
  }

  // U2: 英文作文雙段配比與 20 分整體評分模擬器
  function setupLabEssay() {
    const lab = document.getElementById('lab-essay');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const sP1 = lab.querySelector('[data-k="p1"]');
    const sP2 = lab.querySelector('[data-k="p2"]');
    const sConn = lab.querySelector('[data-k="conn"]');
    const sErr = lab.querySelector('[data-k="err"]');
    const out = lab.querySelector('.lab-readout');

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const p1 = parseInt(sP1.value, 10);
      const p2 = parseInt(sP2.value, 10);
      const conn = parseInt(sConn.value, 10);
      const err = parseInt(sErr.value, 10);

      lab.querySelector('[data-v="p1"]').textContent = `${p1} words`;
      lab.querySelector('[data-v="p2"]').textContent = `${p2} words`;
      lab.querySelector('[data-v="conn"]').textContent = `${conn} 組`;
      lab.querySelector('[data-v="err"]').textContent = `${err} 處`;

      const tot = p1 + p2;
      const { ctx, w, h } = env;
      ctx.clearRect(0, 0, w, h);

      const padL = 36, padR = 24, padT = 36, padB = 46;
      const maxX = 280;
      const toX = (v) => padL + (v / maxX) * (w - padL - padR);

      // 120-word minimum line
      ctx.strokeStyle = env.accent;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(toX(120), padT - 10); ctx.lineTo(toX(120), h - padB); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = env.accent;
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('120 words 及格下限', toX(120) - 36, padT - 14);

      // Stacked bar: P1 + P2
      const barY = 58, barH = 38;
      const wP1 = Math.max(0, toX(p1) - toX(0));
      const wP2 = Math.max(0, toX(Math.min(maxX, tot)) - toX(p1));
      ctx.fillStyle = env.ink;
      ctx.fillRect(toX(0), barY, wP1, barH);
      ctx.fillStyle = env.accent;
      ctx.fillRect(toX(p1), barY, wP2, barH);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px sans-serif';
      if (wP1 > 52) ctx.fillText(`P1 圖表現象 ${p1}`, toX(0) + 8, barY + 23);
      if (wP2 > 52) ctx.fillText(`P2 經驗省思 ${p2}`, toX(p1) + 8, barY + 23);

      // 4 CEEC Scoring Pillars (Content, Org, Grammar, Vocab, each 0..5)
      const contentScore = (p1 >= 65 && p2 >= 80) ? 4.5 : (tot >= 120 ? 3.5 : 2.0);
      const orgScore = Math.min(5, 2.5 + Math.min(2.0, conn * 0.45) - (Math.abs(p1 - p2) > 90 ? 0.6 : 0));
      const gramScore = Math.max(1.0, 5.0 - err * 0.35);
      const vocabScore = Math.max(1.5, 4.5 - err * 0.25 + (tot >= 170 ? 0.3 : 0));
      const penalty = tot < 120 ? 1 : 0;
      const total20 = Math.max(0, Math.min(20, Math.round(contentScore + orgScore + gramScore + vocabScore - penalty)));

      const dims = [
        { k: '內容 (5)', v: contentScore },
        { k: '組織 (5)', v: orgScore },
        { k: '文法句構 (5)', v: gramScore },
        { k: '字彙拼字 (5)', v: vocabScore }
      ];
      const baseLineY = h - padB;
      const colW = (w - padL - padR) / 4 - 16;
      dims.forEach((d, idx) => {
        const bx = padL + idx * ((w - padL - padR) / 4) + 8;
        const bh = (d.v / 5) * 125;
        ctx.fillStyle = idx < 2 ? env.ink : env.ink2;
        ctx.fillRect(bx, baseLineY - bh, colW, bh);
        ctx.fillStyle = env.ink2;
        ctx.font = '11px sans-serif';
        ctx.fillText(d.k, bx, baseLineY + 16);
        ctx.fillStyle = env.ink;
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText(d.v.toFixed(1), bx + 6, baseLineY - bh - 6);
      });

      let tier = '特優 / 優（15–20 分）';
      if (total20 < 10) tier = '差（5–9 分）';
      else if (total20 < 15) tier = '可（10–14 分）';

      out.innerHTML =
        `總字數：<strong>${tot} words</strong>${tot < 120 ? '（未達 120 字標準，閱卷扣總分 1 分！）' : '（符合要求）'}<br>` +
        `預估作文總分：<strong>${total20} / 20 分</strong> ｜ 等級：<strong>${tier}</strong>`;
    }

    [sP1, sP2, sConn, sErr].forEach((el) => el.addEventListener('input', draw));
    lab.querySelectorAll('[data-preset]').forEach((b) => {
      b.addEventListener('click', () => {
        const [a, b2, c, d] = b.getAttribute('data-preset').split(',');
        sP1.value = a; sP2.value = b2; sConn.value = c; sErr.value = d;
        draw();
      });
    });
    labDrawers.push(draw);
  }

  // U3: 詞彙題「語氣極性 × 語境搭配強弱」1:1 等比象限圖 (drawIsoAxes)
  function setupLabVocab() {
    const lab = document.getElementById('lab-vocab');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const out = document.getElementById('vocabReadout');

    const WORDS = [
      { word: 'tight (115#1)', x: -0.35, y: 0.85, pos: 'Adj', cue: 'such a ___ schedule that it takes weeks to arrange', trap: '誤選 hasty（倉促）或 routine（例行），忽略「難預約＝行程緊湊」搭配。' },
      { word: 'vacancy (115#3)', x: 0.45, y: 0.82, pos: 'N', cue: 'teaching ___ attracted more than a dozen applicants', trap: '誤選 career（職涯），忽略「吸引應徵者＝教職缺額」。' },
      { word: 'dreads (115#6)', x: -0.78, y: 0.72, pos: 'V', cue: 'shy boy afraid of appearances ___ the thought of speaking', trap: '誤選 escapes（逃避具體事物），「畏懼想法」固定用 dread the thought。' },
      { word: 'grave (115#10)', x: -0.82, y: 0.88, pos: 'Adj', cue: 'deadly shootings have raised ___ concerns', trap: '誤選 harsh/brutal（對待方式嚴厲），「嚴重關切」固定搭配 grave concerns。' },
      { word: 'graced (114#9)', x: 0.85, y: 0.78, pos: 'V', cue: 'President ___ the ceremony with his presence', trap: '誤選 addressed（發表致詞，後不接 with his presence）；grace A with B＝蒞臨增光。' },
      { word: 'due (113#3)', x: 0.20, y: 0.75, pos: 'Adj', cue: 'what time the next bus is ___; waiting for 30 min', trap: '誤選 bound（開往某地需加 for）；be due＝預定到達。' },
      { word: 'crippled (112#8)', x: -0.85, y: 0.65, pos: 'V', cue: 'corrupt officials have ___ the country’s economy', trap: '誤選 rendered（使成為，須雙受詞），cripple＝重創癱瘓經濟。' },
      { word: 'supposedly (112#10)', x: -0.55, y: -0.60, pos: 'Adv', cue: 'the ___ unbiased media are in fact deeply influenced', trap: '每年固定 1 題副詞！抓轉折詞 in fact 反推「表面上據稱」＝ supposedly。' }
    ];
    let cur = 0;

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const { toX, toY } = drawIsoAxes(env, 0, 0, 1.15, 0.5);
      const { ctx, w, h } = env;

      ctx.fillStyle = env.ink2;
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('← 負向/警戒語境', 10, toY(0) - 8);
      ctx.fillText('正向/肯定語境 →', w - 96, toY(0) - 8);
      ctx.fillText('↑ 固定搭配詞強鎖 (Collocation)', toX(0) + 8, 18);
      ctx.fillText('↓ 語意轉折反推 (Contrast)', toX(0) + 8, h - 10);

      WORDS.forEach((item, idx) => {
        const px = toX(item.x), py = toY(item.y);
        const active = idx === cur;
        ctx.fillStyle = active ? env.accent : env.ink;
        ctx.beginPath(); ctx.arc(px, py, active ? 6.5 : 4, 0, Math.PI * 2); ctx.fill();
        ctx.font = active ? 'bold 12px sans-serif' : '10.5px sans-serif';
        ctx.fillStyle = active ? env.accent : env.ink2;
        ctx.fillText(item.word.split(' ')[0], px + 8, py + 4);
      });

      const wObj = WORDS[cur];
      out.innerHTML =
        `<strong>【${wObj.word}】</strong>（詞性：${wObj.pos}）<br>` +
        `原題語境線索：<em>${wObj.cue}</em><br>` +
        `<strong>高頻誘答陷阱：</strong>${wObj.trap}`;
    }

    lab.querySelectorAll('[data-word]').forEach((b) => {
      b.addEventListener('click', () => {
        cur = parseInt(b.getAttribute('data-word'), 10);
        draw();
      });
    });
    labDrawers.push(draw);
  }

  // U4: 綜合測驗（克漏字）文法與邏輯流向剖析儀
  function setupLabCloze() {
    const lab = document.getElementById('lab-cloze');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const out = lab.querySelector('.lab-readout');

    const MODES = [
      {
        title: '115 #17 過去未實現時態：had yet to develop',
        left: '當下語境：當時茶點搭配尚屬不當', mid: '時序鎖', right: 'had yet to + V (當時尚未發展)',
        ok: 'But the culinary art of dim sum had yet to develop, for it was considered inappropriate... (115 #17 B)',
        trap: '誤選 would hardly develop（將幾乎不）或 was fast developing（正在快速發展，與後句 Centuries later 衝突）'
      },
      {
        title: '114 #12 附帶狀態分詞：with + O + p.p.',
        left: '受詞：their plan（被動關係）', mid: 'with 結構', right: '過去分詞 disrupted by rain',
        ok: 'With their plan disrupted by the rain, the two dozen participants squeezed into the living room. (114 #12 B)',
        trap: '誤選 facilitated（使便利，與擠進客廳語意相反）或主動 V-ing'
      },
      {
        title: '113 #12 介係詞＋關代：to which',
        left: '先行詞：the stores', mid: '還原動詞', right: 'assigned TO the stores → to which',
        ok: '...environment of the stores to which they are assigned. (113 #12 D)',
        trap: '誤選 in that（不作關代，意為「因為」）或 for that（不可接關代 that 於介詞後）'
      },
      {
        title: '114 #18 助動詞省略一致：don’t vs aren’t',
        left: '前句動詞：detects (一般現在動詞)', mid: '對稱代動詞', right: 'the other parts don’t (detect)',
        ok: 'One part detects that your body is moving, but the other parts don’t. (114 #18 C)',
        trap: '誤選 aren’t（受前方 is moving 干擾，但本句對比的主動詞是 detects！）'
      }
    ];
    let idx = 0;

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const m = MODES[idx];
      const { ctx, w } = env;
      ctx.clearRect(0, 0, w, 310);

      ctx.fillStyle = env.ink;
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText(m.title, 18, 28);

      const yMid = 104, bh = 54;
      const bx1 = 18, bw = Math.max(100, (w - 130) / 2);
      const cx = w / 2;
      const bx2 = w - 18 - bw;

      ctx.fillStyle = env.surface;
      ctx.strokeStyle = env.ink;
      ctx.lineWidth = 1.4;
      ctx.fillRect(bx1, yMid - bh / 2, bw, bh);
      ctx.strokeRect(bx1, yMid - bh / 2, bw, bh);
      ctx.fillRect(bx2, yMid - bh / 2, bw, bh);
      ctx.strokeRect(bx2, yMid - bh / 2, bw, bh);

      ctx.strokeStyle = env.accent;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(bx1 + bw, yMid); ctx.lineTo(bx2 - 4, yMid); ctx.stroke();
      ctx.fillStyle = env.accent;
      ctx.beginPath();
      ctx.moveTo(bx2, yMid); ctx.lineTo(bx2 - 9, yMid - 5); ctx.lineTo(bx2 - 9, yMid + 5); ctx.closePath();
      ctx.fill();

      ctx.fillStyle = env.accent;
      ctx.fillRect(cx - 32, yMid - 15, 64, 30);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(m.mid, cx, yMid + 4);

      ctx.fillStyle = env.ink;
      ctx.font = 'bold 11.5px sans-serif';
      ctx.fillText(m.left, bx1 + bw / 2, yMid + 4);
      ctx.fillText(m.right, bx2 + bw / 2, yMid + 4);
      ctx.textAlign = 'left';

      ctx.strokeStyle = env.rule;
      ctx.lineWidth = 1;
      ctx.strokeRect(18, 168, w - 36, 118);
      ctx.fillStyle = env.ink;
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText('✓ 歷屆正解原句：', 28, 194);
      ctx.font = '11.5px sans-serif';
      ctx.fillText(m.ok.slice(0, 62), 28, 214);
      if (m.ok.length > 62) ctx.fillText(m.ok.slice(62), 28, 232);

      ctx.fillStyle = env.accent;
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText('✕ 大考誘答陷阱：', 28, 256);
      ctx.fillStyle = env.ink2;
      ctx.font = '11.5px sans-serif';
      ctx.fillText(m.trap.slice(0, 62), 28, 274);

      out.innerHTML = `<strong>${m.title}</strong><br>正解句構：${m.ok}<br>避雷關鍵：${m.trap}`;
    }

    lab.querySelectorAll('[data-cmode]').forEach((b) => {
      b.addEventListener('click', () => {
        idx = parseInt(b.getAttribute('data-cmode'), 10);
        draw();
      });
    });
    labDrawers.push(draw);
  }

  // U5: 文意選填 詞性分類降維模擬器
  function setupLabPos() {
    const lab = document.getElementById('lab-pos');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const sTagged = lab.querySelector('[data-k="tagged"]');
    const sDone = lab.querySelector('[data-k="done"]');
    const out = lab.querySelector('.lab-readout');

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const tagged = parseInt(sTagged.value, 10) === 1;
      const done = parseInt(sDone.value, 10);

      lab.querySelector('[data-v="tagged"]').textContent = tagged ? '已先標記 N/V/Adj/VP' : '未分類直接盲猜';
      lab.querySelector('[data-v="done"]').textContent = `已填 ${done} / 10 格`;

      const { ctx, w, h } = env;
      ctx.clearRect(0, 0, w, h);
      const padL = 48, padR = 26, padT = 36, padB = 46;

      // Compare candidate pool size per remaining blank
      const groups = tagged
        ? [
            { name: '名詞組 (N)', total: 4 },
            { name: '動詞/片語 (V)', total: 3 },
            { name: '形容詞 (Adj)', total: 3 }
          ]
        : [{ name: '未分詞性混池', total: 10 }];

      const remTotal = Math.max(1, 10 - done);
      ctx.strokeStyle = env.rule;
      ctx.lineWidth = 0.8;
      [2, 4, 6, 8, 10].forEach((v) => {
        const y = (h - padB) - (v / 10.5) * (h - padT - padB);
        ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
        ctx.fillStyle = env.ink2; ctx.font = '11px sans-serif';
        ctx.fillText(`${v}個`, 12, y + 4);
      });

      const unitH = (h - padT - padB) / 10.5;
      const barW = Math.min(84, (w - padL - padR) / groups.length - 20);
      groups.forEach((g, i) => {
        const x = padL + i * ((w - padL - padR) / groups.length) + 14;
        const leftCnt = Math.max(1, Math.round(g.total * (remTotal / 10)));
        const bh = leftCnt * unitH;
        ctx.fillStyle = tagged ? (i === 1 ? env.accent : env.ink) : env.ink2;
        ctx.fillRect(x, h - padB - bh, barW, bh);
        ctx.fillStyle = env.ink;
        ctx.font = 'bold 11.5px sans-serif';
        ctx.fillText(g.name, x, h - padB + 18);
        ctx.fillText(`候選 ${leftCnt} 字`, x, h - padB - bh - 7);
      });

      const hitProb = tagged
        ? Math.min(100, Math.round((1 / Math.max(1, 3 * (remTotal / 10))) * 100))
        : Math.round((1 / remTotal) * 100);

      out.innerHTML =
        `單格平均候選數：<strong>${tagged ? Math.max(1, (3 * remTotal / 10).toFixed(1)) : remTotal} 個</strong> ｜ 單靠詞性排除即提升至 <strong>${hitProb}% 猜對率</strong><br>` +
        (tagged
          ? '<strong>黃金 SOP：</strong>先在 10 個選項旁寫上 (N)/(V)/(Adj)/(Adv)，遇到「the ___ to」或「be ___ for」瞬間縮為 2 選 1！'
          : '警告：未先標記詞性時，每一格都在 10 個選項裡來回掃描，極易耗時且受語意誘答。');
    }

    [sTagged, sDone].forEach((el) => el.addEventListener('input', draw));
    labDrawers.push(draw);
  }

  // U6: 篇章結構 115 新制 5 選 4 銜接錨點剖析儀
  function setupLabDiscourse() {
    const lab = document.getElementById('lab-discourse');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const out = lab.querySelector('.lab-readout');

    const CASES = [
      {
        title: '115 #31–34 Smiling Across Cultures（新制 5 選 4）',
        slots: ['#31 (C) 轉入歷史', '#32 (E) 諺語舉例', '#33 (A) 移民多樣', '#34 (B) 總結複數因素'],
        anchor: '代詞與呼應：前問「跨越時空皆然？」→ (C)「人類史上長期不流行」；「判斷較不聰明」→ (E)「俄國諺語」。',
        distractor: '干擾項 (D) 討論「真笑 vs 假笑心理差異」，全文完全未談真假笑容！'
      },
      {
        title: '114 #31–34 Capsule Hotels（4 選 4）',
        slots: ['#31 (D) 現況擴及全球', '#32 (C) 雙層結構排列', '#33 (A) 迎合數位創新', '#34 (B) 薄牆隔音缺點'],
        anchor: '時間對比：initially meant → (D) Today...；空間順序：牆壁材質 → (C) 堆疊與梯子 → 內部配備。',
        distractor: '本回為舊制 4 選 4，注意首段結尾多負責把歷史源起拉回「現今普及狀況」。'
      },
      {
        title: '113 #31–34 Exercising When Injured（4 選 4）',
        slots: ['#31 (D) 反常建議承接', '#32 (C) 多數建議繼續', '#33 (A) 交叉訓練舉例', '#34 (B) 總結研究轉向'],
        anchor: '代詞 This：Dr. Weinstein 扭傷卻去跑步 → (D)「This seems to run counter to common practice」。',
        distractor: '注意 #32 後方出現「They nevertheless caution...」，故 #32 主詞必須是複數 Many！'
      },
      {
        title: '112 #31–34 Synesthesia（4 選 4）',
        slots: ['#31 (C) 曾被質疑捏造', '#32 (A) 一致性成證據', '#33 (B) 後天環境影響', '#34 (D) 人人皆有一點'],
        anchor: '對比指標：however 接「colors do not change」→ 前句必是 (C)「過去被懷疑編造」；後句「This consistency」鎖定 (A)！',
        distractor: '看到段落出現「This + 抽象名詞」或「however」，立即往前一句抓關鍵概念對應。'
      }
    ];
    let cur = 0;

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const c = CASES[cur];
      const { ctx, w } = env;
      ctx.clearRect(0, 0, w, 310);

      ctx.fillStyle = env.ink;
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText(c.title, 18, 28);

      const boxW = (w - 60) / 4;
      c.slots.forEach((s, i) => {
        const x = 18 + i * (boxW + 8);
        ctx.fillStyle = env.surface;
        ctx.strokeStyle = env.ink;
        ctx.lineWidth = 1.2;
        ctx.fillRect(x, 48, boxW, 56);
        ctx.strokeRect(x, 48, boxW, 56);
        ctx.fillStyle = env.accent;
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText(s.split(' ')[0], x + 8, 68);
        ctx.fillStyle = env.ink;
        ctx.font = '11px sans-serif';
        ctx.fillText(s.split(' ').slice(1).join(' '), x + 8, 88);
      });

      // Cohesion Anchor box
      ctx.fillStyle = env.bg;
      ctx.strokeStyle = env.ink;
      ctx.strokeRect(18, 122, w - 36, 74);
      ctx.fillStyle = env.ink;
      ctx.font = 'bold 11.5px sans-serif';
      ctx.fillText('核心銜接線索：', 28, 144);
      ctx.font = '11.5px sans-serif';
      ctx.fillText(c.anchor.slice(0, 48), 28, 166);
      if (c.anchor.length > 48) ctx.fillText(c.anchor.slice(48), 28, 184);

      // Distractor alert
      ctx.fillStyle = 'rgba(181,56,42,0.1)';
      ctx.strokeStyle = env.accent;
      ctx.fillRect(18, 210, w - 36, 72);
      ctx.strokeRect(18, 210, w - 36, 72);
      ctx.fillStyle = env.accent;
      ctx.font = 'bold 11.5px sans-serif';
      ctx.fillText('115 新制 5 選 4 干擾句判別：', 28, 232);
      ctx.fillStyle = env.ink;
      ctx.font = '11.5px sans-serif';
      ctx.fillText(c.distractor.slice(0, 48), 28, 254);

      out.innerHTML = `<strong>${c.title}</strong><br>${c.anchor}<br><strong>誘答排除：</strong>${c.distractor}`;
    }

    lab.querySelectorAll('[data-dmode]').forEach((b) => {
      b.addEventListener('click', () => {
        cur = parseInt(b.getAttribute('data-dmode'), 10);
        draw();
      });
    });
    labDrawers.push(draw);
  }

  // U7: 混合題多選 (n-2k)/n 計分公式與字形扣分模擬器
  function setupLabMixed() {
    const lab = document.getElementById('lab-mixed');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const sN = lab.querySelector('[data-k="n"]');
    const sK = lab.querySelector('[data-k="k"]');
    const sForm = lab.querySelector('[data-k="form"]');
    const out = lab.querySelector('.lab-readout');

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const n = parseInt(sN.value, 10);
      const k = parseInt(sK.value, 10);
      const formOk = parseInt(sForm.value, 10); // 2=exact, 1=form/spell err, 0=wrong

      lab.querySelector('[data-v="n"]').textContent = `${n} 個選項 (Q49)`;
      lab.querySelector('[data-v="k"]').textContent = `錯 ${k} 項`;
      lab.querySelector('[data-v="form"]').textContent = formOk === 2 ? '字形完全正確 (2分)' : formOk === 1 ? '字形/拼字微誤 (1分)' : '選字錯誤 (0分)';

      const q49 = Math.max(0, 4 * ((n - 2 * k) / n));
      const { ctx, w, h } = env;
      ctx.clearRect(0, 0, w, h);

      const padL = 44, padR = 24, padT = 36, padB = 42;
      const unitH = (h - padT - padB) / 4.3;

      ctx.strokeStyle = env.rule;
      ctx.lineWidth = 0.8;
      [0, 1, 2, 3, 4].forEach((pt) => {
        const py = (h - padB) - pt * unitH;
        ctx.beginPath(); ctx.moveTo(padL, py); ctx.lineTo(w - padR, py); ctx.stroke();
        ctx.fillStyle = env.ink2; ctx.font = '11px sans-serif';
        ctx.fillText(`${pt}分`, 10, py + 4);
      });

      const ks = [0, 1, 2, 3, 4];
      const barW = (w - padL - padR) / ks.length - 14;
      ks.forEach((kv, i) => {
        const val = Math.max(0, 4 * ((n - 2 * kv) / n));
        const x = padL + i * ((w - padL - padR) / ks.length) + 7;
        const bh = val * unitH;
        ctx.fillStyle = kv === k ? env.accent : env.ink;
        ctx.fillRect(x, h - padB - bh, barW, bh);
        ctx.fillStyle = env.ink2;
        ctx.font = '11px sans-serif';
        ctx.fillText(`k=${kv}`, x + 4, h - padB + 18);
        ctx.fillStyle = kv === k ? env.accent : env.ink;
        ctx.font = 'bold 11.5px sans-serif';
        ctx.fillText(`${fmtNum(val)}分`, x + 2, h - padB - bh - 7);
      });

      const estMixed = q49 + formOk * 2 + 2;
      out.innerHTML =
        `Q49 多選實得（n=${n}, k=${k}）：<strong>${fmtNum(q49)} / 4 分</strong> ｜ 若 Q47–48 皆同水準＋Q50 全對，混合大題合計 <strong>${fmtNum(estMixed)} / 10 分</strong><br>` +
        `止血關鍵：當 n=6（如 115/113）錯 1 項仍保 <strong>2.67 分</strong>；當 n=10（如 114 論壇）錯 1 項高達 <strong>3.2 分</strong>，不確定的項目切忌硬劃！`;
    }

    [sN, sK, sForm].forEach((el) => el.addEventListener('input', draw));
    lab.querySelectorAll('[data-preset]').forEach((b) => {
      b.addEventListener('click', () => {
        const [nv, kv, fv] = b.getAttribute('data-preset').split(',');
        sN.value = nv; sK.value = kv; sForm.value = fv;
        draw();
      });
    });
    labDrawers.push(draw);
  }

  // U8: 中譯英「0.5 分扣分骨幹」與時態／分詞模擬器
  function setupLabTrans() {
    const lab = document.getElementById('lab-trans');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const sTense = lab.querySelector('[data-k="tense"]');
    const sVocab = lab.querySelector('[data-k="vocab"]');
    const sCap = lab.querySelector('[data-k="cap"]');
    const out = lab.querySelector('.lab-readout');

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const tErr = parseInt(sTense.value, 10);
      const vErr = parseInt(sVocab.value, 10);
      const cErr = parseInt(sCap.value, 10);

      lab.querySelector('[data-v="tense"]').textContent = `${tErr} 處 (-${(tErr * 0.5).toFixed(1)})`;
      lab.querySelector('[data-v="vocab"]').textContent = `${vErr} 處 (-${(vErr * 0.5).toFixed(1)})`;
      lab.querySelector('[data-v="cap"]').textContent = cErr ? '有扣 (-0.5)' : '完全正確';

      const ded = tErr * 0.5 + vErr * 0.5 + (cErr ? 0.5 : 0);
      const score = Math.max(0, 4 - ded);

      const { ctx, w, h } = env;
      ctx.clearRect(0, 0, w, h);
      const padL = 44, padR = 24, padT = 36, padB = 42;
      const unitH = (h - padT - padB) / 4.3;

      ctx.strokeStyle = env.rule;
      ctx.lineWidth = 0.8;
      [0, 1, 2, 3, 4].forEach((pt) => {
        const py = (h - padB) - pt * unitH;
        ctx.beginPath(); ctx.moveTo(padL, py); ctx.lineTo(w - padR, py); ctx.stroke();
        ctx.fillStyle = env.ink2; ctx.font = '11px sans-serif';
        ctx.fillText(`${pt}分`, 10, py + 4);
      });

      const cols = [
        { k: '滿分基準', v: 4.0, col: env.ink2 },
        { k: '文法時態扣', v: tErr * 0.5, col: env.ink },
        { k: '拼字詞彙扣', v: vErr * 0.5, col: env.ink },
        { k: '單句實得', v: score, col: env.accent }
      ];
      const barW = (w - padL - padR) / 4 - 16;
      cols.forEach((c, i) => {
        const x = padL + i * ((w - padL - padR) / 4) + 8;
        const bh = c.v * unitH;
        ctx.fillStyle = c.col;
        ctx.fillRect(x, h - padB - bh, barW, bh);
        ctx.fillStyle = env.ink2;
        ctx.font = '11px sans-serif';
        ctx.fillText(c.k, x, h - padB + 18);
        ctx.fillStyle = c.col;
        ctx.font = 'bold 11.5px sans-serif';
        ctx.fillText(`${c.v.toFixed(1)}分`, x + 4, h - padB - bh - 7);
      });

      out.innerHTML =
        `單句實得分（滿分 4 分）：<strong>${score.toFixed(1)} / 4.0 分</strong>（總扣 ${ded.toFixed(1)} 分）<br>` +
        `官方採分規則：每個獨立錯誤扣 0.5 分，相同錯誤只扣一次；句首大小寫與標點符號各只扣一次 0.5 分！`;
    }

    [sTense, sVocab, sCap].forEach((el) => el.addEventListener('input', draw));
    labDrawers.push(draw);
  }

  function redrawAllLabs() {
    labDrawers.forEach((fn) => fn());
  }

  // =========================================================================
  // Wrongbook Import / Export & Clear
  // =========================================================================
  function initWrongbookActions() {
    document.getElementById('wbUnitFilter')?.addEventListener('change', renderWrongbook);
    document.getElementById('wbList')?.addEventListener('click', (e) => {
      const del = e.target.closest('[data-wb-del]');
      if (del) {
        removeWrongItem(del.getAttribute('data-wb-del'));
        renderWrongbook();
      }
    });
    document.getElementById('btnExportWb')?.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'gsat-english-progress.json';
      a.click();
      URL.revokeObjectURL(url);
    });
    document.getElementById('btnImportWb')?.addEventListener('click', () => {
      document.getElementById('inpImportWb')?.click();
    });
    document.getElementById('inpImportWb')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (parsed && typeof parsed === 'object') {
            state = Object.assign({ theme: 'light', done: {}, rates: {}, quizzes: {}, wrongbook: {} }, parsed);
            saveState();
            applyTheme(state.theme);
            updateProgressUI();
            renderWrongbook();
            alert('進度與錯題本已成功匯入。');
          }
        } catch (_) {
          alert('檔案格式不正確，請選擇匯出的 JSON 檔。');
        }
      };
      reader.readAsText(file);
    });
    document.getElementById('btnClearWb')?.addEventListener('click', () => {
      if (confirm('確定要清空錯題本嗎？（單元完成進度會保留）')) {
        state.wrongbook = {};
        saveState();
        updateProgressUI();
        renderWrongbook();
      }
    });
  }

  // =========================================================================
  // Boot
  // =========================================================================
  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(state.theme || 'light');
    buildTocAndFooter();
    initSolBars();
    initQuizzes();
    initTimers();
    initFiltersAndRatings();
    initMockExams();
    initWrongbookActions();

    setupLabRoute();
    setupLabEssay();
    setupLabVocab();
    setupLabCloze();
    setupLabPos();
    setupLabDiscourse();
    setupLabMixed();
    setupLabTrans();

    document.body.addEventListener('click', (e) => {
      const goBtn = e.target.closest('[data-go]');
      if (goBtn) {
        e.preventDefault();
        goView(goBtn.getAttribute('data-go'));
        return;
      }
      const jumpBtn = e.target.closest('[data-jump]');
      if (jumpBtn) {
        e.preventDefault();
        jumpTo(jumpBtn.getAttribute('data-jump'));
      }
    });

    document.body.addEventListener('change', (e) => {
      const chk = e.target.closest('[data-done-slug]');
      if (chk) {
        state.done[chk.getAttribute('data-done-slug')] = chk.checked;
        saveState();
        updateProgressUI();
      }
    });

    document.getElementById('themeBtn')?.addEventListener('click', toggleTheme);
    document.getElementById('themeBtnTop')?.addEventListener('click', toggleTheme);
    document.getElementById('menuBtn')?.addEventListener('click', () => {
      document.getElementById('sidebar')?.classList.add('open');
      document.getElementById('backdrop')?.classList.add('on');
    });
    document.getElementById('backdrop')?.addEventListener('click', closeDrawer);
    window.addEventListener('resize', () => requestAnimationFrame(redrawAllLabs));

    updateProgressUI();
    const initView = location.hash.replace('#', '');
    if (initView && document.getElementById('v-' + initView)) {
      goView(initView, false);
    } else if (initView && document.getElementById(initView)) {
      jumpTo(initView);
    } else {
      requestAnimationFrame(() => redrawAllLabs());
    }
  });
})();
