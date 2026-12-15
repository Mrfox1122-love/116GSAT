#!/usr/bin/env node
/**
 * 學測社會科全書（網頁＋雙 PDF）獨立自動化驗證器：
 * 1) 驗證 112–115 年官方真題 259 題答案、學科配分(48/48/48=144)、十三單元標籤
 * 2) 驗證 9 大單元 18+ 隨堂測驗唯一 ID 與單一正確選項
 * 3) 驗證 Mock 1~3 共 192 題配分(48/48/48=144)、Part1(76)+Part2(68=32+36)、正解、Rubric 總和、數理驗算與 115 五標
 * 4) 驗證 index.html（KaTeX 預編譯完全、無 CDN、無斷鏈 data-go/data-jump、SVG viewBox <= 500）
 * 5) 驗證 Editorial Design 規範（無圓角／陰影／漸層／Emoji／日文假名／未轉義 $）與雙 PDF 完整性
 */
'use strict';

const fs = require('fs');
const path = require('path');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const PDF_SRC = path.join(ROOT, 'pdf-src');
const PDF_OUT = path.join(ROOT, 'pdf');

const VALID_SUBJS = new Set(['歷史', '地理', '公民']);
const VALID_UNITS = new Set([
  '世界史', '臺灣史', '經濟', '政治與民主人權', '中國史',
  '區域與國際', '產業與經濟活動', '東亞與海域交流',
  '自然環境', '人口與都市', '地理技能與GIS', '法律', '社會與媒體文化'
]);

// =========================================================================
// 1. 112–115 官方 259 題標準答案與非選配分對照表
// =========================================================================
const OFFICIAL_EXAMS = {
  115: {
    1:'D', 2:'A', 3:'D', 4:'C', 5:'B', 6:'B', 7:'D', 8:'A', 9:'C', 10:'B',
    11:'A', 12:'A', 13:'D', 14:'D', 15:'C', 16:'C', 17:'D', 18:'B', 19:'D', 20:'C',
    21:'D', 22:'A', 23:'A', 24:'D', 25:'B', 26:'A', 27:'C', 28:'C', 29:'D', 30:'A',
    31:'D', 32:'B', 33:'C', 34:'C', 35:'B', 36:'A', 37:'C', 38:'B', 39:'D', 40:'RUBRIC:3',
    41:'B', 42:'RUBRIC:3', 43:'D', 44:'RUBRIC:4', 45:'A', 46:'RUBRIC:4', 47:'C', 48:'D', 49:'RUBRIC:3', 50:'C',
    51:'B', 52:'RUBRIC:4', 53:'B', 54:'RUBRIC:3', 55:'B', 56:'RUBRIC:3', 57:'B', 58:'C', 59:'A', 60:'RUBRIC:3',
    61:'C', 62:'C', 63:'RUBRIC:3', 64:'D', 65:'RUBRIC:3'
  },
  114: {
    1:'C', 2:'D', 3:'B', 4:'D', 5:'A', 6:'B', 7:'C', 8:'D', 9:'A', 10:'B',
    11:'C', 12:'D', 13:'D', 14:'A', 15:'B', 16:'B', 17:'C', 18:'A', 19:'B', 20:'C',
    21:'D', 22:'C', 23:'C', 24:'B', 25:'A', 26:'A', 27:'A', 28:'C', 29:'B', 30:'D',
    31:'D', 32:'D', 33:'C', 34:'A', 35:'D', 36:'D', 37:'A', 38:'B', 39:'B', 40:'C',
    41:'B', 42:'A', 43:'C', 44:'A', 45:'B', 46:'RUBRIC:3', 47:'A', 48:'D', 49:'RUBRIC:3', 50:'D',
    51:'RUBRIC:4', 52:'B', 53:'RUBRIC:3', 54:'C', 55:'RUBRIC:3', 56:'RUBRIC:4', 57:'B', 58:'RUBRIC:5', 59:'C', 60:'D',
    61:'RUBRIC:3', 62:'A', 63:'RUBRIC:4', 64:'RUBRIC:4'
  },
  113: {
    1:'B', 2:'A', 3:'B', 4:'B', 5:'D', 6:'D', 7:'A', 8:'C', 9:'B', 10:'A',
    11:'B', 12:'C', 13:'A', 14:'C', 15:'D', 16:'D', 17:'A', 18:'A', 19:'D', 20:'D',
    21:'D', 22:'C', 23:'A', 24:'D', 25:'C', 26:'D', 27:'B', 28:'C', 29:'B', 30:'C',
    31:'A', 32:'B', 33:'C', 34:'D', 35:'B', 36:'D', 37:'A', 38:'RUBRIC:3', 39:'B', 40:'RUBRIC:4',
    41:'D', 42:'B', 43:'RUBRIC:4', 44:'C', 45:'C', 46:'RUBRIC:3', 47:'D', 48:'D', 49:'RUBRIC:3', 50:'RUBRIC:4',
    51:'D', 52:'C', 53:'RUBRIC:4', 54:'A', 55:'D', 56:'D', 57:'RUBRIC:3', 58:'D', 59:'D', 60:'RUBRIC:4',
    61:'C', 62:'B', 63:'C', 64:'RUBRIC:4'
  },
  112: {
    1:'B', 2:'D', 3:'C', 4:'D', 5:'B', 6:'B', 7:'A', 8:'C', 9:'B', 10:'D',
    11:'C', 12:'C', 13:'C', 14:'D', 15:'D', 16:'C', 17:'A', 18:'D', 19:'D', 20:'C',
    21:'D', 22:'C', 23:'C', 24:'B', 25:'A', 26:'D', 27:'D', 28:'B', 29:'A', 30:'B',
    31:'B', 32:'D', 33:'A', 34:'C', 35:'D', 36:'B', 37:'A', 38:'A', 39:'B', 40:'A',
    41:'C', 42:'D', 43:'C', 44:'D', 45:'B', 46:'C', 47:'RUBRIC:3', 48:'B', 49:'RUBRIC:3', 50:'D',
    51:'RUBRIC:3', 52:'B', 53:'A', 54:'RUBRIC:3', 55:'D', 56:'RUBRIC:3', 57:'B', 58:'C', 59:'RUBRIC:3', 60:'C',
    61:'RUBRIC:4', 62:'RUBRIC:4', 63:'C', 64:'D', 65:'RUBRIC:3', 66:'RUBRIC:3'
  }
};

