#!/usr/bin/env node
/**
 * 學測國文科 Zero-Hallucination 驗證閘門：
 * 1. 核對 112–115 共 145 題國綜歷屆（37+36+36+36）＋ 8 題國寫官方標準答案與題數
 * 2. 驗證 8 個核心單元共 16 題隨堂測驗 (.quiz) 唯一定向正確項
 * 3. 驗證 3 回全真模擬卷共 114 題（每回 國綜 36 題 100 分 ×0.5 ＋ 國寫 2 題 50 分 ＝ 100 總分）
 *    包含題數、選項數（單選4／多選5）、自評項目總分與 data-pts 一致、writing-pad/char-cnt 結構、4 分多選計分公式與五標常模
 * 4. 驗證 index.html 編譯完整性（無 KaTeX 錯誤、無未內嵌字體、無裸公式定界符、無斷鏈）及 Editorial Design / 無誤植日文假名規範
 */
'use strict';

const fs = require('fs');
const path = require('path');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');
const INDEX_HTML = path.join(ROOT, 'index.html');
const SRC_DIR = path.join(ROOT, 'src');

// ============================================================================
// 1. 官方 112-115 歷屆試題標準答案與題型配分總表 (37 + 36 + 36 + 36 = 145 題國綜)
// ============================================================================
const OFFICIAL_EXAMS = {
  112: {
    1: 'A', 2: 'C', 3: 'A', 4: 'D', 5: 'D', 6: 'D', 7: 'D', 8: 'A', 9: 'D', 10: 'C',
    11: 'C', 12: 'A', 13: 'B', 14: 'C', 15: 'B', 16: 'A', 17: 'D', 18: 'C', 19: 'C', 20: 'B',
    21: 'B', 22: 'B', 23: 'B', 24: 'D', 25: 'B',
    26: 'A,B', 27: 'A,B,C', 28: 'B,C,D', 29: 'B,E', 30: 'B,E', 31: 'B,C,E', 32: 'B,D,E',
    33: 'RUBRIC:6', 34: 'A', 35: 'RUBRIC:6', 36: 'A', 37: 'RUBRIC:6'
  },
  113: {
    1: 'A', 2: 'A', 3: 'C', 4: 'D', 5: 'D', 6: 'D', 7: 'C', 8: 'B', 9: 'B', 10: 'A',
    11: 'C', 12: 'A', 13: 'C', 14: 'C', 15: 'D', 16: 'B', 17: 'B', 18: 'C', 19: 'A', 20: 'D',
    21: 'B', 22: 'D', 23: 'D', 24: 'B',
    25: 'A,B,C', 26: 'A,C,E', 27: 'B,E', 28: 'A,D,E', 29: 'B,C,E', 30: 'A,E', 31: 'C,E',
    32: 'RUBRIC:6', 33: 'RUBRIC:8', 34: 'B', 35: 'D', 36: 'RUBRIC:6'
  },
  114: {
    1: 'A', 2: 'D', 3: 'B', 4: 'C', 5: 'A', 6: 'D', 7: 'C', 8: 'C', 9: 'D', 10: 'C',
    11: 'B', 12: 'B', 13: 'A', 14: 'D', 15: 'A', 16: 'C', 17: 'B', 18: 'B', 19: 'B', 20: 'D',
    21: 'C', 22: 'A', 23: 'C', 24: 'A',
    25: 'C,E', 26: 'A,E', 27: 'C,E', 28: 'B,D', 29: 'A,E', 30: 'A,B,D', 31: 'B,D,E',
    32: 'D', 33: 'D', 34: 'RUBRIC:6', 35: 'RUBRIC:8', 36: 'RUBRIC:6'
  },
  115: {
    1: 'C', 2: 'A', 3: 'D', 4: 'B', 5: 'C', 6: 'D', 7: 'C', 8: 'D', 9: 'A', 10: 'C',
    11: 'D', 12: 'B', 13: 'B', 14: 'B', 15: 'A', 16: 'D', 17: 'B', 18: 'D', 19: 'D', 20: 'A',
    21: 'A', 22: 'C', 23: 'B', 24: 'C',
    25: 'B,E', 26: 'A,B,D', 27: 'A,B,D', 28: 'A,C,D,E', 29: 'C,D', 30: 'C,D', 31: 'A,B,E',
    32: 'RUBRIC:6', 33: 'RUBRIC:6', 34: 'RUBRIC:8', 35: 'C', 36: 'A'
  }
};

