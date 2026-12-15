#!/usr/bin/env node
/**
 * 學測英文科 A4 雙 PDF 編譯器
 * 產出：
 *   1. pdf/學測英文_核心講義.pdf
 *   2. pdf/學測英文_全真模擬卷與詳解.pdf
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const katex = require('katex');

const ROOT = __dirname;
const SRC = path.join(ROOT, 'src');
const PDF_SRC = path.join(ROOT, 'pdf-src');
const PDF_OUT = path.join(ROOT, 'pdf');
const KATEX_DIST = path.join(ROOT, 'node_modules', 'katex', 'dist');
const FONTS_DIR = path.join(KATEX_DIST, 'fonts');
const SVGS = require(path.join(PDF_SRC, 'svgs.js'));

const MACROS = {
  '\\dd': '\\mathrm{d}',
  '\\ee': '\\mathrm{e}',
  '\\deg': '^\\circ',
};

function findChromePath() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    path.join(process.env.LOCALAPPDATA || '', 'Google\\Chrome\\Application\\chrome.exe'),
  ].filter(Boolean);
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('找不到 Google Chrome 執行檔，無法輸出 A4 PDF。');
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

function renderLatexInHtml(html) {
  let out = '';
  let i = 0;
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
      if (end === -1) throw new Error(`Unclosed math near: ${html.slice(i, i + 60)}`);
      const tex = html
        .slice(i + 2, end)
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
      i = end + 2;
      continue;
    }
    out += html[i];
    i++;
  }
  return out;
}

// Balanced <div>...</div> extractor starting at openIdx ("<div ...")
function extractBalancedTag(html, openIdx, tagName) {
  const openRe = new RegExp(`<${tagName}\\b`, 'gi');
  const closeStr = `</${tagName}>`;
  let depth = 0;
  let pos = openIdx;
  while (pos < html.length) {
    openRe.lastIndex = pos;
    const nextOpenMatch = openRe.exec(html);
    const nextOpen = nextOpenMatch ? nextOpenMatch.index : -1;
    const nextClose = html.indexOf(closeStr, pos);
    if (nextClose === -1) return html.length;
    if (nextOpen !== -1 && nextOpen < nextClose) {
      depth++;
      pos = nextOpen + tagName.length + 1;
    } else {
      depth--;
      pos = nextClose + closeStr.length;
      if (depth === 0) return pos;
    }
  }
  return html.length;
}

function getAttr(openTag, name) {
  const m = openTag.match(new RegExp(`${name}="([^"]*)"`));
  return m ? m[1] : '';
}

function tokenizeMockHtml(srcHtml) {
  const tokens = [];
  let pos = 0;
  while (pos < srcHtml.length) {
    const nextH2 = srcHtml.indexOf('<h2 ', pos);
    const nextPass = srcHtml.indexOf('<div class="passage-box', pos);
    const nextCard = srcHtml.indexOf('<div class="mcard ledger-item"', pos);
    const candidates = [
      { kind: 'h2', idx: nextH2 },
      { kind: 'passage', idx: nextPass },
      { kind: 'card', idx: nextCard },
    ].filter((c) => c.idx !== -1);

    if (!candidates.length) break;
    candidates.sort((a, b) => a.idx - b.idx);
    const pick = candidates[0];

    if (pick.kind === 'h2') {
      const endH2 = srcHtml.indexOf('</h2>', pick.idx);
      const block = srcHtml.slice(pick.idx, endH2 + 5);
      const inner = block.replace(/^<h2[^>]*>/, '').replace(/<\/h2>$/, '');
      tokens.push({ kind: 'h2', text: inner });
      pos = endH2 + 5;
    } else if (pick.kind === 'passage') {
      const endPos = extractBalancedTag(srcHtml, pick.idx, 'div');
      tokens.push({ kind: 'passage', html: srcHtml.slice(pick.idx, endPos) });
      pos = endPos;
    } else {
      const endPos = extractBalancedTag(srcHtml, pick.idx, 'div');
      tokens.push({ kind: 'card', html: srcHtml.slice(pick.idx, endPos) });
      pos = endPos;
    }
  }
  return tokens;
}

function parseCard(cardHtml) {
  const openTagEnd = cardHtml.indexOf('>');
  const openTag = cardHtml.slice(0, openTagEnd + 1);
  const id = getAttr(openTag, 'id');
  const qnum = id.split('-')[1] || '';
  const qtype = getAttr(openTag, 'data-qtype');
  const ans = getAttr(openTag, 'data-ans');
  const pts = getAttr(openTag, 'data-pts');
  const subj = getAttr(openTag, 'data-subj');
  const unit = getAttr(openTag, 'data-unit');

  const h4Match = cardHtml.match(/<h4>([\s\S]*?)<\/h4>/);
  const title = h4Match ? h4Match[1] : `第 ${qnum} 題`;

  let prob = '';
  const probStart = cardHtml.indexOf('<div class="prob">');
  if (probStart !== -1) {
    const probEnd = extractBalancedTag(cardHtml, probStart, 'div');
    prob = cardHtml.slice(probStart + '<div class="prob">'.length, probEnd - '</div>'.length);
  }

  const figMatch = cardHtml.match(/<figure class="q-fig">[\s\S]*?<\/figure>/);
  const figHtml = figMatch ? figMatch[0] : '';

  const opts = [];
  const optRe = /<label class="mock-opt">([\s\S]*?)<\/label>/g;
  let om;
  while ((om = optRe.exec(cardHtml)) !== null) {
    const cleaned = om[1].replace(/<input[^>]*>/gi, '').trim();
    opts.push(cleaned);
  }

  let rubricLabels = [];
  const rubStart = cardHtml.indexOf('<div class="rubric-box">');
  if (rubStart !== -1) {
    const rubEnd = extractBalancedTag(cardHtml, rubStart, 'div');
    const rubSlice = cardHtml.slice(rubStart, rubEnd);
    const lRe = /<label>([\s\S]*?)<\/label>/g;
    let lm;
    while ((lm = lRe.exec(rubSlice)) !== null) {
      rubricLabels.push(lm[1].replace(/<input[^>]*>/gi, '').trim());
    }
  }

  let solHtml = '';
  const solStart = cardHtml.indexOf('<div class="sol">');
  if (solStart !== -1) {
    const solEnd = extractBalancedTag(cardHtml, solStart, 'div');
    solHtml = cardHtml.slice(solStart + '<div class="sol">'.length, solEnd - '</div>'.length);
  }

  return { id, qnum, qtype, ans, pts, subj, unit, title, prob, figHtml, opts, rubricLabels, solHtml };
}

function renderRound(roundNum) {
  const srcHtml = fs.readFileSync(path.join(SRC, `mock${roundNum}.html`), 'utf8');
  const roundMatch = srcHtml.match(/<h1>([\s\S]*?)<\/h1>/);
  const leadMatch = srcHtml.match(/<p class="lead">([\s\S]*?)<\/p>/);
  const roundTitle = roundMatch ? roundMatch[1] : `全真模擬考第 ${roundNum} 回`;
  const roundLead = leadMatch ? leadMatch[1] : '';

  const tokens = tokenizeMockHtml(srcHtml);
  const cards = [];

  let examOut = `
    <div class="unit-hdr">
      <div class="unit-kicker">MOCK EXAM ROUND 0${roundNum} ・ EXAM PAPER ・ 100 MINUTES ・ 100 POINTS</div>
      <h2 class="unit-title">${roundTitle}</h2>
      <p class="unit-desc">${roundLead}</p>
    </div>
  `;

  for (const tok of tokens) {
    if (tok.kind === 'h2') {
      examOut += `<div class="part-hdr">${tok.text}</div>\n`;
    } else if (tok.kind === 'passage') {
      examOut += `${tok.html}\n`;
    } else {
      const c = parseCard(tok.html);
      cards.push(c);

      let optsHtml = '';
      if (c.qtype === 'single') {
        if (c.opts.length === 10) {
          optsHtml = `<div class="opt-list bank10">${c.opts.map((o) => `<div class="opt-item">${o}</div>`).join('')}</div>`;
        } else if (c.opts.length === 5) {
          optsHtml = `<div class="opt-list bank5">${c.opts.map((o) => `<div class="opt-item">${o}</div>`).join('')}</div>`;
        } else {
          const maxLen = Math.max(...c.opts.map((o) => o.replace(/<[^>]+>/g, '').length), 0);
          const cls = maxLen <= 14 ? 'cols4' : maxLen <= 28 ? 'cols2' : '';
          optsHtml = `<div class="opt-list ${cls}">${c.opts.map((o) => `<div class="opt-item">${o}</div>`).join('')}</div>`;
        }
      } else if (c.qtype === 'word') {
        optsHtml = `<div class="fill-box">請填寫答案（第 ${c.qnum} 題）：<span class="fill-line"></span></div>`;
      } else if (c.qtype === 'multi') {
        optsHtml = `<div class="opt-list cols4">${c.opts.map((o) => `<div class="opt-item">&#9744; ${o}</div>`).join('')}</div>`;
      } else if (c.qtype === 'rubric') {
        const lineCount = Number(c.pts) === 20 ? 14 : 2;
        const lines = Array.from({ length: lineCount }, () => '<div class="essay-line"></div>').join('');
        optsHtml = `<div class="essay-lines">${lines}</div>`;
      }

      examOut += `
        <div class="q-card">
          <div class="q-head">
            <span>第 ${c.qnum} 題　${c.title}</span>
            <span class="q-meta">${c.unit || c.subj} ・ ${c.pts} 分</span>
          </div>
          ${c.prob ? `<div class="q-stem">${c.prob}</div>` : ''}
          ${c.figHtml}
          ${optsHtml}
        </div>
      `;
    }
  }

  // Answer Key Summary Table (10 cols per row for Q1..50, then 51..53)
  let keyRowsHtml = '';
  for (let start = 0; start < 50; start += 10) {
    let tds = '';
    for (let j = start; j < start + 10 && j < cards.length; j++) {
      const c = cards[j];
      const dispAns = c.ans.includes('|') ? c.ans.split('|')[0] : c.ans;
      tds += `<td class="num"><strong>${c.qnum}</strong>：${dispAns}</td>`;
    }
    keyRowsHtml += `<tr>${tds}</tr>`;
  }

  let solCardsHtml = '';
  for (const c of cards) {
    const dispAns = c.qtype === 'rubric' ? `配分 ${c.pts} 分（參考範文／譯句）` : `正解：${c.ans.replace(/\|/g, ' 或 ')}`;
    solCardsHtml += `
      <div class="sol-row">
        <div class="sol-row-hdr">
          <span>第 ${c.qnum} 題 ・ ${c.title}（${c.subj} ・ ${c.pts} 分）</span>
          <span class="sol-ans">${dispAns}</span>
        </div>
        <div>${c.solHtml}</div>
      </div>
    `;
  }

  const keyOut = `
    <div class="unit-hdr">
      <div class="unit-kicker">MOCK EXAM ROUND 0${roundNum} ・ ANSWER KEY &amp; DETAILED SOLUTIONS</div>
      <h2 class="unit-title">第 ${roundNum} 回解答總表與逐題詳解</h2>
      <p class="unit-desc">包含第 1–50 題標準答案（含混合填充與 115 級多選）、第 51–52 題中譯英評分要點與第 53 題滿分雙段示範。</p>
    </div>
    <table class="key-table">
      <thead><tr><th colspan="10">第 1–50 題標準答案速查表</th></tr></thead>
      <tbody>${keyRowsHtml}</tbody>
    </table>
    ${solCardsHtml}
  `;

  return { examOut, keyOut };
}

function wrapHtmlDocument(title, bodyHtml, inlinedKatexCss, printCommonCss) {
  return `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="UTF-8">
<title>${title}</title>
<style>${inlinedKatexCss}</style>
<style>${printCommonCss}</style>
</head>
<body>${bodyHtml}</body>
</html>`;
}

function htmlToPdf(chromePath, htmlString, outPdfPath, tempName) {
  const tempHtml = path.join(PDF_OUT, tempName);
  fs.writeFileSync(tempHtml, htmlString, 'utf8');
  try {
    execFileSync(chromePath, [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--no-pdf-header-footer',
      `--print-to-pdf=${outPdfPath}`,
      `file:///${tempHtml.replace(/\\/g, '/')}`,
    ], { stdio: 'inherit' });
  } finally {
    if (fs.existsSync(tempHtml)) fs.unlinkSync(tempHtml);
  }
}

function main() {
  if (!fs.existsSync(PDF_OUT)) fs.mkdirSync(PDF_OUT, { recursive: true });
  const chromePath = findChromePath();
  const katexCss = buildInlinedKatexCss();
  const printCommonCss = fs.readFileSync(path.join(PDF_SRC, 'print-common.css'), 'utf8');

  // 1. Core Handout PDF
  let handoutBody = fs.readFileSync(path.join(PDF_SRC, 'handout-content.html'), 'utf8');
  handoutBody = handoutBody.replace(/\{\{SVG_([a-zA-Z0-9_]+)\}\}/g, (_, key) => {
    if (!SVGS[key]) throw new Error(`Missing SVG key: ${key}`);
    return SVGS[key];
  });
  handoutBody = renderLatexInHtml(handoutBody);
  const handoutDoc = wrapHtmlDocument('學測英文科_核心講義', handoutBody, katexCss, printCommonCss);
  const handoutPdf = path.join(PDF_OUT, '學測英文_核心講義.pdf');
  htmlToPdf(chromePath, handoutDoc, handoutPdf, '_tmp_handout.html');
  console.log(`Generated ${handoutPdf} (${(fs.statSync(handoutPdf).size / 1024).toFixed(1)} KB)`);

  // 2. Mock Exams & Solutions PDF
  let mockBody = fs.readFileSync(path.join(PDF_SRC, 'mock-content.html'), 'utf8');
  for (const r of [1, 2, 3]) {
    const { examOut, keyOut } = renderRound(r);
    mockBody = mockBody.replace(`{{ROUND_${r}_EXAM}}`, examOut).replace(`{{ROUND_${r}_KEY}}`, keyOut);
  }
  mockBody = renderLatexInHtml(mockBody);
  const mockDoc = wrapHtmlDocument('學測英文科_全真模擬卷與詳解', mockBody, katexCss, printCommonCss);
  const mockPdf = path.join(PDF_OUT, '學測英文_全真模擬卷與詳解.pdf');
  htmlToPdf(chromePath, mockDoc, mockPdf, '_tmp_mock.html');
  console.log(`Generated ${mockPdf} (${(fs.statSync(mockPdf).size / 1024).toFixed(1)} KB)`);
}

main();