// =========================================================================
// 2. 三回全真模擬考 192 題答案對照表 (每回 64 題：1-38 Part1, 39-64 Part2)
// =========================================================================
const MOCK_ANSWERS = {
  1: {
    1:'C', 2:'B', 3:'D', 4:'A', 5:'C', 6:'A', 7:'B', 8:'D', 9:'B', 10:'D',
    11:'A', 12:'C', 13:'B', 14:'C', 15:'A', 16:'D', 17:'B', 18:'A', 19:'C', 20:'D',
    21:'A', 22:'B', 23:'D', 24:'A', 25:'C', 26:'B', 27:'A', 28:'D', 29:'C', 30:'B',
    31:'D', 32:'A', 33:'C', 34:'D', 35:'C', 36:'B', 37:'D', 38:'A',
    39:'B', 40:'A', 41:'RUBRIC:3', 42:'RUBRIC:4', 43:'C', 44:'B', 45:'C', 46:'RUBRIC:4',
    47:'A', 48:'C', 49:'D', 50:'RUBRIC:3', 51:'RUBRIC:4', 52:'A', 53:'C', 54:'D',
    55:'RUBRIC:3', 56:'A', 57:'D', 58:'B', 59:'RUBRIC:4', 60:'RUBRIC:4', 61:'RUBRIC:3', 62:'B',
    63:'RUBRIC:4', 64:'D'
  },
  2: {
    1:'B', 2:'A', 3:'C', 4:'D', 5:'A', 6:'C', 7:'B', 8:'D', 9:'A', 10:'C',
    11:'B', 12:'D', 13:'A', 14:'B', 15:'C', 16:'D', 17:'B', 18:'C', 19:'B', 20:'D',
    21:'A', 22:'C', 23:'B', 24:'D', 25:'A', 26:'C', 27:'B', 28:'A', 29:'B', 30:'D',
    31:'C', 32:'A', 33:'D', 34:'B', 35:'A', 36:'D', 37:'C', 38:'B',
    39:'B', 40:'D', 41:'A', 42:'RUBRIC:4', 43:'RUBRIC:4', 44:'C', 45:'RUBRIC:4', 46:'B',
    47:'D', 48:'A', 49:'RUBRIC:3', 50:'D', 51:'C', 52:'RUBRIC:3', 53:'B', 54:'RUBRIC:4',
    55:'A', 56:'RUBRIC:3', 57:'C', 58:'RUBRIC:4', 59:'D', 60:'B', 61:'RUBRIC:4', 62:'C',
    63:'D', 64:'RUBRIC:3'
  },
  3: {
    1:'D', 2:'B', 3:'A', 4:'C', 5:'C', 6:'A', 7:'D', 8:'B', 9:'C', 10:'A',
    11:'D', 12:'B', 13:'C', 14:'A', 15:'D', 16:'B', 17:'A', 18:'D', 19:'C', 20:'B',
    21:'A', 22:'D', 23:'C', 24:'B', 25:'A', 26:'D', 27:'C', 28:'B', 29:'A', 30:'D',
    31:'C', 32:'B', 33:'D', 34:'B', 35:'A', 36:'C', 37:'D', 38:'A',
    39:'C', 40:'RUBRIC:4', 41:'B', 42:'RUBRIC:3', 43:'D', 44:'A', 45:'D', 46:'RUBRIC:4',
    47:'RUBRIC:4', 48:'B', 49:'C', 50:'RUBRIC:4', 51:'A', 52:'RUBRIC:3', 53:'D', 54:'B',
    55:'C', 56:'RUBRIC:3', 57:'A', 58:'RUBRIC:4', 59:'C', 60:'RUBRIC:4', 61:'B', 62:'D',
    63:'A', 64:'RUBRIC:3'
  }
};