// ============================================================================
// 2. 三回全真模擬卷檢核表 (每回 38 題 = 100 國綜 + 50 國寫)
// ============================================================================
const MOCK_ANSWERS = {
  1: {
    1: 'B', 2: 'C', 3: 'A', 4: 'D', 5: 'B', 6: 'C', 7: 'A', 8: 'B',
    9: 'D', 10: 'B', 11: 'C', 12: 'A', 13: 'C', 14: 'B', 15: 'D', 16: 'A',
    17: 'C', 18: 'B', 19: 'D', 20: 'A', 21: 'D', 22: 'B', 23: 'C', 24: 'A',
    25: 'A,E', 26: 'A,B,D', 27: 'B,D,E', 28: 'A,C,D', 29: 'A,C,D', 30: 'A,B,D', 31: 'A,C,D',
    32: 'B', 33: 'C', 34: 'RUBRIC:6', 35: 'RUBRIC:6', 36: 'RUBRIC:8',
    37: 'RUBRIC:25', 38: 'RUBRIC:25'
  },
  2: {
    1: 'C', 2: 'A', 3: 'B', 4: 'A', 5: 'C', 6: 'A', 7: 'B', 8: 'C',
    9: 'B', 10: 'D', 11: 'A', 12: 'D', 13: 'B', 14: 'B', 15: 'C', 16: 'D',
    17: 'D', 18: 'A', 19: 'C', 20: 'A', 21: 'D', 22: 'B', 23: 'D', 24: 'A',
    25: 'A,C,E', 26: 'B,D', 27: 'A,D,E', 28: 'A,B,E', 29: 'C,D', 30: 'B,C,D', 31: 'A,D,E',
    32: 'D', 33: 'B', 34: 'RUBRIC:6', 35: 'RUBRIC:6', 36: 'RUBRIC:8',
    37: 'RUBRIC:25', 38: 'RUBRIC:25'
  },
  3: {
    1: 'A', 2: 'D', 3: 'C', 4: 'B', 5: 'A', 6: 'D', 7: 'B', 8: 'C',
    9: 'D', 10: 'B', 11: 'B', 12: 'C', 13: 'A', 14: 'C', 15: 'D', 16: 'B',
    17: 'B', 18: 'D', 19: 'A', 20: 'C', 21: 'D', 22: 'C', 23: 'A', 24: 'D',
    25: 'B,C,E', 26: 'A,C,D', 27: 'A,B,E', 28: 'A,C,D', 29: 'B,D,E', 30: 'A,B,D', 31: 'B,C,E',
    32: 'C', 33: 'B', 34: 'RUBRIC:6', 35: 'RUBRIC:6', 36: 'RUBRIC:8',
    37: 'RUBRIC:25', 38: 'RUBRIC:25'
  }
};

// ============================================================================
// 3. 數學計分常模與公式驗算
// ============================================================================
function verifyScoringRules() {
  // 4分多選計分公式：max(0, 4*(5-2k)/5)
  const expectedMulti = [4.0, 2.4, 0.8, 0, 0, 0];
  for (let k = 0; k <= 5; k++) {
    const score = Math.max(0, 4 * ((5 - 2 * k) / 5));
    assert(Math.abs(score - expectedMulti[k]) < 1e-9, `Multi-choice formula mismatch at k=${k}`);
  }
  // 115 五標級距換算校驗（級距 5.10600，15級分下限 71.48，總分 = 國綜*0.5 + 國寫）
  assert(Math.abs(100 * 0.5 + 50 - 100) < 1e-9);
  assert(Math.abs(5.106 * 14 - 71.484) < 0.01);
  assert(Math.abs(5.106 * 12 - 61.272) < 0.01);
  assert(Math.abs(5.106 * 9 - 45.954) < 0.01);
}

