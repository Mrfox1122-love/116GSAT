(() => {
  'use strict';

  const STORE_KEY = 'gsat_chinese_v1';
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
    u1: '01 知性寫作', u2: '02 情意寫作',
    u3: '03 混合統整', u4: '04 字詞成語',
    u5: '05 語法結構', u6: '06 白話知性',
    u7: '07 白話文學', u8: '08 文言詩詞',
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
          if (!el.classList.contains('folio-head') && !el.classList.contains('ed-header') && !el.classList.contains('foot')) {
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
            nextRow.innerHTML = `<button type="button" class="btn primary" data-next-stage="practice">下一步：② 易錯辨析與打底例題 →</button>`;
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
          leftHtml = `<span style="color:var(--ink3);font-size:13px">學測國文科 編輯式離線複習全書</span>`;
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
      subj: subj || '國文',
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
      const subj = quiz.getAttribute('data-subj') || '國綜';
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
  // Past Exam Filters, Self-Rating & Timers (90 min = 5400s)
  // =========================================================================
  function initTimers() {
    document.querySelectorAll('.exambar').forEach((bar) => {
      const clock = bar.querySelector('[data-timer]');
      const btnCtl = bar.querySelector('[data-tctl]');
      const btnRst = bar.querySelector('[data-trst]');
      if (!clock || !btnCtl || !btnRst) return;

      const totalSec = parseInt(clock.getAttribute('data-timer'), 10) || 5400;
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
      const subj = card?.getAttribute('data-subj') || '國綜';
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
  // Multi-Round Mock Exam Grading Engine
  // 國綜 (100 分: 單選 48 + 多選 28 + 混合 24) × 0.5 ＋ 國寫 (50 分) ＝ 100 分
  // =========================================================================
  function getLevelLabel(score100) {
    if (score100 > 71.48) return '15 級分（滿級分水準，超越 115 頂標）';
    if (score100 > 66.38) return '14 級分（超越 115 頂標 61.27 分）';
    if (score100 > 61.27) return '13 級分（達 115 頂標 Top 12% 門檻）';
    if (score100 > 56.17) return '12 級分（達 115 前標 Top 25% 門檻）';
    if (score100 > 51.06) return '11 級分（穩過均標，衝刺前標中）';
    if (score100 > 45.95) return '10 級分（達 115 均標 Top 50% 門檻）';
    if (score100 > 40.85) return '9 級分（達 115 後標門檻）';
    if (score100 > 30.64) return '7–8 級分（達底標以上）';
    return '6 級分以下（建議先穩固國寫結構＋混合非選關鍵字）';
  }

  function initMockExams() {
    // Live character counter for practice textareas
    document.querySelectorAll('.writing-pad').forEach((ta) => {
      const cntEl = ta.nextElementSibling;
      if (!cntEl || !cntEl.classList.contains('char-cnt')) return;
      const limit = parseInt(ta.getAttribute('data-limit') || '0', 10);
      function updateCnt() {
        const len = ta.value.replace(/\s+/g, '').length;
        cntEl.textContent = limit > 0
          ? `目前字數（不含空白）：${len} / 上限 ${limit} 字${len > limit ? '（已超出限制，請精簡！）' : ''}`
          : `目前字數（不含空白）：${len} 字`;
        cntEl.style.color = (limit > 0 && len > limit) ? 'var(--accent)' : 'var(--ink2)';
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
        let compPart1Pts = 0, compMixedChoicePts = 0, compMixedRubricPts = 0;
        let maxCompPart1 = 0, maxCompMixedChoice = 0, maxCompMixedRubric = 0;
        let writeEarned = 0, maxWrite = 0;
        const subjStats = {};
        const unitStats = {};

        view.querySelectorAll('.mcard').forEach((card) => {
          const qid = card.id;
          const type = card.getAttribute('data-qtype');
          const part = card.getAttribute('data-part') || 'part1';
          const ans = card.getAttribute('data-ans') || '';
          const maxPts = parseFloat(card.getAttribute('data-pts')) || 2;
          const unit = card.getAttribute('data-unit') || '綜合';
          const subj = card.getAttribute('data-subj') || '國綜';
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
            if (part === 'mixed') { maxCompMixedChoice += maxPts; compMixedChoicePts += earned; }
            else { maxCompPart1 += maxPts; compPart1Pts += earned; }
          } else if (type === 'multi') {
            const boxes = Array.from(card.querySelectorAll('input[type="checkbox"]'));
            const n = parseInt(card.getAttribute('data-nopts'), 10) || boxes.length || 5;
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
                : `△ 錯 ${k} 個選項（選 (${picked.join(',')})，正解 (${expected.join(',')})），依學測 4 分多選計分 (${n}−2k)/${n}×4 得 ${fmtNum(earned)} / ${maxPts} 分。`;
            }
            if (part === 'mixed') { maxCompMixedChoice += maxPts; compMixedChoicePts += earned; }
            else { maxCompPart1 += maxPts; compPart1Pts += earned; }
          } else if (type === 'rubric') {
            const checks = Array.from(card.querySelectorAll('.rubric-box input[type="checkbox"]:checked'));
            earned = Math.min(maxPts, checks.reduce((sum, c) => sum + (parseFloat(c.value) || 0), 0));
            cls = earned >= maxPts - 1e-6 ? 'ok' : earned > 0 ? 'mid' : 'bad';
            msg = `自評得分：${fmtNum(earned)} / ${maxPts} 分（可展開下方詳解核對官方採分點）。`;
            if (part === 'write') {
              maxWrite += maxPts;
              writeEarned += earned;
            } else {
              maxCompMixedRubric += maxPts;
              compMixedRubricPts += earned;
            }
          }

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

        const compEarned = compPart1Pts + compMixedChoicePts + compMixedRubricPts;
        const maxComp = maxCompPart1 + maxCompMixedChoice + maxCompMixedRubric;
        const totalConverted = compEarned * 0.5 + writeEarned;
        const band = getLevelLabel(totalConverted);
        const estNote = writeEarned === 0
          ? `<div style="margin-top:6px;font-size:13px;color:var(--accent)">提醒：第參部分國寫尚未自評（目前計為 0 分）。若國寫穩定拿下 B+ 中上（28/50），總分將達 <strong>${fmtNum(compEarned * 0.5 + 28)}</strong>（${getLevelLabel(compEarned * 0.5 + 28)}）；若達 A 等（36/50）則為 <strong>${fmtNum(compEarned * 0.5 + 36)}</strong>！</div>`
          : '';

        const subjOrder = ['國寫實作', '混合統整', '白話知性', '文言詩詞', '字詞語法', '白話文學'];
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
            <div class="score-big">${fmtNum(totalConverted)} <small style="font-size:16px;font-weight:400;color:var(--ink2)">/ 100 總分</small></div>
            <div>
              <div><strong>115 五標落點評估：</strong>${band}</div>
              <div style="font-size:13.5px;color:var(--ink2)">國綜實得 ${fmtNum(compEarned)} / ${maxComp}（×0.5＝${fmtNum(compEarned * 0.5)} 分；第壹 ${fmtNum(compPart1Pts)}/${maxCompPart1} ＋ 混合選 ${fmtNum(compMixedChoicePts)}/${maxCompMixedChoice} ＋ 非選 ${fmtNum(compMixedRubricPts)}/${maxCompMixedRubric}）＋ 國寫 ${fmtNum(writeEarned)} / ${maxWrite}</div>
              ${estNote}
            </div>
          </div>
          <div style="margin-top:8px"><strong>六大能力面向得分診斷：</strong></div>
          <div class="diag-bars">${subjBarsHtml}</div>
          <div style="margin-top:14px"><strong>各細項題型掌握度（未滿分國綜題已收錄至個人錯題本）：</strong></div>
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

  // U1: 國寫知性題 400 字四段配比與級分模擬器
  function setupLabIntel() {
    const lab = document.getElementById('lab-intel');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const sP1 = lab.querySelector('[data-k="p1"]');
    const sP2 = lab.querySelector('[data-k="p2"]');
    const sP3 = lab.querySelector('[data-k="p3"]');
    const sP4 = lab.querySelector('[data-k="p4"]');
    const sQ1 = lab.querySelector('[data-k="q1"]');
    const out = lab.querySelector('.lab-readout');

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const p1 = parseInt(sP1.value, 10);
      const p2 = parseInt(sP2.value, 10);
      const p3 = parseInt(sP3.value, 10);
      const p4 = parseInt(sP4.value, 10);
      const q1ok = parseInt(sQ1.value, 10) === 1;

      lab.querySelector('[data-v="p1"]').textContent = `${p1} 字`;
      lab.querySelector('[data-v="p2"]').textContent = `${p2} 字`;
      lab.querySelector('[data-v="p3"]').textContent = `${p3} 字`;
      lab.querySelector('[data-v="p4"]').textContent = `${p4} 字`;
      lab.querySelector('[data-v="q1"]').textContent = q1ok ? '是 (4分)' : '缺漏 (2分)';

      const tot = p1 + p2 + p3 + p4;
      const { ctx, w, h } = env;
      ctx.clearRect(0, 0, w, h);

      const padL = 36, padR = 24, padT = 34, padB = 46;
      const maxX = 480;
      const toX = (v) => padL + (v / maxX) * (w - padL - padR);

      // 400-char limit line
      ctx.strokeStyle = env.accent;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(toX(400), padT - 10); ctx.lineTo(toX(400), h - padB); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = env.accent;
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('400 字上限', toX(400) - 28, padT - 14);

      // Stacked horizontal bar
      const barY = 58, barH = 38;
      const segs = [
        { label: '立場', val: p1, fill: env.ink2 },
        { label: '實例', val: p2, fill: env.ink },
        { label: '辯證', val: p3, fill: env.accent },
        { label: '收束', val: p4, fill: env.surface, stroke: env.ink }
      ];
      let curX = 0;
      segs.forEach((sg) => {
        if (sg.val <= 0) return;
        const x1 = toX(curX), x2 = toX(Math.min(maxX, curX + sg.val));
        ctx.fillStyle = sg.fill;
        ctx.fillRect(x1, barY, Math.max(0, x2 - x1), barH);
        if (sg.stroke) {
          ctx.strokeStyle = sg.stroke;
          ctx.lineWidth = 1;
          ctx.strokeRect(x1, barY, Math.max(0, x2 - x1), barH);
        }
        ctx.fillStyle = (sg.fill === env.surface) ? env.ink : '#ffffff';
        ctx.font = 'bold 10.5px sans-serif';
        if (x2 - x1 > 34) ctx.fillText(`${sg.label}${sg.val}`, x1 + 6, barY + 23);
        curX += sg.val;
      });

      // Vertical comparison bars for the 4 paragraphs
      const baseLineY = h - padB;
      const colW = (w - padL - padR) / 4 - 16;
      segs.forEach((sg, idx) => {
        const bx = padL + idx * ((w - padL - padR) / 4) + 8;
        const bh = Math.min(130, (sg.val / 220) * 130);
        ctx.fillStyle = sg.fill;
        ctx.fillRect(bx, baseLineY - bh, colW, bh);
        if (sg.stroke) {
          ctx.strokeStyle = sg.stroke;
          ctx.strokeRect(bx, baseLineY - bh, colW, bh);
        }
        ctx.fillStyle = env.ink2;
        ctx.font = '11px sans-serif';
        ctx.fillText(`${sg.label}`, bx + 2, baseLineY + 16);
        ctx.fillStyle = env.ink;
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText(`${sg.val}字`, bx + 2, baseLineY - bh - 6);
      });

      // Grade projection
      let q2Score = 18;
      let grade = 'A / A+';
      let note = '結構完整、實例與正反辯證兼備，字數恰落正面格線內。';
      if (p2 < 60 || p3 < 50) {
        q2Score = 12; grade = 'B / B+';
        note = p3 < 50 ? '缺乏正反辯證層次，易被歸入論述平平的 B 級（8–14 分）。' : '缺乏具體生活實例支撐，說服力不足。';
      } else if (tot > 400) {
        q2Score = 15; grade = 'A（被扣字數分）';
        note = `總字數 ${tot} 字超過 400 字（19 行）上限，超出部分無法作答且會酌予扣分！`;
      } else if (tot < 280) {
        q2Score = 13; grade = 'B+';
        note = '字數偏少，展開幅度有限。';
      } else if (p3 >= 90 && p2 >= 100) {
        q2Score = 20; grade = 'A+（19–21 分）';
      }
      const total25 = (q1ok ? 4 : 2) + q2Score;
      out.innerHTML =
        `問題二總字數：<strong>${tot} / 400 字</strong>（約 ${Math.ceil(tot / 22)} / 19 行）<br>` +
        `預估等級：<strong>${grade}</strong> ｜ 推估知性總分：<strong>${total25} / 25 分</strong><br>${note}`;
    }

    [sP1, sP2, sP3, sP4, sQ1].forEach((el) => el.addEventListener('input', draw));
    lab.querySelectorAll('[data-preset]').forEach((b) => {
      b.addEventListener('click', () => {
        const [a, b2, c, d, q] = b.getAttribute('data-preset').split(',');
        sP1.value = a; sP2.value = b2; sP3.value = c; sP4.value = d; sQ1.value = q;
        draw();
      });
    });
    labDrawers.push(draw);
  }

  // U2: 情意題四幕張力曲線
  function setupLabEmo() {
    const lab = document.getElementById('lab-emo');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const s1 = lab.querySelector('[data-k="s1"]');
    const s2 = lab.querySelector('[data-k="s2"]');
    const s3 = lab.querySelector('[data-k="s3"]');
    const s4 = lab.querySelector('[data-k="s4"]');
    const sObj = lab.querySelector('[data-k="obj"]');
    const out = lab.querySelector('.lab-readout');

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const v1 = parseInt(s1.value, 10);
      const v2 = parseInt(s2.value, 10);
      const v3 = parseInt(s3.value, 10);
      const v4 = parseInt(s4.value, 10);
      const hasObj = parseInt(sObj.value, 10) === 1;
      const sum = v1 + v2 + v3 + v4;
      const pcts = [v1 / sum, v2 / sum, v3 / sum, v4 / sum];

      lab.querySelector('[data-v="s1"]').textContent = `${Math.round(pcts[0] * 100)}%`;
      lab.querySelector('[data-v="s2"]').textContent = `${Math.round(pcts[1] * 100)}%`;
      lab.querySelector('[data-v="s3"]').textContent = `${Math.round(pcts[2] * 100)}%`;
      lab.querySelector('[data-v="s4"]').textContent = `${Math.round(pcts[3] * 100)}%`;
      lab.querySelector('[data-v="obj"]').textContent = hasObj ? '是' : '否';

      const { ctx, w, h } = env;
      ctx.clearRect(0, 0, w, h);
      const padL = 42, padR = 24, padT = 30, padB = 40;
      const toX = (f) => padL + f * (w - padL - padR);
      const toY = (t) => (h - padB) - t * (h - padT - padB);

      // Act boundary shading
      const x1 = pcts[0];
      const x2 = x1 + pcts[1];
      const x3 = x2 + pcts[2];
      ctx.fillStyle = 'rgba(181, 56, 42, 0.12)';
      ctx.fillRect(toX(x2), padT, toX(x3) - toX(x2), h - padT - padB);

      // Grid & axes
      ctx.strokeStyle = env.rule;
      ctx.lineWidth = 0.8;
      [0.25, 0.5, 0.75, 1.0].forEach((lv) => {
        ctx.beginPath(); ctx.moveTo(padL, toY(lv)); ctx.lineTo(w - padR, toY(lv)); ctx.stroke();
      });
      ctx.strokeStyle = env.ink2;
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(padL, padT); ctx.lineTo(padL, h - padB); ctx.lineTo(w - padR, h - padB); ctx.stroke();

      // Tension curve
      const pivotT = Math.min(1.0, (hasObj ? 0.52 : 0.35) + pcts[2] * 1.25);
      const pts = [
        [0, 0.2],
        [x1, 0.38],
        [x2, 0.62],
        [x2 + pcts[2] * 0.6, pivotT],
        [x3, 0.85],
        [1, hasObj ? 0.72 : 0.45]
      ];
      ctx.strokeStyle = env.ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      pts.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(toX(pt[0]), toY(pt[1]));
        else ctx.lineTo(toX(pt[0]), toY(pt[1]));
      });
      ctx.stroke();

      [x1, x2, x3].forEach((xp, i) => {
        ctx.strokeStyle = env.accent;
        ctx.setLineDash([4, 3]);
        ctx.beginPath(); ctx.moveTo(toX(xp), padT); ctx.lineTo(toX(xp), h - padB); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = env.ink2;
        ctx.font = '10.5px sans-serif';
        const names = ['I 物象', 'II 裂痕', 'III 換位轉折', 'IV 餘韻'];
        ctx.fillText(names[i], toX(i === 0 ? 0 : [0, x1, x2][i]) + 4, padT + 14);
      });
      ctx.fillStyle = env.ink2;
      ctx.font = '10.5px sans-serif';
      ctx.fillText('IV 餘韻', toX(x3) + 4, padT + 14);
      ctx.fillText('情感與立意張力', 6, padT - 8);
      ctx.fillText('文章篇幅進程 (0% → 100%)', w - padR - 140, h - padB + 26);

      // Peak dot
      ctx.fillStyle = env.accent;
      ctx.beginPath(); ctx.arc(toX(x2 + pcts[2] * 0.6), toY(pivotT), 5.5, 0, Math.PI * 2); ctx.fill();

      const p3pct = Math.round(pcts[2] * 100);
      let est = 'A+（22–25 分）';
      let diag = '視角翻轉篇幅充足且核心物象貫穿首尾，情感層次立體。';
      if (!hasObj || p3pct < 20) {
        est = 'B / B+（12–16 分）';
        diag = p3pct < 20
          ? '「轉折／換位理解」篇幅過短，容易流於純粹敘事或單方抱怨。'
          : '缺少貫穿全文的具體物象，意象連結較弱。';
      } else if (pcts[0] > 0.35) {
        est = 'A（18–21 分）';
        diag = '鋪陳開場偏長，建議精簡前段並把重心留給第三幕轉折。';
      }
      out.innerHTML = `換位轉折占比：<strong>${p3pct}%</strong> ｜ 推估等級：<strong>${est}</strong><br>${diag}`;
    }

    [s1, s2, s3, s4, sObj].forEach((el) => el.addEventListener('input', draw));
    lab.querySelectorAll('[data-preset]').forEach((b) => {
      b.addEventListener('click', () => {
        const [a, b2, c, d, o] = b.getAttribute('data-preset').split(',');
        s1.value = a; s2.value = b2; s3.value = c; s4.value = d; sObj.value = o;
        draw();
      });
    });
    labDrawers.push(draw);
  }

  // U3: 混合非選限字拆解計分器
  function setupLabHybrid() {
    const lab = document.getElementById('lab-hybrid');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const sA = lab.querySelector('[data-k="ka"]');
    const sB = lab.querySelector('[data-k="kb"]');
    const sC = lab.querySelector('[data-k="kc"]');
    const sD = lab.querySelector('[data-k="kd"]');
    const out = lab.querySelector('.lab-readout');

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const a = parseInt(sA.value, 10);
      const b = parseInt(sB.value, 10);
      const c = parseInt(sC.value, 10);
      const d = parseInt(sD.value, 10);

      lab.querySelector('[data-v="ka"]').textContent = a ? '完整 (2分)' : '缺漏 (0分)';
      lab.querySelector('[data-v="kb"]').textContent = b ? '完整 (2分)' : '缺漏 (0分)';
      lab.querySelector('[data-v="kc"]').textContent = c ? '符合' : '抄錄/超字 (-2分)';
      lab.querySelector('[data-v="kd"]').textContent = d ? '有錯字 (-1分)' : '無錯字';

      const raw = (a * 2 + b * 2) - (c ? 0 : 2) - (d ? 1 : 0);
      const score = Math.max(0, Math.min(4, raw));

      const { ctx, w, h } = env;
      ctx.clearRect(0, 0, w, h);
      const padL = 44, padR = 30, padT = 36, padB = 42;
      const barW = (w - padL - padR) / 4 - 16;

      const items = [
        { name: '要素 A', val: a ? 2 : 0, max: 2, ok: !!a },
        { name: '要素 B', val: b ? 2 : 0, max: 2, ok: !!b },
        { name: '轉譯限字', val: c ? 0 : -2, max: 0, ok: !!c },
        { name: '總得分', val: score, max: 4, ok: score === 4 }
      ];

      ctx.strokeStyle = env.rule;
      ctx.lineWidth = 0.8;
      [0, 1, 2, 3, 4].forEach((pt) => {
        const py = (h - padB) - (pt / 4.2) * (h - padT - padB);
        ctx.beginPath(); ctx.moveTo(padL, py); ctx.lineTo(w - padR, py); ctx.stroke();
        ctx.fillStyle = env.ink2; ctx.font = '11px sans-serif';
        ctx.fillText(`${pt}分`, 12, py + 4);
      });

      const baseY = h - padB;
      items.forEach((it, idx) => {
        const x = padL + idx * ((w - padL - padR) / 4) + 8;
        const unitH = (h - padT - padB) / 4.2;
        if (it.val >= 0) {
          const bh = it.val * unitH;
          ctx.fillStyle = idx === 3 ? env.accent : (it.ok ? env.ink : env.rule);
          ctx.fillRect(x, baseY - bh, barW, bh);
        } else {
          ctx.fillStyle = 'rgba(181, 56, 42, 0.25)';
          ctx.fillRect(x, baseY - 24, barW, 24);
        }
        ctx.fillStyle = env.ink;
        ctx.font = 'bold 11.5px sans-serif';
        ctx.fillText(it.name, x, baseY + 18);
        ctx.fillText(`${it.val} 分`, x + 4, baseY - Math.max(0, it.val) * unitH - 8);
      });

      out.innerHTML =
        `模擬 4 分非選題實得分：<strong>${score} / 4 分</strong><br>` +
        (score === 4 ? '<strong>滿分要件達成：</strong>因果雙要素齊全、白話簡明、專有名詞零錯字。'
          : '提示：大考 4 分題多採「4 / 2 / 0」給分，缺一半要素或原封不動抄文言皆會失血。');
    }

    [sA, sB, sC, sD].forEach((el) => el.addEventListener('input', draw));
    lab.querySelectorAll('[data-preset]').forEach((b) => {
      b.addEventListener('click', () => {
        const [a, b2, c, d] = b.getAttribute('data-preset').split(',');
        sA.value = a; sB.value = b2; sC.value = c; sD.value = d;
        draw();
      });
    });
    labDrawers.push(draw);
  }

  // U4: 成語褒貶與語境象限圖
  function setupLabIdiom() {
    const lab = document.getElementById('lab-idiom');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const out = document.getElementById('idiomReadout');

    const IDIOMS = [
      { word: '始作俑者', x: -0.78, y: 0.65, tone: '貶義', use: '第一個做壞事／立下惡例的人（113 #25 誤用於褒義發明飛機）', fix: '開創正面事業應改用「篳路藍縷」或「先驅」。' },
      { word: '胸無城府', x: 0.72, y: 0.55, tone: '褒義', use: '為人坦率真誠、毫無心機（113 #25 誤用於做事欠規劃）', fix: '缺乏規劃應改用「漫無章法」或「草率從事」。' },
      { word: '不次拔擢', x: 0.68, y: 0.75, tone: '褒義', use: '不依常規破格提拔（115 #26 誤用於調離降職情境）', fix: '受罰調職應改用「貶謫／調任」，切勿用拔擢。' },
      { word: '曲突徙薪', x: 0.80, y: -0.45, tone: '褒義（事前）', use: '事先採取措施防患未然（115 #26 誤用於事後改錯補救）', fix: '犯錯後及時修正應改用「亡羊補牢」。' },
      { word: '箕山之志', x: 0.35, y: 0.80, tone: '中性偏褒（隱居）', use: '隱居高潔、不貪名利之志（114 #26 誤用於積極參選市長）', fix: '參與政治抱負應改用「經世濟民」或「康濟之志」。' },
      { word: '摩頂放踵', x: 0.62, y: 0.30, tone: '褒義（勞苦）', use: '形容捨身奔走、救世不遺餘力（114 #26 誤用於塞車擁擠）', fix: '形容人車擁擠應改用「摩肩接踵」。' },
      { word: '愛屋及烏', x: 0.25, y: -0.55, tone: '中性（情感擴張）', use: '因愛一個人而連帶喜歡與他有關的人事物（112 #3 誤用於袒護過失）', fix: '袒護過失應改用「姑息養奸」或「曲意袒護」。' },
      { word: '來者可追', x: 0.55, y: -0.72, tone: '中性（時序未來）', use: '過去已過，未來仍可趕上補救（112 #3 誤用於形容銷量超越）', fix: '後來者居上超越老品牌應改用「後來居上」。' }
    ];
    let curIdx = 0;

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const { toX, toY } = drawIsoAxes(env, 0, 0, 1.15, 0.5);
      const { ctx, w, h } = env;

      ctx.fillStyle = env.ink2;
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('← 貶義色彩', 10, toY(0) - 8);
      ctx.fillText('褒義色彩 →', w - 72, toY(0) - 8);
      ctx.fillText('↑ 人物品格/態度', toX(0) + 8, 18);
      ctx.fillText('↓ 時序/事理狀態', toX(0) + 8, h - 10);

      IDIOMS.forEach((item, idx) => {
        const px = toX(item.x), py = toY(item.y);
        const active = idx === curIdx;
        ctx.fillStyle = active ? env.accent : env.ink;
        ctx.beginPath();
        ctx.arc(px, py, active ? 6.5 : 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = active ? 'bold 12px sans-serif' : '11px sans-serif';
        ctx.fillStyle = active ? env.accent : env.ink2;
        ctx.fillText(item.word, px + 8, py + 4);
      });

      const cur = IDIOMS[curIdx];
      out.innerHTML =
        `<strong>【${cur.word}】</strong>（${cur.tone}）<br>` +
        `真實語義與歷屆地雷：${cur.use}<br>` +
        `<strong>替換對照：</strong>${cur.fix}`;
    }

    lab.querySelectorAll('[data-idiom]').forEach((b) => {
      b.addEventListener('click', () => {
        curIdx = parseInt(b.getAttribute('data-idiom'), 10);
        draw();
      });
    });
    labDrawers.push(draw);
  }

  // U5: 文言虛詞句構與邏輯流向分析儀
  function setupLabGrammar() {
    const lab = document.getElementById('lab-grammar');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const out = lab.querySelector('.lab-readout');

    const MODES = [
      {
        title: '「則」的兩大語法功能對照（114 #29）',
        boxA: '假設條件（若……）', conn: '則', boxB: '推導結果（就……）',
        ok: '不效，「則」治臣之罪 ／ 不以三隅反，「則」不復也 (114 #29 AE)',
        trap: '門人然燭來，「則」道士獨坐（時間承接＋驚異發現「原來／竟然」）'
      },
      {
        title: '「以」的目的句型定位（113 #26）',
        boxA: '具體作為（動作）', conn: '以', boxB: '預期目的（為了/用來）',
        ok: '垣牆周庭，「以」當南日 ／ 殺身「以」成仁 ／ 作師說「以」貽之 (113 #26 ACE)',
        trap: '託臣「以」討賊興復之效（介詞「把」）／ 挾飛仙「以」遨遊（方式「而」）'
      },
      {
        title: '高頻多義實虛詞辨別（115 #25：BE）',
        boxA: '語法位置測試', conn: '於/為/乃', boxB: '詞性與語義定錨',
        ok: '「為」寒所勒 /「為」所虜（被動）；「竊」以為 /「竊」慕（謙稱私下）',
        trap: '「於」楚（對於）vs 困「於」周郎（被）；「乃」不知有漢（竟然）vs「乃」知（才）'
      },
      {
        title: '程度副詞修飾動詞（112 #27：ABC）',
        boxA: '程度副詞 / 補語', conn: '修飾', boxB: '動作或心理動詞',
        ok: '「頗」僭於上 /「甚」異之 / 感「極」而悲（皆表示動作或情緒程度）',
        trap: '「殊」遇（形容詞修飾名詞「禮遇」，非修飾動詞）'
      }
    ];
    let modeIdx = 0;

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const m = MODES[modeIdx];
      const { ctx, w, h } = env;
      ctx.clearRect(0, 0, w, h);

      ctx.fillStyle = env.ink;
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText(m.title, 18, 28);

      // Diagram boxes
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

      // Arrow & connector badge
      ctx.strokeStyle = env.accent;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(bx1 + bw, yMid); ctx.lineTo(bx2 - 4, yMid); ctx.stroke();
      ctx.fillStyle = env.accent;
      ctx.beginPath();
      ctx.moveTo(bx2, yMid); ctx.lineTo(bx2 - 9, yMid - 5); ctx.lineTo(bx2 - 9, yMid + 5); ctx.closePath();
      ctx.fill();

      ctx.fillStyle = env.accent;
      ctx.fillRect(cx - 26, yMid - 15, 52, 30);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(m.conn, cx, yMid + 5);

      ctx.fillStyle = env.ink;
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText(m.boxA, bx1 + bw / 2, yMid + 4);
      ctx.fillText(m.boxB, bx2 + bw / 2, yMid + 4);
      ctx.textAlign = 'left';

      // Bottom contrast box
      ctx.strokeStyle = env.rule;
      ctx.lineWidth = 1;
      ctx.strokeRect(18, 168, w - 36, 118);
      ctx.fillStyle = env.ink;
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText('✓ 真題正解範例：', 28, 194);
      ctx.font = '12px sans-serif';
      ctx.fillText(m.ok.slice(0, 42), 28, 214);
      if (m.ok.length > 42) ctx.fillText(m.ok.slice(42), 28, 232);

      ctx.fillStyle = env.accent;
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText('✕ 大考誘答陷阱：', 28, 256);
      ctx.fillStyle = env.ink2;
      ctx.font = '12px sans-serif';
      ctx.fillText(m.trap.slice(0, 45), 28, 275);

      out.innerHTML = `<strong>${m.title}</strong><br>正解型：${m.ok}<br>陷阱型：${m.trap}`;
    }

    lab.querySelectorAll('[data-gmode]').forEach((b) => {
      b.addEventListener('click', () => {
        modeIdx = parseInt(b.getAttribute('data-gmode'), 10);
        draw();
      });
    });
    labDrawers.push(draw);
  }

  // U6: 112 學測 #10–12 木星合土星視運動 1:1 等比歐氏座標幾何模擬室 (drawIsoAxes)
  function setupLabRetro() {
    const lab = document.getElementById('lab-retro');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const sPh = lab.querySelector('[data-k="phase"]');
    const out = lab.querySelector('.lab-readout');

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const deg = parseFloat(sPh.value);
      lab.querySelector('[data-v="phase"]').textContent = `${deg}°`;

      // Isotropic 1:1 Euclidean coordinates centered at (1.5, 0)
      const { toX, toY, scale } = drawIsoAxes(env, 1.35, 0, 2.75, 1);
      const { ctx } = env;

      const rE = 0.85, rV = 1.75, rSky = 3.1;
      // Draw concentric Sun-centered circular orbits (exact 1:1 circles!)
      ctx.strokeStyle = env.ink2;
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(toX(0), toY(0), rE * scale, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(toX(0), toY(0), rV * scale, 0, Math.PI * 2); ctx.stroke();

      // Celestial backdrop arc on right
      ctx.strokeStyle = env.rule;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(toX(0), toY(0), rSky * scale, -0.75, 0.75); ctx.stroke();

      // Sun at origin
      ctx.fillStyle = env.ink;
      ctx.beginPath(); ctx.arc(toX(0), toY(0), 6, 0, Math.PI * 2); ctx.fill();
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('太陽', toX(0) - 12, toY(0) + 18);

      // Map phase parameter t in [0..1] across opposition (theta = 0 at t=0.5)
      function getState(d) {
        const u = (d - 100) / 100; // -1 to +1
        const angE = u * 1.15;     // Earth faster angular sweep
        const angV = u * 0.36;     // Outer planet slower
        const ex = rE * Math.cos(angE), ey = rE * Math.sin(angE);
        const vx = rV * Math.cos(angV), vy = rV * Math.sin(angV);
        const dx = vx - ex, dy = vy - ey;
        const losAng = Math.atan2(dy, dx);
        // Project onto background celestial sphere circle rSky
        const b = 2 * (ex * Math.cos(losAng) + ey * Math.sin(losAng));
        const c = ex * ex + ey * ey - rSky * rSky;
        const tHit = (-b + Math.sqrt(Math.max(0, b * b - 4 * c))) / 2;
        const ax = ex + tHit * Math.cos(losAng);
        const ay = ey + tHit * Math.sin(losAng);
        return { ex, ey, vx, vy, ax, ay, losAng };
      }

      // Draw reference trail A1..A5 with separated label offsets
      const marks = [15, 55, 100, 145, 185];
      const markOffsets = [
        [8, 4],
        [-22, -3],
        [8, -3],
        [8, 11],
        [8, -2],
      ];
      marks.forEach((mDeg, i) => {
        const st = getState(mDeg);
        ctx.fillStyle = env.ink2;
        ctx.beginPath(); ctx.arc(toX(st.ax), toY(st.ay), 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.font = '10.5px sans-serif';
        const [ox, oy] = markOffsets[i];
        ctx.fillText(`A${i + 1}`, toX(st.ax) + ox, toY(st.ay) + oy);
      });

      const cur = getState(deg);
      const prev = getState(deg - 2);
      const dAng = cur.losAng - prev.losAng;

      // Sightline E -> V -> Sky A
      ctx.strokeStyle = env.accent;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([5, 3]);
      ctx.beginPath(); ctx.moveTo(toX(cur.ex), toY(cur.ey)); ctx.lineTo(toX(cur.ax), toY(cur.ay)); ctx.stroke();
      ctx.setLineDash([]);

      // Earth dot, V dot, projected Sky dot
      ctx.fillStyle = env.ink;
      ctx.beginPath(); ctx.arc(toX(cur.ex), toY(cur.ey), 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillText('E 地球', toX(cur.ex) - 18, toY(cur.ey) + 17);

      ctx.fillStyle = env.accent;
      ctx.beginPath(); ctx.arc(toX(cur.vx), toY(cur.vy), 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillText('V 外行星', toX(cur.vx) - 22, toY(cur.vy) - 11);

      ctx.fillStyle = env.accent;
      ctx.beginPath(); ctx.arc(toX(cur.ax), toY(cur.ay), 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillText('視位置 A', toX(cur.ax) - 52, toY(cur.ay) + 16);

      let motion = '順行（A1 → A2 正常向東推進）';
      if (Math.abs(dAng) < 0.0035) motion = '「留」（順逆交會瞬間，視覺幾近靜止！）';
      else if (dAng < 0) motion = '「逆行」（地球內道超車，視覺上外行星反而向西倒退！）';
      else if (deg > 130) motion = '恢復順行（A4 → A5 追越完成）';

      out.innerHTML =
        `當前視運動狀態：<strong>${motion}</strong><br>` +
        `幾何原理：因地球軌道較短、公轉速度高於外行星，追越時視線投影角（<em>θ</em><sub>LOS</sub>）反轉，造成外行星短暫「留」與「逆行」，進而讓慢的土星在特定幾日看起來反超木星！`;
    }

    sPh.addEventListener('input', draw);
    lab.querySelectorAll('[data-preset]').forEach((b) => {
      b.addEventListener('click', () => {
        sPh.value = b.getAttribute('data-preset');
        draw();
      });
    });
    labDrawers.push(draw);
  }

  // U7: 白話文學意象與敘事視角結構圖譜
  function setupLabLit() {
    const lab = document.getElementById('lab-lit');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const out = lab.querySelector('.lab-readout');

    const CASES = [
      { title: '115 盧慧紋〈興風作浪的浪漫〉', obj: '懷素〈自敘帖〉墨色濃淡', sym: '法度謹守圓轉（浪漫依存的基礎）', trap: '誤認故宮藏本為唐代真跡或純靠靈感即興無章法' },
      { title: '114 余光中/洪愛珠〈甘蔗〉', obj: '啃甘蔗・吐出一碗蔗渣', sym: '時光推移（「時間這躡步之賊」）', trap: '誤將余光中「童心貪甜」與洪愛珠「懷舊難尋」當成完全相同情懷' },
      { title: '113 薩拉馬戈《盲目》', obj: '無名無姓・對話不用引號', sym: '類近盲者摸索、眼不見 vs 心盲', trap: '誤認因疫情使人際「徹底崩壞」（書中病患仍相互合作）' },
      { title: '112 洪崇傑/解昆樺〈賴和〉', obj: '被折斷秤錘・媽祖宮聽診器', sym: '殖民司法失衡・醫者仁心聽民瘼', trap: '誤認「喘鳴」「癱瘓」指日治時期人民蒙昧無知' }
    ];
    let idx = 0;

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const c = CASES[idx];
      const { ctx, w, h } = env;
      ctx.clearRect(0, 0, w, h);

      ctx.fillStyle = env.ink;
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText(c.title, 18, 28);

      const cols = [
        { k: '01 / 表層物象・形式', v: c.obj, fill: env.surface, col: env.ink },
        { k: '02 / 深層隱喻・立意', v: c.sym, fill: env.ink, col: env.bg },
        { k: '03 / 考場高頻誘答陷阱', v: c.trap, fill: 'rgba(181,56,42,0.12)', col: env.accent }
      ];

      cols.forEach((row, i) => {
        const y = 48 + i * 78;
        ctx.fillStyle = row.fill;
        ctx.fillRect(18, y, w - 36, 62);
        ctx.strokeStyle = i === 2 ? env.accent : env.ink;
        ctx.lineWidth = 1.2;
        ctx.strokeRect(18, y, w - 36, 62);

        ctx.fillStyle = i === 1 ? env.accent : (i === 2 ? env.accent : env.ink2);
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText(row.k, 28, y + 20);
        ctx.fillStyle = row.col;
        ctx.font = 'bold 13px sans-serif';
        ctx.fillText(row.v, 28, y + 44);
      });

      out.innerHTML = `<strong>${c.title}</strong><br>物象切點：${c.obj}<br>深層指向：${c.sym}<br>掃雷警訊：${c.trap}`;
    }

    lab.querySelectorAll('[data-lit]').forEach((b) => {
      b.addEventListener('click', () => {
        idx = parseInt(b.getAttribute('data-lit'), 10);
        draw();
      });
    });
    labDrawers.push(draw);
  }

  // U8: 114 學測 #22–24 五行生剋 1:1 等比正五邊形實驗室 (drawIsoAxes)
  function setupLabWuxing() {
    const lab = document.getElementById('lab-wuxing');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const out = lab.querySelector('.lab-readout');

    const ORGANS = [
      { organ: '肝', elem: '木', color: '青', drug: '瀉青丸', mother: '腎（水）', child: '心（火）', caseNote: '木實火炎可瀉心火，水虛木枯須先滋腎水。' },
      { organ: '心', elem: '火', color: '赤', drug: '導赤散', mother: '肝（木）', child: '脾（土）', caseNote: '木生火，火生土；心實熱見於面赤口渴，方用導赤散。' },
      { organ: '脾', elem: '土', color: '黃', drug: '益黃散', mother: '心（火）', child: '肺（金）', caseNote: '小兒虛不能食當用益黃散補脾（培土生金），再治肺疾。' },
      { organ: '肺', elem: '金', color: '白', drug: '瀉白散', mother: '脾（土）', child: '腎（水）', caseNote: '114 #23 原題：張氏孫肺熱而脾虛不能食，先以益黃散補其母（脾土），候飲食如故再以瀉白散瀉其肺（金）！' },
      { organ: '腎', elem: '水', color: '黑', drug: '地黃丸類', mother: '肺（金）', child: '肝（木）', caseNote: '金生水，水生木；腎主骨髓先天之本，通常只補不瀉。' }
    ];
    let cur = 3; // Default 114 #23 肺

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const { toX, toY, scale } = drawIsoAxes(env, 0, 0, 1.45, 1);
      const { ctx } = env;

      const R = 1.02;
      const pts = ORGANS.map((_, i) => {
        const ang = Math.PI / 2 - (i * 2 * Math.PI) / 5;
        return { x: R * Math.cos(ang), y: R * Math.sin(ang) };
      });

      // Outer generating cycle circle
      ctx.strokeStyle = env.rule;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(toX(0), toY(0), R * scale, 0, Math.PI * 2); ctx.stroke();

      // Inner overcoming star (相剋: i -> (i+2)%5)
      ctx.strokeStyle = env.rule;
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1.1;
      for (let i = 0; i < 5; i++) {
        const a = pts[i], b = pts[(i + 2) % 5];
        ctx.beginPath(); ctx.moveTo(toX(a.x), toY(a.y)); ctx.lineTo(toX(b.x), toY(b.y)); ctx.stroke();
      }
      ctx.setLineDash([]);

      // Outer generating pentagon (相生: i -> (i+1)%5)
      const motherIdx = (cur + 4) % 5;
      for (let i = 0; i < 5; i++) {
        const a = pts[i], b = pts[(i + 1) % 5];
        const isMotherLink = (i === motherIdx);
        ctx.strokeStyle = isMotherLink ? env.accent : env.ink;
        ctx.lineWidth = isMotherLink ? 2.8 : 1.5;
        ctx.beginPath(); ctx.moveTo(toX(a.x), toY(a.y)); ctx.lineTo(toX(b.x), toY(b.y)); ctx.stroke();

        // Arrowhead at 72% along segment
        const mx = a.x + 0.65 * (b.x - a.x);
        const my = a.y + 0.65 * (b.y - a.y);
        const ang = Math.atan2(toY(b.y) - toY(a.y), toX(b.x) - toX(a.x));
        ctx.fillStyle = isMotherLink ? env.accent : env.ink;
        ctx.beginPath();
        ctx.moveTo(toX(mx) + 7 * Math.cos(ang), toY(my) + 7 * Math.sin(ang));
        ctx.lineTo(toX(mx) - 5 * Math.cos(ang - 0.5), toY(my) - 5 * Math.sin(ang - 0.5));
        ctx.lineTo(toX(mx) - 5 * Math.cos(ang + 0.5), toY(my) - 5 * Math.sin(ang + 0.5));
        ctx.closePath();
        ctx.fill();
      }

      // Nodes
      pts.forEach((pt, i) => {
        const o = ORGANS[i];
        const isSel = i === cur;
        const isMom = i === motherIdx;
        ctx.fillStyle = isSel ? env.accent : (isMom ? env.ink : env.bg);
        ctx.strokeStyle = isSel ? env.accent : env.ink;
        ctx.lineWidth = isSel || isMom ? 2 : 1.4;
        ctx.beginPath(); ctx.arc(toX(pt.x), toY(pt.y), 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillStyle = (isSel || isMom) ? '#ffffff' : env.ink;
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText(`${o.organ}(${o.elem})`, toX(pt.x), toY(pt.y) - 1);
        ctx.font = '10.5px sans-serif';
        ctx.fillText(o.color, toX(pt.x), toY(pt.y) + 13);
      });
      ctx.textAlign = 'left';

      const sel = ORGANS[cur];
      const mom = ORGANS[motherIdx];
      out.innerHTML =
        `選取病證臟腑：<strong>${sel.organ}（${sel.elem}・${sel.color}，代表方劑：${sel.drug}）</strong><br>` +
        `相生母臟（先補其母）：<strong>${mom.organ}（${mom.elem}・${mom.color}，方劑：${mom.drug}）</strong><br>` +
        `醫案推演：${sel.caseNote}`;
    }

    lab.querySelectorAll('[data-organ]').forEach((b) => {
      b.addEventListener('click', () => {
        cur = parseInt(b.getAttribute('data-organ'), 10);
        draw();
      });
    });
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
      a.download = 'gsat-chinese-progress.json';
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

    setupLabIntel();
    setupLabEmo();
    setupLabHybrid();
    setupLabIdiom();
    setupLabGrammar();
    setupLabRetro();
    setupLabLit();
    setupLabWuxing();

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
      requestAnimationFrame(redrawAllLabs);
    }
  });
})();