function extractDivBlock(html, openStart) {
  let depth = 0;
  const rx = /<\/?div(?=\s|>)/gi;
  rx.lastIndex = openStart;
  while (true) {
    const m = rx.exec(html);
    if (!m) return { block: html.slice(openStart), end: html.length };
    if (m[0].toLowerCase().startsWith('</')) {
      depth--;
      if (depth === 0) {
        const gt = html.indexOf('>', m.index);
        return { block: html.slice(openStart, gt + 1), end: gt + 1 };
      }
    } else {
      depth++;
    }
  }
}

function verifyScoringAndMath() {
  // 驗證 115 五標級距 7.80133 與門檻邏輯
  const appJs = fs.readFileSync(path.join(SRC, 'app.js'), 'utf8');
  assert(appJs.includes('7.80133'), 'src/app.js must document 115 step 7.80133');
  const step = 7.80133;
  assert.strictEqual(Number((14 * step).toFixed(2)), 109.22); // 15級分門檻
  assert(Math.abs(12 * step - 93.61) < 0.02, '12 * step close to 93.61'); // 115 頂標 13級分下界
  ['109.22', '101.42', '93.61', '85.81', '70.21', '54.61', '46.81'].forEach((v) => {
    assert(appJs.includes(v), `src/app.js missing 115 cutoff ${v}`);
  });

  // 模擬卷數理經濟獨立驗算斷言
  // 1) Mock 2 #44 等高線 1:25,000, 4cm, 200m->100m 坡度 = 10%
  const horizMeters = 4 * 250;
  const slopePct = ((200 - 100) / horizMeters) * 100;
  assert.strictEqual(slopePct, 10, 'Mock 2 #44 slope must equal 10%');

  // 2) Mock 2 #51-#52 比較利益 (美: 2晶片 vs 10小麥; 臺: 3晶片 vs 6小麥)
  const usOcChip = 10 / 2;
  const twOcChip = 6 / 3;
  assert.strictEqual(usOcChip, 5);
  assert.strictEqual(twOcChip, 2);
  assert(twOcChip < usOcChip, 'TW must hold comparative advantage in chips');

  // 3) Mock 3 #42 並立制 vs 聯立制席次 (100席: 區50+不50, 甲黨區35, 票40%)
  const parallelSeats = 35 + Math.round(50 * 0.4);
  const mmpTotal = Math.round(100 * 0.4);
  const mmpPrAdd = mmpTotal - 35;
  assert.strictEqual(parallelSeats, 55, 'Mock 3 #42 parallel seats = 55');
  assert.strictEqual(mmpTotal, 40, 'Mock 3 #42 MMP total = 40');
  assert.strictEqual(mmpPrAdd, 5, 'Mock 3 #42 MMP PR fill = 5');

  // 4) Unit Base drills numerical checks (U5, U7, U8, U9)
  assert.strictEqual(45000 / (30 * 2), 750, 'U5 Base 5.2 threshold A = 750');
  assert.strictEqual(90000 / (30 * 2), 1500, 'U5 Base 5.2 threshold B = 1500');
  assert.strictEqual(32000 / 50, 640);
  assert.strictEqual(16000 / 20, 800);
  assert.strictEqual((32000 - 10000) / 50, 440);
  assert.strictEqual((16000 - 10000) / 20, 300);
  assert.strictEqual(800 + 10 + (200 - 120), 890, 'U7 Base 7.2 GDP = 890');
  assert.strictEqual(1200 * (1 / 3) * 0.5, 200, 'U9 Base 9.1 reserved share = 200');
}

