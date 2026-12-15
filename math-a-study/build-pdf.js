#!/usr/bin/env node
/**
 * 編譯 A4 講義與全真模擬卷 HTML（預編譯 KaTeX + 內嵌 woff2 字型），
 * 並呼叫 Chrome headless 輸出至 pdf/學測數A_核心講義.pdf 與 pdf/學測數A_全真模擬卷與詳解.pdf
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const katex = require('katex');

const ROOT = __dirname;
const PDF_SRC = path.join(ROOT, 'pdf-src');
const PDF_OUT = path.join(ROOT, 'pdf');
const KATEX_DIST = path.join(ROOT, 'node_modules', 'katex', 'dist');
const FONTS_DIR = path.join(KATEX_DIST, 'fonts');
const svgs = require('./pdf-src/svgs');

const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];

function findBrowser() {
  for (const p of CHROME_CANDIDATES) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('找不到 Chrome 或 Edge 執行檔');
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
      if (end === -1) throw new Error(`Unclosed math near: ${html.slice(i, i + 60)}`);
      const tex = html.slice(i + 2, end)
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&');
      out += katex.renderToString(tex, {
        displayMode: isDisplay,
        throwOnError: true,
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

function compileHtml(title, bodyRaw, outAsciiPath) {
  const katexCss = buildInlinedKatexCss();
  const printCss = fs.readFileSync(path.join(PDF_SRC, 'print-common.css'), 'utf8');
  const { html: rendered, count } = renderLatexInHtml(bodyRaw);
  const full = `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<title>${title}</title>
<style>${katexCss}</style>
<style>${printCss}</style>
</head>
<body>${rendered}</body>
</html>`;
  fs.writeFileSync(outAsciiPath, full, 'utf8');
  console.log(`Compiled ${path.basename(outAsciiPath)} (${count} formulas)`);
}

function printToPdf(browserPath, htmlAsciiPath, tempPdfAsciiPath, finalPdfPath) {
  const fileUrl = 'file:///' + htmlAsciiPath.replace(/\\/g, '/');
  execFileSync(browserPath, [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--no-pdf-header-footer',
    `--print-to-pdf=${tempPdfAsciiPath}`,
    fileUrl,
  ], { stdio: 'inherit' });
  fs.copyFileSync(tempPdfAsciiPath, finalPdfPath);
  console.log(`Generated PDF: ${finalPdfPath}`);
}

function main() {
  fs.mkdirSync(PDF_OUT, { recursive: true });
  const browser = findBrowser();

  // 1. 核心講義
  let handoutRaw = fs.readFileSync(path.join(PDF_SRC, 'handout-content.html'), 'utf8')
    .replace('{{SVG_ROADMAP}}', svgs.roadmap())
    .replace('{{SVG_CUBIC}}', svgs.cubic())
    .replace('{{SVG_EXPLOG}}', svgs.expLog())
    .replace('{{SVG_CIRCLE}}', svgs.circleChord())
    .replace('{{SVG_TRIG}}', svgs.trigCombine())
    .replace('{{SVG_SPACE}}', svgs.parallelepiped())
    .replace('{{SVG_MATRIX}}', svgs.matrixTransform())
    .replace('{{SVG_BAYES}}', svgs.bayesTree());

  const distHandout = path.join(PDF_SRC, 'dist-handout.html');
  const tmpHandoutPdf = path.join(PDF_SRC, 'out-handout.pdf');
  compileHtml('學測數學A 核心複習講義', handoutRaw, distHandout);
  printToPdf(browser, distHandout, tmpHandoutPdf, path.join(PDF_OUT, '學測數A_核心講義.pdf'));

  // 2. 模擬卷與詳解
  const mockRaw = fs.readFileSync(path.join(PDF_SRC, 'mock-content.html'), 'utf8');
  const distMock = path.join(PDF_SRC, 'dist-mock.html');
  const tmpMockPdf = path.join(PDF_SRC, 'out-mock.pdf');
  compileHtml('學測數學A 全真模擬卷與詳解', mockRaw, distMock);
  printToPdf(browser, distMock, tmpMockPdf, path.join(PDF_OUT, '學測數A_全真模擬卷與詳解.pdf'));
}

main();
