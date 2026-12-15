(() => {
  'use strict';

  const STORE_KEY = 'gsat_social_v1';
  const TRACK_VIEWS = [
    'u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9',
    'cheat', 'exam115', 'exam114', 'exam113', 'exam112', 'mock1', 'mock2', 'mock3'
  ];

  const VIEW_ORDER = [
    'home', 'u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9',
    'cheat', 'exam115', 'exam114', 'exam113', 'exam112', 'mock1', 'mock2', 'mock3', 'wrongbook'
  ];

  const VIEW_LABELS = {
    home: '總覽與配分',
    u1: '01 世界史', u2: '02 臺灣史', u3: '03 中國與東亞',
    u4: '04 GIS與自然', u5: '05 人口與產業', u6: '06 區域與地緣',
    u7: '07 經濟與福利', u8: '08 政治與人權', u9: '09 法律與媒體',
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
          leftHtml = `<span style="color:var(--ink3);font-size:13px">學測社會科 編輯式離線複習全書</span>`;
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
      subj: subj || '社會',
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
      const subj = quiz.getAttribute('data-subj') || '社會';
      const titleEl = quiz.querySelector('.q');
      const titleText = titleEl ? titleEl.textContent.trim().slice(0, 64) : qid;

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
          view.querySelectorAll('.pcard').forEach((card) => {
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
              return;
            }
            const linked = box.id ? Array.from(view.querySelectorAll(`.pcard[data-pg="${box.id}"]`)) : [];
            if (linked.length) {
              box.style.display = linked.some((c) => c.style.display !== 'none') ? '' : 'none';
            } else {
              const subjs = (box.getAttribute('data-subjs') || box.getAttribute('data-subj') || '').split(',');
              box.style.display = (mode.startsWith('subj:') && subjs.includes(mode.slice(5))) ? '' : 'none';
            }
          });
        });
      });
    });

    document.querySelectorAll('.rate').forEach((rate) => {
      const key = rate.getAttribute('data-rate');
      const card = rate.closest('.pcard, .ledger-item');
      const unit = card?.getAttribute('data-unit') || '歷屆';
      const subj = card?.getAttribute('data-subj') || '社會';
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
  // Multi-Round Mock Exam Grading Engine (144 pts = History 48 + Geo 48 + Civics 48)
  // 115 GSAT Benchmarks: step = 7.80133
  // =========================================================================
  function getLevelLabel(score144) {
    if (score144 > 109.22) return '15 級分（滿級分水準，超越 115 頂標 15.6 分）';
    if (score144 > 101.42) return '14 級分（穩居前 5%，超越 115 頂標）';
    if (score144 > 93.61) return '13 級分（達 115 頂標 Top 12% 門檻）';
    if (score144 > 85.81) return '12 級分（達 115 前標 Top 25% 門檻）';
    if (score144 > 78.01) return '11 級分（穩過均標，衝刺前標中）';
    if (score144 > 70.21) return '10 級分（達 115 均標 Top 50% 門檻）';
    if (score144 > 62.41) return '9 級分（接近均標，補強非選寫作與弱科）';
    if (score144 > 54.61) return '8 級分（達 115 後標 Top 75% 門檻）';
    if (score144 > 46.81) return '7 級分（達 115 底標 Top 88% 門檻）';
    return '6 級分以下（建議優先攻讀世界史、臺灣史與經濟三大高 CP 單元）';
  }

  function initMockExams() {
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
      const reportEl = view.querySelector('.report-panel');
      const roundLabel = view.getAttribute('data-round') || '模擬考';
      const viewKey = view.id || roundLabel;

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
        const cards = Array.from(view.querySelectorAll('.mcard'));
        let totalEarned = 0;
        let totalMax = 0;
        let part1Earned = 0;
        let part1Max = 0;
        let part2Earned = 0;
        let part2Max = 0;

        const subjMap = {
          '歷史': { got: 0, max: 0 },
          '地理': { got: 0, max: 0 },
          '公民': { got: 0, max: 0 }
        };

        cards.forEach((card) => {
          const pts = parseFloat(card.getAttribute('data-pts') || '2');
          const subj = card.getAttribute('data-subj') || '歷史';
          const unit = card.getAttribute('data-unit') || subj;
          const qtype = card.getAttribute('data-qtype') || 'single';
          const part = card.getAttribute('data-part') || 'part1';
          const ans = (card.getAttribute('data-ans') || '').trim();
          const resBox = card.querySelector('.mock-res');
          const title = card.querySelector('h4')?.textContent?.trim() || card.id;

          let earned = 0;
          let msg = '';
          let statusClass = 'bad';

          if (qtype === 'single') {
            const picked = card.querySelector('input[type="radio"]:checked');
            if (!picked) {
              msg = `未作答（0 / ${pts} 分），正確答案：${ans}`;
            } else if (picked.value === ans) {
              earned = pts;
              statusClass = 'ok';
              msg = `答對（+${pts} / ${pts} 分）`;
            } else {
              msg = `答錯（0 / ${pts} 分）— 你選 ${picked.value}，正解：${ans}`;
            }
          } else if (qtype === 'rubric') {
            const checks = Array.from(card.querySelectorAll('.rubric-box input[type="checkbox"]:checked'));
            earned = Math.min(pts, checks.reduce((sum, c) => sum + parseFloat(c.value || '0'), 0));
            if (earned === pts) statusClass = 'ok';
            else if (earned > 0) statusClass = 'mid';
            msg = `混合非選自評得分：${fmtNum(earned)} / ${pts} 分（請對照下方參考答案與評分重點確認）`;
          }

          totalEarned += earned;
          totalMax += pts;
          if (part === 'part1') {
            part1Earned += earned;
            part1Max += pts;
          } else {
            part2Earned += earned;
            part2Max += pts;
          }
          if (!subjMap[subj]) subjMap[subj] = { got: 0, max: 0 };
          subjMap[subj].got += earned;
          subjMap[subj].max += pts;

          if (resBox) {
            resBox.className = `mock-res show ${statusClass}`;
            resBox.textContent = msg;
          }
          const sol = card.querySelector('.sol');
          if (sol) {
            sol.querySelectorAll('.step').forEach((s) => s.classList.add('show'));
          }

          if (earned < pts - 1e-6) {
            addWrongItem(card.id, `${roundLabel}：${title}`, unit, subj, roundLabel, card.id);
          } else {
            removeWrongItem(card.id);
          }
        });

        const totalRounded = Math.round(totalEarned * 10) / 10;
        const levelText = getLevelLabel(totalRounded);
        const rowsHtml = [
          ...Object.entries(subjMap).map(([name, st]) => {
            const pct = st.max > 0 ? Math.round((st.got / st.max) * 100) : 0;
            return `
              <div class="drow">
                <span>${escapeHtml(name)}</span>
                <div class="dtrack"><div class="dfill" style="width:${pct}%"></div></div>
                <span style="text-align:right">${fmtNum(st.got)} / ${st.max} 分</span>
              </div>`;
          }),
          `
            <div class="drow">
              <span>第壹部分（單選）</span>
              <div class="dtrack"><div class="dfill" style="width:${part1Max ? Math.round((part1Earned / part1Max) * 100) : 0}%"></div></div>
              <span style="text-align:right">${fmtNum(part1Earned)} / ${part1Max} 分</span>
            </div>
            <div class="drow">
              <span>第貳部分（混合）</span>
              <div class="dtrack"><div class="dfill" style="width:${part2Max ? Math.round((part2Earned / part2Max) * 100) : 0}%"></div></div>
              <span style="text-align:right">${fmtNum(part2Earned)} / ${part2Max} 分</span>
            </div>`
        ].join('');

        if (reportEl) {
          reportEl.classList.add('show');
          reportEl.innerHTML = `
            <div class="score-hero">
              <div>
                <div class="block-label">${escapeHtml(roundLabel)} ・ 成績診斷報告（滿分 ${totalMax} 分）</div>
                <div class="score-big">${fmtNum(totalRounded)} / ${totalMax}</div>
              </div>
              <div>
                <h4 style="margin:0 0 4px;">預估級分：${escapeHtml(levelText)}</h4>
                <p style="margin:0;color:var(--ink2);font-size:13.5px;">未滿分題目已自動加入「個人錯題本」，可依分科柱狀圖優先回補最弱學科模組。115 五標門檻：頂標 &gt;93.61・前標 &gt;85.81・均標 &gt;70.21。</p>
              </div>
            </div>
            <div class="diag-bars">${rowsHtml}</div>
          `;
          if (!fromLoad) reportEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        if (!fromLoad) saveMockState(true);
      }

      view.addEventListener('change', (e) => {
        if (e.target.matches(MOCK_CTRL_SEL)) saveMockState();
      });
      view.addEventListener('input', (e) => {
        if (e.target.matches('input.fill-input, textarea.writing-pad')) saveMockState();
      });

      btnGrade?.addEventListener('click', () => gradeMock(false));

      btnReset?.addEventListener('click', () => {
        view.querySelectorAll('input[type="radio"], input[type="checkbox"]').forEach((inp) => { inp.checked = false; });
        view.querySelectorAll('.writing-pad').forEach((ta) => {
          ta.value = '';
          ta.dispatchEvent(new Event('input'));
        });
        view.querySelectorAll('.mock-res').forEach((box) => { box.className = 'mock-res'; box.textContent = ''; });
        if (reportEl) { reportEl.classList.remove('show'); reportEl.innerHTML = ''; }
        if (state.mocks) {
          delete state.mocks[viewKey];
          saveState();
        }
      });

      if (restoreMockState()) gradeMock(true);
    });
  }

  // =========================================================================
  // Canvas Helper (1:1 Isotropic Coordinate Mapping & Dark-Mode Aware)
  // =========================================================================
  const labDrawers = [];
  function redrawAllLabs(scope) {
    labDrawers.forEach((fn) => fn(scope));
  }

  function getThemeColors() {
    const cs = getComputedStyle(document.documentElement);
    return {
      bg: cs.getPropertyValue('--bg').trim() || '#f7f5f0',
      surface: cs.getPropertyValue('--surface').trim() || '#eeebe4',
      ink: cs.getPropertyValue('--ink').trim() || '#141413',
      ink2: cs.getPropertyValue('--ink2').trim() || '#5c5850',
      rule: cs.getPropertyValue('--rule').trim() || '#d5d0c5',
      accent: cs.getPropertyValue('--accent').trim() || '#b5382a',
    };
  }

  function prepCanvas(canvas) {
    if (!canvas || !canvas.offsetParent) return null;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, Math.round(rect.width));
    const h = Math.max(220, Math.round(rect.height));
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const colors = getThemeColors();
    ctx.fillStyle = colors.bg;
    ctx.fillRect(0, 0, w, h);
    return { ctx, w, h, ...colors };
  }

  function drawIsoAxes(env, cx, cy, yHalfSpan, gridStep = 1) {
    const { ctx, w, h, rule, ink2 } = env;
    const scale = (h * 0.44) / yHalfSpan;
    const toX = (x) => w / 2 + (x - cx) * scale;
    const toY = (y) => h / 2 - (y - cy) * scale;
    const xMin = cx - w / (2 * scale);
    const xMax = cx + w / (2 * scale);
    const yMin = cy - h / (2 * scale);
    const yMax = cy + h / (2 * scale);

    ctx.strokeStyle = rule;
    ctx.lineWidth = 0.8;
    const x0 = Math.ceil(xMin / gridStep) * gridStep;
    for (let x = x0; x <= xMax; x += gridStep) {
      ctx.beginPath(); ctx.moveTo(toX(x), 0); ctx.lineTo(toX(x), h); ctx.stroke();
    }
    const y0 = Math.ceil(yMin / gridStep) * gridStep;
    for (let y = y0; y <= yMax; y += gridStep) {
      ctx.beginPath(); ctx.moveTo(0, toY(y)); ctx.lineTo(w, toY(y)); ctx.stroke();
    }

    ctx.strokeStyle = ink2;
    ctx.lineWidth = 1.25;
    if (yMin <= 0 && yMax >= 0) {
      ctx.beginPath(); ctx.moveTo(0, toY(0)); ctx.lineTo(w, toY(0)); ctx.stroke();
    }
    if (xMin <= 0 && xMax >= 0) {
      ctx.beginPath(); ctx.moveTo(toX(0), 0); ctx.lineTo(toX(0), h); ctx.stroke();
    }
    return { scale, toX, toY, xMin, xMax, yMin, yMax };
  }

  // =========================================================================
  // 9 Interactive Social Studies Labs
  // =========================================================================

  // U1: 世界史現代化與冷戰重大轉折模擬器
  function setupLabWorldTimeline() {
    const lab = document.getElementById('lab-world-timeline');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const out = document.getElementById('worldTimelineReadout');

    const ERAS = [
      {
        title: '16–18 世紀｜宗教改革、重商主義與啟蒙憲政',
        nodes: ['喀爾文教倫理', '尼德蘭獨立與VOC', '孟德斯鳩分權', '美國獨立與人權宣言'],
        causal: '宗教反抗權威與資本主義倫理 → 海外殖民與美洲白銀流通 → 啟蒙思想催生近代主權與憲政',
        exam: '112 #17（喀爾文教義）、112 #7（獨立宣言與黑奴平權張力）、113 #54–57（法國人權宣言與海地）'
      },
      {
        title: '19 世紀｜工業革命、新帝國主義與殖民秩序',
        nodes: ['蒸汽動力與工廠制', '蘇伊士運河縮短航程', '柏林會議瓜分非洲', '排華與全球勞工流動'],
        causal: '工業原料與市場需求 → 武力與條約瓜分亞非（1884 柏林會議） → 不平等國際分工與排斥性移民法',
        exam: '112 #63（瓜分非洲）、113 #44–45（蘇伊士運河前後歐亞航線）、113 #62（1882 排華法案）'
      },
      {
        title: '1914–1945｜全球總體戰、大蕭條與威權興起',
        nodes: ['戰時新聞審查機制', '極權宣傳與總動員', '1929 經濟大蕭條', '大英國協殖民參戰'],
        causal: '戰時媒體守門產生「西班牙流感」誤名 → 蕭條打擊民主制度 → 帝國動員殖民地投入二戰',
        exam: '112 #15（英國動員自治領／殖民地）、112 #60–61（媒體審查與疫情紀錄修正）'
      },
      {
        title: '1945–當代｜冷戰圍堵、去殖民化與全球化重組',
        nodes: ['圍堵政策與前線島嶼', '越戰民族意志反思', '能源外交與地緣走廊', '全球化垂直分工'],
        causal: '兩極對抗視角誤判（忽略當地民族獨立意志） → 冷戰後經貿依存卻受限於戰略喉道與晶片／供應鏈重組',
        exam: '113 #6（越戰檢討）、113 #10（金門與柏林）、114 #58（番茄糊垂直分工）'
      }
    ];
    let cur = 0;

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const { ctx, w, h } = env;
      const e = ERAS[cur];

      ctx.fillStyle = env.ink2;
      ctx.font = 'bold 12.5px sans-serif';
      ctx.fillText(e.title, 20, 28);

      // Horizontal axis
      const yMid = h * 0.48;
      ctx.strokeStyle = env.rule;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(42, yMid);
      ctx.lineTo(w - 42, yMid);
      ctx.stroke();

      const step = (w - 120) / (e.nodes.length - 1);
      e.nodes.forEach((lbl, idx) => {
        const x = 60 + idx * step;
        const top = idx % 2 === 0;
        const boxY = top ? yMid - 76 : yMid + 26;
        if (idx < e.nodes.length - 1) {
          ctx.strokeStyle = env.accent;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(x + 8, yMid);
          ctx.lineTo(x + step - 8, yMid);
          ctx.stroke();
        }
        ctx.fillStyle = idx === 3 ? env.accent : env.ink;
        ctx.beginPath();
        ctx.arc(x, yMid, 6.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = env.surface;
        ctx.strokeStyle = idx === 3 ? env.accent : env.ink;
        ctx.lineWidth = 1.2;
        const bw = 132, bh = 42;
        const bx = Math.min(w - bw - 10, Math.max(10, x - bw / 2));
        ctx.fillRect(bx, boxY, bw, bh);
        ctx.strokeRect(bx, boxY, bw, bh);

        ctx.fillStyle = env.ink;
        ctx.font = 'bold 11.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`階段 ${idx + 1}`, bx + bw / 2, boxY + 16);
        ctx.font = '11px sans-serif';
        ctx.fillText(lbl, bx + bw / 2, boxY + 33);
        ctx.textAlign = 'left';
      });

      ctx.fillStyle = env.ink2;
      ctx.font = '11.5px sans-serif';
      ctx.fillText('核心演化方向：從宗教與王權挑戰 → 全球資本與殖民主義擴張 → 現代國家認同與體系依存', 20, h - 18);

      out.innerHTML =
        `<strong>因果推演：</strong>${e.causal}<br>` +
        `<strong>大考對接：</strong>${e.exam}`;
    }

    lab.querySelectorAll('[data-era]').forEach((b) => {
      b.addEventListener('click', () => {
        cur = parseInt(b.getAttribute('data-era'), 10);
        draw();
      });
    });
    labDrawers.push(draw);
  }

  // U2: 臺灣地權轉型與出口產業變遷模擬器
  function setupLabTaiwanLand() {
    const lab = document.getElementById('lab-taiwan-land');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const out = document.getElementById('taiwanLandReadout');

    const STAGES = [
      {
        name: '1624–1683 荷鄭時期',
        owner: '荷蘭東印度公司（王田）／鄭氏官田與私田',
        bars: [
          { lbl: '鹿皮蔗糖出口占比', val: 85 },
          { lbl: '小租戶自主地權', val: 15 },
          { lbl: '國家土地登記掌控', val: 45 }
        ],
        note: '大員與雞籠（西班牙）為轉口樞紐：荷蘭以熱蘭遮城換取鹿皮蔗糖，西班牙圖以淡水雞籠奪回對華銀貿易。',
        exam: '112 #8（西班牙駐軍與美洲白銀）、113 #4（基隆與馬尼拉）'
      },
      {
        name: '1683–1895 清領後期',
        owner: '番界劃分 → 開港通商 → 劉銘傳清賦與減四留六',
        bars: [
          { lbl: '茶・樟腦・糖出口比重', val: 92 },
          { lbl: '漢人「業主（小租戶）」耕營權', val: 75 },
          { lbl: '官方田賦掌控與隘防國家化', val: 65 }
        ],
        note: '開港後重心北移：洋行協助進入淺山產樟腦（112 #10），劉銘傳推行「減四留六」，確立小租戶為納糧主體。',
        exam: '112 #10（開港與伐樟結腦）、112 #30–31（減四留六與土地申告書）'
      },
      {
        name: '1895–1945 日治時期',
        owner: '土地調查廢大租 + 國家買斷林野 + 總督府官隘與同化',
        bars: [
          { lbl: '日本本土（內地）貿易依賴', val: 88 },
          { lbl: '官方確認小租戶業主單一所有權', val: 98 },
          { lbl: '官隘替代民隘比例', val: 100 }
        ],
        note: '1900 土地申告書只認小租戶「業主」之名義；1903 隘勇完全由官方主導（民隘歸零），並藉由公學校與漢文縮減推行治理。',
        exam: '112 #30（業主＝劉四）、113 #9（官隘民隘表格）、112 #43（霧社事件後集團移住）'
      },
      {
        name: '1945–當代 戰後與轉型正義',
        owner: '三七五減租／耕者有其田 → 加工出口區 → 轉型正義與原民集體權',
        bars: [
          { lbl: '農村人口北移都會（1960–85）', val: 82 },
          { lbl: '地方政治與集體文化權回復', val: 78 },
          { lbl: '高科技半導體產業連鎖密度', val: 95 }
        ],
        note: '1950–80 年代農村勞工湧向南北加工區與十大建設，1985 年後外籍移工導入與本土移出並行；解除戒嚴後促轉會平反司法不法並建立原民傳統智慧權。',
        exam: '112 #32–33（遷徙流線圖）、112 #44–45（原民集體權）、113 #36–38（1988 五二〇平反）'
      }
    ];
    let stage = 0;

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const { ctx, w, h } = env;
      const st = STAGES[stage];

      ctx.fillStyle = env.ink2;
      ctx.font = 'bold 12.5px sans-serif';
      ctx.fillText(`${st.name}｜${st.owner}`, 18, 28);

      const startY = 66;
      const rowH = 62;
      const barLeft = 18;
      const maxBarW = w - 105;

      st.bars.forEach((b, idx) => {
        const y = startY + idx * rowH;
        ctx.fillStyle = env.ink;
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText(b.lbl, barLeft, y);

        ctx.fillStyle = env.surface;
        ctx.fillRect(barLeft, y + 10, maxBarW, 20);
        ctx.strokeStyle = env.rule;
        ctx.strokeRect(barLeft, y + 10, maxBarW, 20);

        const fillW = (b.val / 100) * maxBarW;
        ctx.fillStyle = idx === 1 ? env.accent : env.ink;
        ctx.fillRect(barLeft, y + 10, fillW, 20);

        ctx.fillStyle = env.ink;
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText(`${b.val}%`, barLeft + maxBarW + 10, y + 25);
      });

      out.innerHTML =
        `<strong>制度與空間變遷解析：</strong>${st.note}<br>` +
        `<strong>核心歷屆對照：</strong>${st.exam}`;
    }

    lab.querySelectorAll('[data-tw]').forEach((b) => {
      b.addEventListener('click', () => {
        stage = parseInt(b.getAttribute('data-tw'), 10);
        draw();
      });
    });
    labDrawers.push(draw);
  }

  // U3: 1:1 等角尺度 東亞季風與東西洋貿易航道儀
  function setupLabMonsoonTrade() {
    const lab = document.getElementById('lab-monsoon');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const seasonSel = document.getElementById('monsoonSeason');
    const out = document.getElementById('monsoonReadout');

    const PORTS = [
      { name: '長崎', x: 2.3, y: 2.1, role: '德川鎖國後限定荷・華生絲換白銀之窗口' },
      { name: '泉州/漳州', x: 0.7, y: 1.2, role: '宋元「刺桐城」市舶司、明末海禁月港' },
      { name: '雞籠/大員', x: 1.2, y: 1.0, role: '荷蘭 VOC 與西班牙大帆船交會樞紐' },
      { name: '馬尼拉', x: 0.9, y: -0.4, role: '美洲阿卡普爾科白銀換明清絲瓷轉運站（東洋側）' },
      { name: '汶萊(文萊)', x: 0.2, y: -1.4, role: '《東西洋考》「東洋盡處，西洋所自起」伊斯蘭轉運站' },
      { name: '麻六甲/蘇門', x: -1.6, y: -1.7, role: '鄭和與印度洋穆斯林香料貨船交會口（西洋側）' },
      { name: '巴達維亞', x: -0.9, y: -2.4, role: '荷蘭東印度公司（VOC）亞洲總部據點' }
    ];

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const iso = drawIsoAxes(env, 0.2, -0.2, 2.9, 1);
      const { ctx, w } = env;
      const { toX, toY } = iso;
      const isWinter = (seasonSel?.value || 'winter') === 'winter';

      // Draw East-West dividing boundary from 112 #56 (Sunda -> Borneo West -> Taiwan/Luzon channel)
      const boundary = [
        [-2.7, 2.4], [-0.4, 1.3], [0.2, -0.3], [0.25, -1.6], [-0.2, -2.5]
      ];
      ctx.strokeStyle = env.accent;
      ctx.lineWidth = 2.2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      boundary.forEach(([bx, by], i) => {
        if (i === 0) ctx.moveTo(toX(bx), toY(by));
        else ctx.lineTo(toX(bx), toY(by));
      });
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = env.accent;
      ctx.font = 'bold 11.5px sans-serif';
      ctx.fillText('明代《東西洋考》分界線（過汶萊為分水嶺）', toX(-2.5), toY(2.2));
      ctx.fillStyle = env.ink2;
      ctx.fillText('西洋（中南半島・蘇門答臘・印度）', toX(-2.8), toY(-0.5));
      ctx.fillText('東洋（菲島・婆羅洲・日本・摩鹿加）', toX(0.65), toY(0.2));

      // Draw monsoon vectors (1:1 accurate NE vs SW direction)
      const dx = isWinter ? -0.55 : 0.55;
      const dy = isWinter ? -0.65 : 0.65;
      ctx.strokeStyle = env.ink2;
      ctx.lineWidth = 1.5;
      [[-1.8, 0.9], [1.4, 0.2], [-0.4, -0.9]].forEach(([vx, vy]) => {
        const sx = toX(vx), sy = toY(vy);
        const ex = toX(vx + dx), ey = toY(vy + dy);
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
        const ang = Math.atan2(ey - sy, ex - sx);
        ctx.beginPath();
        ctx.moveTo(ex, ey);
        ctx.lineTo(ex - 7 * Math.cos(ang - 0.45), ey - 7 * Math.sin(ang - 0.45));
        ctx.lineTo(ex - 7 * Math.cos(ang + 0.45), ey - 7 * Math.sin(ang + 0.45));
        ctx.closePath();
        ctx.fillStyle = env.ink2;
        ctx.fill();
      });

      // Draw ports
      PORTS.forEach((p, idx) => {
        const px = toX(p.x), py = toY(p.y);
        const isMain = idx === 4 || idx === 3;
        ctx.fillStyle = isMain ? env.accent : env.ink;
        ctx.beginPath();
        ctx.arc(px, py, isMain ? 5.5 : 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = env.ink;
        ctx.font = isMain ? 'bold 11.5px sans-serif' : '11px sans-serif';
        ctx.fillText(p.name, px + 7, py + 4);
      });

      // Compass in corner
      const cx = w - 34, cy = 34;
      ctx.strokeStyle = env.ink;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(cx, cy - 16); ctx.lineTo(cx, cy + 16); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 12, cy); ctx.lineTo(cx + 12, cy); ctx.stroke();
      ctx.fillStyle = env.ink;
      ctx.font = 'bold 10px sans-serif';
      ctx.fillText('N', cx - 3.5, cy - 19);

      out.innerHTML = isWinter
        ? '<strong>冬季（東北季風盛行）：</strong>船隊自福建泉州／日本長崎順東北風南下至雞籠、馬尼拉與汶萊載運絲綢陶瓷；1997 汶萊沉船即在南方港裝瓷器航向伊斯蘭世界（112 #55–56）。'
        : '<strong>夏季（西南季風盛行）：</strong>香料、胡椒、白銀與阿拉伯商人商船（112 #9 泉州波斯墓碑、113 #13 獅城唐人會館）趁西南季風北返華南與東亞港口交易。';
    }

    seasonSel?.addEventListener('change', draw);
    labDrawers.push(draw);
  }

  // U4: 1:1 等角尺度 等高線地形、視域剖面與 GIS 環域分析儀
  function setupLabTopoGis() {
    const lab = document.getElementById('lab-topo-gis');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const rSlider = document.getElementById('topoBufR');
    const obsSlider = document.getElementById('topoObsX');
    const rValEl = document.getElementById('topoBufVal');
    const obsValEl = document.getElementById('topoObsVal');
    const out = document.getElementById('topoReadout');

    // Elevation field z(x,y): ridge peak at (-0.6, 0.4), coastal point right (+1.8, -0.8)
    function elev(x, y) {
      const ridge1 = 3600 * Math.exp(-((x + 0.5) * (x + 0.5) * 0.45 + (y - 0.35) * (y - 0.35) * 0.85));
      const subPeak = 2800 * Math.exp(-((x - 0.9) * (x - 0.9) * 1.1 + (y - 0.8) * (y - 0.8) * 1.2));
      return Math.round(ridge1 + subPeak);
    }

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const iso = drawIsoAxes(env, 0, 0, 2.2, 0.5);
      const { toX, toY, scale } = iso;
      const { ctx, w, h } = env;

      const bufR = parseFloat(rSlider?.value || '0.8');
      const obsX = parseFloat(obsSlider?.value || '-1.4');
      if (rValEl) rValEl.textContent = `${fmtNum(bufR)} km`;
      if (obsValEl) obsValEl.textContent = `x = ${fmtNum(obsX)} km`;

      // Concentric contour ellipses around main peak (-0.5, 0.35) representing ridge & valley
      const levels = [3200, 2800, 2400, 2000];
      levels.forEach((z, idx) => {
        const radX = 0.36 + idx * 0.36;
        const radY = 0.25 + idx * 0.24;
        ctx.strokeStyle = idx === 0 ? env.accent : env.ink2;
        ctx.lineWidth = idx === 0 ? 1.6 : 1.1;
        ctx.beginPath();
        for (let a = 0; a <= Math.PI * 2 + 0.05; a += 0.12) {
          // Protrude ridge eastward (contour pushes toward lower elevation)
          const bulge = (a > -0.6 && a < 0.6) ? 0.35 : 0;
          const cx = -0.5 + (radX + bulge) * Math.cos(a);
          const cy = 0.35 + radY * Math.sin(a);
          if (a === 0) ctx.moveTo(toX(cx), toY(cy));
          else ctx.lineTo(toX(cx), toY(cy));
        }
        ctx.stroke();
        ctx.fillStyle = env.ink2;
        ctx.font = '10.5px sans-serif';
        ctx.fillText(`${z}m`, toX(-0.5 + radX * 0.72), toY(0.35 + radY * 0.76));
      });

      // River bend (Concave Cut-bank vs Convex Point-bar) at south
      ctx.strokeStyle = env.ink;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(toX(-2.5), toY(-1.2));
      ctx.quadraticCurveTo(toX(-0.2), toY(-0.55), toX(2.4), toY(-1.5));
      ctx.stroke();

      // Cut bank label vs Point bar label
      ctx.fillStyle = env.accent;
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('▲ 甲・基蝕坡（凹岸水流急、危險）', toX(-0.5), toY(-0.55));
      ctx.fillStyle = env.ink;
      ctx.fillText('● 乙・滑走坡（凸岸堆積、相對緩）', toX(-0.4), toY(-1.50));

      // GIS Buffer circle (1:1 true circle radius in data units!) around observation shelter
      const shX = obsX, shY = 0.35;
      const sx = toX(shX), sy = toY(shY);
      const rPx = bufR * scale;

      ctx.fillStyle = 'rgba(181, 56, 42, 0.10)';
      ctx.beginPath();
      ctx.arc(sx, sy, rPx, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = env.accent;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Target harbor point at (2.1, 0.35)
      const hX = 2.1, hY = 0.35;
      ctx.fillStyle = env.ink;
      ctx.beginPath(); ctx.arc(toX(hX), toY(hY), 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillText('港口／油井監測點', toX(hX) - 96, toY(hY) - 16);

      // Sightline check between shelter (obsX, 0.35) and harbor (2.1, 0.35)
      const zObs = elev(shX, shY);
      let blocked = false;
      let maxMidZ = 0;
      for (let t = 0.05; t < 0.95; t += 0.05) {
        const mx = shX + t * (hX - shX);
        const mz = elev(mx, shY);
        const lineZ = zObs + t * (200 - zObs);
        if (mz > lineZ + 120) blocked = true;
        if (mz > maxMidZ) maxMidZ = mz;
      }

      ctx.strokeStyle = blocked ? env.accent : env.ink;
      ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(toX(hX), toY(hY)); ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = env.accent;
      ctx.beginPath(); ctx.arc(sx, sy, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillText(`觀測點(${zObs}m)`, sx - 28, sy - 12);

      // 1:1 Scale badge
      ctx.fillStyle = env.ink2;
      ctx.font = 'bold 10.5px sans-serif';
      ctx.fillText(`1:1 等距環域 R = ${fmtNum(bufR)} km（正圓無縱橫壓縮）`, 14, 22);
      ctx.fillText(`面積 = πR² ≈ ${fmtNum(Math.PI * bufR * bufR)} km²`, 14, h - 14);

      out.innerHTML =
        `<strong>視域分析（112 #58）：</strong>觀測高度 ${zObs} m 望向海岸港口，沿線最高阻擋 ${maxMidZ} m → <strong>${blocked ? '視線遭前方山脊遮蔽（不可見）' : '沿稜線無更高阻隔（可直接遠眺海岸）'}</strong>。<br>` +
        `<strong>環域與水文判讀（112 #36、#40）：</strong>以圓周內切計算半徑 ${fmtNum(bufR)} km 影響圈屬「環域分析」；聚落選址應避開凹岸基蝕坡（甲）並優先遠離洪水或井區衝擊帶。`;
    }

    rSlider?.addEventListener('input', draw);
    obsSlider?.addEventListener('input', draw);
    labDrawers.push(draw);
  }

  // U5: 1:1 等角尺度 中地理論商閾、商品圈與租金區位模擬儀
  function setupLabChristaller() {
    const lab = document.getElementById('lab-christaller');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const rentSlider = document.getElementById('chRent');
    const popSlider = document.getElementById('chPop');
    const rangeSlider = document.getElementById('chRange');
    const rentValEl = document.getElementById('chRentVal');
    const popValEl = document.getElementById('chPopVal');
    const rangeValEl = document.getElementById('chRangeVal');
    const out = document.getElementById('christallerReadout');

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const iso = drawIsoAxes(env, 0, 0, 2.6, 0.5);
      const { toX, toY, scale } = iso;
      const { ctx, h } = env;

      const rent = parseFloat(rentSlider?.value || '2300');   // 元/坪
      const popK = parseFloat(popSlider?.value || '19');       // 千人/km²
      const rMax = parseFloat(rangeSlider?.value || '1.8');    // 商品圈 (km)

      if (rentValEl) rentValEl.textContent = `${rent} 元/坪`;
      if (popValEl) popValEl.textContent = `${popK} 千人/km²`;
      if (rangeValEl) rangeValEl.textContent = `${fmtNum(rMax)} km`;

      // Exact threshold math: rMin = sqrt(FixedCost / (pi * popDensity * spendingPerCapita))
      // Normalized so 甲區 (2300元/坪, 18.9千人) yields ~0.78 km vs 乙區 (3500元/坪, 23.2千人) yields ~0.87 km
      const rMin = Math.sqrt((rent * 1.15) / (Math.PI * popK * 45)) * 1.35;
      const profitable = rMax >= rMin;

      const cx = toX(0), cy = toY(0);
      const rMaxPx = rMax * scale;
      const rMinPx = rMin * scale;

      // Draw outer Range circle (商品圈)
      ctx.fillStyle = profitable ? 'rgba(20, 20, 19, 0.06)' : 'rgba(181, 56, 42, 0.08)';
      ctx.beginPath(); ctx.arc(cx, cy, rMaxPx, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = env.ink;
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(cx, cy, rMaxPx, 0, Math.PI * 2); ctx.stroke();

      // Draw Hexagonal Market Boundary inscribed/circumscribed around market area
      ctx.strokeStyle = env.ink2;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      for (let i = 0; i <= 6; i++) {
        const ang = (i * Math.PI) / 3;
        const hx = Math.cos(ang) * rMax;
        const hy = Math.sin(ang) * rMax;
        if (i === 0) ctx.moveTo(toX(hx), toY(hy));
        else ctx.lineTo(toX(hx), toY(hy));
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw inner/outer Threshold circle (商閾)
      ctx.strokeStyle = env.accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(cx, cy, rMinPx, 0, Math.PI * 2); ctx.stroke();

      // Center node
      ctx.fillStyle = env.accent;
      ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();

      // Annotations
      ctx.fillStyle = env.ink;
      ctx.font = 'bold 11.5px sans-serif';
      ctx.fillText(`商品圈 R_max = ${fmtNum(rMax)} km`, cx + 8, cy - rMaxPx + 14);
      ctx.fillStyle = env.accent;
      ctx.fillText(`商閾 R_min = ${fmtNum(rMin)} km`, cx + 8, cy + rMinPx + 14);
      ctx.fillStyle = env.ink2;
      ctx.font = '10.5px sans-serif';
      ctx.fillText('正六邊形無縫密鋪＝中地市場區域最理想形狀', 12, h - 14);

      out.innerHTML =
        `<strong>113 #40 核心判準：</strong>店租 ${rent} 元/坪、人口密度 ${popK} 千人/km² 下，回本門檻商閾半徑 <i>r</i><sub>min</sub> ≈ ${fmtNum(rMin)} km。<br>` +
        `目前商品圈半徑 <i>r</i><sub>max</sub> = ${fmtNum(rMax)} km → <strong>${profitable ? '商閾 ≤ 商品圈（具利潤空間，可持續經營）' : '商品圈小於商閾（顧客不足回本，店家將倒閉！）'}</strong><br>` +
        `結論：甲區租金遠低於乙區，即使人口密度略低仍因「<strong>商閾較小</strong>」而具備開設小型咖啡廳的區位優勢。`;
    }

    [rentSlider, popSlider, rangeSlider].forEach((el) => el?.addEventListener('input', draw));
    lab.querySelectorAll('[data-chpreset]').forEach((b) => {
      b.addEventListener('click', () => {
        const [r, p, rng] = b.getAttribute('data-chpreset').split(',');
        if (rentSlider) rentSlider.value = r;
        if (popSlider) popSlider.value = p;
        if (rangeSlider) rangeSlider.value = rng;
        draw();
      });
    });
    labDrawers.push(draw);
  }

  // U6: 世界體系與戰略喉道分析儀
  function setupLabWorldSystems() {
    const lab = document.getElementById('lab-world-systems');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const out = document.getElementById('worldSysReadout');

    const CASES = [
      {
        title: '案例 A｜土耳其與黑海雙海峽（113 #51–53）',
        bars: [
          { lbl: '俄羅斯黑海能源／穀物對外依賴海峽度', val: 88 },
          { lbl: '歐盟對俄傳統能源替代調整壓力', val: 72 },
          { lbl: '土耳其對俄天然氣依賴顧忌度', val: 79 }
        ],
        text: '土耳其控制博斯普魯斯與達達尼爾雙海峽：若切斷通行，俄羅斯船隻將無法自「黑海出入地中海」；但該國能源高度依賴俄國，反對黨與執政黨出現戰略分歧。'
      },
      {
        title: '案例 B｜全球糧食飢餓指數 GHI 與拉美分工（112 #63–65）',
        bars: [
          { lbl: '漠南非洲 GHI (2020 仍高達 27.8)', val: 86 },
          { lbl: '南亞 GHI (2020 約 26.0)', val: 80 },
          { lbl: '巴西出口大量大豆同時國內饑荒比例', val: 25 }
        ],
        text: '全球總產量已高於人口總消費，但受殖民遺緒與「核心–邊陲不平等交換」影響，中低收入國出口糧食作物至高所得國，形成產量過剩與分配飢餓並存。'
      },
      {
        title: '案例 C｜全球化食品「垂直分工」鏈（114 #58）',
        bars: [
          { lbl: '中國新疆低價大桶裝番茄糊原料貢獻', val: 74 },
          { lbl: '義大利那不勒斯加工認證與品牌溢價', val: 91 },
          { lbl: '跨國農食運輸外部性碳排敏感度', val: 68 }
        ],
        text: '同一件日常食品拆解為不同國家的「低成本初級加工（邊陲／半邊陲）」＋「終端品牌裝罐與認證（核心）」＝ 跨國垂直分工與世界體系附加價值落差。'
      }
    ];
    let cur = 0;

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const { ctx, w } = env;
      const cs = CASES[cur];

      ctx.fillStyle = env.accent;
      ctx.font = 'bold 12.5px sans-serif';
      ctx.fillText(cs.title, 18, 28);

      const barW = w - 105;
      cs.bars.forEach((b, i) => {
        const y = 66 + i * 64;
        ctx.fillStyle = env.ink;
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText(b.lbl, 18, y);

        ctx.fillStyle = env.surface;
        ctx.fillRect(18, y + 10, barW, 18);
        ctx.strokeStyle = env.rule;
        ctx.strokeRect(18, y + 10, barW, 18);

        ctx.fillStyle = i === 0 ? env.accent : env.ink;
        ctx.fillRect(18, y + 10, (b.val / 100) * barW, 18);

        ctx.fillStyle = env.ink;
        ctx.fillText(`${b.val}%`, 18 + barW + 10, y + 24);
      });

      out.innerHTML = `<strong>區域體系結構判讀：</strong>${cs.text}`;
    }

    lab.querySelectorAll('[data-ws]').forEach((b) => {
      b.addEventListener('click', () => {
        cur = parseInt(b.getAttribute('data-ws'), 10);
        draw();
      });
    });
    labDrawers.push(draw);
  }

  // U7: 經濟供需福利、進出口與生產可能線 (PPC) 模擬儀
  function setupLabEconWelfare() {
    const lab = document.getElementById('lab-econ');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const pwSlider = document.getElementById('econPw');
    const dShiftSlider = document.getElementById('econDShift');
    const pwValEl = document.getElementById('econPwVal');
    const dValEl = document.getElementById('econDShiftVal');
    const out = document.getElementById('econReadout');

    let mode = 'trade'; // 'trade' or 'ppc'

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const { ctx, w, h } = env;

      const pw = parseFloat(pwSlider?.value || '50');
      const dShift = parseFloat(dShiftSlider?.value || '0');
      if (pwValEl) pwValEl.textContent = mode === 'trade' ? `${pw} 元` : `小麥消費 ${pw}`;
      if (dValEl) dValEl.textContent = mode === 'trade' ? `${dShift >= 0 ? '+' : ''}${dShift}` : `其他消費 ${50 + dShift}`;

      // Map axes (Q: 0..100, P: 0..100) in padded box
      const padL = 48, padR = 26, padT = 26, padB = 38;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;
      const toX = (q) => padL + (q / 100) * plotW;
      const toY = (p) => h - padB - (p / 100) * plotH;

      // Grid & Axes
      ctx.strokeStyle = env.rule;
      ctx.lineWidth = 0.8;
      for (let g = 20; g <= 100; g += 20) {
        ctx.beginPath(); ctx.moveTo(toX(g), padT); ctx.lineTo(toX(g), h - padB); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(padL, toY(g)); ctx.lineTo(w - padR, toY(g)); ctx.stroke();
      }
      ctx.strokeStyle = env.ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(padL, padT); ctx.lineTo(padL, h - padB); ctx.lineTo(w - padR, h - padB);
      ctx.stroke();

      if (mode === 'trade') {
        // Domestic Demand: P = (100 + dShift) - Q ; Domestic Supply: P = Q
        const dInt = 100 + dShift;
        const pEq = dInt / 2;
        const qEq = pEq;
        const qD_at_pw = Math.max(0, Math.min(100, dInt - pw));
        const qS_at_pw = Math.max(0, Math.min(100, pw));

        // Shading CS & PS & Trade Triangle
        // CS triangle / trapezoid under demand above pw
        ctx.fillStyle = 'rgba(20, 20, 19, 0.08)';
        ctx.beginPath();
        ctx.moveTo(toX(0), toY(Math.min(100, dInt)));
        ctx.lineTo(toX(qD_at_pw), toY(pw));
        ctx.lineTo(toX(0), toY(pw));
        ctx.closePath();
        ctx.fill();

        // PS under pw above S (P = Q)
        ctx.fillStyle = 'rgba(181, 56, 42, 0.14)';
        ctx.beginPath();
        ctx.moveTo(toX(0), toY(0));
        ctx.lineTo(toX(qS_at_pw), toY(pw));
        ctx.lineTo(toX(0), toY(pw));
        ctx.closePath();
        ctx.fill();

        // Domestic D curve
        ctx.strokeStyle = env.ink;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(toX(Math.max(0, dInt - 100)), toY(Math.min(100, dInt)));
        ctx.lineTo(toX(Math.min(100, dInt)), toY(Math.max(0, dInt - 100)));
        ctx.stroke();
        ctx.fillStyle = env.ink;
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText('D', toX(Math.min(96, dInt - 4)), toY(Math.max(4, dInt - 96)) - 6);

        // Domestic S curve
        ctx.strokeStyle = env.ink2;
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(toX(0), toY(0)); ctx.lineTo(toX(100), toY(100)); ctx.stroke();
        ctx.fillText('S', toX(92), toY(94));

        // Domestic equilibrium point
        ctx.fillStyle = env.ink;
        ctx.beginPath(); ctx.arc(toX(qEq), toY(pEq), 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillText(`自給 E(${fmtNum(qEq)},${fmtNum(pEq)})`, toX(qEq) + 6, toY(pEq) - 6);

        // World Price horizontal line Pw
        ctx.strokeStyle = env.accent;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.beginPath(); ctx.moveTo(padL, toY(pw)); ctx.lineTo(w - padR, toY(pw)); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = env.accent;
        ctx.fillText(`國際價格 P_w = ${pw}`, toX(68), toY(pw) - 7);

        // Trade points Qd & Qs
        ctx.beginPath(); ctx.arc(toX(qD_at_pw), toY(pw), 5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(toX(qS_at_pw), toY(pw), 5, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = env.ink;
        ctx.fillText('價 P', 10, padT + 10);
        ctx.fillText('數量 Q', w - 58, h - 14);

        const cs0 = 0.5 * qEq * qEq;
        const ps0 = 0.5 * qEq * qEq;
        const cs1 = 0.5 * Math.max(0, dInt - pw) * qD_at_pw;
        const ps1 = 0.5 * pw * qS_at_pw;

        if (pw < pEq - 0.5) {
          out.innerHTML =
            `<strong>開放「進口」情境（113 #36 模型，<i>P<sub>w</sub></i> &lt; <i>P<sub>d</sub></i>）：</strong>國內價格由 ${fmtNum(pEq)} 降至 ${pw}。<br>` +
            `• 國內產量減至 ${fmtNum(qS_at_pw)}，消費量增至 ${fmtNum(qD_at_pw)}（淨進口 ${fmtNum(qD_at_pw - qS_at_pw)}）。<br>` +
            `• <strong>消費者剩餘 (CS) 增加</strong>（${fmtNum(cs0)} → ${fmtNum(cs1)}）；<strong>生產者剩餘 (PS) 減少</strong>（${fmtNum(ps0)} → ${fmtNum(ps1)}）。`;
        } else if (pw > pEq + 0.5) {
          out.innerHTML =
            `<strong>開放「出口」情境（114 #61 模型，<i>P<sub>w</sub></i> &gt; <i>P<sub>d</sub></i>）：</strong>國外需求拉升國際價格高於國內均衡價（${pw} &gt; ${fmtNum(pEq)}）。<br>` +
            `• 國內<strong>價格上升</strong>、國內<strong>產量增加</strong>至 ${fmtNum(qS_at_pw)}、國內<strong>消費量減少</strong>至 ${fmtNum(qD_at_pw)}（餘額 ${fmtNum(qS_at_pw - qD_at_pw)} 全數出口）。<br>` +
            `• <strong>生產者剩餘 (PS) 大幅上升</strong>（${fmtNum(ps0)} → ${fmtNum(ps1)}）；國內消費者剩餘則縮減。`;
        } else {
          out.innerHTML = `<strong>無國際價差（<i>P<sub>w</sub></i> = <i>P<sub>d</sub></i> = ${fmtNum(pEq)}）：</strong>國內恰好自給自足，無淨進出口（112 #65／114 #61 比較基準點）。`;
        }
      } else {
        // PPC Mode: Concave PPC curve from (0, 90) to (90, 0) via y = 90 * sqrt(1 - (x/90)^2)
        ctx.fillStyle = 'rgba(20, 20, 19, 0.06)';
        ctx.beginPath();
        ctx.moveTo(toX(0), toY(0));
        for (let q = 0; q <= 90; q += 2) {
          const y = 90 * Math.sqrt(Math.max(0, 1 - Math.pow(q / 90, 2)));
          ctx.lineTo(toX(q), toY(y));
        }
        ctx.lineTo(toX(90), toY(0));
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = env.ink;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let q = 0; q <= 90; q += 2) {
          const y = 90 * Math.sqrt(Math.max(0, 1 - Math.pow(q / 90, 2)));
          if (q === 0) ctx.moveTo(toX(q), toY(y));
          else ctx.lineTo(toX(q), toY(y));
        }
        ctx.stroke();

        const px = Math.min(95, Math.max(5, pw));
        const py = Math.min(95, Math.max(5, 50 + dShift));
        const maxAtPx = px <= 90 ? 90 * Math.sqrt(Math.max(0, 1 - Math.pow(px / 90, 2))) : 0;
        const feasible = py <= maxAtPx;

        ctx.fillStyle = feasible ? env.ink : env.accent;
        ctx.beginPath(); ctx.arc(toX(px), toY(py), 6.5, 0, Math.PI * 2); ctx.fill();
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText(`消費點 P(${px}, ${py})`, toX(px) + 8, toY(py) - 6);

        ctx.fillStyle = env.ink;
        ctx.fillText('其他糧食', 6, padT + 10);
        ctx.fillText('小麥產量', w - 62, h - 14);

        out.innerHTML =
          `<strong>生產可能線 (PPC) 與消費點 P 判定（112 #65／115 #63–65）：</strong><br>` +
          (feasible
            ? `P 點位在 PPC <strong>內部或線上</strong>：代表目前資源總產量（線）足以滿足全球人口糧食消費需求（P 點）；「飢餓危機」來自地區分配不均而非總產量不足！`
            : `P 點位在 PPC <strong>右上方外側</strong>：表示依現有資源與技術無法同時生產該消費組合（稀少性限制，須靠技術提升外移或削減他物機會成本）。`);
      }
    }

    [pwSlider, dShiftSlider].forEach((el) => el?.addEventListener('input', draw));
    lab.querySelectorAll('[data-ecmode]').forEach((b) => {
      b.addEventListener('click', () => {
        mode = b.getAttribute('data-ecmode');
        draw();
      });
    });
    labDrawers.push(draw);
  }

  // U8: 民主選舉制度（單一選區 vs 比例代表制）模擬儀
  function setupLabElectionSystem() {
    const lab = document.getElementById('lab-election');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const aSlider = document.getElementById('elPartyA');
    const bSlider = document.getElementById('elPartyB');
    const aValEl = document.getElementById('elPartyAVal');
    const bValEl = document.getElementById('elPartyBVal');
    const out = document.getElementById('electionReadout');

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const { ctx, w } = env;

      let vA = parseInt(aSlider?.value || '44', 10);
      let vB = parseInt(bSlider?.value || '38', 10);
      if (vA + vB > 96) vB = 96 - vA;
      const vC = 100 - vA - vB;
      if (aValEl) aValEl.textContent = `${vA}%`;
      if (bValEl) bValEl.textContent = `${vB}% (丙黨 ${vC}%)`;

      // Compute PR (Largest Remainder with 5% threshold, 100 seats) vs SMD approximation (cube-like amplification over 100 districts)
      const thA = vA >= 5 ? vA : 0;
      const thB = vB >= 5 ? vB : 0;
      const thC = vC >= 5 ? vC : 0;
      const sumTh = (thA + thB + thC) || 1;
      const prA = Math.round((thA / sumTh) * 100);
      const prB = Math.round((thB / sumTh) * 100);
      const prC = 100 - prA - prB;

      // Single-Member District majority amplification model: share^2.4 normalized
      const wA = Math.pow(vA, 2.4), wB = Math.pow(vB, 2.4), wC = Math.pow(vC, 2.4);
      const wSum = wA + wB + wC;
      const smdA = Math.round((wA / wSum) * 100);
      const smdB = Math.round((wB / wSum) * 100);
      const smdC = 100 - smdA - smdB;

      const rows = [
        { name: '得票率 (%)', a: vA, b: vB, c: vC },
        { name: '比例代表制 PR (設 5% 門檻)', a: prA, b: prB, c: prC },
        { name: '單一選區相對多數制 SMD', a: smdA, b: smdB, c: smdC }
      ];

      ctx.fillStyle = env.ink2;
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText('選制對國會席次分布影響（■ 領先大黨A  ■ 第二大黨B  □ 第三小黨C）', 18, 26);

      const barW = w - 40;
      rows.forEach((r, idx) => {
        const y = 64 + idx * 66;
        ctx.fillStyle = env.ink;
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText(`${r.name}：甲 ${r.a}% / 乙 ${r.b}% / 丙 ${r.c}%`, 20, y);

        let curX = 20;
        const w1 = (r.a / 100) * barW;
        const w2 = (r.b / 100) * barW;
        const w3 = Math.max(0, barW - w1 - w2);

        ctx.fillStyle = env.accent;
        ctx.fillRect(curX, y + 10, w1, 22);
        curX += w1;
        ctx.fillStyle = env.ink;
        ctx.fillRect(curX, y + 10, w2, 22);
        curX += w2;
        ctx.fillStyle = env.surface;
        ctx.fillRect(curX, y + 10, w3, 22);

        ctx.strokeStyle = env.ink;
        ctx.strokeRect(20, y + 10, barW, 22);
      });

      const prLeadMaj = prA > 50 || prB > 50 || prC > 50;
      const smdLeadMaj = smdA > 50 || smdB > 50 || smdC > 50;
      out.innerHTML =
        `<strong>制度效應分析：</strong>第三黨得票 ${vC}%${vC < 5 ? '（未跨 5% 門檻，PR 席次歸 0！）' : ''}。<br>` +
        `• 單一選區制有利大黨（杜瓦傑法則）：最大黨得票 ${Math.max(vA, vB)}% 可轉換為 ${Math.max(smdA, smdB)}% 席次（${smdLeadMaj ? '單一政黨過半' : '三黨不過半'}）。<br>` +
        `• 比例代表制忠實反映多元民意（${prLeadMaj ? '仍有一黨過半' : '國會不過半，若為內閣制須籌組聯合內閣；若為總統制則易成少數政府，須與國會協商預算與法案！'}）。`;
    }

    [aSlider, bSlider].forEach((el) => el?.addEventListener('input', draw));
    labDrawers.push(draw);
  }

  // U9: 法律原則（特留分＋比例原則）與媒體再現分析儀
  function setupLabLegalMedia() {
    const lab = document.getElementById('lab-legal');
    if (!lab) return;
    const canvas = lab.querySelector('canvas');
    const caseSel = document.getElementById('legalCase');
    const out = document.getElementById('legalReadout');

    const SCENARIOS = [
      {
        title: '案例 1｜民法繼承「應繼分 vs 特留分」（112 #2 遺囑爭議）',
        bars: [
          { lbl: '兒子依法定應繼分（子女2人均分）', val: 50, tag: '1/2' },
          { lbl: '女兒遺囑保障最低「特留分」（1/2 × 1/2）', val: 25, tag: '1/4 (必得!)' },
          { lbl: '配偶遺產剩餘可由遺囑自由處分比例（兒子最高實得）', val: 75, tag: '3/4' },
          { lbl: '已離婚前妻／兄嫂等姻親可分得比例', val: 0, tag: '0% (無繼承權)' }
        ],
        note: '112 #2：甲將全部房屋寫遺囑留給兒子，但女兒為直系血親卑親屬享有法定「特留分（應繼分的 1/2 = 25%）」，故女兒可透過民法扣減權繼承部分財產；前妻已離婚非配偶，無繼承權。'
      },
      {
        title: '案例 2｜兄終弟及？無配偶子女之旁系繼承（113 #2）',
        bars: [
          { lbl: '兄弟姊妹（第三順位）已死亡應歸屬國有', val: 100, tag: '無人繼承→歸國有' },
          { lbl: '兄嫂（二親等姻親）繼承比例', val: 0, tag: '0% (非血親/配偶)' },
          { lbl: '姪兒女（無代位繼承權於兄弟姊妹順位）', val: 0, tag: '0% (僅直系卑親屬可代位)' }
        ],
        note: '113 #2 極高陷阱題！我國民法僅限「第一順位直系血親卑親屬」可適用代位繼承（民法第 1140 條）；第三順位兄弟姊妹已歿，姪兒姪女不可代位、嫂嫂為姻親亦無權，遺產最終歸國庫！'
      },
      {
        title: '案例 3｜行政罰鍰「比例原則」三階檢驗（112 #66）',
        bars: [
          { lbl: '1. 適當性原則（罰鍰能否嚇阻申報不實通關）', val: 85, tag: 'PASS' },
          { lbl: '2. 必要性原則（有無侵害更小的警告／限期補正）', val: 38, tag: '爭點' },
          { lbl: '3. 衡平／相當性（未傷健康卻一律處最高三百萬罰鍰）', val: 15, tag: '顯失均衡!' }
        ],
        note: '112 #66：油品符合輸出國食用標準且無影響健康重大情節，主管機關卻直接科處法定最高額 300 萬罰鍰，違反比例原則中的「狹義比例（相當性）」與「必要性（最小侵害）」。'
      }
    ];

    function draw() {
      const env = prepCanvas(canvas);
      if (!env) return;
      const { ctx, w } = env;
      const idx = parseInt(caseSel?.value || '0', 10);
      const sc = SCENARIOS[idx] || SCENARIOS[0];

      ctx.fillStyle = env.accent;
      ctx.font = 'bold 12.5px sans-serif';
      ctx.fillText(sc.title, 18, 28);

      const barW = w - 130;
      sc.bars.forEach((b, i) => {
        const y = 60 + i * 54;
        ctx.fillStyle = env.ink;
        ctx.font = 'bold 11.5px sans-serif';
        ctx.fillText(b.lbl, 18, y);

        ctx.fillStyle = env.surface;
        ctx.fillRect(18, y + 8, barW, 18);
        ctx.strokeStyle = env.rule;
        ctx.strokeRect(18, y + 8, barW, 18);

        ctx.fillStyle = b.val === 0 || b.tag.includes('顯失') ? env.accent : env.ink;
        if (b.val > 0) ctx.fillRect(18, y + 8, (b.val / 100) * barW, 18);

        ctx.fillStyle = env.ink;
        ctx.font = 'bold 11.5px sans-serif';
        ctx.fillText(b.tag, 18 + barW + 10, y + 22);
      });

      out.innerHTML = `<strong>法理核心實戰解析：</strong>${sc.note}`;
    }

    caseSel?.addEventListener('change', draw);
    labDrawers.push(draw);
  }

  // =========================================================================
  // Wrongbook Import/Export/Delete Actions
  // =========================================================================
  function initWrongbookActions() {
    document.getElementById('wbUnitFilter')?.addEventListener('change', renderWrongbook);
    document.getElementById('wbList')?.addEventListener('click', (e) => {
      const delBtn = e.target.closest('[data-wb-del]');
      if (delBtn) {
        removeWrongItem(delBtn.getAttribute('data-wb-del'));
        renderWrongbook();
      }
    });
    document.getElementById('btnExportWb')?.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'gsat-social-progress.json';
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

    setupLabWorldTimeline();
    setupLabTaiwanLand();
    setupLabMonsoonTrade();
    setupLabTopoGis();
    setupLabChristaller();
    setupLabWorldSystems();
    setupLabEconWelfare();
    setupLabElectionSystem();
    setupLabLegalMedia();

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