function verifyPastExams() {
  const expectedCounts = { 115: 65, 114: 64, 113: 64, 112: 66 };
  const expectedSubjPts = {
    115: { 歷史: 54, 地理: 47, 公民: 43 },
    114: { 歷史: 59, 地理: 46, 公民: 39 },
    113: { 歷史: 61, 地理: 38, 公民: 45 },
    112: { 歷史: 57, 地理: 48, 公民: 39 },
  };
  let grandTotalQ = 0;

  for (const [yr, cnt] of Object.entries(expectedCounts)) {
    const html = fs.readFileSync(path.join(SRC, `exam${yr}.html`), 'utf8');
    const seenIds = new Set();
    const subjPts = { 歷史: 0, 地理: 0, 公民: 0 };
    let yrTotalPts = 0;

    const cardRx = /<div\s+class="[^"]*\bpcard\b[^"]*"[^>]*>/g;
    let m;
    let qCount = 0;
    while ((m = cardRx.exec(html)) !== null) {
      qCount++;
      const res = extractDivBlock(html, m.index);
      const tag = m[0];
      const id = (tag.match(/id="([^"]+)"/) || [])[1];
      const subj = (tag.match(/data-subj="([^"]+)"/) || [])[1];
      const unit = (tag.match(/data-unit="([^"]+)"/) || [])[1];
      const pts = parseInt((tag.match(/data-pts="(\d+)"/) || [])[1], 10);
      const ans = (tag.match(/data-ans="([^"]*)"/) || [])[1];

      assert(id, `Missing id in exam${yr}.html`);
      const qNo = parseInt(id.split('-')[1], 10);
      assert.strictEqual(id, `q${yr}-${qNo}`, `Unexpected card id ${id} in exam${yr}.html`);
      assert(!seenIds.has(id), `Duplicate id ${id}`);
      seenIds.add(id);

      assert(VALID_SUBJS.has(subj), `Invalid data-subj "${subj}" in ${id}`);
      assert(VALID_UNITS.has(unit), `Invalid data-unit "${unit}" in ${id}`);
      assert(!tag.includes('multi'), `GSAT Social Studies allows NO multi-choice (${id})`);

      const expected = OFFICIAL_EXAMS[yr][qNo];
      assert.strictEqual(ans, expected, `exam${yr} #${qNo}: data-ans="${ans}" vs official="${expected}"`);
      if (expected.startsWith('RUBRIC:')) {
        assert.strictEqual(pts, parseInt(expected.split(':')[1], 10), `Rubric pts mismatch on ${id}`);
      } else {
        assert.strictEqual(pts, 2, `Single-choice must be 2 pts on ${id}`);
      }
      assert(res.block.includes('<div class="sol">'), `Missing .sol explanation in ${id}`);

      subjPts[subj] += pts;
      yrTotalPts += pts;
    }

    assert.strictEqual(qCount, cnt, `exam${yr}.html expected ${cnt} Qs, got ${qCount}`);
    assert.strictEqual(yrTotalPts, 144, `exam${yr}.html total pts = ${yrTotalPts} != 144`);
    assert.strictEqual(subjPts['歷史'], expectedSubjPts[yr]['歷史'], `exam${yr} 歷史=${subjPts['歷史']}`);
    assert.strictEqual(subjPts['地理'], expectedSubjPts[yr]['地理'], `exam${yr} 地理=${subjPts['地理']}`);
    assert.strictEqual(subjPts['公民'], expectedSubjPts[yr]['公民'], `exam${yr} 公民=${subjPts['公民']}`);
    grandTotalQ += qCount;
  }
  assert.strictEqual(grandTotalQ, 259, `Expected 259 total past exam questions, got ${grandTotalQ}`);
}

