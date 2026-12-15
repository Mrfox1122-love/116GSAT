#!/usr/bin/env node
/**
 * 學測社會科雙 PDF 編譯器：
 * 1) 結合 handout-content.html + svgs.js → 預編譯 KaTeX + Base64 字型 → Chrome Headless → pdf/學測社會_核心講義.pdf
 * 2) 解析 src/mock1~3.html（單一事實來源）注入 mock-content.html → pdf/學測社會_全真模擬卷與詳解.pdf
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

function makeEssayLinesHtml(count, label) {
  let lines = '';
  for (let i = 0; i < count; i++) lines += '<div class="essay-line"></div>';
  return `<div class="essay-pad"><div class="essay-pad-label">${label}</div>${lines}</div>`;
}

/** 解析 src/mockX.html，直接產生測驗頁面與強制換頁解答頁 */
function compileMockRound(roundNo, subtitle, leadNote) {
  const srcHtml = fs.readFileSync(path.join(ROOT, 'src', `mock${roundNo}.html`), 'utf8');
  const tokens = [];

  const scanRx = /<div class="(passage-box|q-stem|mcard[^"]*)"|<h2(?:\s+[^>]*)?>([\s\S]*?)<\/h2>/gi;
  let pos = 0;
  while (true) {
    scanRx.lastIndex = pos;
    const m = scanRx.exec(srcHtml);
    if (!m) break;
    if (m[2] !== undefined) {
      const hTitle = m[2].trim();
      const partNo = hTitle.includes('第貳部分') ? '2' : '1';
      tokens.push({ type: 'part', part: partNo, title: hTitle });
      pos = m.index + m[0].length;
    } else if (m[1] === 'passage-box' || m[1] === 'q-stem') {
      const res = extractDivBlock(srcHtml, m.index);
      tokens.push({ type: 'stem', inner: innerContentOfDiv(res.block) });
      pos = res.end;
    } else {
      const res = extractDivBlock(srcHtml, m.index);
      const block = res.block;
      const openTag = block.slice(0, block.indexOf('>') + 1);
      const qtype = (openTag.match(/data-qtype="([^"]+)"/) || [])[1] || 'single';
      const part = (openTag.match(/data-part="([^"]+)"/) || [])[1] || 'part1';
      const ans = (openTag.match(/data-ans="([^"]*)"/) || [])[1] || '';
      const pts = Number((openTag.match(/data-pts="(\d+)"/) || [])[1] || 2);
      const subj = (openTag.match(/data-subj="([^"]+)"/) || [])[1] || '跨科';

      const titleMatch = block.match(/<h4[^>]*>([\s\S]*?)<\/h4>/i);
      const qTitle = titleMatch ? titleMatch[1].trim() : '';

      // 擷取 prob 並移除網頁版互動輸入框 (.writing-pad / .char-cnt)
      const probIdx = block.indexOf('<div class="prob">');
      let prob = '';
      let probEnd = -1;
      if (probIdx !== -1) {
        const probRes = extractDivBlock(block, probIdx);
        probEnd = probRes.end;
        prob = innerContentOfDiv(probRes.block)
          .replace(/<textarea[^>]*class="writing-pad"[^>]*>[\s\S]*?<\/textarea>/gi, '')
          .replace(/<div[^>]*class="char-cnt"[^>]*>[\s\S]*?<\/div>/gi, '')
          .trim();
      }

      // 若題卡自身於 prob 以外另附 figure (例如單題圖表)，一併帶入印出題卡
      let cardFigHtml = '';
      if (probEnd !== -1) {
        const tailBeforeOpts = block.slice(probEnd);
        const figM = tailBeforeOpts.match(/^[\s\S]*?(<figure[\s\S]*?<\/figure>)/i);
        if (figM && (!tailBeforeOpts.includes('<div class="sol">') || tailBeforeOpts.indexOf('<figure') < tailBeforeOpts.indexOf('<div class="sol">'))) {
          cardFigHtml = figM[1];
        }
      }

      // 擷取選擇題選項
      const opts = [];
      const optRx = /<label class="mock-opt">([\s\S]*?)<\/label>/gi;
      let om;
      while ((om = optRx.exec(block)) !== null) {
        opts.push(om[1].replace(/<input[^>]*>/i, '').trim());
      }

      // 擷取非選評分檢核（兼容 <label> 與 <label class="rubric-item">）
      const rubrics = [];
      const rubRx = /<label[^>]*>\s*<input[^>]*>\s*([\s\S]*?)<\/label>/gi;
      const rubBoxIdx = block.indexOf('<div class="rubric-box">');
      if (rubBoxIdx !== -1) {
        const rubRes = extractDivBlock(block, rubBoxIdx);
        let rm;
        while ((rm = rubRx.exec(rubRes.block)) !== null) {
          rubrics.push(rm[1].replace(/<\/?span[^>]*>/gi, '').trim());
        }
      }

      // 擷取詳解
      const solIdx = block.indexOf('<div class="step ans">');
      let kicker = '';
      let solBody = '';
      if (solIdx !== -1) {
        const solRes = extractDivBlock(block, solIdx);
        const kickerIdx = solRes.block.indexOf('<div class="step-kicker">');
        if (kickerIdx !== -1) {
          const kickerRes = extractDivBlock(solRes.block, kickerIdx);
          kicker = innerContentOfDiv(kickerRes.block);
          solBody = solRes.block.slice(kickerRes.end, solRes.block.lastIndexOf('</div>')).trim();
        }
      }

      tokens.push({
        type: 'q',
        qtype,
        part,
        ans,
        pts,
        subj,
        qTitle,
        prob,
        cardFigHtml,
        opts,
        rubrics,
        kicker,
        solBody,
      });
      pos = res.end;
    }
  }

  let examOut = `<section class="unit-page">
  <div class="exam-masthead">
    <div class="exam-masthead-top">
      <span>TAIWAN GSAT ・ SOCIAL STUDIES MOCK ROUND 0${roundNo}</span>
      <span>第 ${roundNo} 回・64 題共 144 分（歷史 48＋地理 48＋公民 48）・110 分鐘</span>
    </div>
    <h2>全真模擬考第 ${roundNo} 回：${subtitle}</h2>
    <p style="margin:2px 0;font-size:8.8pt;color:#4a4842">${leadNote}</p>
    <div class="exam-meta">
      <span>配分：第壹單選 38 題(76分) ＋ 第貳混合 26 題(單 32＋非選 36)</span>
      <span>日期：_____ 年 ___ 月 ___ 日</span>
      <span>姓名：____________　總分：____ ／ 144</span>
    </div>
  </div>\n`;

  let keyOut = `<section class="unit-page">
  <div class="ed-head">
    <div class="uk">ROUND 0${roundNo} ANSWER KEY &amp; COMPLETE SOLUTIONS ・ 第 ${roundNo} 回參考答案與全解</div>
    <h2>全真模擬考第 ${roundNo} 回：官方對答總表與全卷 64 題詳解／採分基準</h2>
    <p>包含第 1–64 題速查方陣（54 題單選標準答案 ＋ 10 題非選配分標記），以及逐題推論詳解與批改檢核要點。</p>
  </div>\n`;

  const questions = [];
  let qNum = 0;

  for (const tk of tokens) {
    if (tk.type === 'part') {
      if (tk.part === '2') {
        examOut += `\n<h2 class="break-before">${tk.title}</h2>\n`;
      } else {
        examOut += `\n<h2>${tk.title}</h2>\n`;
      }
    } else if (tk.type === 'stem') {
      examOut += `<div class="q-stem">${tk.inner}</div>\n`;
    } else {
      qNum++;
      questions.push({ no: qNum, ...tk });
      const typeZh = tk.qtype === 'rubric' ? `非選 ${tk.pts} 分` : '單選 2 分';
      const maxOptLen = tk.opts.reduce((mx, o) => Math.max(mx, stripTagsLen(o)), 0);
      const isOneCol = maxOptLen > 20 || tk.opts.some((o) => o.includes('<br>') || o.includes('\\frac'));

      let answerAreaHtml = '';
      if (tk.opts.length) {
        answerAreaHtml = `<ul class="opt-list${isOneCol ? ' onecol' : ''}">${tk.opts.map((o) => `<li>${o}</li>`).join('')}</ul>`;
      } else {
        const lineCnt = tk.pts >= 4 ? 3 : 2;
        answerAreaHtml = makeEssayLinesHtml(lineCnt, `第 ${qNum} 題非選擇作答欄（${tk.pts} 分・請分項列出核心關鍵字並簡述因果）：`);
      }

      const titleHtml = tk.qTitle ? `<h4>${tk.qTitle}</h4>` : '';
      examOut += `<div class="ledger-q">
  <div class="ledger-meta">
    <div class="ledger-no">${String(qNum).padStart(2, '0')}</div>
    <span class="ledger-tag accent">${tk.subj}</span>
    <span class="ledger-tag">${typeZh}</span>
  </div>
  <div class="ledger-body">
    ${titleHtml}
    <p>${tk.prob}</p>
    ${tk.cardFigHtml}
    ${answerAreaHtml}
  </div>
</div>\n`;
    }
  }

  examOut += '</section>';

  if (qNum !== 64) {
    throw new Error(`mock${roundNo}.html expected 64 questions, extracted ${qNum}`);
  }

  // 答案速查 8×8 網格表（直向填號 #01-#64）
  keyOut += `<table style="margin-bottom:7px;font-size:8.2pt">
  <thead><tr><th colspan="8">第 1–64 題官方對答總表（單選共 54 題 × 2 分 ＝ 108 分｜非選共 10 題 ＝ 36 分｜滿分 144 分）</th></tr></thead>
  <tbody>\n`;
  for (let row = 0; row < 8; row++) {
    keyOut += '<tr>';
    for (let col = 0; col < 8; col++) {
      const idx = col * 8 + row;
      const item = questions[idx];
      if (item.qtype === 'single') {
        keyOut += `<td><strong>#${String(item.no).padStart(2, '0')}</strong> <span style="color:#b5382a;font-weight:700">${item.ans}</span></td>`;
      } else {
        keyOut += `<td><strong>#${String(item.no).padStart(2, '0')}</strong> <span style="color:#2e6e9e;font-weight:700">非${item.pts}分</span></td>`;
      }
    }
    keyOut += '</tr>\n';
  }
  keyOut += '</tbody></table>\n';

  // 逐題緊湊詳解（.sol-row）
  for (const item of questions) {
    const labelAns = item.kicker || (item.ans ? `答案 (${item.ans})` : `非選 ${item.pts} 分`);
    const rubricHtml = item.rubrics.length ? `<br><strong>採分檢核：</strong>${item.rubrics.join('；')}` : '';
    keyOut += `<div class="sol-row"><strong class="qtag">第 ${item.no} 題（${item.subj}・${labelAns}）</strong>${item.solBody}${rubricHtml}</div>\n`;
  }
  keyOut += '</section>';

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
    path.join(OUT_DIR, '學測社會_核心講義.pdf'),
    path.join(PDF_SRC, 'dist-handout.html'),
    '學測社會科 核心講義與歷屆總覽'
  );

  // 2) 全真模擬卷與詳解 PDF
  let mockBody = fs.readFileSync(path.join(PDF_SRC, 'mock-content.html'), 'utf8');
  const r1 = compileMockRound(1, '基礎穩均定心卷', '對標均標（70.21+）與前標（85.81+），鞏固十三單元核心因果與地形、通膨基礎線。');
  const r2 = compileMockRound(2, '跨科統整核心卷', '聚焦大航海白銀、1:25000 地形環評、外匯阻升比較利益與德國防衛性民主，衝刺頂標（93.61+）。');
  const r3 = compileMockRound(3, '素養探究衝頂卷', '對標 14–15 級分（109.22+）挑戰並聯立數理、鹹海計畫史、時空收斂徵收、負外部性碳稅與堡圖 HGIS。');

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
    path.join(OUT_DIR, '學測社會_全真模擬卷與詳解.pdf'),
    path.join(PDF_SRC, 'dist-mock.html'),
    '學測社會科 全真模擬試題與詳解'
  );
}

main();
