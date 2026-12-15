#!/usr/bin/env node
/**
 * 學測自然科雙 PDF 編譯器：
 * 1) 結合 handout-content.html + svgs.js → 預編譯 KaTeX + Base64字型 → Chrome Headless → 學測自然_核心講義.pdf
 * 2) 解析 src/mock1~3.html（單一事實來源）注入 mock-content.html → 學測自然_全真模擬卷與詳解.pdf
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { pathToFileURL } = require('url');
const katex = require('katex');
const { SVGS } = require('./pdf-src/svgs');

const ROOT = __dirname;
const PDF_SRC = path.join(ROOT, 'pdf-src');
const OUT_DIR = path.join(ROOT, 'pdf');
const KATEX_DIST = path.join(ROOT, 'node_modules', 'katex', 'dist');
const FONTS_DIR = path.join(KATEX_DIST, 'fonts');

const CHROME_PATHS = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
];

const MACROS = {
  '\\dd': '\\mathrm{d}',
  '\\ee': '\\mathrm{e}',
  '\\deg': '^\\circ',
  '\\ce': '\\mathrm{#1}',
};

function findChrome() {
  for (const p of CHROME_PATHS) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('Google Chrome executable not found for headless PDF generation.');
}

function renderLatexInHtml(html) {
  let out = '';
  let i = 0;
  let count = 0;
  while (i < html.length) {
    if (html.startsWith('<!--', i)) {
      const end = html.indexOf('-->', i + 4);
      const stop = end === -1 ? html.length : end + 3;
      out += html.slice(i, stop);
      i = stop;
      continue;
    }
    if (html[i] === '\\' && (html[i + 1] === '[' || html[i + 1] === '(')) {
      const isDisplay = html[i + 1] === '[';
      const closeTok = isDisplay ? '\\]' : '\\)';
      const end = html.indexOf(closeTok, i + 2);
      if (end === -1) throw new Error(`Unclosed math near: ${html.slice(i, i + 80)}`);
      const tex = html.slice(i + 2, end)
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&');
      out += katex.renderToString(tex, {
        displayMode: isDisplay,
        throwOnError: true,
        macros: MACROS,
        strict: 'ignore',
        output: 'html',
      });
      count++;
      i = end + 2;
      continue;
    }
    out += html[i];
    i++;
  }
  return { html: out, count };
}

function buildInlinedKatexCss() {
  let css = fs.readFileSync(path.join(KATEX_DIST, 'katex.min.css'), 'utf8');
  css = css.replace(
    /url\(fonts\/([^)]+\.woff2)\)\s*format\("woff2"\)(?:,url\(fonts\/[^)]+\.woff\)\s*format\("woff"\))?(?:,url\(fonts\/[^)]+\.ttf\)\s*format\("truetype"\))?/g,
    (_, fname) => {
      const b64 = fs.readFileSync(path.join(FONTS_DIR, fname)).toString('base64');
      return `url(data:font/woff2;base64,${b64}) format("woff2")`;
    }
  );
  return css;
}

function wrapPrintDoc(title, css, katexCss, bodyHtml) {
  return `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<title>${title}</title>
<style>
${katexCss}
</style>
<style>
${css}
</style>
</head>
<body>
${bodyHtml}
</body>
</html>`;
}

/** 平衡式 <div> 區塊擷取器 */
function extractDivBlock(html, openStart) {
  let depth = 0;
  let pos = openStart;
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
    pos = m.index + m[0].length;
  }
}

function innerContentOfDiv(block) {
  const firstGt = block.indexOf('>');
  const lastClose = block.lastIndexOf('</div>');
  return block.slice(firstGt + 1, lastClose).trim();
}

function stripTagsLen(str) {
  return str
    .replace(/\\\(|\\\)|\\\[|\\\]/g, '')
    .replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/\\[a-zA-Z]+/g, '')
    .replace(/<[^>]+>/g, '')
    .trim().length;
}