function verifyUnitQuizzes() {
  const quizIds = new Set();
  let quizCount = 0;

  for (let u = 1; u <= 9; u++) {
    const fname = `u${u}.html`;
    const html = fs.readFileSync(path.join(SRC, fname), 'utf8');
    const qzRx = /<div\s+class="quiz"[^>]*>/g;
    let m;
    while ((m = qzRx.exec(html)) !== null) {
      quizCount++;
      const res = extractDivBlock(html, m.index);
      const tag = m[0];
      const id = (tag.match(/id="([^"]+)"/) || [])[1];
      const subj = (tag.match(/data-subj="([^"]+)"/) || [])[1];
      const unit = (tag.match(/data-unit="([^"]+)"/) || [])[1];

      assert(id && !quizIds.has(id), `Missing or duplicate quiz id in ${fname}: ${id}`);
      quizIds.add(id);
      assert(VALID_SUBJS.has(subj), `Invalid quiz data-subj "${subj}" in ${id}`);
      assert(VALID_UNITS.has(unit), `Invalid quiz data-unit "${unit}" in ${id}`);

      const liMatches = res.block.match(/<li[\s>]/g) || [];
      assert.strictEqual(liMatches.length, 4, `Quiz ${id} must have 4 <li> options, found ${liMatches.length}`);
      const okMatches = res.block.match(/\bdata-ok\b/g) || [];
      assert.strictEqual(okMatches.length, 1, `Quiz ${id} must have strictly 1 data-ok option`);
      assert(/<div class="why">[\s\S]*?\S[\s\S]*?<\/div>/.test(res.block), `Quiz ${id} missing explanation in .why`);
    }
  }
  assert(quizCount >= 18, `Expected >= 18 unit quizzes across u1..u9, found ${quizCount}`);
  return quizCount;
}