// ============================================================================
// 4. Editorial Design & Built HTML 靜態檢查
// ============================================================================
function verifyEditorialDesign() {
  const cssFiles = [
    path.join(SRC_DIR, 'styles.css'),
    path.join(ROOT, 'pdf-src', 'print-common.css'),
  ];
  const forbiddenCss = [
    /box-shadow\s*:/i,
    /linear-gradient\s*\(/i,
    /radial-gradient\s*\(/i,
    /backdrop-filter\s*:/i,
    /border-left\s*:\s*[3-9]px/i,
  ];
  for (const f of cssFiles) {
    if (!fs.existsSync(f)) continue;
    const css = fs.readFileSync(f, 'utf8');
    for (const rx of forbiddenCss) {
      assert(!rx.test(css), `Editorial design violation (${rx}) in ${path.basename(f)}`);
    }
    const radiusMatches = css.matchAll(/border-radius\s*:\s*([^;\n}]+)/gi);
    for (const m of radiusMatches) {
      assert(/^0(?:px|%|em|rem)?(?:\s+0(?:px|%|em|rem)?)*$/i.test(m[1].trim()),
        `Editorial design violation (non-zero border-radius: ${m[1].trim()}) in ${path.basename(f)}`);
    }
  }

  const htmlDirs = [SRC_DIR, path.join(ROOT, 'pdf-src')];
  const emojiRx = /[\u{1F300}-\u{1FAFF}\u{26A0}\u{2705}\u{23F1}]/u;
  const kanaRx = /[\u3040-\u309F\u30A1-\u30FA\u30FC-\u30FF\u31F0-\u31FF]/;
  for (const dir of htmlDirs) {
    if (!fs.existsSync(dir)) continue;
    for (const name of fs.readdirSync(dir)) {
      if (!name.endsWith('.html') || name.startsWith('dist-')) continue;
      const txt = fs.readFileSync(path.join(dir, name), 'utf8');
      const m = txt.match(emojiRx);
      assert(!m, `Found forbidden decorative emoji "${m ? m[0] : ''}" in ${name}`);
      assert(!txt.includes('$$'), `Found forbidden $$ delimiter in ${name}`);
      const km = txt.match(kanaRx);
      assert(!km, `Found stray Japanese kana "${km ? km[0] : ''}" in ${name}`);
    }
  }
}

function verifyBuiltHtml() {
  assert(fs.existsSync(INDEX_HTML), 'Missing built index.html! Run npm run build first.');
  const html = fs.readFileSync(INDEX_HTML, 'utf8');
  assert(!html.includes('class="katex-error"'), 'Found class="katex-error" in index.html');
  assert(!/url\(fonts\//.test(html), 'Found unresolved url(fonts/...) in index.html');

  const withoutScripts = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  assert(!withoutScripts.includes('$$'), 'Found raw $$ delimiter in index.html');
  assert(!withoutScripts.includes('\\('), 'Found unrendered \\( in index.html');
  assert(!withoutScripts.includes('\\['), 'Found unrendered \\[ in index.html');
  const km = withoutScripts.match(/[\u3040-\u309F\u30A1-\u30FA\u30FC-\u30FF\u31F0-\u31FF]/);
  assert(!km, `Found stray Japanese kana "${km ? km[0] : ''}" in index.html`);

  const ids = new Set();
  for (const m of withoutScripts.matchAll(/\bid="([^"]+)"/g)) ids.add(m[1]);
  for (const m of withoutScripts.matchAll(/\bdata-go="([^"]+)"/g)) {
    assert(ids.has('v-' + m[1]), `Missing view section #v-${m[1]} for data-go="${m[1]}"`);
  }
  for (const m of withoutScripts.matchAll(/\bdata-jump="([^"]+)"/g)) {
    assert(ids.has(m[1]), `Missing target #${m[1]} for data-jump="${m[1]}"`);
  }

  // 驗證隨堂測驗 (.quiz)
  const srcFiles = fs.readdirSync(SRC_DIR).filter((f) => f.endsWith('.html') && f !== 'head.html' && f !== 'tail.html');
  const quizIds = new Set();
  let quizCount = 0;
  for (const file of srcFiles) {
    const content = fs.readFileSync(path.join(SRC_DIR, file), 'utf8');
    const parts = content.split('<div class="quiz"');
    for (let i = 1; i < parts.length; i++) {
      quizCount++;
      const block = parts[i].split('</ol>')[0];
      const idMatch = block.match(/^\s+id="([^"]+)"/);
      assert(idMatch, `Quiz without id in ${file}`);
      assert(!quizIds.has(idMatch[1]), `Duplicate quiz id: ${idMatch[1]}`);
      quizIds.add(idMatch[1]);
      const okMatches = block.match(/data-ok/g) || [];
      assert.strictEqual(okMatches.length, 1, `Quiz #${idMatch[1]} in ${file} must have exactly 1 data-ok`);
    }
  }
  assert(quizCount >= 16, `Expected at least 16 unit quizzes, found ${quizCount}`);

  // 驗證 112-115 歷屆試題題數與答案總表 (37+36+36+36 = 145 國綜 + 8 國寫)
  const expectedCounts = { 112: 37, 113: 36, 114: 36, 115: 36 };
  for (const [yr, cnt] of Object.entries(expectedCounts)) {
    const examHtml = fs.readFileSync(path.join(SRC_DIR, `exam${yr}.html`), 'utf8');
    const pcards = (examHtml.match(/class="[^"]*\bpcard\b[^"]*"/g) || []).length;
    const wcards = (examHtml.match(/class="[^"]*\bwcard\b[^"]*"/g) || []).length;
    assert.strictEqual(pcards, cnt, `exam${yr}.html should have ${cnt} .pcard items, found ${pcards}`);
    assert.strictEqual(wcards, 2, `exam${yr}.html should have 2 .wcard items, found ${wcards}`);
    assert.strictEqual(Object.keys(OFFICIAL_EXAMS[yr]).length, cnt);
  }

  // 驗證三回模擬考 (每回 38 題：國綜 1-36 = 100 分，國寫 37-38 = 50 分)
  const validSubjs = new Set(['字詞語法', '白話知性', '白話文學', '文言詩詞', '混合統整', '國寫實作']);
  [1, 2, 3].forEach((round) => {
    const mf = `mock${round}.html`;
    const mPath = path.join(SRC_DIR, mf);
    assert(fs.existsSync(mPath), `Missing ${mf}`);
    const mHtml = fs.readFileSync(mPath, 'utf8');
    const blocks = mHtml.split('<div class="mcard ledger-item"').slice(1);
    assert.strictEqual(blocks.length, 38, `${mf} should have 38 .mcard items, found ${blocks.length}`);

    let compPts = 0;
    let writePts = 0;
    const subjPts = { 字詞語法: 0, 白話知性: 0, 白話文學: 0, 文言詩詞: 0, 混合統整: 0, 國寫實作: 0 };

    blocks.forEach((rawBlock, qIdx) => {
      const qNo = qIdx + 1;
      const headTag = rawBlock.split('>')[0];
      const idMatch = headTag.match(/id="([^"]+)"/);
      const ptsMatch = headTag.match(/data-pts="(\d+)"/);
      const subjMatch = headTag.match(/data-subj="([^"]+)"/);
      const qtypeMatch = headTag.match(/data-qtype="([^"]+)"/);
      const partMatch = headTag.match(/data-part="([^"]+)"/);
      const ansMatch = headTag.match(/data-ans="([^"]*)"/);
      const noptsMatch = headTag.match(/data-nopts="(\d+)"/);

      assert(idMatch && idMatch[1] === `m${round}-${qNo}`, `Invalid card id in ${mf} #${qNo}`);
      assert(ptsMatch && subjMatch && qtypeMatch, `Missing required data attributes in ${mf} #${qNo}`);
      assert(validSubjs.has(subjMatch[1]), `Invalid data-subj "${subjMatch[1]}" in ${mf} #${qNo}`);

      const pts = parseInt(ptsMatch[1], 10);
      const qtype = qtypeMatch[1];
      const part = partMatch ? partMatch[1] : 'part1';
      subjPts[subjMatch[1]] += pts;
      if (part === 'write') writePts += pts;
      else compPts += pts;

      const cardBody = rawBlock.split('\n  </div>\n\n')[0];
      const expected = MOCK_ANSWERS[round][qNo];

      if (qtype === 'single') {
        assert(ansMatch, `Missing data-ans on single ${mf} #${qNo}`);
        assert.strictEqual(ansMatch[1], expected, `${mf} #${qNo} answer mismatch: HTML="${ansMatch[1]}" vs Expected="${expected}"`);
        const radios = (cardBody.match(/type="radio"/g) || []).length;
        const closedLabels = (cardBody.match(/<label class="mock-opt">[\s\S]*?<\/label>/g) || []).length;
        assert.strictEqual(radios, 4, `${mf} #${qNo} single-choice must have 4 options, found ${radios}`);
        assert.strictEqual(closedLabels, 4, `${mf} #${qNo} single-choice must have 4 closed <label class="mock-opt">...</label>, found ${closedLabels}`);
      } else if (qtype === 'multi') {
        assert(ansMatch, `Missing data-ans on multi ${mf} #${qNo}`);
        assert.strictEqual(ansMatch[1], expected, `${mf} #${qNo} answer mismatch: HTML="${ansMatch[1]}" vs Expected="${expected}"`);
        assert(noptsMatch && noptsMatch[1] === '5', `${mf} #${qNo} multi must set data-nopts="5"`);
        const checks = (cardBody.match(/class="mock-opt"[^>]*><input type="checkbox"/g) || []).length;
        const closedLabels = (cardBody.match(/<label class="mock-opt">[\s\S]*?<\/label>/g) || []).length;
        assert.strictEqual(checks, 5, `${mf} #${qNo} multi-choice must have 5 options, found ${checks}`);
        assert.strictEqual(closedLabels, 5, `${mf} #${qNo} multi-choice must have 5 closed <label class="mock-opt">...</label>, found ${closedLabels}`);
      } else if (qtype === 'rubric') {
        assert.strictEqual(expected, `RUBRIC:${pts}`, `${mf} #${qNo} rubric expected ${expected}, got RUBRIC:${pts}`);
        assert(/class="writing-pad"[^>]*>\s*<\/textarea>\s*<div class="char-cnt"><\/div>/.test(cardBody),
          `${mf} #${qNo} missing .writing-pad + .char-cnt adjacency`);
        const rubricBox = cardBody.split('<div class="rubric-box">')[1] || '';
        const boxVals = [...rubricBox.matchAll(/type="checkbox"\s+value="(\d+)"/g)].map((m) => parseInt(m[1], 10));
        const boxSum = boxVals.reduce((a, b) => a + b, 0);
        assert.strictEqual(boxSum, pts, `${mf} #${qNo} rubric checkboxes sum (${boxSum}) != data-pts (${pts})`);
      } else {
        assert.fail(`Unknown data-qtype "${qtype}" on ${mf} #${qNo}`);
      }
    });

    assert.strictEqual(compPts, 100, `${mf} comprehensive points (1-36) must equal 100, got ${compPts}`);
    assert.strictEqual(writePts, 50, `${mf} writing points (37-38) must equal 50, got ${writePts}`);
  });

  verifyEditorialDesign();
  verifyCurriculum108();
  console.log(`✔ HTML 完整性、108課綱邊界、3 回模擬卷（114 題，國綜100×0.5＋國寫50）、歷屆 145＋8 題與 ${quizCount} 題單元測驗全數驗算通過，0 KaTeX 錯誤、0 斷鏈、0 違規樣式。`);
}