/** 解析 mockX.html，直接產生測驗頁面與強制換頁解答頁 */
function compileMockRound(roundNo, subtitle, leadNote) {
  const srcHtml = fs.readFileSync(path.join(ROOT, 'src', `mock${roundNo}.html`), 'utf8');
  const tokens = [];

  const scanRx = /<div class="(passage-box|mcard[^"]*)"|<h2 id="m\d+-part([12])">([\s\S]*?)<\/h2>/gi;
  let pos = 0;
  while (true) {
    scanRx.lastIndex = pos;
    const m = scanRx.exec(srcHtml);
    if (!m) break;
    if (m[2]) {
      tokens.push({ type: 'part', part: m[2], title: m[3].trim() });
      pos = m.index + m[0].length;
    } else if (m[1] === 'passage-box') {
      const res = extractDivBlock(srcHtml, m.index);
      tokens.push({ type: 'passage', inner: innerContentOfDiv(res.block) });
      pos = res.end;
    } else {
      const res = extractDivBlock(srcHtml, m.index);
      const block = res.block;
      const openTag = block.slice(0, block.indexOf('>') + 1);
      const qtype = (openTag.match(/data-qtype="([^"]+)"/) || [])[1];
      const ans = (openTag.match(/data-ans="([^"]*)"/) || [])[1];
      const pts = (openTag.match(/data-pts="(\d+)"/) || [])[1];
      const subj = (openTag.match(/data-subj="([^"]+)"/) || [])[1];

      // 擷取 prob
      const probIdx = block.indexOf('<div class="prob">');
      const probRes = extractDivBlock(block, probIdx);
      const prob = innerContentOfDiv(probRes.block);

      // 擷取選項或評分項
      const opts = [];
      const optRx = /<label class="mock-opt">([\s\S]*?)<\/label>/gi;
      let om;
      while ((om = optRx.exec(block)) !== null) {
        opts.push(om[1].replace(/<input[^>]*>/i, '').trim());
      }

      const rubrics = [];
      const rubRx = /<label>\s*<input[^>]*>\s*([\s\S]*?)<\/label>/gi;
      const rubBoxIdx = block.indexOf('<div class="rubric-box">');
      if (rubBoxIdx !== -1) {
        const rubRes = extractDivBlock(block, rubBoxIdx);
        let rm;
        while ((rm = rubRx.exec(rubRes.block)) !== null) {
          rubrics.push(rm[1].trim());
        }
      }

      // 擷取詳解
      const solIdx = block.indexOf('<div class="step ans">');
      const solRes = extractDivBlock(block, solIdx);
      const kickerIdx = solRes.block.indexOf('<div class="step-kicker">');
      const kickerRes = extractDivBlock(solRes.block, kickerIdx);
      const kicker = innerContentOfDiv(kickerRes.block);
      const solBody = solRes.block.slice(kickerRes.end, solRes.block.lastIndexOf('</div>')).trim();

      tokens.push({ type: 'q', qtype, ans, pts, subj, prob, opts, rubrics, kicker, solBody });
      pos = res.end;
    }
  }

  let examOut = `<section class="unit-page">
  <div class="exam-masthead">
    <div class="exam-masthead-top">
      <span>TAIWAN GSAT NATURAL SCIENCE MOCK EXAMINATION</span>
      <span>第 ${roundNo} 回 ・ 滿分 128 分 ・ 作答時間 110 分鐘</span>
    </div>
    <h2>全真模擬考第 ${roundNo} 回：${subtitle}</h2>
    <p style="margin:3px 0;font-size:9pt;color:#5c5850">${leadNote}</p>
    <div class="exam-meta">
      <span>科目配分：物理 32 ／ 化學 32 ／ 生物 32 ／ 地科 32</span>
      <span>日期：_____ 年 ___ 月 ___ 日</span>
      <span>姓名：______________　得分：_______ / 128</span>
    </div>
  </div>\n`;

  let keyOut = `<section class="unit-page">
  <div class="ed-head">
    <div class="kicker">ROUND ${roundNo} ANSWER KEY &amp; COMPLETE SOLUTIONS ・ 第 ${roundNo} 回模擬試題解答</div>
    <h2>全真模擬考第 ${roundNo} 回：官方標準答案與全卷 56 題詳解</h2>
    <p>包含第 1–36 題快速對答案總表與全卷 56 題逐步推導／非選擇題公式採分要點。</p>
  </div>\n`;

  const questions = [];
  let qNum = 0;

  for (const tk of tokens) {
    if (tk.type === 'part') {
      examOut += `\n<h2>${tk.title}</h2>\n`;
    } else if (tk.type === 'passage') {
      examOut += `<div class="ed-block paper">${tk.inner}</div>\n`;
    } else {
      qNum++;
      questions.push({ no: qNum, ...tk });
      const typeZh = tk.qtype === 'rubric' ? `非選 ${tk.pts} 分` : tk.qtype === 'multi' ? '多選 2 分' : '單選 2 分';
      const maxOptLen = tk.opts.reduce((mx, o) => Math.max(mx, stripTagsLen(o)), 0);
      const isOneCol = maxOptLen > 24 || tk.opts.some((o) => o.includes('<br>'));

      examOut += `<div class="ledger-q">
  <div class="ledger-meta">
    <div class="ledger-no">${String(qNum).padStart(2, '0')}</div>
    <span class="ledger-tag accent">${tk.subj}</span>
    <span class="ledger-tag">${typeZh}</span>
  </div>
  <div class="ledger-body">
    <p>${tk.prob}</p>
    ${tk.opts.length ? `<ul class="opt-list${isOneCol ? ' onecol' : ''}">${tk.opts.map((o) => `<li>${o}</li>`).join('')}</ul>` : '<div class="work-space">作答與算式計算區（含單位／關鍵論證）：</div>'}
  </div>
</div>\n`;
    }
  }

  examOut += '</section>';

  // 答案速查簡表（兩列排布第 1–36 題）
  keyOut += `<table style="margin-bottom:8px;font-size:8.4pt">
  <thead><tr><th colspan="6">第壹部分選擇題速查（第 1–36 題，每題 2 分）｜ 多選採級距扣分</th></tr></thead>
  <tbody>\n`;
  for (let row = 0; row < 6; row++) {
    keyOut += '<tr>';
    for (let col = 0; col < 6; col++) {
      const idx = col * 6 + row;
      const item = questions[idx];
      keyOut += `<td><strong>#${String(item.no).padStart(2, '0')}</strong> <span style="color:#b5382a;font-weight:700">${item.ans.replace(/,/g, '')}</span></td>`;
    }
    keyOut += '</tr>\n';
  }
  keyOut += '</tbody></table>\n';

  // 逐題緊湊詳解（.sol-row）
  for (const item of questions) {
    const labelAns = item.qtype === 'rubric' ? item.kicker : `${item.kicker}`;
    const rubricHtml = item.rubrics.length ? ` ｜ <strong>評分檢核：</strong>${item.rubrics.join('；')}` : '';
    keyOut += `<div class="sol-row"><strong class="qtag">第 ${item.no} 題（${item.subj}・${labelAns}）</strong>${item.solBody}${rubricHtml}</div>\n`;
  }
  keyOut += '</section>';

  if (qNum !== 56) {
    throw new Error(`mock${roundNo}.html expected 56 questions, extracted ${qNum}`);
  }
  return { examOut, keyOut };
}

