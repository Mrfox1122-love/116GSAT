(() => {
  'use strict';

  const STORE_KEY = 'gsat_mathb_v1';
  const TRACK_VIEWS = [
    'u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7',
    'cheat', 'exam115', 'exam114', 'exam113', 'exam112', 'mock1', 'mock2', 'mock3'
  ];

  const VIEW_ORDER = [
    'home', 'u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7',
    'cheat', 'exam115', 'exam114', 'exam113', 'exam112', 'mock1', 'mock2', 'mock3', 'wrongbook'
  ];

  const VIEW_LABELS = {
    home: '總覽',
    u1: '01 實數、多項式與數列',
    u2: '02 指對數與成長模型',
    u3: '03 直線、圓與平面向量',
    u4: '04 三角、弧度與週期模型',
    u5: '05 空間概念、球面與透視',
    u6: '06 圓錐曲線與矩陣',
    u7: '07 排組、機率與統計',
    cheat: '考前急救箱',
    exam115: '115 真題',
    exam114: '114 真題',
    exam113: '113 真題',
    exam112: '112 真題',
    mock1: '模擬第一回',
    mock2: '模擬第二回',
    mock3: '模擬第三回',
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
          leftHtml = `<span style="color:var(--ink3);font-size:13px">學測數學 B 編輯式離線複習全書</span>`;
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
  // Multi-Round Mock Exam Grading Engine (數B: 單選35 + 多選25 + 選填25 + 混合15)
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

        let band = '待加強（先回頭鞏固單選基本題與列聯表）';
        if (total >= 82) band = '參考落點：約 頂標實力（建議維持穩定度並檢查非選推導）';
        else if (total >= 65) band = '參考落點：約 前標水準（多選謹慎下筆即可穩健衝高）';
        else if (total >= 48) band = '參考落點：約 均標門檻（優先修補選填與基礎模型題）';
        else if (total >= 32) band = '參考落點：約 後標區間（主攻 U1/U2/U3/U7 固定基本題）';

        const barsHtml = Object.entries(unitStats).map(([u, st]) => {
          const pct = st.max ? Math.round((st.earned / st.max) * 100) : 0;
          return `<div class="drow"><span>${escapeHtml(u)}</span><div class="dtrack"><div class="dfill" style="width:${pct}%"></div></div><span>${st.earned}/${st.max}</span></div>`;
        }).join('');

        report.innerHTML = `
          <div class="score-hero">
            <div class="score-big">${total} <small style="font-size:16px;font-weight:400;color:var(--ink2)">/ 100</small></div>
            <div>
              <div><strong>${band}</strong></div>
              <div style="font-size:13.5px;color:var(--ink2)">單選 ${singlePts}/35 ・ 多選 ${multiPts}/25 ・ 選填 ${fillPts}/25 ・ 混合 ${mixedPts}/15</div>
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
  // 7 Math B Editorial-Palette Interactive Canvas Labs (Strict 1:1 Isotropic)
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

  // Lab 1: 三次函數對稱中心與一次近似線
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

  // Lab 2: 指數與自然對數對稱＋連續複利比較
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

      const isEuler = Math.abs(a - Math.E) < 0.04;
      const trend = isEuler ? '自然底數 e ≈ 2.72（反函數為 ln x）' : a > 1 ? '嚴格遞增（a > 1）' : '嚴格遞減（0 < a < 1）';
      out.innerHTML = `底數 <strong>a = ${a.toFixed(2)}</strong>（${trend}）<br>炭墨實線 y = aˣ 恆過 (0, 1)；朱紅實線 y = logₐx 恆過 (1, 0)`;
    }

    sA.addEventListener('input', draw);
    lab.querySelectorAll('[data-preset]').forEach((b) => {
      b.addEventListener('click', () => { sA.value = b.getAttribute('data-preset'); draw(); });
    });
    labDrawers.push(draw);
  }

  // Lab 3: 圓心距 d vs 半徑 r 互動實驗室 (等比 1:1)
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

  // Lab 4: 數B 週期性正弦模型 y = a sin(2π/T · x + φ) + k
  function setupLabTrig() {
    const lab = document.getElementById('lab-trig');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const sA = lab.querySelector('[data-k="a"]');
    const sT = lab.querySelector('[data-k="t"]');
    const sP = lab.querySelector('[data-k="p"]');
    const sK = lab.querySelector('[data-k="k"]');
    const out = lab.querySelector('.lab-readout');

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const a = parseFloat(sA.value), T = parseFloat(sT.value);
      const phiPi = parseFloat(sP.value), k = parseFloat(sK.value);
      lab.querySelector('[data-v="a"]').textContent = a.toFixed(1);
      lab.querySelector('[data-v="t"]').textContent = T.toFixed(1);
      lab.querySelector('[data-v="p"]').textContent = phiPi.toFixed(2) + 'π';
      lab.querySelector('[data-v="k"]').textContent = k.toFixed(1);

      const { ctx, w } = env;
      const { toX, toY } = drawAxes(env, 0, 12, -5, 10);

      // Baseline y = k
      ctx.strokeStyle = env.ink2;
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(toX(0), toY(k)); ctx.lineTo(toX(12), toY(k)); ctx.stroke();
      ctx.setLineDash([]);

      // Period marker
      if (T <= 12) {
        ctx.strokeStyle = env.rule;
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(toX(T), toY(-5)); ctx.lineTo(toX(T), toY(10)); ctx.stroke();
      }

      // Sine wave
      ctx.strokeStyle = env.accent;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let px = 0; px <= w; px += 2) {
        const x = (px / w) * 12;
        const y = a * Math.sin(((2 * Math.PI) / T) * x + phiPi * Math.PI) + k;
        const py = toY(y);
        if (px === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      const ymax = k + Math.abs(a), ymin = k - Math.abs(a);
      out.innerHTML = `週期 <strong>T = ${T.toFixed(1)}</strong>，角頻率 b = 2π / ${T.toFixed(1)}<br>範圍：最小值 <strong>${ymin.toFixed(1)}</strong> ～ 最大值 <strong>${ymax.toFixed(1)}</strong><br>平衡中心線：y = ${k.toFixed(1)}`;
    }

    [sA, sT, sP, sK].forEach((el) => el.addEventListener('input', draw));
    lab.querySelectorAll('[data-preset]').forEach((b) => {
      b.addEventListener('click', () => {
        const [a, t, p, k] = b.getAttribute('data-preset').split(',');
        sA.value = a; sT.value = t; sP.value = p; sK.value = k; draw();
      });
    });
    labDrawers.push(draw);
  }

  // Lab 5: 3D 球面地球儀（緯圓半徑 R cos φ vs 大圓最短路徑）
  function setupLabGlobe() {
    const lab = document.getElementById('lab-globe');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const sPhi = lab.querySelector('[data-k="phi"]');
    const sLam = lab.querySelector('[data-k="lam"]');
    const sYaw = lab.querySelector('[data-k="yaw"]');
    const out = lab.querySelector('.lab-readout');

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const phiDeg = parseFloat(sPhi.value);
      const lamDeg = parseFloat(sLam.value);
      const yawDeg = parseFloat(sYaw.value);
      lab.querySelector('[data-v="phi"]').textContent = phiDeg + '°';
      lab.querySelector('[data-v="lam"]').textContent = lamDeg + '°';
      lab.querySelector('[data-v="yaw"]').textContent = yawDeg + '°';

      const phi = (phiDeg * Math.PI) / 180;
      const lam = (lamDeg * Math.PI) / 180;
      const yaw = (yawDeg * Math.PI) / 180;
      const pitch = 0.42;

      const { ctx, w, h } = env;
      ctx.clearRect(0, 0, w, h);
      const scale = Math.min(w, h) * 0.39; // 嚴格等比例 1:1
      const ox = w / 2, oy = h / 2;

      const rot = ([x, y, z]) => {
        const x1 = x * Math.cos(yaw) - y * Math.sin(yaw);
        const y1 = x * Math.sin(yaw) + y * Math.cos(yaw);
        const y2 = y1 * Math.cos(pitch) - z * Math.sin(pitch);
        const z2 = y1 * Math.sin(pitch) + z * Math.cos(pitch);
        return [ox + x1 * scale, oy - z2 * scale, y2];
      };

      // Sphere outer outline (1:1 circle)
      ctx.strokeStyle = env.ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(ox, oy, scale, 0, Math.PI * 2);
      ctx.stroke();

      // Axis N-S
      const pN = rot([0, 0, 1]), pS = rot([0, 0, -1]), pO = [ox, oy];
      ctx.strokeStyle = env.rule;
      ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(pN[0], pN[1]); ctx.lineTo(pS[0], pS[1]); ctx.stroke();
      ctx.setLineDash([]);

      // Equator circle
      const drawCurve = (pts, col, lw, dash = []) => {
        ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.setLineDash(dash);
        ctx.beginPath();
        pts.forEach((p, i) => {
          const [sx, sy] = rot(p);
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        });
        ctx.stroke();
        ctx.setLineDash([]);
      };

      const eqPts = [];
      for (let t = 0; t <= 64; t++) {
        const a = (t / 64) * Math.PI * 2;
        eqPts.push([Math.cos(a), Math.sin(a), 0]);
      }
      drawCurve(eqPts, env.rule, 1.2);

      // Latitude circle at phi
      const latPts = [];
      const rLat = Math.cos(phi), zLat = Math.sin(phi);
      for (let t = 0; t <= 64; t++) {
        const a = (t / 64) * Math.PI * 2;
        latPts.push([rLat * Math.cos(a), rLat * Math.sin(a), zLat]);
      }
      drawCurve(latPts, env.ink2, 1.3, [4, 3]);

      // Points A(phi, 0) & B(phi, lam)
      const ptA = [rLat, 0, zLat];
      const ptB = [rLat * Math.cos(lam), rLat * Math.sin(lam), zLat];

      // Meridians from N to A and N to B
      const merA = [], merB = [];
      for (let t = 0; t <= 24; t++) {
        const p = (Math.PI / 2) - (t / 24) * (Math.PI / 2 - phi);
        merA.push([Math.cos(p), 0, Math.sin(p)]);
        merB.push([Math.cos(p) * Math.cos(lam), Math.cos(p) * Math.sin(lam), Math.sin(p)]);
      }
      drawCurve(merA, env.ink, 1.3);
      drawCurve(merB, env.ink, 1.3);

      // Parallel arc along latitude from A to B
      const parAB = [];
      for (let t = 0; t <= 32; t++) {
        const a = (t / 32) * lam;
        parAB.push([rLat * Math.cos(a), rLat * Math.sin(a), zLat]);
      }
      drawCurve(parAB, env.ink, 1.9, [5, 3]);

      // True Great-Circle arc from A to B (Slerp)
      const dotAB = ptA[0] * ptB[0] + ptA[1] * ptB[1] + ptA[2] * ptB[2];
      const theta = Math.acos(Math.max(-1, Math.min(1, dotAB)));
      const gcPts = [];
      if (theta > 1e-4) {
        for (let t = 0; t <= 36; t++) {
          const u = t / 36;
          if (Math.abs(Math.PI - theta) < 1e-3) {
            const a = (Math.PI / 2 - phi) * (1 - 2 * u);
            gcPts.push([Math.cos(a) * (u <= 0.5 ? 1 : Math.cos(lam)), Math.cos(a) * (u <= 0.5 ? 0 : Math.sin(lam)), Math.sin(a)]);
          } else {
            const w1 = Math.sin((1 - u) * theta) / Math.sin(theta);
            const w2 = Math.sin(u * theta) / Math.sin(theta);
            gcPts.push([w1 * ptA[0] + w2 * ptB[0], w1 * ptA[1] + w2 * ptB[1], w1 * ptA[2] + w2 * ptB[2]]);
          }
        }
        drawCurve(gcPts, env.accent, 2.7);
      }

      // Draw vertices & labels
      const sA = rot(ptA), sB = rot(ptB);
      [[pO, 'O', env.ink2], [pN, 'N', env.ink], [sA, 'A', env.accent], [sB, 'B', env.accent]].forEach(([p, lbl, col]) => {
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(p[0], p[1], 4, 0, Math.PI * 2); ctx.fill();
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText(lbl, p[0] + 6, p[1] - 5);
      });

      const parArc = rLat * lam;
      const gcArc = theta;
      const thetaDeg = (theta * 180) / Math.PI;
      out.innerHTML = `北緯 ${phiDeg}° 緯圓半徑 r = R cos${phiDeg}° = <strong>${rLat.toFixed(3)}R</strong><br>沿緯線路徑長（虛線）：<strong>${parArc.toFixed(3)}R</strong><br>大圓最短劣弧（朱紅）：圓心角 <strong>${thetaDeg.toFixed(1)}°</strong>，弧長 <strong>${gcArc.toFixed(3)}R</strong>`;
    }

    let dragging = false, lx = 0;
    canvas.addEventListener('pointerdown', (e) => { dragging = true; lx = e.clientX; });
    window.addEventListener('pointerup', () => { dragging = false; });
    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      sYaw.value = String(Math.max(-180, Math.min(180, parseFloat(sYaw.value) + (e.clientX - lx) * 0.7)));
      lx = e.clientX;
      draw();
    });

    [sPhi, sLam, sYaw].forEach((el) => el.addEventListener('input', draw));
    lab.querySelectorAll('[data-preset]').forEach((b) => {
      b.addEventListener('click', () => {
        const [phi, lam] = b.getAttribute('data-preset').split(',');
        sPhi.value = phi; sLam.value = lam; draw();
      });
    });
    labDrawers.push(draw);
  }

  // Lab 6: 直圓錐面截痕模擬器 (左半等比側面剖視 + 右半等比截平面實線軌跡)
  function setupLabConic() {
    const lab = document.getElementById('lab-conic');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const sAlpha = lab.querySelector('[data-k="alpha"]');
    const sBeta = lab.querySelector('[data-k="beta"]');
    const out = lab.querySelector('.lab-readout');

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const alphaDeg = parseFloat(sAlpha.value);
      const betaDeg = parseFloat(sBeta.value);
      lab.querySelector('[data-v="alpha"]').textContent = alphaDeg + '°';
      lab.querySelector('[data-v="beta"]').textContent = betaDeg + '°';

      const alpha = (alphaDeg * Math.PI) / 180;
      const beta = (betaDeg * Math.PI) / 180;
      const { ctx, w, h } = env;
      ctx.clearRect(0, 0, w, h);

      // Divider
      const mid = w * 0.45;
      ctx.strokeStyle = env.rule;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(mid, 12); ctx.lineTo(mid, h - 12); ctx.stroke();

      // Left Panel: 1:1 Isotropic Cross-Section of Double Cone + Cutting Plane
      const lcx = mid * 0.5, lcy = h * 0.5;
      const scaleL = Math.min(mid, h) / 7.2;
      const toLX = (x) => lcx + x * scaleL;
      const toLY = (z) => lcy - z * scaleL;

      // Axis
      ctx.strokeStyle = env.rule;
      ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(toLX(0), toLY(-3.2)); ctx.lineTo(toLX(0), toLY(3.2)); ctx.stroke();
      ctx.setLineDash([]);

      // Cone generators z = ± x / tan(alpha)
      const zH = 2.8, xW = zH * Math.tan(alpha);
      ctx.strokeStyle = env.ink;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(toLX(-xW), toLY(zH)); ctx.lineTo(toLX(xW), toLY(-zH));
      ctx.moveTo(toLX(xW), toLY(zH)); ctx.lineTo(toLX(-xW), toLY(-zH));
      ctx.stroke();

      // Cutting plane passing through (0, z0=1.2) with angle beta from vertical z-axis
      const z0 = 1.2;
      const dirX = Math.sin(beta), dirZ = Math.cos(beta);
      ctx.strokeStyle = env.accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(toLX(-3.2 * dirX), toLY(z0 - 3.2 * dirZ));
      ctx.lineTo(toLX(3.2 * dirX), toLY(z0 + 3.2 * dirZ));
      ctx.stroke();

      ctx.fillStyle = env.ink2;
      ctx.font = 'bold 11.5px sans-serif';
      ctx.fillText('剖面圖（等比例）', 12, 18);

      // Right Panel: Exact True-Shape Conic Trace (1:1 isotropic on plane (u, v))
      const rcx = mid + (w - mid) * 0.5, rcy = h * 0.5;
      const scaleR = Math.min(w - mid, h) / 7.5;
      const toRX = (u) => rcx + u * scaleR;
      const toRY = (v) => rcy - v * scaleR;

      ctx.strokeStyle = env.rule;
      ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.moveTo(mid + 12, rcy); ctx.lineTo(w - 12, rcy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(rcx, 16); ctx.lineTo(rcx, h - 16); ctx.stroke();

      ctx.fillStyle = env.ink2;
      ctx.fillText('截痕真實形狀', mid + 14, 18);

      const tanA2 = Math.tan(alpha) ** 2;
      const cosB = Math.cos(beta), sinB = Math.sin(beta);
      const uMin = -4.2, uMax = 4.2, steps = 320;
      const v2At = (u) => {
        const z = z0 + u * cosB;
        return z * z * tanA2 - (u * sinB) ** 2;
      };
      const findZero = (u1, u2) => {
        let lo = u1, hi = u2, fLo = v2At(lo);
        for (let k = 0; k < 18; k++) {
          const midU = 0.5 * (lo + hi);
          if (v2At(midU) * fLo <= 0) hi = midU;
          else { lo = midU; fLo = v2At(lo); }
        }
        return 0.5 * (lo + hi);
      };

      // Collect contiguous intervals where v2At(u) >= 0 with exact root closure
      const intervals = [];
      let curUs = null;
      let startZero = false;
      let prevU = uMin, prevV2 = v2At(uMin);
      if (prevV2 >= 0) curUs = [uMin];

      for (let i = 1; i <= steps; i++) {
        const u = uMin + (i / steps) * (uMax - uMin);
        const v2 = v2At(u);
        if (prevV2 < 0 && v2 >= 0) {
          const u0 = findZero(prevU, u);
          startZero = true;
          curUs = [u0];
          [0.15, 0.3, 0.5, 0.75].forEach((s) => curUs.push(u0 + s * s * (u - u0)));
          curUs.push(u);
        } else if (prevV2 >= 0 && v2 < 0) {
          const u0 = findZero(prevU, u);
          [0.75, 0.5, 0.3, 0.15].forEach((s) => curUs.push(u0 + s * s * (prevU - u0)));
          curUs.push(u0);
          intervals.push({ us: curUs, startZero, endZero: true });
          curUs = null;
          startZero = false;
        } else if (v2 >= 0) {
          curUs.push(u);
        }
        prevU = u;
        prevV2 = v2;
      }
      if (curUs && curUs.length > 1) {
        intervals.push({ us: curUs, startZero, endZero: false });
      }

      ctx.save();
      ctx.beginPath();
      ctx.rect(mid + 1, 1, w - mid - 2, h - 2);
      ctx.clip();
      ctx.strokeStyle = env.accent;
      ctx.lineWidth = 2.4;

      const strokePts = (pts, close) => {
        if (pts.length < 2) return;
        ctx.beginPath();
        pts.forEach(([x, y], idx) => {
          if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        if (close) ctx.closePath();
        ctx.stroke();
      };

      intervals.forEach(({ us, startZero: sZ, endZero: eZ }) => {
        const pos = [], neg = [];
        us.forEach((u, idx) => {
          const v = (idx === 0 && sZ) || (idx === us.length - 1 && eZ) ? 0 : Math.sqrt(Math.max(0, v2At(u)));
          pos.push([toRX(u), toRY(v)]);
          neg.push([toRX(u), toRY(-v)]);
        });
        if (sZ && eZ) {
          strokePts([...pos, ...neg.slice(1, -1).reverse()], true);
        } else if (sZ) {
          strokePts([...neg.slice(1).reverse(), ...pos], false);
        } else if (eZ) {
          strokePts([...pos, ...neg.slice(0, -1).reverse()], false);
        } else {
          strokePts(pos, false);
          strokePts(neg, false);
        }
      });
      ctx.restore();

      let name = '橢圓（長短軸不相等）';
      let ruleTxt = '截平面與軸線交角 β > 半頂角 α（且 β ≠ 90°）';
      if (Math.abs(betaDeg - 90) < 0.5) {
        name = '正圓';
        ruleTxt = '截平面完全垂直於軸線（β = 90°）';
      } else if (Math.abs(betaDeg - alphaDeg) < 1.2) {
        name = '拋物線';
        ruleTxt = '截平面平行於單側母線（β = α）';
      } else if (betaDeg < alphaDeg) {
        name = '雙曲線（兩支）';
        ruleTxt = '截平面同時切過上下兩側錐面（β < α）';
      }
      out.innerHTML = `半頂角 α = ${alphaDeg}°，平面夾角 β = ${betaDeg}°<br>截痕類型：<strong>${name}</strong><br>判別依據：${ruleTxt}`;
    }

    [sAlpha, sBeta].forEach((el) => el.addEventListener('input', draw));
    lab.querySelectorAll('[data-preset]').forEach((b) => {
      b.addEventListener('click', () => {
        const [a, bval] = b.getAttribute('data-preset').split(',');
        sAlpha.value = a; sBeta.value = bval; draw();
      });
    });
    labDrawers.push(draw);
  }

  // Lab 7: 統計散佈圖與迴歸直線實驗室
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
      a.download = 'gsat-mathb-progress.json';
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
    setupLabGlobe();
    setupLabConic();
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
