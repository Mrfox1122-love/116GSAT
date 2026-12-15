(() => {
  'use strict';

  const STORE_KEY = 'gsat_science_v1';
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
    u1: '01 力學與熱能', u2: '02 電磁波與原子核',
    u3: '03 計量與週期表', u4: '04 酸鹼電化與有機',
    u5: '05 細胞生理生態', u6: '06 遺傳分生與演化',
    u7: '07 天文與地質板塊', u8: '08 大氣海洋永續',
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
          leftHtml = `<span style="color:var(--ink3);font-size:13px">學測自然科 編輯式離線複習全書</span>`;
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
      subj: subj || '自然',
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
      const subj = quiz.getAttribute('data-subj') || '自然';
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
  // Past Exam Filters, Self-Rating & Timers (110 min = 6600s)
  // =========================================================================
  function initTimers() {
    document.querySelectorAll('.exambar').forEach((bar) => {
      const clock = bar.querySelector('[data-timer]');
      const btnCtl = bar.querySelector('[data-tctl]');
      const btnRst = bar.querySelector('[data-trst]');
      if (!clock || !btnCtl || !btnRst) return;

      const totalSec = parseInt(clock.getAttribute('data-timer'), 10) || 6600;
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
            } else if (mode.startsWith('subj:')) {
              card.style.display = card.getAttribute('data-subj') === mode.slice(5) ? '' : 'none';
            } else if (mode.startsWith('unit:')) {
              card.style.display = card.getAttribute('data-unit') === mode.slice(5) ? '' : 'none';
            }
          });
          view.querySelectorAll('.passage-box').forEach((box) => {
            box.style.display = mode === 'all' ? '' : 'none';
          });
        });
      });
    });

    document.querySelectorAll('.rate').forEach((rate) => {
      const key = rate.getAttribute('data-rate');
      const card = rate.closest('.pcard, .ledger-item');
      const unit = card?.getAttribute('data-unit') || '歷屆';
      const subj = card?.getAttribute('data-subj') || '自然';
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
  // Multi-Round Mock Exam Grading Engine (128 pts: Part 1 = 72, Part 2 = 56)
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
        let part1Pts = 0, mixedChoicePts = 0, mixedRubricPts = 0;
        let maxTotal = 0, maxPart1 = 0, maxMixedChoice = 0, maxMixedRubric = 0;
        const subjStats = {};
        const unitStats = {};

        view.querySelectorAll('.mcard').forEach((card) => {
          const qid = card.id;
          const type = card.getAttribute('data-qtype');
          const part = card.getAttribute('data-part') || 'part1';
          const ans = card.getAttribute('data-ans') || '';
          const maxPts = parseFloat(card.getAttribute('data-pts')) || 2;
          const unit = card.getAttribute('data-unit') || '綜合';
          const subj = card.getAttribute('data-subj') || '自然';
          const title = card.querySelector('h4')?.textContent?.trim() || qid;
          const resEl = card.querySelector('.mock-res');

          maxTotal += maxPts;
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
            if (part === 'mixed') { maxMixedChoice += maxPts; mixedChoicePts += earned; }
            else { maxPart1 += maxPts; part1Pts += earned; }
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
                : `△ 錯 ${k} 個選項（選 (${picked.join(',')})，正解 (${expected.join(',')})），依學測計分 (${n}−2k)/${n} 得 ${fmtNum(earned)} / ${maxPts} 分。`;
            }
            if (part === 'mixed') { maxMixedChoice += maxPts; mixedChoicePts += earned; }
            else { maxPart1 += maxPts; part1Pts += earned; }
          } else if (type === 'rubric') {
            const checks = Array.from(card.querySelectorAll('.rubric-box input[type="checkbox"]:checked'));
            earned = Math.min(maxPts, checks.reduce((sum, c) => sum + (parseFloat(c.value) || 0), 0));
            cls = earned === maxPts ? 'ok' : earned > 0 ? 'mid' : 'bad';
            msg = `自評得分：${fmtNum(earned)} / ${maxPts} 分（可展開下方詳解核對官方採分點）。`;
            maxMixedRubric += maxPts;
            mixedRubricPts += earned;
          }

          total += earned;
          subjStats[subj].earned += earned;
          unitStats[unit].earned += earned;

          if (resEl) {
            resEl.className = `mock-res show ${cls}`;
            resEl.textContent = msg;
          }

          if (earned + 1e-6 < maxPts) {
            addWrongItem(qid, `${roundLabel}｜${title}`, unit, subj, roundLabel, qid);
          } else {
            removeWrongItem(qid);
          }
        });

        let band = '待加強（約 5 級分以下，建議優先補齊物理／化學／地科必拿基本盤）';
        if (total >= 110.7) band = '約 15 級分（滿級分水準，115 頂標以上）';
        else if (total >= 95) band = '約 13–14 級分（達 115 頂標 94.9 分門檻）';
        else if (total >= 87) band = '約 12 級分（達 115 前標 87.0 分門檻）';
        else if (total >= 64) band = '約 9–11 級分（穩過 115 均標 63.2 分門檻）';
        else if (total >= 48) band = '約 7–8 級分（達後標門檻，朝均標衝刺中）';

        const subjOrder = ['物理', '化學', '生物', '地球科學'];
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
            <div class="score-big">${fmtNum(total)} <small style="font-size:16px;font-weight:400;color:var(--ink2)">/ ${maxTotal}</small></div>
            <div>
              <div><strong>115 五標落點評估：</strong>${band}</div>
              <div style="font-size:13.5px;color:var(--ink2)">第壹部分選擇 ${fmtNum(part1Pts)}/${maxPart1} ・ 第貳部分混合選擇 ${fmtNum(mixedChoicePts)}/${maxMixedChoice} ・ 非選自評 ${fmtNum(mixedRubricPts)}/${maxMixedRubric}</div>
            </div>
          </div>
          <div style="margin-top:8px"><strong>四科分科得分診斷：</strong></div>
          <div class="diag-bars">${subjBarsHtml}</div>
          <div style="margin-top:14px"><strong>各核心單元得分率（未滿分題目已收錄至個人錯題本）：</strong></div>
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
    ctx.lineWidth = 1.2;
    if (yMin <= 0 && yMax >= 0) {
      ctx.beginPath(); ctx.moveTo(0, toY(0)); ctx.lineTo(w, toY(0)); ctx.stroke();
    }
    if (xMin <= 0 && xMax >= 0) {
      ctx.beginPath(); ctx.moveTo(toX(0), 0); ctx.lineTo(toX(0), h); ctx.stroke();
    }
    return { toX, toY, scale, xMin, xMax, yMin, yMax };
  }

  const labDrawers = [];

  // U1: v-t 圖面積與功動能實驗室
  function setupLabVt() {
    const lab = document.getElementById('lab-vt');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const sT1 = lab.querySelector('[data-k="t1"]');
    const sT2 = lab.querySelector('[data-k="t2"]');
    const sT3 = lab.querySelector('[data-k="t3"]');
    const sV = lab.querySelector('[data-k="v"]');
    const out = lab.querySelector('.lab-readout');

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const t1 = parseFloat(sT1.value);
      const t2 = parseFloat(sT2.value);
      const t3 = parseFloat(sT3.value);
      const v = parseFloat(sV.value);
      lab.querySelector('[data-v="t1"]').textContent = `${t1} s`;
      lab.querySelector('[data-v="t2"]').textContent = `${t2} s`;
      lab.querySelector('[data-v="t3"]').textContent = `${t3} s`;
      lab.querySelector('[data-v="v"]').textContent = `${v} m/s`;

      const { ctx, w, h } = env;
      ctx.clearRect(0, 0, w, h);
      const padL = 44, padR = 20, padT = 24, padB = 34;
      const Ttot = t1 + t2 + t3;
      const maxT = Math.max(22, Ttot + 2);
      const maxV = 22;
      const toX = (t) => padL + (t / maxT) * (w - padL - padR);
      const toY = (vel) => (h - padB) - (vel / maxV) * (h - padT - padB);

      ctx.strokeStyle = env.rule;
      ctx.lineWidth = 0.8;
      for (let t = 0; t <= maxT; t += 5) {
        ctx.beginPath(); ctx.moveTo(toX(t), padT); ctx.lineTo(toX(t), h - padB); ctx.stroke();
      }
      for (let vel = 0; vel <= 20; vel += 5) {
        ctx.beginPath(); ctx.moveTo(padL, toY(vel)); ctx.lineTo(w - padR, toY(vel)); ctx.stroke();
      }

      // Shaded trapezoid areas
      ctx.fillStyle = env.surface;
      ctx.beginPath();
      ctx.moveTo(toX(0), toY(0));
      ctx.lineTo(toX(t1), toY(v));
      ctx.lineTo(toX(t1 + t2), toY(v));
      ctx.lineTo(toX(Ttot), toY(0));
      ctx.closePath();
      ctx.fill();

      // Decel segment highlighted
      ctx.fillStyle = 'rgba(181, 56, 42, 0.14)';
      ctx.beginPath();
      ctx.moveTo(toX(t1 + t2), toY(0));
      ctx.lineTo(toX(t1 + t2), toY(v));
      ctx.lineTo(toX(Ttot), toY(0));
      ctx.closePath();
      ctx.fill();

      // Axes
      ctx.strokeStyle = env.ink2;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(padL, padT); ctx.lineTo(padL, h - padB); ctx.lineTo(w - padR, h - padB);
      ctx.stroke();

      // Graph polyline
      ctx.strokeStyle = env.ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(toX(0), toY(0));
      ctx.lineTo(toX(t1), toY(v));
      ctx.lineTo(toX(t1 + t2), toY(v));
      ctx.lineTo(toX(Ttot), toY(0));
      ctx.stroke();

      // Dashed vertical stage dividers
      ctx.strokeStyle = env.accent;
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1.2;
      [t1, t1 + t2].forEach((tx) => {
        ctx.beginPath(); ctx.moveTo(toX(tx), toY(v)); ctx.lineTo(toX(tx), toY(0)); ctx.stroke();
      });
      ctx.setLineDash([]);

      // Labels
      ctx.fillStyle = env.ink2;
      ctx.font = '11px sans-serif';
      [0, t1, t1 + t2, Ttot].forEach((tx) => {
        ctx.fillText(String(tx), toX(tx) - 5, h - padB + 15);
      });
      ctx.fillText('t (s)', w - padR - 22, h - padB + 28);
      ctx.fillText('v (m/s)', 6, padT - 6);
      ctx.fillStyle = env.ink;
      ctx.fillText(String(v), padL - 22, toY(v) + 4);

      const x1 = 0.5 * v * t1;
      const x2 = v * t2;
      const x3 = 0.5 * v * t3;
      const xTot = x1 + x2 + x3;
      const a1 = v / t1;
      const a3 = -v / t3;
      const wBrakeKJ = -0.5 * 1000 * v * v / 1000;
      out.innerHTML =
        `加速位移 ${x1.toFixed(1)} m（a=${a1.toFixed(2)} m/s²）｜等速 ${x2.toFixed(1)} m｜減速 ${x3.toFixed(1)} m（a=${a3.toFixed(2)} m/s²）<br>` +
        `總位移 <strong>Δx = ${xTot.toFixed(1)} m</strong><br>` +
        `設車重 1000 kg，減速阻力作功 <strong>W = ΔK = ${wBrakeKJ.toFixed(1)} kJ</strong>`;
    }

    [sT1, sT2, sT3, sV].forEach((el) => el.addEventListener('input', draw));
    lab.querySelectorAll('[data-preset]').forEach((b) => {
      b.addEventListener('click', () => {
        const [t1, t2, t3, v] = b.getAttribute('data-preset').split(',');
        sT1.value = t1; sT2.value = t2; sT3.value = t3; sV.value = v;
        draw();
      });
    });
    labDrawers.push(draw);
  }

  // U2: 光的反射、折射（1:1 等比歐氏座標 drawIsoAxes）
  function setupLabSnell() {
    const lab = document.getElementById('lab-snell');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const sTh = lab.querySelector('[data-k="theta"]');
    const sN1 = lab.querySelector('[data-k="n1"]');
    const sN2 = lab.querySelector('[data-k="n2"]');
    const out = lab.querySelector('.lab-readout');

    function drawArrow(ctx, x1, y1, x2, y2, col, lw = 2.2) {
      ctx.strokeStyle = col;
      ctx.fillStyle = col;
      ctx.lineWidth = lw;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      const ang = Math.atan2(y2 - y1, x2 - x1);
      const sz = 8;
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - sz * Math.cos(ang - 0.35), y2 - sz * Math.sin(ang - 0.35));
      ctx.lineTo(x2 - sz * Math.cos(ang + 0.35), y2 - sz * Math.sin(ang + 0.35));
      ctx.closePath();
      ctx.fill();
    }

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const thetaDeg = parseFloat(sTh.value);
      const n1 = parseFloat(sN1.value);
      const n2 = parseFloat(sN2.value);
      lab.querySelector('[data-v="theta"]').textContent = `${thetaDeg}°`;
      lab.querySelector('[data-v="n1"]').textContent = n1.toFixed(2);
      lab.querySelector('[data-v="n2"]').textContent = n2.toFixed(2);

      const { ctx, w, h } = env;
      const { toX, toY, scale } = drawIsoAxes(env, 0, 0, 2.2, 1);

      // Shade slower medium (higher n) subtly
      if (n1 > n2) {
        ctx.fillStyle = env.surface;
        ctx.fillRect(0, 0, w, toY(0));
      } else if (n2 > n1) {
        ctx.fillStyle = env.surface;
        ctx.fillRect(0, toY(0), w, h - toY(0));
      }

      // Interface & normal
      ctx.strokeStyle = env.ink;
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(0, toY(0)); ctx.lineTo(w, toY(0)); ctx.stroke();

      ctx.strokeStyle = env.ink2;
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(toX(0), 0); ctx.lineTo(toX(0), h); ctx.stroke();
      ctx.setLineDash([]);

      // Circle boundary like 115 #49(b)
      const R = 1.8;
      ctx.strokeStyle = env.rule;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(toX(0), toY(0), R * scale, 0, Math.PI * 2);
      ctx.stroke();

      const rad = (thetaDeg * Math.PI) / 180;
      const ix = -R * Math.sin(rad), iy = R * Math.cos(rad);
      const rx = R * Math.sin(rad), ry = R * Math.cos(rad);

      // Straight extension dashed line
      ctx.strokeStyle = env.ink2;
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(toX(0), toY(0)); ctx.lineTo(toX(rx), toY(-ry)); ctx.stroke();
      ctx.setLineDash([]);

      // Incident & reflected rays (exact 1:1 angle!)
      drawArrow(ctx, toX(ix), toY(iy), toX(0), toY(0), env.ink, 2.3);
      drawArrow(ctx, toX(0), toY(0), toX(rx), toY(ry), env.accent, 2.3);

      const sinT = (n1 / n2) * Math.sin(rad);
      let info = '';
      if (sinT >= 1) {
        const critDeg = (Math.asin(n2 / n1) * 180) / Math.PI;
        info = `<strong>發生全反射！</strong>（臨界角 θc = ${critDeg.toFixed(1)}° < 入射角 ${thetaDeg}°）`;
      } else {
        const radT = Math.asin(sinT);
        const degT = (radT * 180) / Math.PI;
        const tx = R * Math.sin(radT), ty = -R * Math.cos(radT);
        drawArrow(ctx, toX(0), toY(0), toX(tx), toY(ty), env.ink, 2.3);
        const bend = n1 > n2 ? '慢→快：波速變快，偏離法線（偏近界面）' : n1 < n2 ? '快→慢：波速變慢，偏向法線' : '同速介質：不偏折';
        info = `折射角 <strong>θt = ${degT.toFixed(1)}°</strong>（${bend}）`;
      }

      ctx.fillStyle = env.ink2;
      ctx.font = 'bold 11.5px sans-serif';
      ctx.fillText(`介質 1 (n₁=${n1.toFixed(2)})`, 12, 20);
      ctx.fillText(`介質 2 (n₂=${n2.toFixed(2)})`, 12, h - 12);

      out.innerHTML = `入射角 θi = <strong>${thetaDeg}°</strong> ＝ 反射角 θr = <strong>${thetaDeg}°</strong><br>${info}<br>公式檢核：n₁ sin θi = n₂ sin θt（且 v₁/v₂ = n₂/n₁）`;
    }

    [sTh, sN1, sN2].forEach((el) => el.addEventListener('input', draw));
    lab.querySelectorAll('[data-preset]').forEach((b) => {
      b.addEventListener('click', () => {
        const [th, n1, n2] = b.getAttribute('data-preset').split(',');
        sTh.value = th; sN1.value = n1; sN2.value = n2;
        draw();
      });
    });
    labDrawers.push(draw);
  }

  // U3: 相圖與定壓加熱實驗室 (115 #20)
  function setupLabPhase() {
    const lab = document.getElementById('lab-phase');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const sP = lab.querySelector('[data-k="p"]');
    const sT = lab.querySelector('[data-k="tend"]');
    const sM = lab.querySelector('[data-k="mass"]');
    const out = lab.querySelector('.lab-readout');

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const P = parseFloat(sP.value);
      const Tend = parseFloat(sT.value);
      const mass = parseFloat(sM.value);
      lab.querySelector('[data-v="p"]').textContent = `${P.toFixed(2)} atm`;
      lab.querySelector('[data-v="tend"]').textContent = `${Tend} °C`;
      lab.querySelector('[data-v="mass"]').textContent = `${mass} g`;

      const { ctx, w, h } = env;
      ctx.clearRect(0, 0, w, h);
      const padL = 48, padR = 20, padT = 22, padB = 34;
      const toX = (T) => padL + ((T + 50) / 350) * (w - padL - padR);
      const toY = (pr) => (h - padB) - (pr / 2.0) * (h - padT - padB);

      ctx.strokeStyle = env.rule;
      ctx.lineWidth = 0.7;
      for (let T = -50; T <= 300; T += 50) {
        ctx.beginPath(); ctx.moveTo(toX(T), padT); ctx.lineTo(toX(T), h - padB); ctx.stroke();
      }
      for (let pr = 0; pr <= 2.0; pr += 0.5) {
        ctx.beginPath(); ctx.moveTo(padL, toY(pr)); ctx.lineTo(w - padR, toY(pr)); ctx.stroke();
      }

      // Phase curves: Triple point (45, 0.55), Solid-Liquid passes (50, 1.0), Liquid-Gas passes (200, 1.0)
      const Tt = 45, Pt = 0.55;
      const Tm = (pr) => Tt + 10 * ((pr - Pt) / 0.9);
      const Pvap = (T) => Pt * Math.exp(0.00386 * (T - Tt));
      const Psub = (T) => Pt * Math.exp(0.012 * (T - Tt));

      ctx.strokeStyle = env.ink;
      ctx.lineWidth = 2.1;
      // Sublimation
      ctx.beginPath();
      for (let T = -50; T <= Tt; T += 5) {
        const px = toX(T), py = toY(Psub(T));
        if (T === -50) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      // Melting line
      ctx.beginPath();
      ctx.moveTo(toX(Tt), toY(Pt));
      ctx.lineTo(toX(Tm(2.0)), toY(2.0));
      ctx.stroke();
      // Vaporization curve
      ctx.beginPath();
      for (let T = Tt; T <= 290; T += 5) {
        const pr = Pvap(T);
        if (pr > 2.0) break;
        const px = toX(T), py = toY(pr);
        if (T === Tt) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Triple point dot
      ctx.fillStyle = env.ink;
      ctx.beginPath(); ctx.arc(toX(Tt), toY(Pt), 4, 0, Math.PI * 2); ctx.fill();

      // Axes
      ctx.strokeStyle = env.ink2;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(padL, padT); ctx.lineTo(padL, h - padB); ctx.lineTo(w - padR, h - padB); ctx.stroke();

      // Isobaric heating segment from 0 to Tend
      ctx.strokeStyle = env.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(toX(0), toY(P));
      ctx.lineTo(toX(Tend), toY(P));
      ctx.stroke();
      ctx.fillStyle = env.accent;
      ctx.beginPath(); ctx.arc(toX(0), toY(P), 3.8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(toX(Tend), toY(P), 4.5, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = env.ink2;
      ctx.font = '11px sans-serif';
      ctx.fillText('固相', toX(-20), toY(1.4));
      ctx.fillText('液相', toX(115), toY(1.4));
      ctx.fillText('氣相', toX(170), toY(0.35));
      ctx.fillText('T (°C)', w - padR - 36, h - padB + 26);
      ctx.fillText('P (atm)', 4, padT - 6);
      [0, 100, 200].forEach((T) => ctx.fillText(String(T), toX(T) - 8, h - padB + 15));
      [0.5, 1.0, 1.5, 2.0].forEach((pr) => ctx.fillText(pr.toFixed(1), 16, toY(pr) + 4));

      // Heat calculation (using 115 #20 constants: M=100, ΔHfus=4.0, ΔHvap=20.0, Cs=0.10, Cl=0.12, Cg=0.03 kJ/mol·°C)
      const n = mass / 100.0;
      let q = 0, note = '';
      if (P >= Pt) {
        const tm = Tm(P);
        const tb = Tt + Math.log(P / Pt) / 0.00386;
        if (Tend <= tm) {
          q = n * 0.10 * Tend;
          note = `全程為固體升溫（熔點 ${tm.toFixed(1)}°C 未達）`;
        } else if (Tend <= tb) {
          q = n * (0.10 * tm + 4.0 + 0.12 * (Tend - tm));
          note = `經熔點 ${tm.toFixed(1)}°C（吸熔化熱），終態為液相`;
        } else {
          q = n * (0.10 * tm + 4.0 + 0.12 * (tb - tm) + 20.0 + 0.03 * (Tend - tb));
          note = `經熔點 ${tm.toFixed(1)}°C 與沸點 ${tb.toFixed(1)}°C，終態為氣相`;
        }
      } else {
        const ts = Tt + Math.log(P / Pt) / 0.012;
        if (Tend <= ts) {
          q = n * 0.10 * Tend;
          note = `低於三相點壓力，維持固相`;
        } else {
          q = n * (0.10 * ts + 24.0 + 0.03 * (Tend - ts));
          note = `低於三相點壓力，於 ${ts.toFixed(1)}°C 直接昇華！`;
        }
      }

      out.innerHTML = `莫耳數 n = <strong>${n.toFixed(2)} mol</strong>（0°C → ${Tend}°C @ ${P.toFixed(2)} atm）<br>${note}<br>所需總熱量 <strong>Q ≈ ${q.toFixed(2)} kJ</strong>`;
    }

    [sP, sT, sM].forEach((el) => el.addEventListener('input', draw));
    lab.querySelectorAll('[data-preset]').forEach((b) => {
      b.addEventListener('click', () => {
        const [p, t, m] = b.getAttribute('data-preset').split(',');
        sP.value = p; sT.value = t; sM.value = m;
        draw();
      });
    });
    labDrawers.push(draw);
  }

  // U4: 五大酸鹼指示劑變色區間對照實驗室 (115 #21)
  function setupLabPh() {
    const lab = document.getElementById('lab-ph');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const sPh = lab.querySelector('[data-k="ph"]');
    const out = lab.querySelector('.lab-readout');

    const INDS = [
      { name: '甲基橙', lo: 3.2, hi: 4.4, cLo: '紅', mid: '橙', cHi: '黃' },
      { name: '甲基紅', lo: 4.2, hi: 6.3, cLo: '紅', mid: '橙', cHi: '黃' },
      { name: '溴瑞香草酚藍', lo: 6.0, hi: 7.6, cLo: '黃', mid: '綠', cHi: '藍' },
      { name: '酚紅', lo: 6.8, hi: 8.4, cLo: '黃', mid: '橙', cHi: '紅' },
      { name: '酚酞', lo: 8.2, hi: 10.0, cLo: '無色', mid: '淡粉', cHi: '紅' },
    ];

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const ph = parseFloat(sPh.value);
      lab.querySelector('[data-v="ph"]').textContent = ph.toFixed(1);

      const { ctx, w, h } = env;
      ctx.clearRect(0, 0, w, h);
      const padL = 98, padR = 24, padT = 30, padB = 34;
      const toX = (v) => padL + (v / 14) * (w - padL - padR);

      ctx.strokeStyle = env.rule;
      ctx.lineWidth = 0.8;
      for (let v = 0; v <= 14; v += 2) {
        ctx.beginPath(); ctx.moveTo(toX(v), padT - 6); ctx.lineTo(toX(v), h - padB); ctx.stroke();
        ctx.fillStyle = env.ink2;
        ctx.font = '11px sans-serif';
        ctx.fillText(String(v), toX(v) - 4, h - padB + 16);
      }
      ctx.fillText('pH', w - padR - 14, h - padB + 28);

      const rowH = (h - padT - padB) / INDS.length;
      const states = [];
      INDS.forEach((ind, idx) => {
        const y0 = padT + idx * rowH + 8;
        const bh = Math.max(20, rowH - 18);
        // Acidic zone
        ctx.fillStyle = env.surface;
        ctx.fillRect(toX(0), y0, toX(ind.lo) - toX(0), bh);
        // Transition zone
        ctx.fillStyle = 'rgba(181, 56, 42, 0.16)';
        ctx.fillRect(toX(ind.lo), y0, toX(ind.hi) - toX(ind.lo), bh);
        // Basic zone
        ctx.fillStyle = env.bg;
        ctx.fillRect(toX(ind.hi), y0, toX(14) - toX(ind.hi), bh);

        ctx.strokeStyle = env.ink2;
        ctx.lineWidth = 1;
        ctx.strokeRect(toX(0), y0, toX(14) - toX(0), bh);
        ctx.beginPath();
        ctx.moveTo(toX(ind.lo), y0); ctx.lineTo(toX(ind.lo), y0 + bh);
        ctx.moveTo(toX(ind.hi), y0); ctx.lineTo(toX(ind.hi), y0 + bh);
        ctx.stroke();

        ctx.fillStyle = env.ink;
        ctx.font = 'bold 11.5px sans-serif';
        ctx.fillText(ind.name, 8, y0 + bh / 2 + 4);
        ctx.font = '10.5px sans-serif';
        ctx.fillStyle = env.ink2;
        ctx.fillText(ind.cLo, toX(ind.lo / 2) - 6, y0 + bh / 2 + 4);
        ctx.fillStyle = env.accent;
        ctx.fillText(`${ind.lo}–${ind.hi}`, toX((ind.lo + ind.hi) / 2) - 18, y0 + bh / 2 + 4);
        ctx.fillStyle = env.ink;
        ctx.fillText(ind.cHi, toX((ind.hi + 14) / 2) - 6, y0 + bh / 2 + 4);

        const col = ph < ind.lo ? ind.cLo : ph > ind.hi ? ind.cHi : ind.mid;
        states.push(`${ind.name}：<strong>${col}</strong>`);
      });

      // Active pH cursor
      const px = toX(ph);
      ctx.strokeStyle = env.accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(px, padT - 10); ctx.lineTo(px, h - padB); ctx.stroke();
      ctx.fillStyle = env.accent;
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText(`pH=${ph.toFixed(1)}`, Math.min(w - 64, Math.max(padL, px - 22)), padT - 14);

      const hConc = Math.pow(10, -ph);
      out.innerHTML = `目前 <strong>pH = ${ph.toFixed(1)}</strong>（[H⁺] ≈ ${hConc.toExponential(2)} M）<br>${states.join(' ｜ ')}`;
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

  // U5: 有絲分裂 vs 減數分裂 DNA 與染色體動態曲線實驗室
  function setupLabMitosis() {
    const lab = document.getElementById('lab-mitosis');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const sStage = lab.querySelector('[data-k="stage"]');
    const out = lab.querySelector('.lab-readout');
    let mode = 'meiosis';

    const DATA = {
      mitosis: {
        labels: ['G1 間期', 'S 複製期', 'G2 / 前期', '中期排隊', '後期分離', '末期完成'],
        dna: [2, 3, 4, 4, 4, 2],
        chr: ['2n (未複製)', '2n (複製中)', '2n (雙分體)', '2n (排赤道板)', '4n (姊妹分離)', '2n (兩子細胞)'],
      },
      meiosis: {
        labels: ['G1 間期', 'S 複製期', 'MI 前/中期', 'MI 後期分離', 'MII 中期', 'MII 配子完成'],
        dna: [2, 3, 4, 4, 2, 1],
        chr: ['2n', '2n (複製中)', '2n (四分體)', '2n→n (同源分開)', 'n (雙分體)', 'n (四個配子)'],
      }
    };

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const stIdx = parseInt(sStage.value, 10);
      const d = DATA[mode];
      lab.querySelector('[data-v="stage"]').textContent = d.labels[stIdx];

      const { ctx, w, h } = env;
      ctx.clearRect(0, 0, w, h);
      const padL = 46, padR = 24, padT = 26, padB = 42;
      const toX = (i) => padL + (i / 5) * (w - padL - padR);
      const toY = (a) => (h - padB) - (a / 4.5) * (h - padT - padB);

      ctx.strokeStyle = env.rule;
      ctx.lineWidth = 0.8;
      [1, 2, 3, 4].forEach((a) => {
        ctx.beginPath(); ctx.moveTo(padL, toY(a)); ctx.lineTo(w - padR, toY(a)); ctx.stroke();
        ctx.fillStyle = env.ink2; ctx.font = '11px sans-serif';
        ctx.fillText(`${a}a`, 16, toY(a) + 4);
      });

      ctx.strokeStyle = env.ink2;
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(padL, padT); ctx.lineTo(padL, h - padB); ctx.lineTo(w - padR, h - padB); ctx.stroke();

      ctx.strokeStyle = env.ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      d.dna.forEach((val, i) => {
        if (i === 0) ctx.moveTo(toX(i), toY(val));
        else ctx.lineTo(toX(i), toY(val));
      });
      ctx.stroke();

      d.dna.forEach((val, i) => {
        ctx.fillStyle = i === stIdx ? env.accent : env.ink;
        ctx.beginPath(); ctx.arc(toX(i), toY(val), i === stIdx ? 6 : 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = i === stIdx ? env.accent : env.ink2;
        ctx.font = i === stIdx ? 'bold 10.5px sans-serif' : '10px sans-serif';
        ctx.fillText(d.labels[i].split(' ')[0], toX(i) - 14, h - padB + 16);
      });

      ctx.fillStyle = env.ink2;
      ctx.font = '11px sans-serif';
      ctx.fillText('單一細胞 DNA 含量 (a)', 8, padT - 8);

      out.innerHTML =
        `模式：<strong>${mode === 'mitosis' ? '有絲分裂（體細胞）' : '減數分裂（生殖母細胞）'}</strong><br>` +
        `目前階段：<strong>${d.labels[stIdx]}</strong><br>` +
        `DNA 相對量：<strong>${d.dna[stIdx]}a</strong> ｜ 染色體套數：<strong>${d.chr[stIdx]}</strong>`;
    }

    sStage.addEventListener('input', draw);
    lab.querySelectorAll('[data-preset]').forEach((b) => {
      b.addEventListener('click', () => {
        mode = b.getAttribute('data-preset');
        draw();
      });
    });
    labDrawers.push(draw);
  }

  // U6: 親緣關係分支圖節點旋轉等價實驗室 (115 #39)
  function setupLabCladogram() {
    const lab = document.getElementById('lab-cladogram');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const out = lab.querySelector('.lab-readout');
    let swapArch = false;   // 鳥 vs 鱷魚
    let swapLep = false;    // 蜥蜴 vs 蛇
    let swapSaur = false;   // 主龍(鱷+鳥) vs 龜

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const { ctx, w, h } = env;
      ctx.clearRect(0, 0, w, h);

      // Standard hierarchy: (青蛙, (大鼠, ((蜥蜴, 蛇), (烏龜, (鱷魚, 鳥)))))
      const birdCroc = swapArch ? ['鳥', '鱷魚'] : ['鱷魚', '鳥'];
      const lizSnake = swapLep ? ['蛇', '蜥蜴'] : ['蜥蜴', '蛇'];
      const archNode = { name: '主龍類', ch: birdCroc };
      const turtleNode = { name: '烏龜' };
      const reptPair = swapSaur ? [archNode, turtleNode] : [turtleNode, archNode];
      const lepNode = { name: '有鱗類', ch: lizSnake };

      // Flatten leaf x-positions cleanly across 7 leaves
      const leaves = [];
      function collect(node) {
        if (typeof node === 'string') leaves.push(node);
        else if (node.ch) node.ch.forEach(collect);
        else leaves.push(node.name);
      }
      leaves.push('青蛙', '大鼠');
      reptPair.forEach(collect);
      collect(lepNode);

      const padX = 42, topY = 36, botY = h - 34;
      const xPos = {};
      leaves.forEach((name, idx) => {
        xPos[name] = padX + (idx / (leaves.length - 1)) * (w - 2 * padX);
      });

      function drawV(x1, y1, x2, y2, yJoin, col = env.ink) {
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.moveTo(x1, y1); ctx.lineTo((x1 + x2) / 2, yJoin);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        return [(x1 + x2) / 2, yJoin];
      }

      const [ax, ay] = drawV(xPos[birdCroc[0]], topY, xPos[birdCroc[1]], topY, topY + 60, env.accent);
      const tx = xPos['烏龜'];
      const [sx, sy] = drawV(Math.min(ax, tx), ax < tx ? ay : topY, Math.max(ax, tx), ax < tx ? topY : ay, topY + 115, env.ink);
      // Wait: draw proper straight segments to join vertex
      ctx.clearRect(0, 0, w, h);

      function treePos(n) {
        if (typeof n === 'string') return { x: xPos[n], y: topY, label: n };
        if (!n.ch) return { x: xPos[n.name], y: topY, label: n.name };
        return null;
      }

      const pBC0 = { x: xPos[birdCroc[0]], y: topY };
      const pBC1 = { x: xPos[birdCroc[1]], y: topY };
      const pArch = { x: (pBC0.x + pBC1.x) / 2, y: topY + 55 };

      const pTurtle = { x: xPos['烏龜'], y: topY };
      const pTestArch = { x: (pArch.x + pTurtle.x) / 2, y: topY + 100 };

      const pLS0 = { x: xPos[lizSnake[0]], y: topY };
      const pLS1 = { x: xPos[lizSnake[1]], y: topY };
      const pLep = { x: (pLS0.x + pLS1.x) / 2, y: topY + 60 };

      const pDiap = { x: (pTestArch.x + pLep.x) / 2, y: topY + 145 };
      const pRat = { x: xPos['大鼠'], y: topY };
      const pAmn = { x: (pRat.x + pDiap.x) / 2, y: topY + 190 };
      const pFrog = { x: xPos['青蛙'], y: topY };
      const pRoot = { x: (pFrog.x + pAmn.x) / 2, y: botY - 12 };

      function seg(a, b, col = env.ink) {
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      seg(pBC0, pArch, env.accent);
      seg(pBC1, pArch, env.accent);
      seg(pArch, pTestArch, env.ink);
      seg(pTurtle, pTestArch, env.ink);
      seg(pLS0, pLep, env.ink);
      seg(pLS1, pLep, env.ink);
      seg(pTestArch, pDiap, env.ink);
      seg(pLep, pDiap, env.ink);
      seg(pRat, pAmn, env.ink);
      seg(pDiap, pAmn, env.ink);
      seg(pFrog, pRoot, env.ink);
      seg(pAmn, pRoot, env.ink);

      [pArch, pTestArch, pLep, pDiap, pAmn, pRoot].forEach((pt, idx) => {
        ctx.fillStyle = idx === 0 ? env.accent : env.ink;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, 3.8, 0, Math.PI * 2); ctx.fill();
      });

      leaves.forEach((name) => {
        ctx.fillStyle = ['鳥', '鱷魚'].includes(name) ? env.accent : env.ink;
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(name, xPos[name], topY - 10);
      });
      ctx.textAlign = 'left';

      out.innerHTML =
        `目前旋轉狀態：鳥鱷(${swapArch ? '已翻轉' : '預設'})｜龜主龍(${swapSaur ? '已翻轉' : '預設'})｜蜥蛇(${swapLep ? '已翻轉' : '預設'})<br>` +
        `<strong>核心判讀：</strong>無論節點如何旋轉，<strong>「鳥＋鱷魚」最近共同祖先（朱紅節點）始終不變</strong>，且青蛙永遠是最早分支出的外群！`;
    }

    lab.querySelectorAll('[data-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.getAttribute('data-toggle');
        if (k === 'arch') swapArch = !swapArch;
        else if (k === 'lep') swapLep = !swapLep;
        else if (k === 'saur') swapSaur = !swapSaur;
        else { swapArch = false; swapLep = false; swapSaur = false; }
        draw();
      });
    });
    labDrawers.push(draw);
  }

  // U7: 地震 P/S 波與海嘯預警實驗室（1:1 等比歐氏座標 drawIsoAxes，對應 115 #8）
  function setupLabSeismic() {
    const lab = document.getElementById('lab-seismic');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const sDist = lab.querySelector('[data-k="dist"]');
    const sTime = lab.querySelector('[data-k="time"]');
    const sProc = lab.querySelector('[data-k="proc"]');
    const out = lab.querySelector('.lab-readout');

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const dist = parseFloat(sDist.value);
      const t = parseFloat(sTime.value);
      const proc = parseFloat(sProc.value);
      lab.querySelector('[data-v="dist"]').textContent = `${dist} km`;
      lab.querySelector('[data-v="time"]').textContent = `${t} s`;
      lab.querySelector('[data-v="proc"]').textContent = `${proc} s`;

      const { ctx } = env;
      const { toX, toY, scale } = drawIsoAxes(env, 90, 0, 175, 50);

      const rP = 6 * t;
      const rS = 3 * t;
      const rT = 0.2 * t;

      // P-wave circle
      ctx.strokeStyle = env.ink2;
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(toX(0), toY(0), rP * scale, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);

      // S-wave circle
      ctx.strokeStyle = env.accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(toX(0), toY(0), rS * scale, 0, Math.PI * 2); ctx.stroke();

      // Tsunami circle
      ctx.strokeStyle = env.ink;
      ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.arc(toX(0), toY(0), rT * scale, 0, Math.PI * 2); ctx.stroke();

      // Hypocenter & Coast station
      ctx.fillStyle = env.accent;
      ctx.beginPath(); ctx.arc(toX(0), toY(0), 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = env.ink;
      ctx.fillRect(toX(dist) - 5, toY(0) - 5, 10, 10);

      ctx.font = 'bold 11.5px sans-serif';
      ctx.fillStyle = env.accent;
      ctx.fillText('震源 (0)', toX(0) - 22, toY(0) + 18);
      ctx.fillStyle = env.ink;
      ctx.fillText(`海岸測站 (${dist} km)`, toX(dist) - 42, toY(0) - 12);

      const tP = dist / 6;
      const tAlert = tP + proc;
      const tS = dist / 3;
      const tTsunami = dist / 0.2; // 12 km/min = 0.2 km/s
      const leadS = tS - tAlert;
      const leadT = (tTsunami - tAlert) / 60;
      out.innerHTML =
        `P 波抵達 ${tP.toFixed(1)} s → 發出警報 <strong>${tAlert.toFixed(1)} s</strong><br>` +
        `S 波預警時間：<strong>${leadS > 0 ? leadS.toFixed(1) + ' 秒' : '無預警（S 波已到）'}</strong><br>` +
        `海嘯預警時間（12 km/min）：<strong>${leadT.toFixed(1)} 分鐘</strong>`;
    }

    [sDist, sTime, sProc].forEach((el) => el.addEventListener('input', draw));
    lab.querySelectorAll('[data-preset]').forEach((b) => {
      b.addEventListener('click', () => {
        const [d, t, p] = b.getAttribute('data-preset').split(',');
        sDist.value = d; sTime.value = t; sProc.value = p;
        draw();
      });
    });
    labDrawers.push(draw);
  }

  // U8: 飽和水氣壓曲線與露點實驗室 (115 #4)
  function setupLabDewpoint() {
    const lab = document.getElementById('lab-dewpoint');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const sT = lab.querySelector('[data-k="temp"]');
    const sE = lab.querySelector('[data-k="vp"]');
    const out = lab.querySelector('.lab-readout');

    const satVP = (T) => 6.112 * Math.exp((17.67 * T) / (T + 243.5));
    const dewPoint = (e) => {
      const ln = Math.log(e / 6.112);
      return (243.5 * ln) / (17.67 - ln);
    };

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const T = parseFloat(sT.value);
      const e = parseFloat(sE.value);
      lab.querySelector('[data-v="temp"]').textContent = `${T.toFixed(1)} °C`;
      lab.querySelector('[data-v="vp"]').textContent = `${e.toFixed(1)} hPa`;

      const { ctx, w, h } = env;
      ctx.clearRect(0, 0, w, h);
      const padL = 46, padR = 20, padT = 22, padB = 34;
      const toX = (temp) => padL + (temp / 40) * (w - padL - padR);
      const toY = (vp) => (h - padB) - (vp / 80) * (h - padT - padB);

      ctx.strokeStyle = env.rule;
      ctx.lineWidth = 0.7;
      for (let temp = 0; temp <= 40; temp += 5) {
        ctx.beginPath(); ctx.moveTo(toX(temp), padT); ctx.lineTo(toX(temp), h - padB); ctx.stroke();
      }
      for (let vp = 0; vp <= 80; vp += 10) {
        ctx.beginPath(); ctx.moveTo(padL, toY(vp)); ctx.lineTo(w - padR, toY(vp)); ctx.stroke();
      }

      // Saturation curve
      ctx.strokeStyle = env.ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let temp = 0; temp <= 40; temp += 0.5) {
        const px = toX(temp), py = toY(satVP(temp));
        if (temp === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();

      ctx.strokeStyle = env.ink2;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(padL, padT); ctx.lineTo(padL, h - padB); ctx.lineTo(w - padR, h - padB); ctx.stroke();

      const es = satVP(T);
      const td = dewPoint(e);
      const rh = Math.min(100, (e / es) * 100);

      // Horizontal cooling path to Dew Point
      if (e < es && td >= 0) {
        ctx.strokeStyle = env.accent;
        ctx.setLineDash([4, 3]);
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(toX(T), toY(e)); ctx.lineTo(toX(td), toY(e)); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = env.ink;
        ctx.beginPath(); ctx.arc(toX(td), toY(e), 4, 0, Math.PI * 2); ctx.fill();
      }

      ctx.fillStyle = env.accent;
      ctx.beginPath(); ctx.arc(toX(T), toY(e), 5.5, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = env.ink2;
      ctx.font = '11px sans-serif';
      [0, 10, 20, 30, 40].forEach((temp) => ctx.fillText(String(temp), toX(temp) - 6, h - padB + 15));
      [0, 20, 40, 60, 80].forEach((vp) => ctx.fillText(String(vp), 18, toY(vp) + 4));
      ctx.fillText('溫度 (°C)', w - padR - 44, h - padB + 28);
      ctx.fillText('水氣壓 (hPa)', 4, padT - 6);

      const cond = e >= es - 0.3 ? '已達飽和（結露起霧）' : `未飽和（降溫 ${(T - td).toFixed(1)}°C 達露點凝結）`;
      out.innerHTML =
        `飽和蒸氣壓 eₛ(${T.toFixed(0)}°C) = <strong>${es.toFixed(1)} hPa</strong>｜相對濕度 <strong>${rh.toFixed(1)}%</strong><br>` +
        `露點溫度 Td ≈ <strong>${td.toFixed(1)} °C</strong><br>${cond}`;
    }

    [sT, sE].forEach((el) => el.addEventListener('input', draw));
    lab.querySelectorAll('[data-preset]').forEach((b) => {
      b.addEventListener('click', () => {
        const [temp, vp] = b.getAttribute('data-preset').split(',');
        sT.value = temp; sE.value = vp;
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
      a.download = 'gsat-science-progress.json';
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

    setupLabVt();
    setupLabSnell();
    setupLabPhase();
    setupLabPh();
    setupLabMitosis();
    setupLabCladogram();
    setupLabSeismic();
    setupLabDewpoint();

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