function buildOnePdf(chrome, css, katexCss, htmlBody, outPdfPath, tmpHtmlPath, docTitle) {
  const { html: katexRendered, count } = renderLatexInHtml(htmlBody);
  const fullHtml = wrapPrintDoc(docTitle, css, katexCss, katexRendered);
  fs.writeFileSync(tmpHtmlPath, fullHtml, 'utf8');

  const url = pathToFileURL(tmpHtmlPath).href;
  execFileSync(
    chrome,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--no-pdf-header-footer',
      `--print-to-pdf=${outPdfPath}`,
      url,
    ],
    { stdio: 'pipe', timeout: 120000 }
  );

  const stat = fs.statSync(outPdfPath);
  if (stat.size < 20000) {
    throw new Error(`Generated PDF too small (${stat.size} bytes): ${outPdfPath}`);
  }
  console.log(`Generated ${path.basename(outPdfPath)} (${(stat.size / 1024).toFixed(1)} KB, ${count} formulas rendered).`);
}

function main() {
  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });
  const chrome = findChrome();
  const printCss = fs.readFileSync(path.join(PDF_SRC, 'print-common.css'), 'utf8');
  const katexCss = buildInlinedKatexCss();

  // 1) 核心講義 PDF
  let handoutBody = fs.readFileSync(path.join(PDF_SRC, 'handout-content.html'), 'utf8');
  handoutBody = handoutBody.replace(/\{\{SVG:([a-z0-9_]+)\}\}/gi, (_, key) => {
    if (!SVGS[key]) throw new Error(`Missing SVG key: ${key}`);
    return SVGS[key];
  });
  buildOnePdf(
    chrome,
    printCss,
    katexCss,
    handoutBody,
    path.join(OUT_DIR, '學測自然_核心講義.pdf'),
    path.join(PDF_SRC, 'dist-handout.html'),
    '學測自然科 核心觀念與歷屆解析講義'
  );

  // 2) 全真模擬卷與詳解 PDF
  let mockBody = fs.readFileSync(path.join(PDF_SRC, 'mock-content.html'), 'utf8');
  const r1 = compileMockRound(1, '基礎穩均定心卷', '針對均標（64+）與前標（87+）穩定打底設計。');
  const r2 = compileMockRound(2, '進階跨域對標卷', '聚焦大考定量計算與高鑑別跨域整合，對標頂標（95+）。');
  const r3 = compileMockRound(3, '探究素養衝頂卷', '對齊半導體 EUV、Kdm6b 表觀遺傳、潮汐能與大氧化事件等進階情境。');

  mockBody = mockBody
    .replace('{{ROUND_1_EXAM}}', r1.examOut)
    .replace('{{ROUND_1_KEY}}', r1.keyOut)
    .replace('{{ROUND_2_EXAM}}', r2.examOut)
    .replace('{{ROUND_2_KEY}}', r2.keyOut)
    .replace('{{ROUND_3_EXAM}}', r3.examOut)
    .replace('{{ROUND_3_KEY}}', r3.keyOut);

  buildOnePdf(
    chrome,
    printCss,
    katexCss,
    mockBody,
    path.join(OUT_DIR, '學測自然_全真模擬卷與詳解.pdf'),
    path.join(PDF_SRC, 'dist-mock.html'),
    '學測自然科 全真模擬試題與詳解'
  );
}

main();
