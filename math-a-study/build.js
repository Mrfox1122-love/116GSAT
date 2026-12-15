#!/usr/bin/env node
/**
 * 學測數學A 離線單檔編譯器：
 * 將 src/ 內所有分頁預編譯 KaTeX 數學式並內嵌 woff2 字型，產出零外部相依之 index.html
 */
'use strict';

const fs = require('fs');
const path = require('path');
const katex = require('katex');

const ROOT = __dirname;
const SRC = path.join(ROOT, 'src');
const KATEX_DIST = path.join(ROOT, 'node_modules', 'katex', 'dist');
const FONTS_DIR = path.join(KATEX_DIST, 'fonts');

const PAGES = [
  'home.html',
  'u1.html',
  'u2.html',
  'u3.html',
  'u4.html',
  'u5.html',
  'u6.html',
  'u7.html',
  'cheat.html',
  'exam115.html',
  'exam114.html',
  'exam113.html',
  'exam112.html',
  'mock1.html',
  'mock2.html',
  'mock3.html',
  'wrongbook.html',
];

const MACROS = {
  '\\dd': '\\mathrm{d}',
  '\\ee': '\\mathrm{e}',
  '\\ii': '\\mathrm{i}',
  '\\vv': '\\overrightarrow{#1}',
  '\\deg': '^\\circ',
};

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
      if (end === -1) {
        throw new Error(`Unclosed math delimiter near: ${html.slice(i, i + 80)}`);
      }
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
  if (/url\(fonts\//.test(css)) {
    throw new Error('Found unresolved url(fonts/...) inside KaTeX CSS');
  }
  return css;
}

function main() {
  const head = fs.readFileSync(path.join(SRC, 'head.html'), 'utf8');
  const tail = fs.readFileSync(path.join(SRC, 'tail.html'), 'utf8');
  const appCss = fs.readFileSync(path.join(SRC, 'styles.css'), 'utf8');
  const appJs = fs.readFileSync(path.join(SRC, 'app.js'), 'utf8');

  const rawBody = PAGES.map((p) => fs.readFileSync(path.join(SRC, p), 'utf8')).join('\n');
  const { html: renderedBody, count } = renderLatexInHtml(rawBody);

  const fullHtml =
    head.replace('/*KATEX_CSS*/', () => buildInlinedKatexCss()).replace('/*APP_CSS*/', () => appCss) +
    renderedBody +
    tail.replace('/*APP_JS*/', () => appJs);

  fs.writeFileSync(path.join(ROOT, 'index.html'), fullHtml, 'utf8');
  console.log(`Built index.html (${(Buffer.byteLength(fullHtml) / 1024).toFixed(1)} KB, ${count} formulas).`);
}

main();
