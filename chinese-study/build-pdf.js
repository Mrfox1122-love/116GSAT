#!/usr/bin/env node
/**
 * 學測國文科雙 PDF 編譯器：
 * 1) 結合 handout-content.html + svgs.js → 預編譯 KaTeX + Base64 字型 → Chrome Headless → pdf/學測國文_核心講義.pdf
 * 2) 解析 src/mock1~3.html（單一事實來源）注入 mock-content.html → pdf/學測國文_全真模擬卷與詳解.pdf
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

/** 解析 mockX.html，直接產生測驗頁面與強制換頁解答頁 */
function compileMockRound(roundNo, subtitle, leadNote) {
  const srcHtml = fs.readFileSync(path.join(ROOT, 'src', `mock${roundNo}.html`), 'utf8');
  const tokens = [];

  const scanRx = /<div class="(passage-box|mcard[^"]*)"|<h2 id="m\d+-part([^"]*)">([\s\S]*?)<\/h2>/gi;
  let pos = 0;
  while (true) {
    scanRx.lastIndex = pos;
    const m = scanRx.exec(srcHtml);
    if (!m) break;
    if (m[2] !== undefined) {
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
      const part = (openTag.match(/data-part="([^"]+)"/) || [])[1] || 'part1';
      const ans = (openTag.match(/data-ans="([^"]*)"/) || [])[1] || '';
      const pts = (openTag.match(/data-pts="(\d+)"/) || [])[1];
      const subj = (openTag.match(/data-subj="([^"]+)"/) || [])[1];

      // 擷取題幹內嵌的資料引文方塊（例如國寫 #37 的資料甲、乙）
      let innerPassage = '';
      const innerPIdx = block.indexOf('<div class="passage-box"');
      if (innerPIdx !== -1) {
        const innerPRes = extractDivBlock(block, innerPIdx);
        innerPassage = innerContentOfDiv(innerPRes.block);
      }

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

      tokens.push({ type: 'q', qtype, part, ans, pts, subj, innerPassage, prob, opts, rubrics, kicker, solBody });
      pos = res.end;
    }
  }

  let examOut = `<section class="unit-page">
  <div class="exam-masthead">
    <div class="exam-masthead-top">
      <span>TAIWAN GSAT CHINESE MOCK EXAMINATION</span>
      <span>第 ${roundNo} 回 ・ 國綜 100 分（×0.5）＋ 國寫 50 分 ＝ 100 總分 ・ 90＋90 分鐘</span>
    </div>
    <h2>全真模擬考第 ${roundNo} 回：${subtitle}</h2>
    <p style="margin:3px 0;font-size:9pt;color:#5c5850">${leadNote}</p>
    <div class="exam-meta">
      <span>配分：國綜 100（單 48／多 28／混合 24）＋ 國寫 50</span>
      <span>日期：_____ 年 ___ 月 ___ 日</span>
      <span>姓名：____________　國綜：____ ／ 國寫：____</span>
    </div>
  </div>\n`;

  let keyOut = `<section class="unit-page">
  <div class="ed-head">
    <div class="uk">ROUND ${roundNo} ANSWER KEY &amp; COMPLETE SOLUTIONS ・ 第 ${roundNo} 回模擬試題解答</div>
    <h2>全真模擬考第 ${roundNo} 回：官方對答總表與全卷 38 題解析／A 等範文</h2>
    <p>包含第 1–33 題選擇速查總表（4 分多選計分），以及第 1–38 題完整詳解、混合採分要素與國寫高分架構。</p>
  </div>\n`;

  const questions = [];
  let qNum = 0;

  for (const tk of tokens) {
    if (tk.type === 'part') {
      if (tk.part === '3') {
        examOut += `\n<h2 class="break-before">${tk.title}</h2>\n`;
      } else {
        examOut += `\n<h2>${tk.title}</h2>\n`;
      }
    } else if (tk.type === 'passage') {
      examOut += `<div class="ed-block paper">${tk.inner}</div>\n`;
    } else {
      qNum++;
      questions.push({ no: qNum, ...tk });
      const typeZh = tk.part === 'write'
        ? (qNum === 37 ? '知性 25 分' : '情意 25 分')
        : tk.qtype === 'rubric'
          ? `非選 ${tk.pts} 分`
          : tk.qtype === 'multi' ? '多選 4 分' : '單選 2 分';
      const maxOptLen = tk.opts.reduce((mx, o) => Math.max(mx, stripTagsLen(o)), 0);
      const isOneCol = maxOptLen > 24 || tk.opts.some((o) => o.includes('<br>'));

      let answerAreaHtml = '';
      if (tk.opts.length) {
        answerAreaHtml = `<ul class="opt-list${isOneCol ? ' onecol' : ''}">${tk.opts.map((o) => `<li>${o}</li>`).join('')}</ul>`;
      } else if (tk.part === 'write') {
        answerAreaHtml = qNum === 37
          ? makeEssayLinesHtml(10, '第（一）小題 80 字摘要 ＋ 第（二）小題 400 字論辯作答練習欄：')
          : makeEssayLinesHtml(13, '情意題長文構思與實戰書寫欄（可搭配專用稿紙延伸擴寫）：');
      } else {
        answerAreaHtml = '<div class="work-space">混合題非選書寫區（請精簡條列作答，務必寫明主詞與轉譯重點）：</div>';
      }

      const innerBlockHtml = tk.innerPassage ? `<div class="ed-block paper" style="margin:4px 0 8px">${tk.innerPassage}</div>` : '';

      examOut += `<div class="ledger-q">
  <div class="ledger-meta">
    <div class="ledger-no">${String(qNum).padStart(2, '0')}</div>
    <span class="ledger-tag accent">${tk.subj}</span>
    <span class="ledger-tag">${typeZh}</span>
  </div>
  <div class="ledger-body">
    ${innerBlockHtml}
    <p>${tk.prob}</p>
    ${answerAreaHtml}
  </div>
</div>\n`;
    }
  }

  examOut += '</section>';

  // 答案速查簡表（列出第 1–33 題選擇題答案，以及非選分值標記）
  keyOut += `<table style="margin-bottom:8px;font-size:8.4pt">
  <thead><tr><th colspan="6">國綜選擇題速查（單選 1–24 &amp; 32–33 每題 2 分｜多選 25–31 每題 4 分）</th></tr></thead>
  <tbody>\n`;
  for (let row = 0; row < 6; row++) {
    keyOut += '<tr>';
    for (let col = 0; col < 6; col++) {
      const idx = col * 6 + row;
      if (idx < 33) {
        const item = questions[idx];
        keyOut += `<td><strong>#${String(item.no).padStart(2, '0')}</strong> <span style="color:#b5382a;font-weight:700">${item.ans.replace(/,/g, '')}</span></td>`;
      } else if (idx < 36) {
        const item = questions[idx];
        keyOut += `<td><strong>#${String(item.no).padStart(2, '0')}</strong> <span style="color:#5c5850">非選 ${item.pts}分</span></td>`;
      } else {
        keyOut += '<td style="color:#8b857a">—</td>';
      }
    }
    keyOut += '</tr>\n';
  }
  keyOut += '</tbody></table>\n';

  // 逐題緊湊詳解（.sol-row）
  for (const item of questions) {
    const labelAns = item.kicker;
    const rubricHtml = item.rubrics.length ? `<br><strong>評分檢核：</strong>${item.rubrics.join('；')}` : '';
    keyOut += `<div class="sol-row"><strong class="qtag">第 ${item.no} 題（${item.subj}・${labelAns}）</strong>${item.solBody}${rubricHtml}</div>\n`;
  }
  keyOut += '</section>';

  if (qNum !== 38) {
    throw new Error(`mock${roundNo}.html expected 38 questions, extracted ${qNum}`);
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
    path.join(OUT_DIR, '學測國文_核心講義.pdf'),
    path.join(PDF_SRC, 'dist-handout.html'),
    '學測國文科 核心觀念與歷屆解析講義'
  );

  // 2) 全真模擬卷與詳解 PDF
  let mockBody = fs.readFileSync(path.join(PDF_SRC, 'mock-content.html'), 'utf8');
  const r1 = compileMockRound(1, '基礎穩均定心卷', '針對均標（45.95+）與前標（56.17+）穩定打底設計。');
  const r2 = compileMockRound(2, '跨文本統整核心卷', '聚焦科學數據雙表、古典詩話對讀與都市步行混合，對標前頂標（61.27+）。');
  const r3 = compileMockRound(3, '思辨素養衝頂卷', '對標深海化能、大學筆記認知雙表、蘇辛詞對照與倫理混合題組衝刺 15 級分。');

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
    path.join(OUT_DIR, '學測國文_全真模擬卷與詳解.pdf'),
    path.join(PDF_SRC, 'dist-mock.html'),
    '學測國文科 全真模擬試題與詳解'
  );
}

main();