function verifyMockExams() {
  [1, 2, 3].forEach((round) => {
    const mf = `mock${round}.html`;
    const html = fs.readFileSync(path.join(SRC, mf), 'utf8');
    const cardRx = /<div\s+class="mcard[^"]*"[^>]*>/g;
    let m;
    let qCount = 0;
    let part1Pts = 0;
    let part2Pts = 0;
    let part2SinglePts = 0;
    let part2RubricPts = 0;
    const subjPts = { 歷史: 0, 地理: 0, 公民: 0 };

    while ((m = cardRx.exec(html)) !== null) {
      qCount++;
      const res = extractDivBlock(html, m.index);
      const block = res.block;
      const tag = m[0];
      const id = (tag.match(/id="([^"]+)"/) || [])[1];
      const pts = parseInt((tag.match(/data-pts="(\d+)"/) || [])[1], 10);
      const subj = (tag.match(/data-subj="([^"]+)"/) || [])[1];
      const unit = (tag.match(/data-unit="([^"]+)"/) || [])[1];
      const qtype = (tag.match(/data-qtype="([^"]+)"/) || [])[1];
      const part = (tag.match(/data-part="([^"]+)"/) || [])[1];
      const ans = (tag.match(/data-ans="([^"]*)"/) || [])[1];

      assert.strictEqual(id, `m${round}-${qCount}`, `Card id mismatch in ${mf}: expected m${round}-${qCount}, got ${id}`);
      assert(VALID_SUBJS.has(subj), `Invalid data-subj "${subj}" on ${id}`);
      assert(VALID_UNITS.has(unit), `Invalid data-unit "${unit}" on ${id}`);
      assert(!tag.includes('multi') && qtype !== 'multi', `Social mock must NOT have multi-choice (${id})`);

      subjPts[subj] += pts;
      if (part === 'part1') {
        assert.strictEqual(qtype, 'single', `${id} in part1 must be single`);
        part1Pts += pts;
      } else {
        assert.strictEqual(part, 'part2', `${id} invalid data-part "${part}"`);
        part2Pts += pts;
        if (qtype === 'single') part2SinglePts += pts;
        else part2RubricPts += pts;
      }

      const expected = MOCK_ANSWERS[round][qCount];
      if (qtype === 'single') {
        assert.strictEqual(pts, 2, `${id} single-choice must be 2 pts`);
        assert.strictEqual(ans, expected, `${id} data-ans="${ans}" vs expected="${expected}"`);
        const optMatches = block.match(/<label class="mock-opt">[\s\S]*?<\/label>/g) || [];
        assert.strictEqual(optMatches.length, 4, `${id} must have 4 options`);
        // 檢核解析框 .step-kicker 內含正確選項代號
        const kickerM = block.match(/<div class="step-kicker">([\s\S]*?)<\/div>/);
        assert(kickerM && kickerM[1].includes(`(${expected})`), `${id} solution kicker "${kickerM?.[1]}" should confirm (${expected})`);
      } else if (qtype === 'rubric') {
        assert.strictEqual(expected, `RUBRIC:${pts}`, `${id} expected ${expected}, got RUBRIC:${pts}`);
        assert(/class="writing-pad"[^>]*>\s*<\/textarea>\s*<div class="char-cnt">[^<]*<\/div>/.test(block),
          `${id} missing .writing-pad + adjacent .char-cnt`);
        const rubIdx = block.indexOf('<div class="rubric-box">');
        assert(rubIdx !== -1, `${id} missing .rubric-box`);
        const rubBlock = extractDivBlock(block, rubIdx).block;
        const vals = [...rubBlock.matchAll(/type="checkbox"\s+value="(\d+)"/g)].map((x) => parseInt(x[1], 10));
        const valSum = vals.reduce((a, b) => a + b, 0);
        assert.strictEqual(valSum, pts, `${id} rubric checkboxes sum (${valSum}) != data-pts (${pts})`);
      } else {
        assert.fail(`Unknown data-qtype "${qtype}" on ${id}`);
      }
      assert(block.includes('<div class="sol">'), `${id} missing .sol explanation`);
    }

    assert.strictEqual(qCount, 64, `${mf} expected 64 Qs, got ${qCount}`);
    assert.strictEqual(part1Pts, 76, `${mf} Part1 pts = ${part1Pts} != 76`);
    assert.strictEqual(part2Pts, 68, `${mf} Part2 pts = ${part2Pts} != 68`);
    assert.strictEqual(part2SinglePts, 32, `${mf} Part2 single pts = ${part2SinglePts} != 32`);
    assert.strictEqual(part2RubricPts, 36, `${mf} Part2 rubric pts = ${part2RubricPts} != 36`);
    assert.strictEqual(subjPts['歷史'], 48, `${mf} 歷史 pts = ${subjPts['歷史']} != 48`);
    assert.strictEqual(subjPts['地理'], 48, `${mf} 地理 pts = ${subjPts['地理']} != 48`);
    assert.strictEqual(subjPts['公民'], 48, `${mf} 公民 pts = ${subjPts['公民']} != 48`);
  });
}