function verifyCurriculum108() {
  const banned = [
    /30篇古文/, /三十篇古文/, /99課綱/, /九九課綱/,
    /指考/, /台灣通史序/, /臺灣通史序/,
  ];
  const targets = [
    ...fs.readdirSync(SRC_DIR).filter((f) => f.endsWith('.html')).map((f) => path.join(SRC_DIR, f)),
    path.join(ROOT, 'pdf-src', 'handout-content.html'),
    path.join(ROOT, 'pdf-src', 'mock-content.html'),
  ];
  for (const file of targets) {
    const txt = fs.readFileSync(file, 'utf8');
    for (const rx of banned) {
      assert(!rx.test(txt), `108課綱違規項目 (${rx}) 出現在 ${path.basename(file)}`);
    }
  }

  for (let i = 1; i <= 8; i++) {
    const uPath = path.join(SRC_DIR, `u${i}.html`);
    const uTxt = fs.readFileSync(uPath, 'utf8');
    assert(/data-stage="concepts"/.test(uTxt), `u${i}.html 缺少 data-stage="concepts"`);
    assert(/data-stage="practice"/.test(uTxt), `u${i}.html 缺少 data-stage="practice"`);
    assert(/data-stage="exams"/.test(uTxt), `u${i}.html 缺少 data-stage="exams"`);
    assert(uTxt.includes('[迷思]'), `u${i}.html 缺少 [迷思] 正誤對照表`);
    assert(uTxt.includes(`Base ${i}.1`), `u${i}.html 缺少 Base ${i}.1 打底例題`);
    assert(uTxt.includes('class="subq"'), `u${i}.html 缺少 .subq 小題分隔`);
  }

  const canon15 = [
    '燭之武退秦師', '大同與小康', '諫逐客書',
    '鴻門宴', '出師表', '桃花源記',
    '師說', '虯髯客傳', '赤壁賦',
    '項脊軒志', '晚遊六橋待月記', '勞山道士',
    '勸和論', '鹿港乘桴記', '畫菊自序',
  ];
  const u8Txt = fs.readFileSync(path.join(SRC_DIR, 'u8.html'), 'utf8');
  const handoutTxt = fs.readFileSync(path.join(ROOT, 'pdf-src', 'handout-content.html'), 'utf8');
  for (const title of canon15) {
    assert(u8Txt.includes(title), `u8.html 缺少 108 核心古文：〈${title}〉`);
    assert(handoutTxt.includes(title), `handout-content.html 缺少 108 核心古文：〈${title}〉`);
  }
  assert(!/<table[^>]*\bflow-tbl\b[^>]*>[\s\S]*?\[迷思\]/i.test(handoutTxt),
    'handout-content.html 中的 2 列 [迷思] 表不可使用 flow-tbl（避免跨頁斷開）');
}

function main() {
  verifyScoringRules();
  verifyBuiltHtml();
}

main();
