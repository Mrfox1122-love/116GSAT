(() => {
  'use strict';

  const STORE_KEY = 'gsat_commute_v1';
  const BANK = Array.isArray(window.__COMMUTE_BANK__) ? window.__COMMUTE_BANK__ : [];
  const BANK_MAP = Object.create(null);
  BANK.forEach((q) => { BANK_MAP[q.id] = q; });

  const SUBJ_META = [
    { id: 'all', label: '全部六科' },
    { id: 'chinese', label: '國文' },
    { id: 'english', label: '英文' },
    { id: 'matha', label: '數A' },
    { id: 'mathb', label: '數B' },
    { id: 'science', label: '自然' },
    { id: 'social', label: '社會' }
  ];

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          theme: parsed.theme || 'light',
          subj: parsed.subj || 'all',
          mode: parsed.mode || 'random',
          count: parsed.count !== undefined ? parsed.count : 20,
          history: parsed.history || {},
          wrong: parsed.wrong || {},
          stats: parsed.stats || { total: 0, correct: 0, streak: 0 },
          session: parsed.session || null
        };
      }
    } catch (_) {}
    return {
      theme: 'light',
      subj: 'all',
      mode: 'random',
      count: 20,
      history: {},
      wrong: {},
      stats: { total: 0, correct: 0, streak: 0 },
      session: null
    };
  }

  let state = loadState();
  function saveState() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    saveState();
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[c]);
  }

  // DOM refs
  const stDone = document.getElementById('stDone');
  const stAcc = document.getElementById('stAcc');
  const stStreak = document.getElementById('stStreak');
  const stWrong = document.getElementById('stWrong');
  const filterPanel = document.getElementById('filterPanel');
  const filterToggle = document.getElementById('filterToggle');
  const filterSummary = document.getElementById('filterSummary');
  const filterArrow = document.getElementById('filterArrow');
  const subjChips = document.getElementById('subjChips');
  const modeChips = document.getElementById('modeChips');
  const countChips = document.getElementById('countChips');
  const progWrap = document.getElementById('progWrap');
  const progText = document.getElementById('progText');
  const progSubText = document.getElementById('progSubText');
  const progFill = document.getElementById('progFill');
  const stage = document.getElementById('stage');
  const thumbbar = document.getElementById('thumbbar');
  const btnPrev = document.getElementById('btnPrev');
  const btnToggleWhy = document.getElementById('btnToggleWhy');
  const btnNext = document.getElementById('btnNext');

  function renderStats() {
    const total = state.stats.total || 0;
    const correct = state.stats.correct || 0;
    const acc = total > 0 ? Math.round((correct / total) * 100) : 0;
    stDone.textContent = String(total);
    stAcc.textContent = `${acc}%`;
    stStreak.textContent = String(state.stats.streak || 0);
    stWrong.textContent = String(Object.keys(state.wrong).length);
  }

  function renderFilterUI() {
    const subjLabel = (SUBJ_META.find((s) => s.id === state.subj) || SUBJ_META[0]).label;
    const modeMap = { random: '隨機', unseen: '未做', wrong: '錯題' };
    const countLabel = state.count > 0 ? `${state.count} 題` : '不限';
    filterSummary.textContent = `・${subjLabel} ・${modeMap[state.mode] || '隨機'} ${countLabel}`;

    subjChips.querySelectorAll('.chip').forEach((b) => {
      b.classList.toggle('on', b.getAttribute('data-subj') === state.subj);
    });
    modeChips.querySelectorAll('.chip').forEach((b) => {
      b.classList.toggle('on', b.getAttribute('data-mode') === state.mode);
    });
    countChips.querySelectorAll('.chip').forEach((b) => {
      b.classList.toggle('on', parseInt(b.getAttribute('data-count'), 10) === state.count);
    });
  }

  function buildSubjChips() {
    const counts = Object.create(null);
    BANK.forEach((q) => {
      counts[q.subj] = (counts[q.subj] || 0) + 1;
    });
    SUBJ_META.forEach((s) => {
      const cnt = s.id === 'all' ? BANK.length : (counts[s.id] || 0);
      if (s.id !== 'all' && cnt === 0) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip';
      btn.setAttribute('data-subj', s.id);
      btn.textContent = `${s.label} (${cnt})`;
      btn.addEventListener('click', () => {
        state.subj = s.id;
        startNewRound();
      });
      subjChips.appendChild(btn);
    });
  }

  function getFilteredPool() {
    let pool = BANK.filter((q) => state.subj === 'all' || q.subj === state.subj);
    if (state.mode === 'unseen') {
      pool = pool.filter((q) => !state.history[q.id]);
    } else if (state.mode === 'wrong') {
      pool = pool.filter((q) => Boolean(state.wrong[q.id]));
    }
    return pool;
  }

  function startNewRound() {
    const pool = shuffle(getFilteredPool());
    const picked = state.count > 0 ? pool.slice(0, state.count) : pool;
    state.session = {
      ids: picked.map((q) => q.id),
      idx: 0,
      picks: {},
      answers: {},
      submitted: false
    };
    saveState();
    renderFilterUI();
    renderCurrent();
  }

  function optLabel(q, i) {
    if (q.optLabels && q.optLabels[i]) return q.optLabels[i];
    return String.fromCharCode(65 + i);
  }

  function gradeSingle(q, pickedArr) {
    if (!pickedArr || pickedArr.length === 0) {
      return {
        picked: [],
        ok: false,
        cls: 'bad',
        msg: `✕ 未作答，正確答案為 (${optLabel(q, q.ans[0])})`
      };
    }
    const idxPicked = pickedArr[0];
    const ok = idxPicked === q.ans[0];
    return {
      picked: [idxPicked],
      ok,
      cls: ok ? 'ok' : 'bad',
      msg: ok
        ? '✓ 答對！'
        : `✕ 選 (${optLabel(q, idxPicked)})，正確答案為 (${optLabel(q, q.ans[0])})`
    };
  }

  function gradeMulti(q, pickedArr) {
    const picked = (pickedArr || []).slice().sort((a, b) => a - b);
    const expected = q.ans.slice().sort((a, b) => a - b);
    const expText = expected.map((i) => optLabel(q, i)).join(', ');
    if (picked.length === 0) {
      return {
        picked: [],
        ok: false,
        cls: 'bad',
        msg: `✕ 未作答，正確答案為 (${expText})`
      };
    }
    const n = q.opts.length;
    let k = 0;
    for (let i = 0; i < n; i++) {
      if (expected.includes(i) !== picked.includes(i)) k++;
    }
    const ok = k === 0;
    const pts = Math.max(0, (n - 2 * k) / n);
    return {
      picked,
      ok,
      cls: ok ? 'ok' : pts > 0 ? 'mid' : 'bad',
      msg: ok
        ? '✓ 全對！'
        : `△ 錯 ${k} 個選項（正確答案：${expText}）`
    };
  }

  function submitRound() {
    const sess = state.session;
    if (!sess || sess.submitted) return;
    const picks = sess.picks || {};
    sess.answers = {};

    sess.ids.forEach((id) => {
      const q = BANK_MAP[id];
      if (!q) return;
      const p = picks[id] || [];
      const res = q.type === 'multi' ? gradeMulti(q, p) : gradeSingle(q, p);
      sess.answers[id] = res;
      state.history[id] = { ok: res.ok, ts: Date.now() };
      state.stats.total = (state.stats.total || 0) + 1;
      if (res.ok) {
        state.stats.correct = (state.stats.correct || 0) + 1;
        state.stats.streak = (state.stats.streak || 0) + 1;
        delete state.wrong[id];
      } else {
        state.stats.streak = 0;
        state.wrong[id] = true;
      }
    });

    sess.submitted = true;
    sess.idx = sess.ids.length;
    saveState();
    renderStats();
    renderCurrent();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderSummary() {
    const sess = state.session;
    const total = sess.ids.length;
    let correct = 0;
    const wrongIds = [];
    const bySubj = {};

    const pillsHtml = sess.ids.map((id, i) => {
      const q = BANK_MAP[id];
      const ans = sess.answers[id];
      if (!q) return '';
      if (!bySubj[q.subjLabel]) bySubj[q.subjLabel] = { ok: 0, total: 0 };
      bySubj[q.subjLabel].total++;
      if (ans && ans.ok) {
        correct++;
        bySubj[q.subjLabel].ok++;
      } else {
        wrongIds.push(id);
      }
      const cls = ans ? ans.cls : 'bad';
      return `<button type="button" class="rpill ${cls}" data-jump="${i}">${i + 1}</button>`;
    }).join('');

    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
    const subjRows = Object.entries(bySubj)
      .map(([name, st]) => `<span class="qtag">${escapeHtml(name)} ${st.ok}/${st.total}</span>`)
      .join(' ');

    progWrap.style.display = '';
    progText.textContent = `本輪結算（${total} / ${total}）`;
    progSubText.textContent = `答對 ${correct} 題`;
    progFill.style.width = '100%';

    stage.innerHTML = `
      <div class="summary-card">
        <div class="qtag subj" style="display:inline-block;margin-bottom:6px;">本輪通勤刷題結算</div>
        <div class="summary-score">${pct}%</div>
        <div style="color:var(--ink2);font-size:14.5px;">共 ${total} 題，答對 <strong>${correct}</strong> 題（點擊下方題號可直接看詳解）</div>
        <div style="margin-top:12px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center;">${subjRows}</div>
        <div class="review-grid">${pillsHtml}</div>
        <div class="summary-actions">
          <button type="button" class="btn-main" id="sumNextRound">再刷一輪</button>
          ${wrongIds.length > 0 ? '<button type="button" class="btn-sub" id="sumRetryWrong">只重刷本輪錯題 (' + wrongIds.length + ')</button>' : ''}
          <button type="button" class="btn-sub" id="sumReviewFirst">逐題檢討詳解</button>
        </div>
      </div>
    `;
    thumbbar.style.display = 'none';

    stage.querySelectorAll('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.session.idx = parseInt(btn.getAttribute('data-jump'), 10);
        saveState();
        renderCurrent();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    document.getElementById('sumNextRound')?.addEventListener('click', startNewRound);
    document.getElementById('sumRetryWrong')?.addEventListener('click', () => {
      state.session = {
        ids: wrongIds,
        idx: 0,
        picks: {},
        answers: {},
        submitted: false
      };
      saveState();
      renderCurrent();
    });
    document.getElementById('sumReviewFirst')?.addEventListener('click', () => {
      state.session.idx = 0;
      saveState();
      renderCurrent();
    });
  }

  function renderCurrent() {
    if (!state.session) {
      startNewRound();
      return;
    }
    const sess = state.session;
    sess.picks = sess.picks || {};
    sess.answers = sess.answers || {};
    const ids = sess.ids || [];

    if (ids.length === 0) {
      progWrap.style.display = 'none';
      thumbbar.style.display = 'none';
      const emptyMsg = state.mode === 'wrong'
        ? '目前錯題本是空的！先去「隨機刷題」或「只刷未做」練幾題吧。'
        : state.mode === 'unseen'
          ? '這個科目的題目你都已經刷完一輪了！可切換「隨機刷題」或換其他科目。'
          : '目前篩選條件沒有題目。';
      stage.innerHTML = `
        <div class="empty-box">
          <p style="margin:0 0 14px;font-weight:600;">${emptyMsg}</p>
          <button type="button" class="btn-main" id="emptySwitchRandom">切回隨機刷題</button>
        </div>
      `;
      document.getElementById('emptySwitchRandom')?.addEventListener('click', () => {
        state.mode = 'random';
        startNewRound();
      });
      return;
    }

    if (sess.submitted && sess.idx >= ids.length) {
      renderSummary();
      return;
    }
    if (sess.idx >= ids.length) {
      sess.idx = ids.length - 1;
    }

    const q = BANK_MAP[ids[sess.idx]];
    if (!q) {
      sess.idx++;
      renderCurrent();
      return;
    }

    progWrap.style.display = '';
    thumbbar.style.display = '';

    const isSubmitted = Boolean(sess.submitted);
    const currentPicks = sess.picks[q.id] || [];
    const savedAns = isSubmitted ? sess.answers[q.id] : null;
    const isFavWrong = Boolean(state.wrong[q.id]);
    const isMulti = q.type === 'multi';

    const answeredCount = Object.keys(sess.picks).filter((id) => (sess.picks[id] || []).length > 0).length;
    progText.textContent = isSubmitted
      ? `檢討第 ${sess.idx + 1} / ${ids.length} 題`
      : `第 ${sess.idx + 1} / ${ids.length} 題`;
    progSubText.textContent = isSubmitted
      ? `本輪答對 ${Object.values(sess.answers).filter((a) => a.ok).length} / ${ids.length} 題`
      : `已填答 ${answeredCount} / ${ids.length} 題`;
    progFill.style.width = `${Math.round(((sess.idx + 1) / ids.length) * 100)}%`;

    const optsHtml = q.opts.map((optHtml, i) => {
      const label = optLabel(q, i);
      let cls = 'opt-btn';
      if (isSubmitted && savedAns) {
        const wasPicked = savedAns.picked.includes(i);
        const isAns = q.ans.includes(i);
        if (isAns) cls += ' ok';
        else if (wasPicked && !isAns) cls += ' bad';
      } else if (currentPicks.includes(i)) {
        cls += ' selected';
      }
      return `
        <button type="button" class="${cls}" data-opt="${i}">
          <span class="opt-key">${escapeHtml(label)}</span>
          <span class="opt-text">${optHtml}</span>
        </button>
      `;
    }).join('');

    stage.innerHTML = `
      <article class="qcard">
        <div class="qmeta">
          <div class="qtags">
            <span class="qtag subj">${escapeHtml(q.subjLabel)}</span>
            <span class="qtag type">${isMulti ? '多選題（可複選）' : '單選題'}</span>
            <span class="qtag">${escapeHtml(q.unit || q.source)}</span>
          </div>
          <button type="button" class="fav-btn ${isFavWrong ? 'on' : ''}" id="btnFavWrong">
            ${isFavWrong ? '★ 已收錯題' : '☆ 收藏錯題'}
          </button>
        </div>
        <div class="qstem">${q.stem}</div>
        <div class="opts-list">${optsHtml}</div>
        <div class="qfeedback ${savedAns ? `show ${savedAns.cls}` : ''}">${savedAns ? escapeHtml(savedAns.msg) : ''}</div>
        <div class="qwhy ${isSubmitted && q.why ? 'show' : ''}">
          <div class="qwhy-title">解析</div>
          <div>${q.why || '（本題暫無詳解）'}</div>
        </div>
      </article>
    `;

    btnPrev.disabled = sess.idx === 0;
    if (isSubmitted) {
      btnToggleWhy.textContent = '回結算頁';
      btnNext.textContent = sess.idx === ids.length - 1 ? '回結算頁 ✓' : '下一題 →';
    } else {
      btnToggleWhy.textContent = '交卷對答案';
      btnNext.textContent = sess.idx === ids.length - 1 ? '交卷對答案 ✓' : '下一題 →';
    }

    document.getElementById('btnFavWrong')?.addEventListener('click', () => {
      if (state.wrong[q.id]) delete state.wrong[q.id];
      else state.wrong[q.id] = true;
      saveState();
      renderStats();
      renderCurrent();
    });

    if (!isSubmitted) {
      stage.querySelectorAll('.opt-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = parseInt(btn.getAttribute('data-opt'), 10);
          if (!isMulti) {
            sess.picks[q.id] = [idx];
          } else {
            const cur = (sess.picks[q.id] || []).slice();
            const pos = cur.indexOf(idx);
            if (pos === -1) cur.push(idx);
            else cur.splice(pos, 1);
            sess.picks[q.id] = cur;
          }
          saveState();
          renderCurrent();
        });
      });
    }
  }

  // Event bindings
  document.getElementById('themeBtn')?.addEventListener('click', () => {
    applyTheme(state.theme === 'dark' ? 'light' : 'dark');
  });

  filterToggle?.addEventListener('click', () => {
    const collapsed = filterPanel.classList.toggle('collapsed');
    filterArrow.textContent = collapsed ? '展開 ▼' : '收合 ▲';
  });

  modeChips.querySelectorAll('.chip').forEach((b) => {
    b.addEventListener('click', () => {
      state.mode = b.getAttribute('data-mode');
      startNewRound();
    });
  });

  countChips.querySelectorAll('.chip').forEach((b) => {
    b.addEventListener('click', () => {
      state.count = parseInt(b.getAttribute('data-count'), 10);
      startNewRound();
    });
  });

  document.getElementById('btnNewRound')?.addEventListener('click', startNewRound);

  document.getElementById('btnResetProgress')?.addEventListener('click', () => {
    if (!confirm('確定要清除通勤刷題庫的歷史作答與錯題紀錄嗎？（不會影響六科全真模擬紀錄）')) return;
    state.history = {};
    state.wrong = {};
    state.stats = { total: 0, correct: 0, streak: 0 };
    saveState();
    renderStats();
    startNewRound();
  });

  btnPrev?.addEventListener('click', () => {
    if (!state.session || state.session.idx <= 0) return;
    state.session.idx--;
    saveState();
    renderCurrent();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  btnToggleWhy?.addEventListener('click', () => {
    if (!state.session) return;
    if (state.session.submitted) {
      state.session.idx = state.session.ids.length;
      saveState();
      renderCurrent();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const answeredCount = Object.keys(state.session.picks || {}).filter((id) => (state.session.picks[id] || []).length > 0).length;
      const total = state.session.ids.length;
      if (answeredCount < total && !confirm(`還有 ${total - answeredCount} 題未作答，確定現在交卷對答案嗎？`)) return;
      submitRound();
    }
  });

  btnNext?.addEventListener('click', () => {
    if (!state.session) return;
    if (!state.session.submitted && state.session.idx >= state.session.ids.length - 1) {
      const answeredCount = Object.keys(state.session.picks || {}).filter((id) => (state.session.picks[id] || []).length > 0).length;
      const total = state.session.ids.length;
      if (answeredCount < total && !confirm(`還有 ${total - answeredCount} 題未作答，確定現在交卷對答案嗎？`)) return;
      submitRound();
      return;
    }
    state.session.idx++;
    saveState();
    renderCurrent();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Keyboard shortcuts for desktop users
  document.addEventListener('keydown', (e) => {
    if (e.target.matches('input, textarea, select')) return;
    if (e.key === 'ArrowRight') btnNext?.click();
    else if (e.key === 'ArrowLeft') btnPrev?.click();
    else if (/^[1-5]$/.test(e.key)) {
      const btn = stage.querySelector(`.opt-btn[data-opt="${parseInt(e.key, 10) - 1}"]`);
      btn?.click();
    }
  });

  // Boot
  applyTheme(state.theme || 'light');
  buildSubjChips();
  renderStats();
  renderFilterUI();
  renderCurrent();
})();
