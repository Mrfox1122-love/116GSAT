#!/usr/bin/env node
/**
 * 學測通勤專用刷題庫 — 離線單檔編譯器
 * 從六科 src/ 自動萃取「獨立可作答」的單元隨堂測驗 (.quiz) 與模擬選擇題 (.mcard single/multi)，
 * 預編譯 KaTeX 公式並內嵌 woff2 字型，產出零外部相依之 commute-drill/index.html。
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const GSAT_ROOT = path.resolve(ROOT, '..');
const KATEX_DIR = path.join(GSAT_ROOT, 'chinese-study', 'node_modules', 'katex');
const katex = require(KATEX_DIR);
const KATEX_DIST = path.join(KATEX_DIR, 'dist');
const FONTS_DIR = path.join(KATEX_DIST, 'fonts');

const SUBJECTS = [
  { id: 'chinese', label: '國文', dir: 'chinese-study' },
  { id: 'english', label: '英文', dir: 'english-study' },
  { id: 'matha', label: '數A', dir: 'math-a-study' },
  { id: 'mathb', label: '數B', dir: 'math-b-study' },
  { id: 'science', label: '自然', dir: 'natural-science-study' },
  { id: 'social', label: '社會', dir: 'social-study' },
];

const MACROS = {
  '\\dd': '\\mathrm{d}',
  '\\ee': '\\mathrm{e}',
  '\\deg': '^\\circ',
};

function renderLatexInHtml(html) {
  if (!html) return '';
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
      if (end === -1) {
        out += html[i];
        i++;
        continue;
      }
      const tex = html
        .slice(i + 2, end)
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&');
      try {
        out += katex.renderToString(tex, {
          displayMode: isDisplay,
          throwOnError: true,
          macros: MACROS,
          strict: 'ignore',
          output: 'html',
        });
      } catch (_) {
        out += html.slice(i, end + 2);
      }
      i = end + 2;
      continue;
    }
    out += html[i];
    i++;
  }
  return out;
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

/**
 * Extract balanced <div ...>...</div> blocks starting at matches of startRe
 */
function extractDivBlocks(html, startRe) {
  const blocks = [];
  let match;
  startRe.lastIndex = 0;
  while ((match = startRe.exec(html)) !== null) {
    const startIdx = match.index;
    const openTagEnd = html.indexOf('>', startIdx);
    if (openTagEnd === -1) break;
    let depth = 1;
    let pos = openTagEnd + 1;
    const tagRe = /<\/?div\b[^>]*>/gi;
    tagRe.lastIndex = pos;
    let tMatch;
    let endIdx = -1;
    while ((tMatch = tagRe.exec(html)) !== null) {
      if (tMatch[0].startsWith('</')) {
        depth--;
      } else {
        depth++;
      }
      if (depth === 0) {
        endIdx = tMatch.index + tMatch[0].length;
        break;
      }
    }
    if (endIdx !== -1) {
      blocks.push({
        openTag: html.slice(startIdx, openTagEnd + 1),
        inner: html.slice(openTagEnd + 1, endIdx - 6),
        startIdx,
      });
      startRe.lastIndex = endIdx;
    }
  }
  return blocks;
}

function getAttr(tag, name) {
  const m = tag.match(new RegExp(`${name}="([^"]*)"`, 'i'));
  return m ? m[1] : '';
}