function verifyEditorialDesign() {
  const kanaRx = /[\u3040-\u309F\u30A1-\u30FA\u30FC-\u30FF\u31F0-\u31FF]/;
  const emojiRx = /[\u{1F300}-\u{1FAFF}\u{26A0}\u{2705}\u{23F1}]/u;

  const inspectDir = (dir, exts) => {
    for (const f of fs.readdirSync(dir)) {
      if (!exts.some((ext) => f.endsWith(ext))) continue;
      if (f.startsWith('dist-')) continue;
      const fp = path.join(dir, f);
      const txt = fs.readFileSync(fp, 'utf8');

      if (f.endsWith('.css')) {
        for (const m of txt.matchAll(/box-shadow\s*:\s*([^;}\r\n]+)/gi)) {
          assert.strictEqual(m[1].trim().toLowerCase(), 'none', `Editorial CSS violation [box-shadow] in ${f}: ${m[0]}`);
        }
        for (const m of txt.matchAll(/backdrop-filter\s*:\s*([^;}\r\n]+)/gi)) {
          assert.strictEqual(m[1].trim().toLowerCase(), 'none', `Editorial CSS violation [backdrop-filter] in ${f}: ${m[0]}`);
        }
        for (const m of txt.matchAll(/border-radius\s*:\s*([^;}\r\n]+)/gi)) {
          const okZero = m[1].trim().split(/\s+/).every((v) => /^0(?:px|%|em|rem)?$/i.test(v));
          assert(okZero, `Editorial CSS violation [border-radius] in ${f}: ${m[0]}`);
        }
        const gradM = txt.match(/(linear|radial)-gradient\s*\(/i);
        assert(!gradM, `Editorial CSS violation [gradient] in ${f}: ${gradM?.[0]}`);
        const thickLeft = txt.match(/border-left\s*:\s*[3-9](?:\.\d+)?px/i);
        assert(!thickLeft, `Editorial CSS violation [thick-left-border] in ${f}: ${thickLeft?.[0]}`);
      }
      assert(!kanaRx.test(txt), `Japanese kana found in ${f}: ${txt.match(kanaRx)?.[0]}`);
      assert(!emojiRx.test(txt), `Emoji found in ${f}: ${txt.match(emojiRx)?.[0]}`);

      if (f.endsWith('.html') || f === 'svgs.js') {
        const rawDollar = txt.match(/(^|[^\\$])\$([^$]|$)/);
        assert(!rawDollar, `Unescaped raw "$" delimiter found in ${f}: "${txt.slice(Math.max(0, rawDollar?.index - 15), (rawDollar?.index || 0) + 25)}"`);
      }

      // Check SVG viewBox widths (hero mindmap max 920px; all other inline & PDF SVGs <= 500)
      const svgTags = [...txt.matchAll(/<svg\b[^>]*>/gi)];
      svgTags.forEach((sm) => {
        const vb = sm[0].match(/viewBox="([^"]+)"/i);
        assert(vb, `Missing viewBox on <svg> in ${f}: ${sm[0]}`);
        const parts = vb[1].trim().split(/\s+/).map(Number);
        const maxW = (f === 'home.html' && dir === SRC) ? 920 : 500;
        assert(parts.length === 4 && parts[2] <= maxW, `SVG viewBox width > ${maxW} in ${f}: ${vb[1]}`);
      });
    }
  };

  inspectDir(SRC, ['.html', '.css', '.js']);
  inspectDir(PDF_SRC, ['.html', '.css', '.js']);
}

function verifyCurriculum108() {
  const banned = [
    /99\s*課綱/,
    /指考/,
    /公民與社會選修/,
    /選修歷史/,
    /選修地理/,
    /選修公民/,
    /大法官審理案件/,
    /大法官會議/,
    /20\s*歲成年/,
    /二十歲成年/,
    /禁治產/,
  ];
  const targets = [
    ...fs.readdirSync(SRC).filter((f) => f.endsWith('.html')).map((f) => path.join(SRC, f)),
    path.join(PDF_SRC, 'handout-content.html'),
    path.join(PDF_SRC, 'mock-content.html'),
  ];
  for (const file of targets) {
    const txt = fs.readFileSync(file, 'utf8');
    for (const rx of banned) {
      assert(!rx.test(txt), `108課綱與現行法制違規項目 (${rx}) 出現在 ${path.basename(file)}`);
    }
  }
  for (let u = 1; u <= 9; u++) {
    const uTxt = fs.readFileSync(path.join(SRC, `u${u}.html`), 'utf8');
    ['concepts', 'practice', 'exams'].forEach((st) => {
      assert(uTxt.includes(`data-stage="${st}"`), `u${u}.html missing data-stage="${st}"`);
    });
    assert(uTxt.includes('[迷思]'), `u${u}.html missing [迷思] comparison table`);
    assert(uTxt.includes(`Base ${u}.1`), `u${u}.html missing Base ${u}.1 drill`);
    assert(uTxt.includes(`Ex ${u}.1`), `u${u}.html missing Ex ${u}.1 breakdown`);
  }
  const handoutTxt = fs.readFileSync(path.join(PDF_SRC, 'handout-content.html'), 'utf8');
  assert(!/<table[^>]*flow-tbl[\s\S]*?\[迷思\]/i.test(handoutTxt), 'handout-content.html must NOT use flow-tbl on 2-row [迷思] tables');
}

