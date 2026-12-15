'use strict';

/**
 * Editorial Design 單欄向量 SVG 繪圖庫 (max-width <= 445px，零圓角、黑白紙感搭配單一朱紅強調色)
 */
const svgs = {
  roadmap() {
    return `<figure><svg viewBox="0 0 450 205" xmlns="http://www.w3.org/2000/svg">
      <rect x="4" y="4" width="442" height="197" fill="#ffffff" stroke="#d5d0c5" stroke-width="1"/>
      <path d="M84,56 L225,56 L366,56 L366,145 L225,145 L84,145" fill="none" stroke="#8b857a" stroke-width="1.2" stroke-dasharray="4,3"/>
      <g transform="translate(20,24)">
        <rect width="126" height="58" fill="#f8efec" stroke="#b5382a" stroke-width="1.5"/>
        <text x="63" y="21" text-anchor="middle" font-size="10.2" font-weight="700" fill="#b5382a">01｜U2 + U7</text>
        <text x="63" y="37" text-anchor="middle" font-size="8.6" fill="#141413">指對數與機統 (27.5分)</text>
        <text x="63" y="50" text-anchor="middle" font-size="7.8" fill="#5c5850">固定題型・先搶基本分</text>
      </g>
      <g transform="translate(162,24)">
        <rect width="126" height="58" fill="#f7f5f0" stroke="#141413" stroke-width="1.2"/>
        <text x="63" y="21" text-anchor="middle" font-size="10.2" font-weight="700" fill="#141413">02｜U3</text>
        <text x="63" y="37" text-anchor="middle" font-size="8.6" fill="#141413">直線圓與向量 (16.5分)</text>
        <text x="63" y="50" text-anchor="middle" font-size="7.8" fill="#5c5850">點線距 d vs r・內積投影</text>
      </g>
      <g transform="translate(304,24)">
        <rect width="126" height="58" fill="#f7f5f0" stroke="#141413" stroke-width="1.2"/>
        <text x="63" y="21" text-anchor="middle" font-size="10.2" font-weight="700" fill="#141413">03｜U4 + U6</text>
        <text x="63" y="37" text-anchor="middle" font-size="8.6" fill="#141413">三角與矩陣 (26.0分)</text>
        <text x="63" y="50" text-anchor="middle" font-size="7.8" fill="#5c5850">正餘弦・疊合・旋轉</text>
      </g>
      <g transform="translate(304,116)">
        <rect width="126" height="58" fill="#f7f5f0" stroke="#141413" stroke-width="1.2"/>
        <text x="63" y="21" text-anchor="middle" font-size="10.2" font-weight="700" fill="#141413">04｜U5</text>
        <text x="63" y="37" text-anchor="middle" font-size="8.6" fill="#141413">空間向量 (16.2分)</text>
        <text x="63" y="50" text-anchor="middle" font-size="7.8" fill="#5c5850">外積法向量・混合拆步</text>
      </g>
      <g transform="translate(162,116)">
        <rect width="126" height="58" fill="#f7f5f0" stroke="#141413" stroke-width="1.2"/>
        <text x="63" y="21" text-anchor="middle" font-size="10.2" font-weight="700" fill="#141413">05｜U1</text>
        <text x="63" y="37" text-anchor="middle" font-size="8.6" fill="#141413">數列與多項式 (13.8分)</text>
        <text x="63" y="50" text-anchor="middle" font-size="7.8" fill="#5c5850">三次對稱・餘式降次</text>
      </g>
      <g transform="translate(20,116)">
        <rect width="126" height="58" fill="#141413"/>
        <text x="63" y="24" text-anchor="middle" font-size="10.2" font-weight="700" fill="#ffffff">FINAL｜100 分鐘模擬</text>
        <text x="63" y="42" text-anchor="middle" font-size="8.5" fill="#d5d0c5">三回全真驗收・穩均衝前</text>
      </g>
    </svg><figcaption>圖 0.1　學測數學 A「基礎救起 → 穩均衝前」五站配分優先順序地圖</figcaption></figure>`;
  },

  cubic() {
    const toX = (x) => 220 + x * 42;
    const toY = (y) => 95 - y * 24;
    const pts = [];
    for (let x = -2.2; x <= 4.1; x += 0.1) {
      const y = 0.35 * Math.pow(x - 1, 3) - 1.2 * (x - 1) + 0.5;
      pts.push(`${toX(x).toFixed(1)},${toY(y).toFixed(1)}`);
    }
    return `<figure><svg viewBox="0 0 440 190" xmlns="http://www.w3.org/2000/svg">
      <line x1="25" y1="95" x2="415" y2="95" stroke="#d5d0c5" stroke-width="1"/>
      <line x1="220" y1="12" x2="220" y2="178" stroke="#d5d0c5" stroke-width="1"/>
      <line x1="${toX(-1.4).toFixed(1)}" y1="${toY(-1.2 * (-2.4) + 0.5).toFixed(1)}" x2="${toX(3.4).toFixed(1)}" y2="${toY(-1.2 * (2.4) + 0.5).toFixed(1)}" stroke="#5c5850" stroke-width="1.4" stroke-dasharray="5,4"/>
      <polyline points="${pts.join(' ')}" fill="none" stroke="#141413" stroke-width="2.2"/>
      <circle cx="${toX(1)}" cy="${toY(0.5)}" r="4.2" fill="#b5382a"/>
      <text x="${toX(1) + 10}" y="${toY(0.5) - 6}" font-size="9.8" font-weight="700" fill="#b5382a">對稱中心 (h, k)</text>
      <text x="${toX(2.45)}" y="${toY(-1.35)}" font-size="9" fill="#5c5850">一次近似 y = p(x−h)+k</text>
    </svg><figcaption>圖 1.1　三次函數圖形對稱於 (h, k)，中心附近貼近斜率 p 之一次直線</figcaption></figure>`;
  },

  expLog() {
    const toX = (x) => 170 + x * 42;
    const toY = (y) => 125 - y * 24;
    const expPts = [];
    const logPts = [];
    for (let x = -2.8; x <= 2.3; x += 0.1) {
      expPts.push(`${toX(x).toFixed(1)},${toY(Math.pow(2, x)).toFixed(1)}`);
    }
    for (let x = 0.15; x <= 4.8; x += 0.12) {
      logPts.push(`${toX(x).toFixed(1)},${toY(Math.log2(x)).toFixed(1)}`);
    }
    return `<figure><svg viewBox="0 0 440 185" xmlns="http://www.w3.org/2000/svg">
      <line x1="25" y1="125" x2="415" y2="125" stroke="#d5d0c5" stroke-width="1"/>
      <line x1="170" y1="10" x2="170" y2="175" stroke="#d5d0c5" stroke-width="1"/>
      <line x1="${toX(-2)}" y1="${toY(-2)}" x2="${toX(4.2)}" y2="${toY(4.2)}" stroke="#8b857a" stroke-width="1.2" stroke-dasharray="4,4"/>
      <polyline points="${expPts.join(' ')}" fill="none" stroke="#141413" stroke-width="2.2"/>
      <polyline points="${logPts.join(' ')}" fill="none" stroke="#b5382a" stroke-width="2.2"/>
      <circle cx="${toX(0)}" cy="${toY(1)}" r="3.8" fill="#141413"/>
      <circle cx="${toX(1)}" cy="${toY(0)}" r="3.8" fill="#b5382a"/>
      <text x="${toX(0) - 44}" y="${toY(1) - 6}" font-size="9.5" font-weight="700" fill="#141413">(0, 1)</text>
      <text x="${toX(1) + 6}" y="${toY(0) + 14}" font-size="9.5" font-weight="700" fill="#b5382a">(1, 0)</text>
      <text x="${toX(2.3) + 6}" y="${toY(4.6)}" font-size="10" font-weight="700" fill="#141413">y = aˣ</text>
      <text x="${toX(3.7)}" y="${toY(1.9) - 10}" font-size="10" font-weight="700" fill="#b5382a">y = logₐx</text>
      <text x="${toX(3.4)}" y="${toY(3.4) + 14}" font-size="8.8" fill="#5c5850">對稱軸 y = x</text>
    </svg><figcaption>圖 2.1　當底數 a &gt; 1 時，指數與對數皆嚴格遞增且互為 y = x 之對稱圖形</figcaption></figure>`;
  },

  circleChord() {
    return `<figure><svg viewBox="0 0 420 175" xmlns="http://www.w3.org/2000/svg">
      <circle cx="155" cy="88" r="62" fill="#f7f5f0" stroke="#141413" stroke-width="2"/>
      <line x1="55" y1="54" x2="290" y2="54" stroke="#141413" stroke-width="1.8"/>
      <line x1="155" y1="88" x2="155" y2="54" stroke="#b5382a" stroke-width="1.8" stroke-dasharray="4,3"/>
      <line x1="155" y1="88" x2="207" y2="54" stroke="#5c5850" stroke-width="1.6"/>
      <rect x="155" y="54" width="8" height="8" fill="none" stroke="#b5382a" stroke-width="1.2"/>
      <circle cx="155" cy="88" r="3.4" fill="#141413"/>
      <circle cx="103" cy="54" r="3.4" fill="#141413"/>
      <circle cx="207" cy="54" r="3.4" fill="#141413"/>
      <text x="148" y="104" font-size="9.8" font-weight="700" fill="#141413">圓心 O</text>
      <text x="141" y="75" font-size="10" font-weight="700" fill="#b5382a">d</text>
      <text x="184" y="79" font-size="10" font-weight="700" fill="#5c5850">r</text>
      <text x="95" y="45" font-size="9.8" font-weight="700" fill="#141413">A</text>
      <text x="206" y="45" font-size="9.8" font-weight="700" fill="#141413">B</text>
      <text x="296" y="58" font-size="9.2" fill="#5c5850">直線 L</text>
      <text x="242" y="102" font-size="9.5" font-weight="700" fill="#141413">半弦長 = √(r² − d²)</text>
      <text x="242" y="119" font-size="9.2" fill="#5c5850">弦長 AB = 2√(r² − d²)</text>
    </svg><figcaption>圖 3.1　弦長公式永遠靠「圓心距 d、半徑 r、半弦長」構成的直角三角形</figcaption></figure>`;
  },

  trigCombine() {
    const toX = (x) => 40 + (x / (2 * Math.PI)) * 340;
    const toY = (y) => 90 - y * 28;
    const sinP = [], cosP = [], sumP = [];
    for (let x = 0; x <= 2 * Math.PI + 0.05; x += 0.12) {
      sinP.push(`${toX(x).toFixed(1)},${toY(Math.sin(x)).toFixed(1)}`);
      cosP.push(`${toX(x).toFixed(1)},${toY(Math.sqrt(3) * Math.cos(x)).toFixed(1)}`);
      sumP.push(`${toX(x).toFixed(1)},${toY(Math.sin(x) + Math.sqrt(3) * Math.cos(x)).toFixed(1)}`);
    }
    return `<figure><svg viewBox="0 0 430 175" xmlns="http://www.w3.org/2000/svg">
      <line x1="35" y1="90" x2="395" y2="90" stroke="#d5d0c5" stroke-width="1"/>
      <line x1="40" y1="18" x2="40" y2="162" stroke="#d5d0c5" stroke-width="1"/>
      <line x1="40" y1="${toY(2)}" x2="385" y2="${toY(2)}" stroke="#8b857a" stroke-dasharray="4,3"/>
      <polyline points="${sinP.join(' ')}" fill="none" stroke="#8b857a" stroke-width="1.2" stroke-dasharray="3,3"/>
      <polyline points="${cosP.join(' ')}" fill="none" stroke="#5c5850" stroke-width="1.2" stroke-dasharray="5,3"/>
      <polyline points="${sumP.join(' ')}" fill="none" stroke="#b5382a" stroke-width="2.3"/>
      <text x="388" y="${toY(2) + 4}" font-size="9" font-weight="700" fill="#b5382a">最大 R=2</text>
      <text x="150" y="25" font-size="9.5" font-weight="700" fill="#141413">sin x + √3 cos x = 2 sin(x + π/3)</text>
    </svg><figcaption>圖 4.1　兩個同週期波疊加後仍為正弦波，振幅為 √(a² + b²)</figcaption></figure>`;
  },

  parallelepiped() {
    return `<figure><svg viewBox="0 0 400 185" xmlns="http://www.w3.org/2000/svg">
      <polygon points="80,145 210,145 255,112 125,112" fill="#f7f5f0" stroke="#8b857a" stroke-width="1.1"/>
      <line x1="80" y1="145" x2="125" y2="112" stroke="#8b857a" stroke-dasharray="4,3"/>
      <line x1="125" y1="112" x2="255" y2="112" stroke="#8b857a" stroke-dasharray="4,3"/>
      <line x1="125" y1="112" x2="155" y2="42" stroke="#8b857a" stroke-dasharray="4,3"/>
      <polygon points="110,75 240,75 285,42 155,42" fill="none" stroke="#141413" stroke-width="1.4"/>
      <line x1="80" y1="145" x2="210" y2="145" stroke="#141413" stroke-width="2.2"/>
      <line x1="210" y1="145" x2="255" y2="112" stroke="#141413" stroke-width="1.4"/>
      <line x1="80" y1="145" x2="110" y2="75" stroke="#141413" stroke-width="2.2"/>
      <line x1="210" y1="145" x2="240" y2="75" stroke="#141413" stroke-width="1.4"/>
      <line x1="255" y1="112" x2="285" y2="42" stroke="#141413" stroke-width="1.4"/>
      <line x1="80" y1="145" x2="80" y2="38" stroke="#b5382a" stroke-width="2" stroke-dasharray="4,2"/>
      <text x="68" y="156" font-size="9.8" font-weight="700" fill="#141413">A</text>
      <text x="214" y="156" font-size="9.8" font-weight="700" fill="#141413">B (底邊 AB)</text>
      <text x="259" y="116" font-size="9.8" font-weight="700" fill="#141413">C</text>
      <text x="114" y="109" font-size="9.8" font-weight="700" fill="#5c5850">D</text>
      <text x="96" y="75" font-size="9.8" font-weight="700" fill="#141413">P</text>
      <text x="244" y="76" font-size="9.8" font-weight="700" fill="#141413">Q</text>
      <text x="289" y="45" font-size="9.8" font-weight="700" fill="#141413">R</text>
      <text x="162" y="54" font-size="9.8" font-weight="700" fill="#5c5850">S</text>
      <text x="86" y="24" font-size="9.5" font-weight="700" fill="#b5382a">n = AB × AD（垂直底面）</text>
    </svg><figcaption>圖 5.1　平行六面體底面積為 |AB × AD|，高為 AP 在法向量 n 上的投影長</figcaption></figure>`;
  },

  matrixTransform() {
    return `<figure><svg viewBox="0 0 420 155" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(25,15)">
        <line x1="15" y1="115" x2="140" y2="115" stroke="#d5d0c5"/>
        <line x1="25" y1="125" x2="25" y2="10" stroke="#d5d0c5"/>
        <rect x="25" y="55" width="60" height="60" fill="#f7f5f0" stroke="#141413" stroke-width="1.8"/>
        <text x="55" y="88" text-anchor="middle" font-size="9.2" font-weight="700" fill="#141413">面積 = 1</text>
        <text x="88" y="128" font-size="8.8" fill="#5c5850">(1,0)</text>
        <text x="4" y="56" font-size="8.8" fill="#5c5850">(0,1)</text>
      </g>
      <text x="200" y="80" text-anchor="middle" font-size="10.5" font-weight="700" fill="#b5382a">× 矩陣 A →</text>
      <g transform="translate(235,15)">
        <line x1="15" y1="115" x2="165" y2="115" stroke="#d5d0c5"/>
        <line x1="25" y1="125" x2="25" y2="10" stroke="#d5d0c5"/>
        <polygon points="25,115 110,95 145,25 60,45" fill="#f8efec" stroke="#b5382a" stroke-width="1.8"/>
        <text x="86" y="75" text-anchor="middle" font-size="9.2" font-weight="700" fill="#b5382a">面積 = |det(A)|</text>
        <text x="114" y="102" font-size="8.6" fill="#141413">第一行 (a,c)</text>
        <text x="40" y="38" font-size="8.6" fill="#5c5850">第二行 (b,d)</text>
      </g>
    </svg><figcaption>圖 6.1　矩陣的兩行分別代表 (1,0) 與 (0,1) 變換後的位置，面積放大倍數為 |det(A)|</figcaption></figure>`;
  },

  bayesTree() {
    return `<figure><svg viewBox="0 0 430 150" xmlns="http://www.w3.org/2000/svg">
      <circle cx="40" cy="75" r="4.5" fill="#141413"/>
      <line x1="45" y1="75" x2="155" y2="38" stroke="#141413" stroke-width="1.8"/>
      <line x1="45" y1="75" x2="155" y2="112" stroke="#141413" stroke-width="1.8"/>
      <text x="88" y="47" font-size="9" font-weight="700" fill="#141413">學士 1/4</text>
      <text x="88" y="110" font-size="9" font-weight="700" fill="#141413">碩士 3/4</text>
      <line x1="165" y1="38" x2="290" y2="20" stroke="#b5382a" stroke-width="2"/>
      <line x1="165" y1="38" x2="290" y2="55" stroke="#8b857a" stroke-width="1.2"/>
      <line x1="165" y1="112" x2="290" y2="94" stroke="#b5382a" stroke-width="2"/>
      <line x1="165" y1="112" x2="290" y2="129" stroke="#8b857a" stroke-width="1.2"/>
      <text x="296" y="24" font-size="9" font-weight="700" fill="#b5382a">過英聽：1/4 × 1/5 = 1/20</text>
      <text x="296" y="58" font-size="8.6" fill="#5c5850">未過：1/4 × 4/5</text>
      <text x="296" y="98" font-size="9" font-weight="700" fill="#b5382a">過英聽：3/4 × 3/5 = 9/20</text>
      <text x="296" y="132" font-size="8.6" fill="#5c5850">未過：3/4 × 2/5</text>
    </svg><figcaption>圖 7.1　條件機率樹狀圖：分母只加總符合「已發生條件（紅字）」的分枝</figcaption></figure>`;
  }
};

module.exports = svgs;