function stripTags(html) {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function extractUnitQuizzes(subj, html, fname) {
  const results = [];
  const blocks = extractDivBlocks(html, /<div\s+class="quiz"[^>]*>/g);
  blocks.forEach((b, idx) => {
    const qid = getAttr(b.openTag, 'id') || `${fname}_${idx}`;
    const unit = getAttr(b.openTag, 'data-unit') || '隨堂觀念';
    const qMatch = b.inner.match(/<p\s+class="q"[^>]*>([\s\S]*?)<\/p>/i);
    if (!qMatch) return;
    const stemRaw = qMatch[1].trim();

    const optsMatch = b.inner.match(/<ol\s+class="opts"[^>]*>([\s\S]*?)<\/ol>/i);
    if (!optsMatch) return;
    const liRe = /<li([^>]*)>([\s\S]*?)<\/li>/gi;
    const opts = [];
    const ans = [];
    let liM;
    let oi = 0;
    while ((liM = liRe.exec(optsMatch[1])) !== null) {
      if (/\bdata-ok\b/i.test(liM[1])) ans.push(oi);
      opts.push(renderLatexInHtml(liM[2].trim()));
      oi++;
    }
    if (opts.length < 2 || ans.length === 0) return;

    const whyBlocks = extractDivBlocks(b.inner, /<div\s+class="why"[^>]*>/g);
    const whyRaw = whyBlocks.length ? whyBlocks[0].inner.trim() : '';

    results.push({
      id: `${subj.id}_${qid}`,
      subj: subj.id,
      subjLabel: subj.label,
      source: '隨堂觀念',
      unit,
      type: 'single',
      stem: renderLatexInHtml(stemRaw),
      opts,
      optLabels: opts.map((_, i) => String.fromCharCode(65 + i)),
      ans,
      why: renderLatexInHtml(whyRaw),
    });
  });
  return results;
}

const CONTEXT_DEP_RE = /(甲文|乙文|丙文|上文|下文|閱讀下文|依上圖|依上表|附圖|下圖|上圖|下表|根據文章|根據上文|對話內容|passage|paragraph|text above|above chart|following text|閱讀測驗|題組)/i;

function isPassageDependent(probHtml, subjId, beforeHtml) {
  const plain = stripTags(probHtml);
  if (plain.length < 10 && !/\\\(/.test(probHtml)) return true;
  if (/^第\s*\d+\s*題/.test(plain) && plain.length < 25) return true;
  if (/^\(\d+\)\s*$/.test(plain) || /^_+/.test(plain)) return true;

  const hasInlineVisual = /<(?:table|svg)\b/i.test(probHtml);
  if (!hasInlineVisual && CONTEXT_DEP_RE.test(plain)) return true;
  if (!hasInlineVisual && /(?:如圖|圖中|表中|圖\s*\d|表\s*\d)/.test(plain)) return true;

  // For English mock cloze/reading: check if inside or right after a passage without inline context
  if (subjId === 'english') {
    if (plain.length < 28 && /_{2,}|\(\d+\)/.test(plain)) return true;
  }

  // Check if immediately preceded (within last 600 chars before card) by an unclosed passage container
  const tail = beforeHtml.slice(-600);
  if (/<div\s+class="[^"]*(?:passage|reading|stimulus)[^"]*"/i.test(tail) && !hasInlineVisual) {
    // Only skip if it looks short or refers to context
    if (plain.length < 45) return true;
  }

  return false;
}

function extractMockCards(subj, html, fname) {
  const results = [];
  const blocks = extractDivBlocks(html, /<div\s+class="mcard[^"]*"[^>]*>/g);
  blocks.forEach((b, idx) => {
    const qtype = getAttr(b.openTag, 'data-qtype');
    if (qtype !== 'single' && qtype !== 'multi') return;

    const qid = getAttr(b.openTag, 'id') || `${fname}_${idx}`;
    const unit = getAttr(b.openTag, 'data-unit') || '模擬試題';
    const ansRaw = getAttr(b.openTag, 'data-ans');
    if (!ansRaw) return;

    const probBlocks = extractDivBlocks(b.inner, /<div\s+class="prob"[^>]*>/g);
    if (!probBlocks.length) return;
    const probHtml = probBlocks[0].inner.trim();

    if (isPassageDependent(probHtml, subj.id, html.slice(0, b.startIdx))) return;

    const optsBlocks = extractDivBlocks(b.inner, /<div\s+class="mock-opts"[^>]*>/g);
    if (!optsBlocks.length) return;

    const labelRe = /<label\b[^>]*>([\s\S]*?)<\/label>/gi;
    const opts = [];
    const optLabels = [];
    const ansIndices = [];
    const expectedSet = new Set(ansRaw.split(',').map((s) => s.trim()).filter(Boolean));

    let lm;
    let oi = 0;
    while ((lm = labelRe.exec(optsBlocks[0].inner)) !== null) {
      const valMatch = lm[1].match(/value="([^"]*)"/i);
      const val = valMatch ? valMatch[1].trim() : String(oi + 1);
      let optText = lm[1].replace(/<input\b[^>]*>/gi, '').trim();
      // Strip redundant leading (A) / (1) since .opt-key already renders the badge
      optText = optText.replace(/^\(\s*[A-E1-6]\s*\)\s*/, '').trim();
      opts.push(renderLatexInHtml(optText));
      optLabels.push(val);
      if (expectedSet.has(val)) ansIndices.push(oi);
      oi++;
    }

    if (opts.length < 2 || ansIndices.length === 0) return;

    const solBlocks = extractDivBlocks(b.inner, /<div\s+class="sol"[^>]*>/g);
    let whyHtml = '';
    if (solBlocks.length) {
      whyHtml = solBlocks[0].inner
        .replace(/<div\s+class="sol-bar"[\s\S]*?<\/div>\s*/gi, '')
        .trim();
    }

    results.push({
      id: `${subj.id}_${fname}_${qid}`,
      subj: subj.id,
      subjLabel: subj.label,
      source: '模擬試題',
      unit,
      type: qtype,
      stem: renderLatexInHtml(probHtml),
      opts,
      optLabels,
      ans: ansIndices,
      why: renderLatexInHtml(whyHtml),
    });
  });
  return results;
}

function main() {
  const bank = [];
  const summary = {};

  for (const subj of SUBJECTS) {
    const srcDir = path.join(GSAT_ROOT, subj.dir, 'src');
    if (!fs.existsSync(srcDir)) continue;
    const files = fs.readdirSync(srcDir).sort();
    let cnt = 0;

    for (const f of files) {
      if (/^u\d+\.html$/.test(f)) {
        const html = fs.readFileSync(path.join(srcDir, f), 'utf8');
        const qs = extractUnitQuizzes(subj, html, f.replace('.html', ''));
        bank.push(...qs);
        cnt += qs.length;
      } else if (/^mock\d+\.html$/.test(f)) {
        const html = fs.readFileSync(path.join(srcDir, f), 'utf8');
        const qs = extractMockCards(subj, html, f.replace('.html', ''));
        bank.push(...qs);
        cnt += qs.length;
      }
    }
    summary[subj.label] = cnt;
  }

  const tpl = fs.readFileSync(path.join(ROOT, 'src', 'template.html'), 'utf8');
  const css = fs.readFileSync(path.join(ROOT, 'src', 'styles.css'), 'utf8');
  const js = fs.readFileSync(path.join(ROOT, 'src', 'app.js'), 'utf8');
  const katexCss = buildInlinedKatexCss();

  // Escape </script> inside JSON just in case
  const bankJson = JSON.stringify(bank).replace(/<\/script>/gi, '<\\/script>');

  const outHtml = tpl
    .replace('/*KATEX_CSS*/', () => katexCss)
    .replace('/*APP_CSS*/', () => css)
    .replace('/*BANK_JSON*/', () => bankJson)
    .replace('/*APP_JS*/', () => js);

  fs.writeFileSync(path.join(ROOT, 'index.html'), outHtml, 'utf8');
  console.log(`Built commute-drill/index.html (${(Buffer.byteLength(outHtml) / 1024).toFixed(1)} KB, ${bank.length} questions).`);
  console.log('Breakdown:', summary);
}

main();