function verifyBuiltHtmlAndPdf() {
  verifyCurriculum108();
  const indexPath = path.join(ROOT, 'index.html');
  assert(fs.existsSync(indexPath), 'Missing built index.html (run npm run build first)');
  const idx = fs.readFileSync(indexPath, 'utf8');

  assert(!idx.includes('<!--@'), 'Uncompiled <!--@--> include directive in index.html');
  assert(!idx.includes('katex-error'), 'Found .katex-error in built index.html');
  assert(!idx.includes('cdn.jsdelivr.net') && !idx.includes('fonts.googleapis.com'), 'External CDN link forbidden in offline index.html');
  assert(idx.includes('data:font/woff2;base64,'), 'Missing Base64 embedded KaTeX .woff2 font in index.html');

  // Verify no unrendered LaTeX delimiters outside <script>
  const htmlWithoutScripts = idx.replace(/<script[\s\S]*?<\/script>/gi, '');
  assert(!/\\\[|\\\(|\\\]|\\\)/.test(htmlWithoutScripts), 'Found raw LaTeX delimiter outside <script> in index.html');
  assert(!/\$\$/.test(htmlWithoutScripts), 'Found raw $$ delimiter in index.html');

  // Verify all data-go and data-jump targets exist in rendered DOM
  const ids = new Set([...htmlWithoutScripts.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  for (const m of htmlWithoutScripts.matchAll(/data-go="([^"]+)"/g)) {
    assert(ids.has('v-' + m[1]), `Broken data-go="${m[1]}" target #v-${m[1]} missing`);
  }
  for (const m of htmlWithoutScripts.matchAll(/data-jump="([^"]+)"/g)) {
    assert(ids.has(m[1]), `Broken data-jump="${m[1]}" target #${m[1]} missing`);
  }

  // Verify Dual A4 PDFs & clean dist HTMLs
  const pdfFiles = ['學測社會_核心講義.pdf', '學測社會_全真模擬卷與詳解.pdf'];
  pdfFiles.forEach((pf) => {
    const p = path.join(PDF_OUT, pf);
    assert(fs.existsSync(p), `Missing compiled PDF: ${p}`);
    const sz = fs.statSync(p).size;
    assert(sz >= 50000, `PDF too small (${sz} B): ${p}`);
  });

  ['dist-handout.html', 'dist-mock.html'].forEach((df) => {
    const p = path.join(PDF_SRC, df);
    assert(fs.existsSync(p), `Missing built intermediate HTML: ${p}`);
    const dHtml = fs.readFileSync(p, 'utf8');
    assert(!dHtml.includes('katex-error'), `Found .katex-error in ${df}`);
    assert(!/\\\[|\\\(|\\\]|\\\)/.test(dHtml), `Unrendered LaTeX in ${df}`);
    assert(!/\{\{(?:SVG:|ROUND_)/.test(dHtml), `Unreplaced template placeholder in ${df}`);
  });
}

function main() {
  verifyScoringAndMath();
  verifyPastExams();
  const quizCount = verifyUnitQuizzes();
  verifyMockExams();
  verifyEditorialDesign();
  verifyBuiltHtmlAndPdf();

  console.log(
    `✔ PASS | 歷屆 112–115 真題 (259 題, 4×144分/依各屆真實配分)、單元隨堂測 (${quizCount} 題)、三回模擬考 (192 題, 3×144分/48H+48G+48C)、115 五標驗算、index.html 離線完整性、Editorial 樣式規範與雙 PDF 編譯全部通過！`
  );
}

main();
