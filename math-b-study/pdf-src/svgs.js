'use strict';

/**
 * 學測數學B Editorial Design 單欄向量 SVG 繪圖庫 (max-width <= 445px，零圓角、黑白紙感＋單一朱紅強調色)
 */
const svgs = {
  roadmap() {
    return `<figure><svg viewBox="0 0 450 205" xmlns="http://www.w3.org/2000/svg">
      <rect x="4" y="4" width="442" height="197" fill="#ffffff" stroke="#d5d0c5" stroke-width="1"/>
      <path d="M84,56 L225,56 L366,56 L366,145 L225,145 L84,145" fill="none" stroke="#8b857a" stroke-width="1.2" stroke-dasharray="4,3"/>
      <g transform="translate(20,24)">
        <rect width="126" height="58" fill="#f8efec" stroke="#b5382a" stroke-width="1.5"/>
        <text x="63" y="21" text-anchor="middle" font-size="10.2" font-weight="700" fill="#b5382a">01｜U5 + U6</text>
        <text x="63" y="37" text-anchor="middle" font-size="8.6" fill="#141413">球面透視＋圓錐 (20.1分)</text>
        <text x="63" y="50" text-anchor="middle" font-size="7.8" fill="#5c5850">連考4年・數B專屬強攻</text>
      </g>
      <g transform="translate(162,24)">
        <rect width="126" height="58" fill="#f7f5f0" stroke="#141413" stroke-width="1.2"/>
        <text x="63" y="21" text-anchor="middle" font-size="10.2" font-weight="700" fill="#141413">02｜U7</text>
        <text x="63" y="37" text-anchor="middle" font-size="8.6" fill="#141413">排組列聯統計 (21.3分)</text>
        <text x="63" y="50" text-anchor="middle" font-size="7.8" fill="#5c5850">表格算比・百分位・迴歸</text>
      </g>
      <g transform="translate(304,24)">
        <rect width="126" height="58" fill="#f7f5f0" stroke="#141413" stroke-width="1.2"/>
        <text x="63" y="21" text-anchor="middle" font-size="10.2" font-weight="700" fill="#141413">03｜U1</text>
        <text x="63" y="37" text-anchor="middle" font-size="8.6" fill="#141413">實數多項遞迴 (22.5分)</text>
        <text x="63" y="50" text-anchor="middle" font-size="7.8" fill="#5c5850">因式餘式・稀釋遞迴</text>
      </g>
      <g transform="translate(304,116)">
        <rect width="126" height="58" fill="#f7f5f0" stroke="#141413" stroke-width="1.2"/>
        <text x="63" y="21" text-anchor="middle" font-size="10.2" font-weight="700" fill="#141413">04｜U3</text>
        <text x="63" y="37" text-anchor="middle" font-size="8.6" fill="#141413">直線圓與向量 (18.8分)</text>
        <text x="63" y="50" text-anchor="middle" font-size="7.8" fill="#5c5850">平行線・圓切・旋轉90°</text>
      </g>
      <g transform="translate(162,116)">
        <rect width="126" height="58" fill="#f7f5f0" stroke="#141413" stroke-width="1.2"/>
        <text x="63" y="21" text-anchor="middle" font-size="10.2" font-weight="700" fill="#141413">05｜U2 + U4</text>
        <text x="63" y="37" text-anchor="middle" font-size="8.6" fill="#141413">ln 成長＋週期 (17.6分)</text>
        <text x="63" y="50" text-anchor="middle" font-size="7.8" fill="#5c5850">連續複利・正弦模型</text>
      </g>
      <g transform="translate(20,116)">
        <rect width="126" height="58" fill="#141413"/>
        <text x="63" y="24" text-anchor="middle" font-size="10.2" font-weight="700" fill="#ffffff">FINAL｜100 分鐘模擬</text>
        <text x="63" y="42" text-anchor="middle" font-size="8.5" fill="#d5d0c5">三回全真驗收・穩均衝前</text>
      </g>
    </svg><figcaption>圖 0.1　學測數學 B「專屬模型優先 → 穩均衝前」五站復習路線圖</figcaption></figure>`;
  },

  cubic() {
    const toX = (x) => 220 + x * 42;
    const toY = (y) => 92 - y * 24;
    const pts = [];
    for (let x = -2.2; x <= 4.1; x += 0.1) {
      const y = 0.35 * Math.pow(x - 1, 3) - 1.2 * (x - 1) + 0.5;
      pts.push(`${toX(x).toFixed(1)},${toY(y).toFixed(1)}`);
    }
    return `<figure><svg viewBox="0 0 440 180" xmlns="http://www.w3.org/2000/svg">
      <line x1="25" y1="92" x2="415" y2="92" stroke="#d5d0c5" stroke-width="1"/>
      <line x1="220" y1="12" x2="220" y2="170" stroke="#d5d0c5" stroke-width="1"/>
      <line x1="${toX(-1.4).toFixed(1)}" y1="${toY(-1.2 * (-2.4) + 0.5).toFixed(1)}" x2="${toX(3.4).toFixed(1)}" y2="${toY(-1.2 * (2.4) + 0.5).toFixed(1)}" stroke="#5c5850" stroke-width="1.4" stroke-dasharray="5,4"/>
      <polyline points="${pts.join(' ')}" fill="none" stroke="#141413" stroke-width="2.2"/>
      <circle cx="${toX(1)}" cy="${toY(0.5)}" r="4.2" fill="#b5382a"/>
      <text x="${toX(1) + 10}" y="${toY(0.5) - 6}" font-size="9.5" font-weight="700" fill="#b5382a">對稱中心 (h, k)</text>
      <text x="${toX(2.45)}" y="${toY(-1.35)}" font-size="8.8" fill="#5c5850">一次近似 y = p(x−h)+k</text>
    </svg><figcaption>圖 1.1　三次函數點對稱於 (h, k)，中心附近貼近一次近似直線</figcaption></figure>`;
  },

  expLog() {
    const toX = (x) => 170 + x * 42;
    const toY = (y) => 122 - y * 24;
    const expPts = [];
    const logPts = [];
    for (let x = -2.8; x <= 1.6; x += 0.1) {
      expPts.push(`${toX(x).toFixed(1)},${toY(Math.exp(x)).toFixed(1)}`);
    }
    for (let x = 0.15; x <= 4.8; x += 0.12) {
      logPts.push(`${toX(x).toFixed(1)},${toY(Math.log(x)).toFixed(1)}`);
    }
    return `<figure><svg viewBox="0 0 440 180" xmlns="http://www.w3.org/2000/svg">
      <line x1="25" y1="122" x2="415" y2="122" stroke="#d5d0c5" stroke-width="1"/>
      <line x1="170" y1="10" x2="170" y2="170" stroke="#d5d0c5" stroke-width="1"/>
      <line x1="${toX(-2)}" y1="${toY(-2)}" x2="${toX(4.2)}" y2="${toY(4.2)}" stroke="#8b857a" stroke-width="1.2" stroke-dasharray="4,4"/>
      <polyline points="${expPts.join(' ')}" fill="none" stroke="#141413" stroke-width="2.2"/>
      <polyline points="${logPts.join(' ')}" fill="none" stroke="#b5382a" stroke-width="2.2"/>
      <circle cx="${toX(0)}" cy="${toY(1)}" r="3.8" fill="#141413"/>
      <circle cx="${toX(1)}" cy="${toY(0)}" r="3.8" fill="#b5382a"/>
      <text x="${toX(0) - 44}" y="${toY(1) - 6}" font-size="9.5" font-weight="700" fill="#141413">(0, 1)</text>
      <text x="${toX(1) + 6}" y="${toY(0) + 14}" font-size="9.5" font-weight="700" fill="#b5382a">(1, 0)</text>
      <text x="${toX(1.6) + 6}" y="${toY(4.7)}" font-size="10" font-weight="700" fill="#141413">y = eˣ</text>
      <text x="${toX(3.7)}" y="${toY(1.45) - 10}" font-size="10" font-weight="700" fill="#b5382a">y = ln x</text>
      <text x="${toX(3.4)}" y="${toY(3.4) + 14}" font-size="8.8" fill="#5c5850">對稱軸 y = x</text>
    </svg><figcaption>圖 2.1　連續複利底數 e ≈ 2.718 之指數 y = eˣ 與自然對數 y = ln x 互為反函數</figcaption></figure>`;
  },

  circleChord() {
    return `<figure><svg viewBox="0 0 430 165" xmlns="http://www.w3.org/2000/svg">
      <circle cx="145" cy="84" r="58" fill="#f7f5f0" stroke="#141413" stroke-width="2"/>
      <line x1="48" y1="52" x2="265" y2="52" stroke="#141413" stroke-width="1.8"/>
      <line x1="145" y1="84" x2="145" y2="52" stroke="#b5382a" stroke-width="1.8" stroke-dasharray="4,3"/>
      <line x1="145" y1="84" x2="193" y2="52" stroke="#5c5850" stroke-width="1.6"/>
      <rect x="145" y="52" width="8" height="8" fill="none" stroke="#b5382a" stroke-width="1.2"/>
      <circle cx="145" cy="84" r="3.4" fill="#141413"/>
      <circle cx="97" cy="52" r="3.4" fill="#141413"/>
      <circle cx="193" cy="52" r="3.4" fill="#141413"/>
      <text x="138" y="100" font-size="9.5" font-weight="700" fill="#141413">圓心 O</text>
      <text x="132" y="72" font-size="9.8" font-weight="700" fill="#b5382a">d</text>
      <text x="172" y="76" font-size="9.8" font-weight="700" fill="#5c5850">r</text>
      <text x="272" y="56" font-size="9" fill="#5c5850">直線 L</text>
      <text x="232" y="96" font-size="9.3" font-weight="700" fill="#141413">弦長 AB = 2√(r² − d²)</text>
      <text x="232" y="114" font-size="9" fill="#b5382a">逆轉 90°：(x, y) → (−y, x)</text>
    </svg><figcaption>圖 3.1　圓心距 d 與半徑 r 決定弦長與相切；旋轉 90° 口訣可直接求出星軌終點</figcaption></figure>`;
  },

  sineModel() {
    const toX = (x) => 36 + (x / 12) * 355;
    const toY = (y) => 145 - (y / 8) * 110;
    const pts = [];
    for (let x = 0; x <= 12; x += 0.25) {
      const y = 8 * Math.sin((Math.PI * x) / 12);
      pts.push(`${toX(x).toFixed(1)},${toY(y).toFixed(1)}`);
    }
    return `<figure><svg viewBox="0 0 430 172" xmlns="http://www.w3.org/2000/svg">
      <line x1="30" y1="145" x2="405" y2="145" stroke="#141413" stroke-width="1.2"/>
      <line x1="36" y1="20" x2="36" y2="154" stroke="#141413" stroke-width="1.2"/>
      <line x1="36" y1="${toY(4)}" x2="395" y2="${toY(4)}" stroke="#8b857a" stroke-dasharray="4,3"/>
      <line x1="36" y1="${toY(4 * Math.SQRT2)}" x2="395" y2="${toY(4 * Math.SQRT2)}" stroke="#d5d0c5" stroke-dasharray="3,2"/>
      <line x1="36" y1="${toY(4 * Math.sqrt(3))}" x2="395" y2="${toY(4 * Math.sqrt(3))}" stroke="#d5d0c5" stroke-dasharray="3,2"/>
      <polyline points="${pts.join(' ')}" fill="none" stroke="#b5382a" stroke-width="2.3"/>
      <circle cx="${toX(2)}" cy="${toY(4)}" r="3.8" fill="#141413"/>
      <circle cx="${toX(12)}" cy="${toY(0)}" r="3.8" fill="#141413"/>
      <text x="${toX(2) - 24}" y="${toY(4) - 8}" font-size="8.8" font-weight="700" fill="#141413">(2, 4)</text>
      <text x="${toX(6)}" y="27" text-anchor="middle" font-size="9.5" font-weight="700" fill="#b5382a">波峰 a=8，半週期 12 小時 ⇒ 12b = π</text>
      <text x="${toX(12) - 8}" y="159" font-size="8.8" fill="#5c5850">t=12</text>
      <text x="${toX(3)}" y="159" font-size="8.8" fill="#b5382a">t=3..4</text>
      <text x="${toX(8)}" y="159" font-size="8.8" fill="#b5382a">t=8..9</text>
    </svg><figcaption>圖 4.1　114 學測日照 UVI 模型 f(x) = 8 sin(πx/12)：單一正波峰寬度恰為半週期 π/b</figcaption></figure>`;
  },

  globePerspective() {
    return `<figure><svg viewBox="0 0 440 165" xmlns="http://www.w3.org/2000/svg">
      <!-- 左圖：球面北緯 φ 緯圓半徑 R cos φ -->
      <circle cx="90" cy="84" r="62" fill="#f7f5f0" stroke="#141413" stroke-width="1.6"/>
      <ellipse cx="90" cy="84" rx="62" ry="15" fill="none" stroke="#8b857a" stroke-width="1.1"/>
      <ellipse cx="90" cy="53" rx="53.7" ry="11" fill="none" stroke="#141413" stroke-width="1.5" stroke-dasharray="4,2"/>
      <line x1="90" y1="84" x2="143.7" y2="53" stroke="#5c5850" stroke-width="1.2"/>
      <line x1="90" y1="53" x2="143.7" y2="53" stroke="#b5382a" stroke-width="1.8"/>
      <circle cx="90" cy="22" r="3" fill="#141413"/><text x="94" y="21" font-size="8.5" font-weight="700">N</text>
      <circle cx="90" cy="84" r="3" fill="#141413"/><text x="79" y="96" font-size="8.5" font-weight="700">O</text>
      <text x="148" y="55" font-size="8.5" font-weight="700" fill="#b5382a">r = R cos φ</text>
      <text x="90" y="158" text-anchor="middle" font-size="8.5" fill="#5c5850">緯圓半徑必乘 cos φ</text>

      <!-- 右圖：單點透視法 -->
      <line x1="205" y1="12" x2="205" y2="155" stroke="#d5d0c5" stroke-width="1"/>
      <line x1="225" y1="30" x2="425" y2="30" stroke="#8b857a" stroke-width="1" stroke-dasharray="3,2"/>
      <circle cx="240" cy="30" r="3.5" fill="#b5382a"/>
      <text x="225" y="22" font-size="8.5" font-weight="700" fill="#b5382a">消失點 V</text>
      <line x1="240" y1="30" x2="412" y2="142" stroke="#141413" stroke-width="1.3"/>
      <line x1="240" y1="30" x2="412" y2="68" stroke="#141413" stroke-width="1.3"/>
      <line x1="315" y1="47" x2="315" y2="79" stroke="#b5382a" stroke-width="2.2"/>
      <line x1="385" y1="62" x2="385" y2="124" stroke="#141413" stroke-width="2.2"/>
      <text x="318" y="98" text-anchor="end" font-size="8.2" fill="#b5382a">遠柱較短</text>
      <text x="392" y="96" font-size="8.2" fill="#141413">近柱較長</text>
      <text x="325" y="158" text-anchor="middle" font-size="8.5" fill="#5c5850">圖高正比於到地平線縱距</text>
    </svg><figcaption>圖 5.1　數 B 連考四年雙核心：地球儀緯圓半徑 R cos φ 與單點透視相似比例</figcaption></figure>`;
  },

  conicSections() {
    return `<figure><svg viewBox="0 0 430 165" xmlns="http://www.w3.org/2000/svg">
      <line x1="115" y1="14" x2="115" y2="152" stroke="#8b857a" stroke-dasharray="3,3"/>
      <line x1="45" y1="18" x2="185" y2="148" stroke="#141413" stroke-width="1.8"/>
      <line x1="185" y1="18" x2="45" y2="148" stroke="#141413" stroke-width="1.8"/>
      <line x1="45" y1="48" x2="185" y2="48" stroke="#5c5850" stroke-width="1.5"/>
      <line x1="42" y1="108" x2="185" y2="76" stroke="#b5382a" stroke-width="1.7"/>
      <line x1="72" y1="150" x2="185" y2="45" stroke="#141413" stroke-width="1.4" stroke-dasharray="4,2"/>
      <line x1="152" y1="16" x2="152" y2="150" stroke="#b5382a" stroke-width="1.5" stroke-dasharray="5,2"/>
      <text x="119" y="34" font-size="8.5" fill="#5c5850">α</text>
      <text x="218" y="34" font-size="9.5" font-weight="700" fill="#141413">截痕判別（平面與軸交角 β）：</text>
      <text x="218" y="56" font-size="9" fill="#141413">1. β = 90°（水平）→ 正圓</text>
      <text x="218" y="76" font-size="9" font-weight="700" fill="#b5382a">2. α &lt; β &lt; 90° → 橢圓</text>
      <text x="218" y="96" font-size="9" fill="#141413">3. β = α（平行母線）→ 拋物線</text>
      <text x="218" y="116" font-size="9" font-weight="700" fill="#b5382a">4. 0° ≤ β &lt; α（雙錐）→ 雙曲線</text>
      <text x="218" y="138" font-size="8.2" fill="#5c5850">註：手電筒全夾角 60° 代表半頂角 α = 30°</text>
    </svg><figcaption>圖 6.1　平面不過頂點截直圓錐面，只需比較截面夾角 β 與半頂角 α</figcaption></figure>`;
  },

  contingencyTable() {
    return `<figure><svg viewBox="0 0 430 140" xmlns="http://www.w3.org/2000/svg">
      <rect x="28" y="16" width="374" height="106" fill="#f7f5f0" stroke="#141413" stroke-width="1.4"/>
      <line x1="28" y1="48" x2="402" y2="48" stroke="#141413" stroke-width="1.2"/>
      <line x1="28" y1="84" x2="402" y2="84" stroke="#d5d0c5" stroke-width="1"/>
      <line x1="120" y1="16" x2="120" y2="122" stroke="#141413" stroke-width="1.2"/>
      <line x1="215" y1="16" x2="215" y2="122" stroke="#d5d0c5" stroke-width="1"/>
      <line x1="310" y1="16" x2="310" y2="122" stroke="#141413" stroke-width="1.2"/>
      <text x="74" y="36" text-anchor="middle" font-size="9" font-weight="700">115 #15</text>
      <text x="167" y="36" text-anchor="middle" font-size="9" font-weight="700">有近視</text>
      <text x="262" y="36" text-anchor="middle" font-size="9" font-weight="700">無近視</text>
      <text x="356" y="36" text-anchor="middle" font-size="9" font-weight="700">列總和</text>
      <text x="74" y="70" text-anchor="middle" font-size="9" font-weight="700">有蛀牙</text>
      <text x="167" y="70" text-anchor="middle" font-size="9.2" font-weight="700" fill="#b5382a">p − 1/6</text>
      <text x="262" y="70" text-anchor="middle" font-size="9.2" fill="#141413">1/2 − p</text>
      <text x="356" y="70" text-anchor="middle" font-size="9.2">1/3</text>
      <text x="74" y="106" text-anchor="middle" font-size="9" font-weight="700">無蛀牙</text>
      <text x="167" y="106" text-anchor="middle" font-size="9.2" fill="#141413">2/3 − p</text>
      <text x="262" y="106" text-anchor="middle" font-size="9.2" font-weight="700" fill="#b5382a">p</text>
      <text x="356" y="106" text-anchor="middle" font-size="9.2">2/3</text>
    </svg><figcaption>圖 7.1　2×2 列聯表用未知數 p 填滿四格後，依「誰是條件母體」寫出大小不等式</figcaption></figure>`;
  }
};

module.exports = svgs;
