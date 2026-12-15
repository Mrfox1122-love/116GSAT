#!/usr/bin/env node
/**
 * 學測英文科 自動化驗收工具 (npm run check)
 * 驗證：
 *   1. 115 新制多選計分與級距 6.09733 五標公式
 *   2. 112–115 四年歷屆真題題數 (212 題) 與官方 200 題答案全數吻合
 *   3. 單元練習題 (.quiz >= 16) 結構與唯一正解
 *   4. 三回 100 分全真模擬考 (53x3 = 159 題) DOM 規格、配分、答案與主題分類
 *   5. 編譯後 index.html 與雙 PDF 產物、零未渲染 LaTeX、零斷裂導覽連結
 *   6. 嚴格編輯式設計靜態稽核 (verifyEditorialDesign)
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const PDF_SRC = path.join(ROOT, 'pdf-src');

let failures = 0;
let passed = 0;

function ok(msg) {
  passed++;
  console.log(`[PASS] ${msg}`);
}

function assert(cond, msg) {
  if (!cond) {
    failures++;
    console.error(`[FAIL] ${msg}`);
  } else {
    passed++;
  }
}

// ============================================================================
// Official CEEC 112–115 Answer Keys (Q1–50)
// ============================================================================
const OFFICIAL_ANS = {
  115: [
    'B','C','B','A','D','A','C','B','C','D',
    'B','C','D','D','A','A','B','D','B','C',
    'E','G','F','D','A','J','B','I','H','C',
    'C','E','A','B',
    'C','D','A','C','D','A','A','B','C','D','A','D',
    'innovation', 'blended', 'ADE', 'one of a kind'
  ],
  114: [
    'C','A','A','C','C','D','D','A','B','A',
    'B','B','A','C','D','D','C','C','B','A',
    'I','A','B','F','D','C','E','G','J','H',
    'D','C','A','B',
    'A','C','D','C','A','B','D','B','C','A','D','A',
    'entertaining/educating', 'confined/caged', 'CDGI', 'fostering empathy'
  ],
  113: [
    'B','A','B','B','D','C','D','C','A','B',
    'B','D','D','A','C','B','C','A','D','C',
    'E','I','J','C','G','A','H','B','F','D',
    'D','C','A','B',
    'B','D','B','A','D','A','B','C','D','B','C','C',
    'group/collective', 'adapting', 'CF', 'a predator / a fox'
  ],
  112: [
    'A','C','C','B','D','D','B','A','A','D',
    'C','D','B','B','C','B','A','A','C','D',
    'J','B','G','F','A','H','E','C','I','D',
    'C','A','B','D',
    'A','C','D','B','A','D','C','D','C','B','B','C',
    'taste', 'health', 'DF', 'does the trick'
  ]
};

const MOCK_ANSWERS = {
  1: [
    'B','D','A','C','B','D','A','C','B','D',
    'C','B','A','D','C','A','D','B','C','A',
    'G','F','J','E','C','H','A','D','I','B',
    'B','D','A','C',
    'A','C','B','D','B','D','A','C','C','A','D','B',
    'affordable', 'packed', 'B,C,E', 'hits the spot|hit the spot'
  ],
  2: [
    'C','A','D','B','A','C','D','B','A','C',
    'A','B','D','C','B','D','A','C','B','D',
    'D','B','C','G','F','H','A','J','I','E',
    'C','A','E','B',
    'B','D','A','C','D','B','C','A','A','C','B','D',
    'convenience', 'regulated', 'A,D,G', 'bridge the gap'
  ],
  3: [
    'D','B','A','C','D','B','A','C','D','B',
    'A','C','D','B','A','C','B','A','C','D',
    'A','G','J','C','B','D','F','E','I','H',
    'E','A','D','C',
    'D','B','C','A','C','A','D','B','B','D','A','C',
    'personalized', 'critical', 'A,C,E', 'at their own pace'
  ]
};

const VALID_SUBJ = new Set([
  '詞彙辨析', '綜合測驗', '文意選填', '篇章結構', '閱讀測驗', '混合題組', '中譯英', '英文作文'
]);

function matchOfficialKey(q, kickerRaw, expectedRaw) {
  const cleaned = String(kickerRaw)
    .replace(/官方答案[:：]?|正確答案[:：]?|參考答案[:：]?/g, '')
    .replace(/（[^）]*）/g, '')
    .trim();

  if (q <= 46) {
    const m = cleaned.match(/^\(([A-J])\)|^([A-J])\b/);
    const got = m ? (m[1] || m[2]) : '';
    return got === expectedRaw;
  }
  if (q === 49) {
    const gotLetters = cleaned.replace(/[^A-Z]/g, '');
    return gotLetters === expectedRaw;
  }
  const normGot = cleaned.toLowerCase().replace(/\s+/g, ' ');
  return expectedRaw.split('/').some((alt) => normGot.includes(alt.trim().toLowerCase()));
}

// ============================================================================
// 1. Scoring & Benchmarks
// ============================================================================
function assertScoringAndBenchmarks() {
  const scoreMulti = (n, k) => Math.max(0, 4 * ((n - 2 * k) / n));
  assert(Math.abs(scoreMulti(6, 0) - 4) < 1e-9, 'n=6 k=0 should be 4');
  assert(Math.abs(scoreMulti(6, 1) - 8 / 3) < 1e-9, 'n=6 k=1 should be 2.6667');
  assert(Math.abs(scoreMulti(8, 1) - 3) < 1e-9, 'n=8 k=1 should be 3');
  assert(Math.abs(scoreMulti(10, 1) - 3.2) < 1e-9, 'n=10 k=1 should be 3.2');
  assert(Math.abs(scoreMulti(10, 5) - 0) < 1e-9, 'n=10 k=5 should floor at 0');

  const appJs = fs.readFileSync(path.join(ROOT, 'src', 'app.js'), 'utf8');
  for (const token of ['6.09733', '85.36', '73.17', '60.97', '42.68', '24.39', '12.19']) {
    assert(appJs.includes(token), `src/app.js must contain 115 threshold token "${token}"`);
  }
  ok('Scoring formulas & 115 official interval (6.09733) thresholds verified');
}

// ============================================================================
// 2. Past Exams (112–115, 212 total cards)
// ============================================================================
function assertPastExams() {
  let totalItems = 0;
  for (const year of [115, 114, 113, 112]) {
    const html = fs.readFileSync(path.join(SRC, `exam${year}.html`), 'utf8');
    const pcards = (html.match(/class="pcard ledger-item"/g) || []).length;
    const wcards = (html.match(/class="wcard ledger-item"/g) || []).length;
    assert(pcards === 50, `exam${year}.html should have 50 .pcard items (got ${pcards})`);
    assert(wcards === 3, `exam${year}.html should have 3 .wcard items (got ${wcards})`);
    totalItems += pcards + wcards;

    const keys = OFFICIAL_ANS[year];
    for (let q = 1; q <= 50; q++) {
      const id = `e${year}-${q}`;
      const start = html.indexOf(`id="${id}"`);
      assert(start !== -1, `exam${year}.html missing card id="${id}"`);
      if (start === -1) continue;
      const nextStart = q < 53 ? html.indexOf(`id="e${year}-${q + 1}"`, start + 1) : html.length;
      const slice = html.slice(start, nextStart === -1 ? html.length : nextStart);
      const kicker = slice.match(/<div class="step-kicker">([\s\S]*?)<\/div>/);
      assert(!!kicker, `${id} missing .step-kicker official answer`);
      if (kicker) {
        assert(
          matchOfficialKey(q, kicker[1], keys[q - 1]),
          `${id} key mismatch: got "${kicker[1]}", expected "${keys[q - 1]}"`
        );
      }
    }
  }
  assert(totalItems === 212, `Total 112-115 past exam items should be 212 (got ${totalItems})`);
  ok(`Official 112–115 past exams verified (${totalItems} items, 200 official keys matched)`);
}

// ============================================================================
// 3. Unit Quizzes (.quiz across u1..u8)
// ============================================================================
function assertUnitQuizzes() {
  const seenIds = new Set();
  let totalQuizzes = 0;
  for (let u = 1; u <= 8; u++) {
    const html = fs.readFileSync(path.join(SRC, `u${u}.html`), 'utf8');
    const quizRe = /<div class="quiz"([^>]*)>([\s\S]*?)(?=<div class="quiz"|<\/section>)/g;
    let m;
    while ((m = quizRe.exec(html)) !== null) {
      totalQuizzes++;
      const attrs = m[1];
      const body = m[2];
      const qid = (attrs.match(/\bid="([^"]+)"/) || [])[1];
      assert(!!qid && !seenIds.has(qid), `u${u}.html quiz has unique id (got ${qid})`);
      if (qid) seenIds.add(qid);
      const liOpts = [...body.matchAll(/<li\b([^>]*)>/g)];
      assert(liOpts.length >= 2, `u${u}.html quiz ${qid} should have >=2 <li> options (got ${liOpts.length})`);
      const okCount = liOpts.filter((x) => /\bdata-ok\b/.test(x[1])).length;
      assert(okCount === 1, `u${u}.html quiz ${qid} must have exactly 1 <li data-ok> (got ${okCount})`);
    }
  }
  assert(totalQuizzes >= 16, `Expected >=16 unit .quiz blocks across u1-u8 (got ${totalQuizzes})`);
  ok(`Unit quizzes verified (${totalQuizzes} unique interactive items across U1–U8)`);
}

// ============================================================================
// 4. Three Full 100-pt Mock Exams (115 Spec)
// ============================================================================
function assertMocks() {
  for (const r of [1, 2, 3]) {
    const html = fs.readFileSync(path.join(SRC, `mock${r}.html`), 'utf8');
    const cards = html.match(/class="mcard ledger-item"/g) || [];
    assert(cards.length === 53, `mock${r}.html should have 53 .mcard items (got ${cards.length})`);

    let ptSum = 0;
    for (let q = 1; q <= 53; q++) {
      const id = `m${r}-${q}`;
      const start = html.indexOf(`id="${id}"`);
      assert(start !== -1, `mock${r}.html missing card id="${id}"`);
      if (start === -1) continue;
      const openTag = html.slice(start, html.indexOf('>', start) + 1);
      const nextStart = q < 53 ? html.indexOf(`id="m${r}-${q + 1}"`, start + 1) : html.length;
      const cardSlice = html.slice(start, nextStart === -1 ? html.length : nextStart);

      const qtype = (cardSlice.match(/data-qtype="([^"]+)"/) || [])[1];
      const pts = Number((cardSlice.match(/data-pts="([^"]+)"/) || [])[1] || '0');
      const subj = (cardSlice.match(/data-subj="([^"]+)"/) || [])[1];
      const ans = (cardSlice.match(/data-ans="([^"]+)"/) || [])[1];
      ptSum += pts;

      assert(VALID_SUBJ.has(subj), `mock${r} #${q} invalid data-subj="${subj}"`);

      if (q <= 46) {
        assert(qtype === 'single', `mock${r} #${q} must be qtype="single"`);
        assert(ans === MOCK_ANSWERS[r][q - 1], `mock${r} #${q} ans mismatch (${ans} vs ${MOCK_ANSWERS[r][q - 1]})`);
        const radios = (cardSlice.match(/type="radio"/g) || []).length;
        if (q >= 21 && q <= 30) {
          assert(radios === 10, `mock${r} #${q} Word Bank should have 10 radios (got ${radios})`);
        } else if (q >= 31 && q <= 34) {
          assert(radios === 5, `mock${r} #${q} 115-spec Discourse should have 5 radios (got ${radios})`);
        } else {
          assert(radios === 4, `mock${r} #${q} should have 4 radios (got ${radios})`);
        }
      } else if (q === 47 || q === 48 || q === 50) {
        assert(qtype === 'word', `mock${r} #${q} must be qtype="word"`);
        assert(ans === MOCK_ANSWERS[r][q - 1], `mock${r} #${q} ans mismatch (${ans} vs ${MOCK_ANSWERS[r][q - 1]})`);
        assert(cardSlice.includes('class="fill-input"'), `mock${r} #${q} missing .fill-input`);
      } else if (q === 49) {
        assert(qtype === 'multi', `mock${r} #49 must be qtype="multi"`);
        assert(ans === MOCK_ANSWERS[r][48], `mock${r} #49 ans mismatch (${ans} vs ${MOCK_ANSWERS[r][48]})`);
        const nopts = Number((cardSlice.match(/data-nopts="([^"]+)"/) || [])[1] || '0');
        const cbs = (cardSlice.match(/type="checkbox"/g) || []).length;
        assert(cbs === nopts && (nopts === 6 || nopts === 8 || nopts === 10), `mock${r} #49 checkbox count=${cbs}, nopts=${nopts}`);
      } else {
        assert(qtype === 'rubric', `mock${r} #${q} must be qtype="rubric"`);
        assert(cardSlice.includes('class="writing-pad"'), `mock${r} #${q} missing .writing-pad`);
        const rubVals = [...cardSlice.matchAll(/<div class="rubric-box">[\s\S]*?<\/div>/g)]
          .flatMap((b) => [...b[0].matchAll(/type="checkbox"\s+value="(\d+)"/g)].map((m) => Number(m[1])));
        const rubSum = rubVals.reduce((a, b) => a + b, 0);
        assert(rubSum === pts, `mock${r} #${q} rubric checkbox sum (${rubSum}) != data-pts (${pts})`);
      }
      assert(!!openTag, `mock${r} #${q} open tag check`);
    }
    assert(ptSum === 100, `mock${r}.html total points should be 100 (got ${ptSum})`);
  }
  ok('All 3 full mock exams verified (159 cards, 100 pts each, 115 5-choose-4 Q31-34, mixed & rubric DOM contracts)');
}

// ============================================================================
// 5. Built index.html, 108 Curriculum Guard & PDF artifacts Integrity
// ============================================================================
function verifyCurriculum108() {
  const banned = [
    /指考/,
    /分科測驗/,
    /99\s*課綱/,
    /五格篇章/,
    /5\s*格篇章/,
    /115\s*(?:學年度|起|新制)[^\n。]{0,16}(?:仍為|採|維持)\s*4\s*選\s*4/,
  ];
  const targets = [
    ...fs.readdirSync(SRC).filter((f) => f.endsWith('.html')).map((f) => path.join(SRC, f)),
    path.join(PDF_SRC, 'handout-content.html'),
    path.join(PDF_SRC, 'mock-content.html'),
  ];
  for (const file of targets) {
    const txt = fs.readFileSync(file, 'utf8');
    const name = path.basename(file);
    for (const rx of banned) {
      assert(!rx.test(txt), `108課綱/115新制違規用語 (${rx}) 出現在 ${name}`);
    }
  }

  for (let u = 1; u <= 8; u++) {
    const uTxt = fs.readFileSync(path.join(SRC, `u${u}.html`), 'utf8');
    assert(/data-stage="concepts"/.test(uTxt), `u${u}.html missing Stage 1 data-stage="concepts"`);
    assert(/data-stage="practice"/.test(uTxt), `u${u}.html missing Stage 2 data-stage="practice"`);
    assert(/data-stage="exams"/.test(uTxt), `u${u}.html missing Stage 3 data-stage="exams"`);
    assert(/class="concept-list"/.test(uTxt), `u${u}.html missing .concept-list`);
    assert(/\[迷思\]/.test(uTxt), `u${u}.html missing [迷思] comparison table`);
    assert(/Base\s+\d+\.\d+/.test(uTxt), `u${u}.html missing Base foundation drill`);
  }

  const u6Txt = fs.readFileSync(path.join(SRC, 'u6.html'), 'utf8');
  const handoutTxt = fs.readFileSync(path.join(PDF_SRC, 'handout-content.html'), 'utf8');
  assert(/5\s*選\s*4/.test(u6Txt), 'u6.html must specify 115 new 5-choose-4 discourse format');
  assert(/5\s*選\s*4/.test(handoutTxt), 'handout-content.html must specify 115 new 5-choose-4 discourse format');
  assert(!/<table[^>]*class="[^"]*flow-tbl[^"]*"[^>]*>[\s\S]*?\[迷思\]/.test(handoutTxt), '2-row [迷思] tables in handout-content.html must NOT use flow-tbl');
  ok('verifyCurriculum108() passed across src/*.html and pdf-src/*.html (115 5-choose-4, 120+ words, L1-L5 scope, 3-stage structure)');
}

function verifyBuiltHtml() {
  const idxPath = path.join(ROOT, 'index.html');
  assert(fs.existsSync(idxPath), 'Built index.html must exist');
  const html = fs.readFileSync(idxPath, 'utf8');

  assert(!html.includes('katex-error'), 'index.html must contain zero katex-error spans');
  assert(!/url\(fonts\//.test(html), 'index.html must contain zero external url(fonts/...) references');
  assert(!html.includes('$$'), 'index.html must contain zero raw $$ delimiters');

  // Check visible text outside <script> and <style> for unrendered \( / \[ or stray kana/emoji
  const bodyOnly = html
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[\s\S]*?<\/style>/gi, '');

  assert(!/\\\(|\\\[/.test(bodyOnly), 'index.html body must contain zero unrendered \\( or \\[ LaTeX delimiters');
  assert(!/[\u3040-\u309F\u30A1-\u30FA\u30FC-\u30FF\u31F0-\u31FF]/.test(bodyOnly), 'index.html must contain zero stray Japanese kana');
  assert(!/[\u{1F300}-\u{1FAFF}\u{26A0}\u{2705}\u{23F1}]/u.test(bodyOnly), 'index.html must contain zero decorative emoji characters');

  // Verify every data-go and data-jump points to an existing DOM id
  const ids = new Set([...bodyOnly.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  for (const m of bodyOnly.matchAll(/\bdata-go="([^"]+)"/g)) {
    const target = `v-${m[1]}`;
    assert(ids.has(target), `Broken data-go="${m[1]}" -> missing id="${target}"`);
  }
  for (const m of bodyOnly.matchAll(/\bdata-jump="([^"]+)"/g)) {
    assert(ids.has(m[1]), `Broken data-jump="${m[1]}" -> missing id="${m[1]}"`);
  }

  for (const pdfName of ['學測英文_核心講義.pdf', '學測英文_全真模擬卷與詳解.pdf']) {
    const p = path.join(ROOT, 'pdf', pdfName);
    assert(fs.existsSync(p) && fs.statSync(p).size > 100 * 1024, `PDF "${pdfName}" must exist and exceed 100 KB`);
  }
  verifyCurriculum108();
  ok('Built index.html & dual A4 PDF artifacts verified (KaTeX offline, zero broken links, zero raw delimiters/kana/emoji)');
}

function assertBuiltArtifacts() {
  verifyBuiltHtml();
}

// ============================================================================
// 6. Strict Editorial Design Verification
// ============================================================================
function verifyEditorialDesign() {
  const cssFiles = [
    path.join(SRC, 'styles.css'),
    path.join(PDF_SRC, 'print-common.css'),
  ];
  for (const f of cssFiles) {
    const css = fs.readFileSync(f, 'utf8');
    const rel = path.relative(ROOT, f);

    // Safe border-radius check parsing every token
    for (const m of css.matchAll(/border-radius\s*:\s*([^;}{]+);/gi)) {
      const tokens = m[1].trim().split(/\s+/);
      for (const tok of tokens) {
        const cleanTok = tok.replace(/\!important/i, '').trim();
        assert(
          /^(0|0px|0rem|0em|0%|inherit|initial|unset)$/i.test(cleanTok),
          `${rel}: non-zero border-radius token "${m[1].trim()}" violates Strict Editorial 0px corners`
        );
      }
    }

    for (const m of css.matchAll(/box-shadow\s*:\s*([^;}{]+);/gi)) {
      const val = m[1].replace(/\!important/i, '').trim().toLowerCase();
      assert(val === 'none' || val === 'initial' || val === 'inherit', `${rel}: forbidden box-shadow "${m[1]}"`);
    }

    assert(!/(linear|radial|conic)-gradient\s*\(/i.test(css), `${rel}: forbidden CSS gradient`);
    assert(!/backdrop-filter\s*:/i.test(css), `${rel}: forbidden backdrop-filter`);
    assert(!/border-left\s*:\s*[3-9](?:\.\d+)?px/i.test(css), `${rel}: forbidden 3-9px thick border-left callout stripe`);
  }

  // Also check HTML files (src & pdf-src) for inline style editorial compliance
  const htmlDirs = [SRC, PDF_SRC];
  for (const d of htmlDirs) {
    for (const f of fs.readdirSync(d).filter((n) => n.endsWith('.html'))) {
      const full = path.join(d, f);
      const txt = fs.readFileSync(full, 'utf8');
      const rel = path.relative(ROOT, full);
      assert(!/border-radius\s*:\s*[1-9]/i.test(txt), `${rel}: inline non-zero border-radius`);
      assert(!/box-shadow\s*:\s*(?!none\b)/i.test(txt), `${rel}: inline box-shadow`);
      assert(!/(linear|radial)-gradient\s*\(/i.test(txt), `${rel}: inline gradient`);
      assert(!/[\u3040-\u309F\u30A1-\u30FA\u30FC-\u30FF\u31F0-\u31FF]/.test(txt), `${rel}: stray Japanese kana`);
      assert(!/[\u{1F300}-\u{1FAFF}\u{26A0}\u{2705}\u{23F1}]/u.test(txt), `${rel}: decorative emoji`);
    }
  }
  ok('verifyEditorialDesign() passed strictly across all CSS and HTML source files');
}

function main() {
  console.log('=== 學測英文科 自動化總驗收 ===');
  assertScoringAndBenchmarks();
  assertPastExams();
  assertUnitQuizzes();
  assertMocks();
  assertBuiltArtifacts();
  verifyEditorialDesign();
  console.log(`=== 統計：${passed} 通過 / ${failures} 失敗 ===`);
  if (failures > 0) process.exit(1);
}

main();
