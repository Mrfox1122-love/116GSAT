(() => {
  'use strict';

  const STORE_KEY = 'gsat_matha_v2';
  const TRACK_VIEWS = [
    'u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7',
    'cheat', 'exam115', 'exam114', 'exam113', 'exam112', 'mock1', 'mock2', 'mock3'
  ];

  const VIEW_ORDER = [
    'home', 'u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7',
    'cheat', 'exam115', 'exam114', 'exam113', 'exam112', 'mock1', 'mock2', 'mock3', 'wrongbook'
  ];

  const VIEW_LABELS = {
    home: '總覽', u1: '01 數列與多項式', u2: '02 指數與對數', u3: '03 直線圓與平面向量',
    u4: '04 三角函數', u5: '05 空間向量', u6: '06 矩陣與變換', u7: '07 排列機率統計',
    cheat: '考前急救箱', exam115: '115 真題', exam114: '114 真題',
    exam113: '113 真題', exam112: '112 真題',
    mock1: '模擬第一回', mock2: '模擬第二回', mock3: '模擬第三回', wrongbook: '錯題本'
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY) || localStorage.getItem('gsat_matha_v1');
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

  // =========================================================================
  // Theme & Mobile Drawer
  // =========================================================================
  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    saveState();
    requestAnimationFrame(redrawAllLabs);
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
          leftHtml = `<span style="color:var(--ink3);font-size:13px">學測數學 A 編輯式離線複習全書</span>`;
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

      // Wrap step content into .step-content for clean 2-column ledger alignment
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
  function addWrongItem(id, title, unit, source, targetId) {
    state.wrongbook[id] = {
      id,
      title,
      unit: unit || '綜合',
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
    const unitFilter = document.getElementById('wbUnitFilter')?.value || 'ALL';
    const items = Object.values(state.wrongbook || {}).sort((a, b) => b.ts - a.ts);
    const filtered = unitFilter === 'ALL' ? items : items.filter((it) => it.unit === unitFilter);

    if (!filtered.length) {
      listEl.innerHTML = `<div class="ed-block emphasis"><div class="block-label">STATUS / EMPTY</div><p>目前沒有待複習錯題。凡是在隨堂測驗答錯、歷屆試題標記「小失誤／需重練」，或任一回模擬考未滿分的題目，皆會自動彙整至此。</p></div>`;
      return;
    }

    listEl.innerHTML = filtered.map((it, idx) => `
      <div class="ledger-item">
        <div class="ledger-meta">
          <div class="ledger-no">${String(idx + 1).padStart(2, '0')}</div>
          <span class="ledger-tag">${escapeHtml(it.unit)}</span>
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

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[c]);
  }

  // =========================================================================
  // Quiz Engine (.quiz)
  // =========================================================================
  function initQuizzes() {
    document.querySelectorAll('.quiz').forEach((quiz) => {
      const qid = quiz.id;
      const opts = Array.from(quiz.querySelectorAll('.opts li'));
      const unit = quiz.getAttribute('data-unit') || '隨堂測驗';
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
          if (!fromLoad) addWrongItem(qid, `隨堂測驗：${titleText}`, unit, '單元隨堂測驗', qid);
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
  // Past Exam Filters, Self-Rating & Timers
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
          view.querySelectorAll('.pcard, .ledger-item[data-tier]').forEach((card) => {
            if (mode === 'all') {
              card.style.display = '';
            } else if (mode.startsWith('tier:')) {
              card.style.display = card.getAttribute('data-tier') === mode.slice(5) ? '' : 'none';
            } else if (mode.startsWith('unit:')) {
              card.style.display = card.getAttribute('data-unit') === mode.slice(5) ? '' : 'none';
            }
          });
        });
      });
    });

    document.querySelectorAll('.rate').forEach((rate) => {
      const key = rate.getAttribute('data-rate');
      const card = rate.closest('.pcard, .ledger-item');
      const unit = card?.getAttribute('data-unit') || '歷屆';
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
            addWrongItem(key, title, unit, source, card.id || key);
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
  // Multi-Round Mock Exam Grading Engine (Mock 1, 2, 3)
  // =========================================================================
  function initMockExams() {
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
        let total = 0;
        let singlePts = 0, multiPts = 0, fillPts = 0, mixedPts = 0;
        const unitStats = {};

        view.querySelectorAll('.mcard').forEach((card) => {
          const qid = card.id;
          const type = card.getAttribute('data-qtype');
          const ans = card.getAttribute('data-ans');
          const maxPts = parseFloat(card.getAttribute('data-pts')) || 5;
          const unit = card.getAttribute('data-unit') || '綜合';
          const title = card.querySelector('h4')?.textContent?.trim() || qid;
          const resEl = card.querySelector('.mock-res');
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
              msg = `✓ 答對。得 ${earned} / ${maxPts} 分。`;
            } else {
              cls = 'bad';
              msg = `✕ ${picked ? `選填 (${picked})` : '未作答'}，正確答案為 (${ans})。得 0 分。`;
            }
            if (card.getAttribute('data-part') === 'mixed') mixedPts += earned;
            else singlePts += earned;
          } else if (type === 'multi') {
            const expected = ans.split(',').sort();
            const picked = Array.from(card.querySelectorAll('input[type="checkbox"]:checked'))
              .map((el) => el.value).sort();
            if (picked.length === 0) {
              earned = 0;
              cls = 'bad';
              msg = `✕ 未作答。正確答案為 (${expected.join(', ')})，得 0 分。`;
            } else {
              let k = 0;
              for (let opt = 1; opt <= 5; opt++) {
                const s = String(opt);
                if (expected.includes(s) !== picked.includes(s)) k++;
              }
              earned = Math.max(0, maxPts * ((5 - 2 * k) / 5));
              cls = k === 0 ? 'ok' : earned > 0 ? 'mid' : 'bad';
              msg = k === 0
                ? `✓ 全對。得 ${earned} 分。`
                : `△ 錯 ${k} 個選項（選 (${picked.join(',')})，正解 (${expected.join(',')})），依學測計分得 ${earned} / ${maxPts} 分。`;
            }
            multiPts += earned;
          } else if (type === 'fill') {
            const inputs = Array.from(card.querySelectorAll('.fill-input'));
            const vals = inputs.map((inp) => inp.value.trim().replace(/\s+/g, ''));
            const expVals = ans.split('|');
            const ok = expVals.every((e, i) => vals[i] === e);
            if (ok) {
              earned = maxPts;
              cls = 'ok';
              msg = `✓ 全格正確。得 ${earned} 分。`;
            } else {
              cls = 'bad';
              msg = `✕ 填入 [${vals.join(', ')}]，標準答案為 [${expVals.join(', ')}]。得 0 分。`;
            }
            fillPts += earned;
          } else if (type === 'rubric') {
            const checks = Array.from(card.querySelectorAll('.rubric-box input[type="checkbox"]:checked'));
            earned = Math.min(maxPts, checks.reduce((sum, c) => sum + (parseFloat(c.value) || 0), 0));
            cls = earned === maxPts ? 'ok' : earned > 0 ? 'mid' : 'bad';
            msg = `自評得分：${earned} / ${maxPts} 分（可展開下方步驟核對採分點）。`;
            mixedPts += earned;
          }

          total += earned;
          unitStats[unit].earned += earned;
          if (resEl) {
            resEl.className = `mock-res show ${cls}`;
            resEl.textContent = msg;
          }

          if (earned < maxPts) {
            addWrongItem(qid, `${roundLabel}｜${title}`, unit, roundLabel, qid);
          } else {
            removeWrongItem(qid);
          }
        });

        let band = '待加強（先回頭鞏固基本必拿題）';
        if (total >= 80) band = '約 頂標（13–15 級分實力）';
        else if (total >= 65) band = '約 前標（11–12 級分水準）';
        else if (total >= 48) band = '約 均標（8–10 級分門檻）';
        else if (total >= 32) band = '約 後標（5–7 級分，建議主攻 U1/U3/U5 基礎）';

        const barsHtml = Object.entries(unitStats).map(([u, st]) => {
          const pct = st.max ? Math.round((st.earned / st.max) * 100) : 0;
          return `<div class="drow"><span>${escapeHtml(u)}</span><div class="dtrack"><div class="dfill" style="width:${pct}%"></div></div><span>${st.earned}/${st.max}</span></div>`;
        }).join('');

        report.innerHTML = `
          <div class="score-hero">
            <div class="score-big">${total} <small style="font-size:16px;font-weight:400;color:var(--ink2)">/ 100</small></div>
            <div>
              <div><strong>落點評估：</strong>${band}</div>
              <div style="font-size:13.5px;color:var(--ink2)">單選 ${singlePts}/30 ・ 多選 ${multiPts}/30 ・ 選填 ${fillPts}/25 ・ 混合 ${mixedPts}/15</div>
            </div>
          </div>
          <div><strong>各單元得分率診斷（未滿分題目已收錄至個人錯題本）：</strong></div>
          <div class="diag-bars">${barsHtml}</div>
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
        view.querySelectorAll('.fill-input').forEach((el) => { el.value = ''; });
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
  // 7 Editorial-Palette Interactive Canvas Labs (Ink + Accent + Neutrals only)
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
      ink: cs.getPropertyValue('--ink').trim() || '#141413',
      ink2: cs.getPropertyValue('--ink2').trim() || '#5c5850',
      rule: cs.getPropertyValue('--rule').trim() || '#d5d0c5',
      accent: cs.getPropertyValue('--accent').trim() || '#b5382a',
    };
  }

  function drawAxes(env, xMin, xMax, yMin, yMax) {
    const { ctx, w, h, rule, ink2 } = env;
    const toX = (x) => ((x - xMin) / (xMax - xMin)) * w;
    const toY = (y) => h - ((y - yMin) / (yMax - yMin)) * h;

    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = rule;
    ctx.lineWidth = 0.8;
    for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x++) {
      const px = toX(x);
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, h); ctx.stroke();
    }
    for (let y = Math.ceil(yMin); y <= Math.floor(yMax); y++) {
      const py = toY(y);
      ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(w, py); ctx.stroke();
    }
    ctx.strokeStyle = ink2;
    ctx.lineWidth = 1.3;
    if (yMin <= 0 && yMax >= 0) {
      ctx.beginPath(); ctx.moveTo(0, toY(0)); ctx.lineTo(w, toY(0)); ctx.stroke();
    }
    if (xMin <= 0 && xMax >= 0) {
      ctx.beginPath(); ctx.moveTo(toX(0), 0); ctx.lineTo(toX(0), h); ctx.stroke();
    }
    return { toX, toY };
  }

  function drawIsoAxes(env, cx, cy, yHalfSpan) {
    const { ctx, w, h, rule, ink2 } = env;
    const scale = h / (2 * yHalfSpan);
    const xHalfSpan = w / (2 * scale);
    const xMin = cx - xHalfSpan, xMax = cx + xHalfSpan;
    const yMin = cy - yHalfSpan, yMax = cy + yHalfSpan;
    const toX = (x) => w / 2 + (x - cx) * scale;
    const toY = (y) => h / 2 - (y - cy) * scale;

    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = rule;
    ctx.lineWidth = 0.8;
    for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x++) {
      const px = toX(x);
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, h); ctx.stroke();
    }
    for (let y = Math.ceil(yMin); y <= Math.floor(yMax); y++) {
      const py = toY(y);
      ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(w, py); ctx.stroke();
    }
    ctx.strokeStyle = ink2;
    ctx.lineWidth = 1.3;
    if (yMin <= 0 && yMax >= 0) {
      ctx.beginPath(); ctx.moveTo(0, toY(0)); ctx.lineTo(w, toY(0)); ctx.stroke();
    }
    if (xMin <= 0 && xMax >= 0) {
      ctx.beginPath(); ctx.moveTo(toX(0), 0); ctx.lineTo(toX(0), h); ctx.stroke();
    }
    return { toX, toY, scale, xMin, xMax, yMin, yMax };
  }

  const labDrawers = [];

  function setupLabCubic() {
    const lab = document.getElementById('lab-cubic');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const sA = lab.querySelector('[data-k="a"]');
    const sP = lab.querySelector('[data-k="p"]');
    const sH = lab.querySelector('[data-k="h"]');
    const sK = lab.querySelector('[data-k="k"]');
    const out = lab.querySelector('.lab-readout');

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const a = parseFloat(sA.value), p = parseFloat(sP.value);
      const h = parseFloat(sH.value), k = parseFloat(sK.value);
      lab.querySelector('[data-v="a"]').textContent = a.toFixed(1);
      lab.querySelector('[data-v="p"]').textContent = p.toFixed(1);
      lab.querySelector('[data-v="h"]').textContent = h.toFixed(1);
      lab.querySelector('[data-v="k"]').textContent = k.toFixed(1);

      const { ctx, w } = env;
      const { toX, toY, xMin, xMax } = drawIsoAxes(env, 0, 0, 5.5);

      ctx.strokeStyle = env.accent;
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(toX(xMin), toY(p * (xMin - h) + k));
      ctx.lineTo(toX(xMax), toY(p * (xMax - h) + k));
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = env.ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let px = 0; px <= w; px += 2) {
        const x = xMin + (px / w) * (xMax - xMin);
        const y = a * Math.pow(x - h, 3) + p * (x - h) + k;
        const py = toY(y);
        if (px === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      ctx.fillStyle = env.accent;
      ctx.beginPath();
      ctx.arc(toX(h), toY(k), 5, 0, Math.PI * 2);
      ctx.fill();

      const extrema = a * p < 0 ? '有兩極值（a 與 p 異號）' : '全程單調（無極值）';
      out.innerHTML = `對稱中心：<strong>(${h.toFixed(1)}, ${k.toFixed(1)})</strong><br>一次近似線：y = ${p.toFixed(1)}(x − ${h.toFixed(1)}) + ${k.toFixed(1)}<br>特徵：${extrema}`;
    }

    [sA, sP, sH, sK].forEach((el) => el.addEventListener('input', draw));
    lab.querySelectorAll('[data-preset]').forEach((b) => {
      b.addEventListener('click', () => {
        const [a, p, h, k] = b.getAttribute('data-preset').split(',');
        sA.value = a; sP.value = p; sH.value = h; sK.value = k;
        draw();
      });
    });
    labDrawers.push(draw);
  }

  function setupLabExp() {
    const lab = document.getElementById('lab-exp');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const sA = lab.querySelector('[data-k="a"]');
    const out = lab.querySelector('.lab-readout');

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      let a = parseFloat(sA.value);
      if (Math.abs(a - 1) < 0.06) a = a < 1 ? 0.9 : 1.1;
      lab.querySelector('[data-v="a"]').textContent = a.toFixed(2);

      const { ctx, w } = env;
      const { toX, toY, xMin, xMax } = drawIsoAxes(env, 1, 1, 4.2);

      ctx.strokeStyle = env.ink2;
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(toX(xMin), toY(xMin));
      ctx.lineTo(toX(xMax), toY(xMax));
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = env.ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let px = 0; px <= w; px += 2) {
        const x = xMin + (px / w) * (xMax - xMin);
        const y = Math.pow(a, x);
        const py = toY(y);
        if (px === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      ctx.strokeStyle = env.accent;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      let started = false;
      for (let px = 0; px <= w; px += 2) {
        const x = xMin + (px / w) * (xMax - xMin);
        if (x <= 0.02) continue;
        const y = Math.log(x) / Math.log(a);
        const py = toY(y);
        if (!started) { ctx.moveTo(px, py); started = true; }
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      [[0, 1, env.ink], [1, 0, env.accent]].forEach(([x, y, col]) => {
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(toX(x), toY(y), 4.5, 0, Math.PI * 2); ctx.fill();
      });

      const trend = a > 1 ? '嚴格遞增（a > 1）' : '嚴格遞減（0 < a < 1）';
      out.innerHTML = `底數 <strong>a = ${a.toFixed(2)}</strong>（${trend}）<br>炭墨實線 y = aˣ 恆過 (0, 1)；朱紅實線 y = logₐx 恆過 (1, 0)`;
    }

    sA.addEventListener('input', draw);
    lab.querySelectorAll('[data-preset]').forEach((b) => {
      b.addEventListener('click', () => { sA.value = b.getAttribute('data-preset'); draw(); });
    });
    labDrawers.push(draw);
  }

  function setupLabCircle() {
    const lab = document.getElementById('lab-circle');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const sM = lab.querySelector('[data-k="m"]');
    const sC = lab.querySelector('[data-k="c"]');
    const sR = lab.querySelector('[data-k="r"]');
    const out = lab.querySelector('.lab-readout');

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const m = parseFloat(sM.value), c = parseFloat(sC.value), r = parseFloat(sR.value);
      lab.querySelector('[data-v="m"]').textContent = m.toFixed(1);
      lab.querySelector('[data-v="c"]').textContent = c.toFixed(1);
      lab.querySelector('[data-v="r"]').textContent = r.toFixed(1);

      const cx = 1, cy = 1;
      const { ctx } = env;
      const { toX, toY, scale, xMin, xMax } = drawIsoAxes(env, cx, cy, 4.8);

      ctx.strokeStyle = env.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(toX(cx), toY(cy), r * scale, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = env.ink2;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(toX(xMin), toY(m * xMin + c));
      ctx.lineTo(toX(xMax), toY(m * xMax + c));
      ctx.stroke();

      const denom = Math.hypot(m, 1);
      const d = Math.abs(m * cx - cy + c) / denom;
      const tProj = -(m * cx - cy + c) / (m * m + 1);
      const px = cx + m * tProj, py = cy - tProj;

      ctx.strokeStyle = env.accent;
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(toX(cx), toY(cy)); ctx.lineTo(toX(px), toY(py)); ctx.stroke();
      ctx.setLineDash([]);

      if (d > 0.25) {
        const ux = 1 / denom, uy = m / denom;
        const nx = -m / denom, ny = 1 / denom;
        const sgn = ((cx - px) * nx + (cy - py) * ny) >= 0 ? 1 : -1;
        const sz = 0.28;
        ctx.strokeStyle = env.accent;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(toX(px + ux * sz), toY(py + uy * sz));
        ctx.lineTo(toX(px + ux * sz + nx * sgn * sz), toY(py + uy * sz + ny * sgn * sz));
        ctx.lineTo(toX(px + nx * sgn * sz), toY(py + ny * sgn * sz));
        ctx.stroke();
      }

      ctx.fillStyle = env.ink;
      ctx.beginPath(); ctx.arc(toX(cx), toY(cy), 4, 0, Math.PI * 2); ctx.fill();

      let rel = '相離（0 交點）';
      let chord = '0';
      if (Math.abs(d - r) < 0.08) {
        rel = '相切（1 交點）';
        chord = '0（切點）';
        ctx.fillStyle = env.accent;
        ctx.beginPath(); ctx.arc(toX(px), toY(py), 4.5, 0, Math.PI * 2); ctx.fill();
      } else if (d < r) {
        rel = '相交（2 交點）';
        const half = Math.sqrt(Math.max(0, r * r - d * d));
        chord = (2 * half).toFixed(2);
        const ux = 1 / denom, uy = m / denom;
        [[px + ux * half, py + uy * half], [px - ux * half, py - uy * half]].forEach(([ix, iy]) => {
          ctx.fillStyle = env.accent;
          ctx.beginPath(); ctx.arc(toX(ix), toY(iy), 4.5, 0, Math.PI * 2); ctx.fill();
        });
      }

      out.innerHTML = `圓心 O(1, 1)，半徑 r = ${r.toFixed(1)}<br>圓心距 <strong>d = ${d.toFixed(2)}</strong>（朱紅虛線）<br>關係：<strong>${rel}</strong>，弦長 2√(r²−d²) = <strong>${chord}</strong>`;
    }

    [sM, sC, sR].forEach((el) => el.addEventListener('input', draw));
    labDrawers.push(draw);
  }

  function setupLabTrig() {
    const lab = document.getElementById('lab-trig');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const sA = lab.querySelector('[data-k="a"]');
    const sB = lab.querySelector('[data-k="b"]');
    const out = lab.querySelector('.lab-readout');

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const a = parseFloat(sA.value), b = parseFloat(sB.value);
      lab.querySelector('[data-v="a"]').textContent = a.toFixed(1);
      lab.querySelector('[data-v="b"]').textContent = b.toFixed(1);

      const { ctx, w } = env;
      const { toX, toY } = drawAxes(env, 0, 2 * Math.PI, -5, 5);

      const plotFn = (fn, color, width, dash = []) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.setLineDash(dash);
        ctx.beginPath();
        for (let px = 0; px <= w; px += 2) {
          const x = (px / w) * 2 * Math.PI;
          const py = toY(fn(x));
          if (px === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      };

      plotFn((x) => a * Math.sin(x), env.ink2, 1.3, [4, 4]);
      plotFn((x) => b * Math.cos(x), env.rule, 1.4, [2, 3]);
      plotFn((x) => a * Math.sin(x) + b * Math.cos(x), env.accent, 2.6);

      const R = Math.hypot(a, b);
      const phiDeg = (Math.atan2(b, a) * 180) / Math.PI;
      out.innerHTML = `疊合振幅 <strong>R = √(a²+b²) = ${R.toFixed(2)}</strong><br>最大值 ${R.toFixed(2)}，最小值 −${R.toFixed(2)}<br>相角 φ ≈ ${phiDeg.toFixed(1)}°（朱紅線為合成波）`;
    }

    [sA, sB].forEach((el) => el.addEventListener('input', draw));
    lab.querySelectorAll('[data-preset]').forEach((b) => {
      b.addEventListener('click', () => {
        const [a, bval] = b.getAttribute('data-preset').split(',');
        sA.value = a; sB.value = bval; draw();
      });
    });
    labDrawers.push(draw);
  }

  function setupLabSpace3d() {
    const lab = document.getElementById('lab-space3d');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const sYaw = lab.querySelector('[data-k="yaw"]');
    const sPitch = lab.querySelector('[data-k="pitch"]');
    const sPz = lab.querySelector('[data-k="pz"]');
    const out = lab.querySelector('.lab-readout');

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const yaw = (parseFloat(sYaw.value) * Math.PI) / 180;
      const pitch = (parseFloat(sPitch.value) * Math.PI) / 180;
      const pz = parseFloat(sPz.value);
      lab.querySelector('[data-v="yaw"]').textContent = sYaw.value + '°';
      lab.querySelector('[data-v="pitch"]').textContent = sPitch.value + '°';
      lab.querySelector('[data-v="pz"]').textContent = pz.toFixed(1);

      const { ctx, w, h } = env;
      ctx.clearRect(0, 0, w, h);

      const A = [0, 0, 0];
      const AB = [3, 0, 0];
      const AD = [0.8, 2.4, 0];
      const AP = [0.7, 0.8, pz];
      const add = (u, v) => [u[0] + v[0], u[1] + v[1], u[2] + v[2]];

      const B = add(A, AB), D = add(A, AD), C = add(B, AD);
      const P = add(A, AP), Q = add(B, AP), S = add(D, AP), R = add(C, AP);

      const proj = ([x, y, z]) => {
        const cx = x - 1.5, cy = y - 1.2, cz = z - pz / 2;
        const x1 = cx * Math.cos(yaw) - cy * Math.sin(yaw);
        const y1 = cx * Math.sin(yaw) + cy * Math.cos(yaw);
        const z2 = cz * Math.cos(pitch) - y1 * Math.sin(pitch);
        const scale = 42;
        return [w / 2 + x1 * scale, h / 2 - z2 * scale];
      };

      const pts = { A, B, C, D, P, Q, R, S };
      const p2 = {};
      Object.entries(pts).forEach(([k, v]) => { p2[k] = proj(v); });

      const edges = [
        ['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'],
        ['P', 'Q'], ['Q', 'R'], ['R', 'S'], ['S', 'P'],
        ['A', 'P'], ['B', 'Q'], ['C', 'R'], ['D', 'S']
      ];
      ctx.strokeStyle = env.ink2;
      ctx.lineWidth = 1.4;
      edges.forEach(([u, v]) => {
        ctx.beginPath(); ctx.moveTo(...p2[u]); ctx.lineTo(...p2[v]); ctx.stroke();
      });

      const drawVec = (from, to, color, label) => {
        ctx.strokeStyle = color; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(...from); ctx.lineTo(...to); ctx.stroke();
        ctx.fillStyle = color; ctx.font = 'bold 12px sans-serif';
        ctx.fillText(label, to[0] + 4, to[1] - 4);
      };
      drawVec(p2.A, p2.B, env.ink, 'AB');
      drawVec(p2.A, p2.D, env.ink, 'AD');
      drawVec(p2.A, p2.P, env.ink2, 'AP');
      drawVec(p2.A, proj([0, 0, 2.5]), env.accent, 'n = AB×AD');

      const baseArea = Math.abs(AB[0] * AD[1] - AB[1] * AD[0]);
      const vol = baseArea * Math.abs(pz);
      out.innerHTML = `底面積 |AB×AD| = <strong>${baseArea.toFixed(2)}</strong><br>高度（AP 投影）= <strong>${Math.abs(pz).toFixed(1)}</strong><br>平行六面體體積 = <strong>${vol.toFixed(2)}</strong>`;
    }

    let dragging = false, lx = 0, ly = 0;
    canvas.addEventListener('pointerdown', (e) => { dragging = true; lx = e.clientX; ly = e.clientY; });
    window.addEventListener('pointerup', () => { dragging = false; });
    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      sYaw.value = String((parseFloat(sYaw.value) + (e.clientX - lx) * 0.6));
      sPitch.value = String(Math.max(-80, Math.min(80, parseFloat(sPitch.value) + (e.clientY - ly) * 0.5)));
      lx = e.clientX; ly = e.clientY;
      draw();
    });

    [sYaw, sPitch, sPz].forEach((el) => el.addEventListener('input', draw));
    labDrawers.push(draw);
  }

  function setupLabMatrix() {
    const lab = document.getElementById('lab-matrix');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const sA = lab.querySelector('[data-k="a"]');
    const sB = lab.querySelector('[data-k="b"]');
    const sC = lab.querySelector('[data-k="c"]');
    const sD = lab.querySelector('[data-k="d"]');
    const out = lab.querySelector('.lab-readout');

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const a = parseFloat(sA.value), b = parseFloat(sB.value);
      const c = parseFloat(sC.value), d = parseFloat(sD.value);
      lab.querySelector('[data-v="a"]').textContent = a.toFixed(1);
      lab.querySelector('[data-v="b"]').textContent = b.toFixed(1);
      lab.querySelector('[data-v="c"]').textContent = c.toFixed(1);
      lab.querySelector('[data-v="d"]').textContent = d.toFixed(1);

      const { ctx } = env;
      const { toX, toY } = drawIsoAxes(env, 0, 0, 3.6);

      const unitPts = [[0, 0], [1, 0], [1, 1], [0, 1]];
      ctx.strokeStyle = env.ink2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      unitPts.forEach(([x, y], i) => {
        if (i === 0) ctx.moveTo(toX(x), toY(y)); else ctx.lineTo(toX(x), toY(y));
      });
      ctx.closePath(); ctx.stroke();
      ctx.setLineDash([]);

      const transPts = unitPts.map(([x, y]) => [a * x + b * y, c * x + d * y]);
      const det = a * d - b * c;
      ctx.fillStyle = det >= 0 ? 'rgba(20, 20, 19, 0.08)' : 'rgba(181, 56, 42, 0.14)';
      ctx.strokeStyle = det >= 0 ? env.ink : env.accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      transPts.forEach(([x, y], i) => {
        if (i === 0) ctx.moveTo(toX(x), toY(y)); else ctx.lineTo(toX(x), toY(y));
      });
      ctx.closePath(); ctx.fill(); ctx.stroke();

      ctx.fillStyle = env.ink;
      ctx.beginPath(); ctx.arc(toX(a), toY(c), 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = env.accent;
      ctx.beginPath(); ctx.arc(toX(b), toY(d), 4.5, 0, Math.PI * 2); ctx.fill();

      out.innerHTML = `行列式 <strong>det(A) = ${det.toFixed(2)}</strong><br>面積倍率 |det(A)| = <strong>${Math.abs(det).toFixed(2)}</strong><br>定向：${det > 0 ? '保持順逆向' : det < 0 ? '鏡射翻轉（負號）' : '退化不可逆'}`;
    }

    [sA, sB, sC, sD].forEach((el) => el.addEventListener('input', draw));
    lab.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [a, b, c, d] = btn.getAttribute('data-preset').split(',');
        sA.value = a; sB.value = b; sC.value = c; sD.value = d; draw();
      });
    });
    labDrawers.push(draw);
  }

  function setupLabStats() {
    const lab = document.getElementById('lab-stats');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const out = lab.querySelector('.lab-readout');
    let points = [[1, 2], [2, 3], [3, 4], [4, 4.5], [5, 6], [6, 6.5]];

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const { ctx } = env;
      const { toX, toY } = drawAxes(env, 0, 10, 0, 10);

      const n = points.length;
      const mx = points.reduce((s, p) => s + p[0], 0) / n;
      const my = points.reduce((s, p) => s + p[1], 0) / n;
      let sxx = 0, syy = 0, sxy = 0;
      points.forEach(([x, y]) => {
        sxx += (x - mx) ** 2;
        syy += (y - my) ** 2;
        sxy += (x - mx) * (y - my);
      });
      const sx = Math.sqrt(sxx / n), sy = Math.sqrt(syy / n);
      const r = sx > 0 && sy > 0 ? sxy / Math.sqrt(sxx * syy) : 0;
      const slope = sxx > 0 ? sxy / sxx : 0;
      const intercept = my - slope * mx;

      ctx.strokeStyle = env.accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(toX(0), toY(intercept));
      ctx.lineTo(toX(10), toY(slope * 10 + intercept));
      ctx.stroke();

      ctx.fillStyle = env.accent;
      ctx.beginPath(); ctx.arc(toX(mx), toY(my), 5.5, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = env.ink;
      points.forEach(([x, y]) => {
        ctx.beginPath(); ctx.arc(toX(x), toY(y), 4, 0, Math.PI * 2); ctx.fill();
      });

      out.innerHTML = `樣本數 n = ${n}（點擊畫布新增點）<br>平均點 (μₓ, μᵧ) = <strong>(${mx.toFixed(2)}, ${my.toFixed(2)})</strong><br>相關係數 <strong>r = ${r.toFixed(3)}</strong><br>回歸直線：<strong>y = ${slope.toFixed(2)}x ${intercept >= 0 ? '+' : '−'} ${Math.abs(intercept).toFixed(2)}</strong>`;
    }

    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 10;
      const y = (1 - (e.clientY - rect.top) / rect.height) * 10;
      points.push([Math.max(0.2, Math.min(9.8, x)), Math.max(0.2, Math.min(9.8, y))]);
      draw();
    });

    lab.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-preset');
        if (mode === 'pos') points = [[1, 2], [2, 3], [3, 4], [4, 4.5], [5, 6], [6, 6.5]];
        else if (mode === 'neg') points = [[1, 8.5], [2.5, 7], [4, 5.5], [5.5, 4.2], [7, 2.5], [8.5, 1.5]];
        else if (mode === 'outlier') points = [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [9, 1.5]];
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
      a.download = 'gsat-matha-progress.json';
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

    setupLabCubic();
    setupLabExp();
    setupLabCircle();
    setupLabTrig();
    setupLabSpace3d();
    setupLabMatrix();
    setupLabStats();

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
    } else {
      requestAnimationFrame(redrawAllLabs);
    }
  });
})();
