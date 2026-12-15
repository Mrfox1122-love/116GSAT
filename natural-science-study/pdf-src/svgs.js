/**
 * 學測自然核心講義 單欄向量圖表庫（Editorial 黑白＋朱紅配色，max-width <= 450px）
 */
'use strict';

const INK = '#141413';
const INK2 = '#5c5850';
const RULE = '#d5d0c5';
const ACCENT = '#b5382a';
const PAPER = '#f7f5f0';

function wrapSvg(viewW, viewH, inner, caption) {
  return `<figure>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${viewW} ${viewH}" style="width:100%;max-width:450px;height:auto;display:block;margin:0 auto;font-family:'Noto Sans TC','Microsoft JhengHei',sans-serif">
${inner}
</svg>
<figcaption style="font-size:8.2pt;color:${INK2};margin-top:4px;text-align:center">${caption}</figcaption>
</figure>`;
}

const SVGS = {
  // 五站奪分與 112–115 四科 32 分比重圖
  roadmap: wrapSvg(450, 215, `
    <rect x="0" y="0" width="450" height="215" fill="#fff"/>
    <text x="14" y="20" font-size="10.5" font-weight="700" fill="${INK}">112–115 四年學測總分 512 分四科配置 &amp; 5 站搶分權重</text>
    <line x1="14" y1="27" x2="436" y2="27" stroke="${INK}" stroke-width="1.2"/>
    <!-- 4-subject stacked bars -->
    <text x="16" y="49" font-size="9" font-weight="700" fill="${INK2}">生物 (136/512 · 26.6%)</text>
    <rect x="170" y="39" width="238" height="13" fill="${PAPER}" stroke="${INK}" stroke-width="0.9"/>
    <rect x="170" y="39" width="212" height="13" fill="${ACCENT}"/>
    <text x="414" y="49" font-size="8.5" font-weight="700" fill="${ACCENT}">32 分/回</text>

    <text x="16" y="71" font-size="9" font-weight="700" fill="${INK2}">地科 (128/512 · 25.0%)</text>
    <rect x="170" y="61" width="238" height="13" fill="${PAPER}" stroke="${INK}" stroke-width="0.9"/>
    <rect x="170" y="61" width="200" height="13" fill="${INK}"/>
    <text x="414" y="71" font-size="8.5" font-weight="700" fill="${INK}">32 分/回</text>

    <text x="16" y="93" font-size="9" font-weight="700" fill="${INK2}">物理 (126/512 · 24.6%)</text>
    <rect x="170" y="83" width="238" height="13" fill="${PAPER}" stroke="${INK}" stroke-width="0.9"/>
    <rect x="170" y="83" width="197" height="13" fill="${INK2}"/>
    <text x="414" y="93" font-size="8.5" font-weight="700" fill="${INK}">32 分/回</text>

    <text x="16" y="115" font-size="9" font-weight="700" fill="${INK2}">化學 (122/512 · 23.8%)</text>
    <rect x="170" y="105" width="238" height="13" fill="${PAPER}" stroke="${INK}" stroke-width="0.9"/>
    <rect x="170" y="105" width="190" height="13" fill="${ACCENT}" fill-opacity="0.72"/>
    <text x="414" y="115" font-size="8.5" font-weight="700" fill="${INK}">32 分/回</text>

    <line x1="14" y1="132" x2="436" y2="132" stroke="${RULE}" stroke-width="1"/>
    <text x="16" y="149" font-size="9" font-weight="700" fill="${INK}">五站闖關路徑（目標：每回 128 分制穩過頂標 95+）：</text>
    <g font-size="8.2" text-anchor="middle">
      <rect x="14" y="160" width="76" height="42" fill="${PAPER}" stroke="${INK}" stroke-width="1"/>
      <text x="52" y="176" font-weight="700" fill="${ACCENT}">S1 地科雙基</text>
      <text x="52" y="191" fill="${INK2}">天氣/地震/天文</text>
      <line x1="90" y1="181" x2="103" y2="181" stroke="${INK}" stroke-width="1.2"/>

      <rect x="103" y="160" width="76" height="42" fill="${PAPER}" stroke="${INK}" stroke-width="1"/>
      <text x="141" y="176" font-weight="700" fill="${INK}">S2 化學計量</text>
      <text x="141" y="191" fill="${INK2}">莫耳/濃度/熱化</text>
      <line x1="179" y1="181" x2="192" y2="181" stroke="${INK}" stroke-width="1.2"/>

      <rect x="192" y="160" width="76" height="42" fill="${PAPER}" stroke="${INK}" stroke-width="1"/>
      <text x="230" y="176" font-weight="700" fill="${INK}">S3 物理圖解</text>
      <text x="230" y="191" fill="${INK2}">v-t/電磁/折射</text>
      <line x1="268" y1="181" x2="281" y2="181" stroke="${INK}" stroke-width="1.2"/>

      <rect x="281" y="160" width="76" height="42" fill="${PAPER}" stroke="${INK}" stroke-width="1"/>
      <text x="319" y="176" font-weight="700" fill="${INK}">S4 遺傳支序</text>
      <text x="319" y="191" fill="${INK2}">分裂/代謝/樹圖</text>
      <line x1="357" y1="181" x2="370" y2="181" stroke="${INK}" stroke-width="1.2"/>

      <rect x="370" y="160" width="66" height="42" fill="${ACCENT}" fill-opacity="0.12" stroke="${ACCENT}" stroke-width="1.4"/>
      <text x="403" y="176" font-weight="700" fill="${ACCENT}">S5 混合題</text>
      <text x="403" y="191" fill="${INK}">跨科實作 56 分</text>
    </g>
  `, '圖 0.1　近四年學測自然四科總配分比重與考前五站衝刺策略圖'),

  // Unit 1: 物理 I - v-t 面積與圓周向心加速度
  u1: wrapSvg(450, 178, `
    <rect x="0" y="0" width="450" height="178" fill="#fff"/>
    <!-- Left panel: v-t trapezoid -->
    <text x="12" y="18" font-size="9.5" font-weight="700" fill="${INK}">(a) v-t 圖位移面積與斜面加速</text>
    <line x1="38" y1="148" x2="208" y2="148" stroke="${INK}" stroke-width="1.2"/>
    <line x1="38" y1="148" x2="38" y2="32" stroke="${INK}" stroke-width="1.2"/>
    <text x="200" y="162" font-size="8.5" fill="${INK2}">t (s)</text>
    <text x="16" y="40" font-size="8.5" fill="${INK2}">v</text>
    <polygon points="38,148 38,94 128,48 188,148" fill="${PAPER}" stroke="none"/>
    <line x1="38" y1="94" x2="128" y2="48" stroke="${ACCENT}" stroke-width="2"/>
    <line x1="128" y1="48" x2="188" y2="148" stroke="${INK}" stroke-width="1.6" stroke-dasharray="4,3"/>
    <line x1="128" y1="48" x2="128" y2="148" stroke="${RULE}" stroke-width="1"/>
    <text x="20" y="98" font-size="8.2" fill="${INK2}">v0</text>
    <text x="116" y="42" font-size="8.2" fill="${ACCENT}" font-weight="700">面積 = Δx</text>
    <text x="124" y="162" font-size="8" fill="${INK2}">t1</text>
    <text x="180" y="162" font-size="8" fill="${INK2}">t2</text>
    <text x="58" y="118" font-size="8.2" fill="${INK}">Δx = ½(v0+v1)t1</text>

    <!-- Right panel: circular / satellite -->
    <line x1="226" y1="12" x2="226" y2="168" stroke="${RULE}" stroke-width="1"/>
    <text x="240" y="18" font-size="9.5" font-weight="700" fill="${INK}">(b) 圓軌道衛星 2K = −U 關係</text>
    <circle cx="332" cy="100" cy0="100" r="52" fill="none" stroke="${INK2}" stroke-width="1.2" stroke-dasharray="4,3"/>
    <circle cx="332" cy="100" r="14" fill="${PAPER}" stroke="${INK}" stroke-width="1.4"/>
    <text x="332" y="103" font-size="8" text-anchor="middle" font-weight="700" fill="${INK}">M</text>
    <circle cx="384" cy="100" r="4.5" fill="${ACCENT}"/>
    <text x="394" y="103" font-size="8.5" font-weight="700" fill="${ACCENT}">m</text>
    <line x1="384" y1="94" x2="384" y2="54" stroke="${ACCENT}" stroke-width="1.8"/>
    <polygon points="384,48 380,56 388,56" fill="${ACCENT}"/>
    <text x="390" y="64" font-size="8.5" font-weight="700" fill="${ACCENT}">v</text>
    <line x1="378" y1="100" x2="352" y2="100" stroke="${INK}" stroke-width="1.6"/>
    <polygon points="347,100 355,96 355,104" fill="${INK}"/>
    <text x="348" y="114" font-size="8.2" fill="${INK}">Fc = ac·m</text>
    <text x="242" y="168" font-size="8" fill="${INK2}">r 愈小：v 愈快、T 愈短、總能 E 愈負</text>
  `, '圖 1.1　等加速度 v-t 面積轉換位移與圓軌道向心力及位能公式圖'),

  // Unit 2: 物理 II - 等比尺折射臨界角 & 雙環電磁感應對稱峰
  u2: wrapSvg(450, 178, `
    <rect x="0" y="0" width="450" height="178" fill="#fff"/>
    <text x="12" y="18" font-size="9.5" font-weight="700" fill="${INK}">(a) 慢介質→快介質 全反射臨界角 (1:1 等比例幾何)</text>
    <!-- Isotropic medium boundary 1:1 -->
    <rect x="18" y="96" width="192" height="58" fill="${PAPER}" stroke="${RULE}" stroke-width="0.8"/>
    <line x1="18" y1="96" x2="210" y2="96" stroke="${INK}" stroke-width="1.4"/>
    <line x1="114" y1="30" x2="114" y2="156" stroke="${INK2}" stroke-width="0.9" stroke-dasharray="3,3"/>
    <text x="19" y="42" font-size="8.2" fill="${INK2}">快介質 n2 = 1.2 (空氣/包層)</text>
    <text x="19" y="148" font-size="8.2" fill="${INK2}">慢介質 n1 = 1.6 (sin θc = n2/n1 = 0.75)</text>
    <!-- Critical ray 1:1 exact angle arcsin(0.75)=48.6° -->
    <line x1="65" y1="139" x2="114" y2="96" stroke="${ACCENT}" stroke-width="2"/>
    <line x1="114" y1="96" x2="200" y2="96" stroke="${ACCENT}" stroke-width="1.8"/>
    <line x1="114" y1="96" x2="163" y2="139" stroke="${INK}" stroke-width="1.3" stroke-dasharray="4,2"/>
    <text x="92" y="132" font-size="8" font-weight="700" fill="${ACCENT}">θc</text>
    <text x="148" y="88" font-size="8" font-weight="700" fill="${ACCENT}">θ2 = 90° 掠射</text>

    <line x1="226" y1="12" x2="226" y2="168" stroke="${RULE}" stroke-width="1"/>
    <text x="238" y="18" font-size="9.5" font-weight="700" fill="${INK}">(b) 等速磁鐵穿雙環感應電動勢 ε(t)</text>
    <line x1="246" y1="98" x2="438" y2="98" stroke="${INK}" stroke-width="1.1"/>
    <line x1="246" y1="34" x2="246" y2="158" stroke="${INK}" stroke-width="1.1"/>
    <text x="237" y="44" font-size="8" fill="${INK2}">ε</text>
    <text x="428" y="112" font-size="8" fill="${INK2}">t</text>
    <!-- Ring 1 pulse t=0..4 (cross zero at 2) and Ring 2 t=8..12 (cross zero at 10) -->
    <path d="M 246 98 C 254 98, 256 48, 265 48 C 272 48, 274 98, 276 98 C 278 98, 280 148, 287 148 C 296 148, 298 98, 306 98 L 366 98 C 374 98, 376 48, 385 48 C 392 48, 394 98, 396 98 C 398 98, 400 148, 407 148 C 416 148, 418 98, 426 98" fill="none" stroke="${ACCENT}" stroke-width="2"/>
    <circle cx="276" cy="98" r="2.6" fill="${INK}"/>
    <circle cx="396" cy="98" r="2.6" fill="${INK}"/>
    <text x="276" y="112" font-size="7.8" text-anchor="middle" fill="${INK}" font-weight="700">重合零點1</text>
    <text x="396" y="112" font-size="7.8" text-anchor="middle" fill="${INK}" font-weight="700">重合零點2</text>
    <text x="336" y="88" font-size="7.8" text-anchor="middle" fill="${INK2}">Φ 不變 ε ≈ 0</text>
    <text x="242" y="168" font-size="7.8" fill="${INK2}">冷次定律「來拒去留」；若加速下落則第二峰更大</text>
  `, '圖 2.1　斯乃爾全反射臨界幾何與法拉第冷次雙環感應波形對比'),

  // Unit 3: 化學 I - 三相點相圖與升溫階梯圖
  u3: wrapSvg(450, 178, `
    <rect x="0" y="0" width="450" height="178" fill="#fff"/>
    <text x="12" y="18" font-size="9.5" font-weight="700" fill="${INK}">(a) 純物質 P-T 相圖判別（水 vs CO2）</text>
    <line x1="36" y1="150" x2="206" y2="150" stroke="${INK}" stroke-width="1.2"/>
    <line x1="36" y1="150" x2="36" y2="30" stroke="${INK}" stroke-width="1.2"/>
    <text x="24" y="42" font-size="8.2" fill="${INK2}">P</text>
    <text x="196" y="164" font-size="8.2" fill="${INK2}">T</text>
    <path d="M 36 144 Q 76 134 102 106 L 106 38 M 102 106 Q 140 94 182 54" fill="none" stroke="${INK}" stroke-width="1.5"/>
    <line x1="102" y1="106" x2="88" y2="38" stroke="${ACCENT}" stroke-width="1.6" stroke-dasharray="4,2"/>
    <circle cx="102" cy="106" r="3" fill="${ACCENT}"/>
    <circle cx="182" cy="54" r="3" fill="${INK}"/>
    <text x="58" y="82" font-size="8.5" font-weight="700" fill="${INK}">固相</text>
    <text x="124" y="64" font-size="8.5" font-weight="700" fill="${INK}">液相</text>
    <text x="148" y="132" font-size="8.5" font-weight="700" fill="${INK2}">氣相</text>
    <text x="108" y="114" font-size="7.8" fill="${ACCENT}" font-weight="700">三相點</text>
    <text x="164" y="46" font-size="7.8" fill="${INK}">臨界點</text>
    <text x="42" y="38" font-size="7.5" fill="${ACCENT}">水負斜率</text>

    <line x1="226" y1="12" x2="226" y2="168" stroke="${RULE}" stroke-width="1"/>
    <text x="238" y="18" font-size="9.5" font-weight="700" fill="${INK}">(b) 加熱曲線 ΔH = mSΔT + nΔH相變</text>
    <line x1="252" y1="150" x2="436" y2="150" stroke="${INK}" stroke-width="1.2"/>
    <line x1="252" y1="150" x2="252" y2="30" stroke="${INK}" stroke-width="1.2"/>
    <text x="238" y="42" font-size="8.2" fill="${INK2}">T</text>
    <text x="404" y="164" font-size="8.2" fill="${INK2}">熱量 Q</text>
    <polyline points="252,144 282,116 322,116 364,68 412,68 432,42" fill="none" stroke="${ACCENT}" stroke-width="2"/>
    <text x="302" y="106" font-size="8" text-anchor="middle" font-weight="700" fill="${INK}">熔化平臺(固+液)</text>
    <text x="388" y="59" font-size="8" text-anchor="middle" font-weight="700" fill="${INK}">沸騰平臺(液+氣)</text>
    <text x="292" y="142" font-size="7.8" fill="${INK2}">斜坡：溫升(比熱) ／ 水平：僅相變</text>
  `, '圖 3.1　純物質三相點壓力－溫度相圖與等壓分段加熱溫度曲線'),

  // Unit 4: 化學 II - 五大酸鹼指示劑變色區間 & Zn-Cu 電池
  u4: wrapSvg(450, 178, `
    <rect x="0" y="0" width="450" height="178" fill="#fff"/>
    <text x="12" y="18" font-size="9.5" font-weight="700" fill="${INK}">(a) 五大指示劑變色區間數線 (pH 0–14)</text>
    <line x1="68" y1="146" x2="210" y2="146" stroke="${INK}" stroke-width="1.1"/>
    <text x="66" y="158" font-size="7.2" fill="${INK2}">0</text>
    <text x="106" y="158" font-size="7.2" fill="${INK2}">4</text>
    <text x="137" y="158" font-size="7.2" fill="${INK2}">7</text>
    <text x="167" y="158" font-size="7.2" fill="${INK2}">10</text>
    <text x="204" y="158" font-size="7.2" fill="${INK2}">14</text>
    <!-- 5 indicator bars: x from 68 (pH 0) to 208 (pH 14), 10px per pH unit -->
    <text x="12" y="45" font-size="7.6" font-weight="700" fill="${INK}">甲基橙</text>
    <rect x="68" y="36" width="140" height="12" fill="#fff" stroke="${INK2}" stroke-width="0.8"/>
    <rect x="68" y="36" width="32" height="12" fill="${PAPER}"/>
    <rect x="100" y="36" width="12" height="12" fill="${ACCENT}" fill-opacity="0.28"/>
    <text x="118" y="45" font-size="7" fill="${ACCENT}">3.2–4.4 (紅→黃)</text>

    <text x="12" y="67" font-size="7.6" font-weight="700" fill="${INK}">甲基紅</text>
    <rect x="68" y="58" width="140" height="12" fill="#fff" stroke="${INK2}" stroke-width="0.8"/>
    <rect x="68" y="58" width="42" height="12" fill="${PAPER}"/>
    <rect x="110" y="58" width="21" height="12" fill="${ACCENT}" fill-opacity="0.28"/>
    <text x="135" y="67" font-size="7" fill="${ACCENT}">4.2–6.3 (紅→黃)</text>

    <text x="12" y="89" font-size="7.6" font-weight="700" fill="${INK}">BTB</text>
    <rect x="68" y="80" width="140" height="12" fill="#fff" stroke="${INK2}" stroke-width="0.8"/>
    <rect x="68" y="80" width="60" height="12" fill="${PAPER}"/>
    <rect x="128" y="80" width="16" height="12" fill="${ACCENT}" fill-opacity="0.28"/>
    <text x="147" y="89" font-size="7" fill="${ACCENT}">6.0–7.6 (黃→藍)</text>

    <text x="12" y="111" font-size="7.6" font-weight="700" fill="${INK}">酚紅</text>
    <rect x="68" y="102" width="140" height="12" fill="#fff" stroke="${INK2}" stroke-width="0.8"/>
    <rect x="68" y="102" width="68" height="12" fill="${PAPER}"/>
    <rect x="136" y="102" width="16" height="12" fill="${ACCENT}" fill-opacity="0.28"/>
    <text x="155" y="111" font-size="7" fill="${ACCENT}">6.8–8.4 (黃→紅)</text>

    <text x="12" y="133" font-size="7.6" font-weight="700" fill="${INK}">酚酞</text>
    <rect x="68" y="124" width="140" height="12" fill="#fff" stroke="${INK2}" stroke-width="0.8"/>
    <rect x="68" y="124" width="82" height="12" fill="${PAPER}"/>
    <rect x="150" y="124" width="18" height="12" fill="${ACCENT}" fill-opacity="0.28"/>
    <text x="171" y="133" font-size="7" fill="${ACCENT}">8.2–10.0</text>

    <line x1="226" y1="12" x2="226" y2="168" stroke="${RULE}" stroke-width="1"/>
    <text x="238" y="18" font-size="9.5" font-weight="700" fill="${INK}">(b) Zn-Cu 電池電子流與鹽橋離子方向</text>
    <rect x="246" y="78" width="66" height="72" fill="${PAPER}" stroke="${INK}" stroke-width="1.1"/>
    <rect x="366" y="78" width="66" height="72" fill="${PAPER}" stroke="${INK}" stroke-width="1.1"/>
    <!-- Electrodes + salt bridge + wire -->
    <rect x="262" y="54" width="10" height="78" fill="${INK2}"/>
    <rect x="404" y="54" width="10" height="78" fill="${ACCENT}"/>
    <polyline points="267,54 267,38 409,38 409,54" fill="none" stroke="${INK}" stroke-width="1.4"/>
    <polygon points="348,38 338,34 338,42" fill="${ACCENT}"/>
    <text x="338" y="32" font-size="8" text-anchor="middle" font-weight="700" fill="${ACCENT}">e⁻ 外電路 Zn → Cu</text>
    <!-- Salt bridge U -->
    <path d="M 294 114 L 294 64 L 382 64 L 382 114" fill="none" stroke="${INK}" stroke-width="9"/>
    <path d="M 294 114 L 294 64 L 382 64 L 382 114" fill="none" stroke="#fff" stroke-width="6.5"/>
    <text x="338" y="67" font-size="7.5" text-anchor="middle" font-weight="700" fill="${INK}">NO3⁻← | →K⁺</text>
    <text x="279" y="164" font-size="7.8" text-anchor="middle" fill="${INK}">負極(陽極氧化)</text>
    <text x="399" y="164" font-size="7.8" text-anchor="middle" fill="${ACCENT}" font-weight="700">正極(陰極還原)</text>
  `, '圖 4.1　五大酸鹼指示劑變色區間數線對照與鋅銅電池外內電路荷流方向'),

  // Unit 5: 生物 I - 減數分裂 DNA/染色體計數 & 吸避平衡
  u5: wrapSvg(450, 178, `
    <rect x="0" y="0" width="450" height="178" fill="#fff"/>
    <text x="12" y="18" font-size="9.5" font-weight="700" fill="${INK}">(a) 生殖細胞減數分裂染色體(n)與 DNA 含量(a)</text>
    <line x1="36" y1="146" x2="212" y2="146" stroke="${INK}" stroke-width="1.2"/>
    <line x1="36" y1="146" x2="36" y2="34" stroke="${INK}" stroke-width="1.2"/>
    <!-- DNA content 2a -> 4a -> 2a -> 1a -->
    <polyline points="40,98 64,98 84,48 118,48 134,98 164,98 176,124 208,124" fill="none" stroke="${ACCENT}" stroke-width="2"/>
    <text x="20" y="52" font-size="8" fill="${ACCENT}">4a</text>
    <text x="20" y="101" font-size="8" fill="${INK}">2a</text>
    <text x="20" y="127" font-size="8" fill="${INK}">1a</text>
    <text x="54" y="160" font-size="7.5" fill="${INK2}">G1</text>
    <text x="98" y="160" font-size="7.5" fill="${INK2}">MI前</text>
    <text x="144" y="160" font-size="7.5" fill="${INK2}">MI後</text>
    <text x="184" y="160" font-size="7.5" fill="${INK2}">MII後</text>
    <text x="95" y="42" font-size="7.8" fill="${ACCENT}" font-weight="700">2n=24 (4a)</text>
    <text x="136" y="92" font-size="7.8" fill="${INK}" font-weight="700">n=12 (2a)</text>
    <text x="176" y="118" font-size="7.8" fill="${INK2}">n=12 (1a)</text>

    <line x1="226" y1="12" x2="226" y2="168" stroke="${RULE}" stroke-width="1"/>
    <text x="238" y="18" font-size="9.5" font-weight="700" fill="${INK}">(b) 花蜜物質 A(吸引) + B(抑制)雙效模型</text>
    <g font-size="8" text-anchor="middle">
      <rect x="242" y="44" width="44" height="30" fill="${PAPER}" stroke="${INK}" stroke-width="1"/>
      <text x="264" y="57" font-weight="700" fill="${INK}">+/+</text>
      <text x="264" y="69" fill="${ACCENT}">授粉最佳</text>

      <rect x="292" y="44" width="44" height="30" fill="#fff" stroke="${RULE}" stroke-width="1"/>
      <text x="314" y="57" font-weight="700" fill="${INK}">+/−</text>
      <text x="314" y="69" fill="${INK2}">過度取食</text>

      <rect x="342" y="44" width="44" height="30" fill="#fff" stroke="${RULE}" stroke-width="1"/>
      <text x="364" y="57" font-weight="700" fill="${INK}">−/+</text>
      <text x="364" y="69" fill="${INK2}">不願近訪</text>

      <rect x="392" y="44" width="44" height="30" fill="#fff" stroke="${RULE}" stroke-width="1"/>
      <text x="414" y="57" font-weight="700" fill="${INK}">−/−</text>
      <text x="414" y="69" fill="${INK2}">均偏極低</text>
    </g>
    <rect x="242" y="92" width="194" height="62" fill="${PAPER}" stroke="${INK}" stroke-width="0.9"/>
    <text x="250" y="109" font-size="8.2" font-weight="700" fill="${ACCENT}">115 學測 #41 檢核標準邏輯：</text>
    <text x="250" y="124" font-size="8" fill="${INK}">1. 只有 A (+/−) 剩最少 → A「吸引」取食</text>
    <text x="250" y="138" font-size="8" fill="${INK}">2. 只有 B (−/+) 剩最多 → B「抑制」過吸</text>
    <text x="250" y="150" font-size="7.6" fill="${INK2}">迫使授粉者轉飛他花，最大化異花受粉率！</text>
  `, '圖 5.1　減數分裂染色體/DNA 變化曲線與跨株異花授粉化學調控模型'),

  // Unit 6: 生物 II - 脊椎動物分支樹拓撲識別
  u6: wrapSvg(450, 172, `
    <rect x="0" y="0" width="450" height="172" fill="#fff"/>
    <text x="12" y="18" font-size="9.5" font-weight="700" fill="${INK}">(a) 支序親緣樹：節點左右翻轉完全等價（不可跨節點互換）</text>
    <line x1="12" y1="26" x2="438" y2="26" stroke="${RULE}" stroke-width="1"/>
    <!-- Tree -->
    <polyline points="20,144 54,144 54,52 90,52" fill="none" stroke="${INK}" stroke-width="1.4"/>
    <polyline points="54,128 96,128 96,74 132,74" fill="none" stroke="${INK}" stroke-width="1.4"/>
    <polyline points="96,128 138,128 138,96 174,96" fill="none" stroke="${INK}" stroke-width="1.4"/>
    <polyline points="138,128 182,128 182,148 214,148" fill="none" stroke="${ACCENT}" stroke-width="1.8"/>
    <polyline points="182,128 182,114 214,114" fill="none" stroke="${ACCENT}" stroke-width="1.8"/>
    <!-- Circle pivot -->
    <circle cx="182" cy="128" r="4" fill="#fff" stroke="${ACCENT}" stroke-width="1.6"/>
    <text x="95" y="55" font-size="8.4" font-weight="700" fill="${INK}">青蛙（外群）</text>
    <text x="137" y="77" font-size="8.4" font-weight="700" fill="${INK}">哺乳類（小鼠）</text>
    <text x="179" y="99" font-size="8.4" font-weight="700" fill="${INK}">龜鱉（並系群）</text>
    <text x="219" y="117" font-size="8.4" font-weight="700" fill="${ACCENT}">鱷魚（主龍）</text>
    <text x="219" y="151" font-size="8.4" font-weight="700" fill="${ACCENT}">鳥類（恐龍）</text>
    <!-- Rule box right -->
    <rect x="296" y="38" width="142" height="118" fill="${PAPER}" stroke="${INK}" stroke-width="0.9"/>
    <text x="304" y="55" font-size="8.5" font-weight="700" fill="${ACCENT}">大考判樹三鐵律：</text>
    <text x="304" y="72" font-size="8" fill="${INK}">1. 看「最近共同祖先」</text>
    <text x="310" y="84" font-size="7.6" fill="${INK2}">節點越右(晚)越親近</text>
    <text x="304" y="100" font-size="8" fill="${INK}">2. 任意節點可 180° 旋轉</text>
    <text x="310" y="112" font-size="7.6" fill="${INK2}">(鱷,鳥) ≡ (鳥,鱷)</text>
    <text x="304" y="128" font-size="8" fill="${INK}">3. 爬行類不含鳥＝並系</text>
    <text x="310" y="140" font-size="7.6" fill="${INK2}">鱷魚與鳥親於與烏龜</text>
  `, '圖 6.1　羊膜動物分子支序親緣圖：主龍類 (鱷, 鳥) 姊妹群與節點旋轉等價法則'),

  // Unit 7: 地科 I - 大氣窗口與地震 P/S 波走時圖
  u7: wrapSvg(450, 178, `
    <rect x="0" y="0" width="450" height="178" fill="#fff"/>
    <text x="12" y="18" font-size="9.5" font-weight="700" fill="${INK}">(a) 電磁波大氣穿透窗口與太空望遠鏡</text>
    <!-- Bands -->
    <rect x="14" y="34" width="198" height="24" fill="${INK}" fill-opacity="0.1"/>
    <rect x="14" y="34" width="52" height="24" fill="${INK}"/>
    <rect x="66" y="34" width="24" height="24" fill="#fff" stroke="${INK}" stroke-width="1"/>
    <rect x="90" y="34" width="52" height="24" fill="${INK}" fill-opacity="0.72"/>
    <rect x="142" y="34" width="52" height="24" fill="#fff" stroke="${INK}" stroke-width="1"/>
    <rect x="194" y="34" width="18" height="24" fill="${INK}"/>
    <text x="40" y="49" font-size="7.5" text-anchor="middle" fill="#fff" font-weight="700">X/UV(O3)</text>
    <text x="78" y="49" font-size="7.5" text-anchor="middle" fill="${ACCENT}" font-weight="700">可見</text>
    <text x="116" y="49" font-size="7.5" text-anchor="middle" fill="#fff">IR(H2O)</text>
    <text x="168" y="49" font-size="7.5" text-anchor="middle" fill="${ACCENT}" font-weight="700">電波窗口</text>
    <text x="14" y="75" font-size="8" fill="${INK}">地面可觀測：可見光 + 部分無線電波</text>
    <text x="14" y="90" font-size="8" fill="${ACCENT}" font-weight="700">太空望遠鏡(JWST紅外)：避開對流層 H2O/CO2</text>
    <rect x="14" y="104" width="198" height="54" fill="${PAPER}" stroke="${INK}" stroke-width="0.9"/>
    <text x="22" y="121" font-size="8.2" font-weight="700" fill="${INK}">溫室效應能量收支關鍵：</text>
    <text x="22" y="135" font-size="7.8" fill="${INK2}">穿透大氣：太陽短波可見光</text>
    <text x="22" y="149" font-size="7.8" fill="${INK2}">吸收保溫：地表長波紅外線 (H2O, CO2, CH4)</text>

    <line x1="226" y1="12" x2="226" y2="168" stroke="${RULE}" stroke-width="1"/>
    <text x="238" y="18" font-size="9.5" font-weight="700" fill="${INK}">(b) 震波走時曲線：Δt = d(1/vS − 1/vP)</text>
    <line x1="252" y1="148" x2="436" y2="148" stroke="${INK}" stroke-width="1.2"/>
    <line x1="252" y1="148" x2="252" y2="34" stroke="${INK}" stroke-width="1.2"/>
    <text x="239" y="44" font-size="8" fill="${INK2}">t</text>
    <text x="412" y="162" font-size="8" fill="${INK2}">震距 d</text>
    <line x1="252" y1="148" x2="424" y2="48" stroke="${ACCENT}" stroke-width="1.8"/>
    <line x1="252" y1="148" x2="424" y2="86" stroke="${INK}" stroke-width="1.8"/>
    <line x1="386" y1="70" x2="386" y2="99" stroke="${ACCENT}" stroke-width="1.4" stroke-dasharray="3,2"/>
    <circle cx="386" cy="70" r="2.5" fill="${ACCENT}"/>
    <circle cx="386" cy="99" r="2.5" fill="${INK}"/>
    <text x="392" y="88" font-size="8.2" font-weight="700" fill="${ACCENT}">Δt = 10s</text>
    <text x="342" y="54" font-size="8" fill="${ACCENT}">S 波 (慢: 4km/s)</text>
    <text x="348" y="114" font-size="8" fill="${INK}">P 波 (快: 6km/s)</text>
    <text x="260" y="164" font-size="7.8" fill="${INK2}">例：10s 差 ⇒ d = 10/(1/4 − 1/6) = 120 km</text>
  `, '圖 7.1　電磁波大氣透明度窗口與地震 P/S 波走時距離定量定位圖'),

  // Unit 8: 地科 II - 氣塊抬升成雲 & 花東板塊縫合帶
  u8: wrapSvg(450, 178, `
    <rect x="0" y="0" width="450" height="178" fill="#fff"/>
    <text x="12" y="18" font-size="9.5" font-weight="700" fill="${INK}">(a) 氣塊抬升成雲交點：28−10h = 12−2h</text>
    <line x1="36" y1="148" x2="206" y2="148" stroke="${INK}" stroke-width="1.2"/>
    <line x1="36" y1="148" x2="36" y2="34" stroke="${INK}" stroke-width="1.2"/>
    <text x="18" y="44" font-size="8" fill="${INK2}">h</text>
    <text x="190" y="162" font-size="8" fill="${INK2}">T / Td</text>
    <!-- T0=28 (x=185, y=148) -> T_2km=8 (x=108, y=72); Td0=12 (x=122, y=148) -> Td_2km=8 (x=108, y=72) -->
    <line x1="184" y1="148" x2="108" y2="72" stroke="${ACCENT}" stroke-width="2"/>
    <line x1="122" y1="148" x2="108" y2="72" stroke="${INK}" stroke-width="1.8"/>
    <line x1="36" y1="72" x2="200" y2="72" stroke="${INK2}" stroke-width="0.9" stroke-dasharray="3,2"/>
    <circle cx="108" cy="72" r="3" fill="${ACCENT}"/>
    <text x="40" y="67" font-size="8" font-weight="700" fill="${ACCENT}">h = 2.0 km 成雲 (8°C)</text>
    <text x="166" y="142" font-size="7.6" fill="${ACCENT}">T0=28°C</text>
    <text x="100" y="142" font-size="7.6" fill="${INK}">Td0=12°C</text>

    <line x1="226" y1="12" x2="226" y2="168" stroke="${RULE}" stroke-width="1"/>
    <text x="238" y="18" font-size="9.5" font-weight="700" fill="${INK}">(b) 臺灣花東縱谷東西地質剖面</text>
    <!-- Mountain cross-section W -> E -->
    <polygon points="242,134 274,116 322,64 358,128 388,82 432,126 432,148 242,148" fill="${PAPER}" stroke="${INK}" stroke-width="1.2"/>
    <line x1="358" y1="54" x2="358" y2="148" stroke="${ACCENT}" stroke-width="1.6" stroke-dasharray="4,2"/>
    <text x="242" y="108" font-size="7.6" fill="${INK2}">麓山帶</text>
    <text x="242" y="118" font-size="7.4" fill="${INK2}">沉積岩</text>
    <text x="318" y="56" font-size="8" text-anchor="middle" font-weight="700" fill="${INK}">中央山脈</text>
    <text x="318" y="96" font-size="7.4" text-anchor="middle" fill="${INK2}">變質片岩</text>
    <text x="358" y="46" font-size="7.8" text-anchor="middle" font-weight="700" fill="${ACCENT}">花東縱谷</text>
    <text x="404" y="74" font-size="8" text-anchor="middle" font-weight="700" fill="${ACCENT}">海岸山脈</text>
    <text x="404" y="114" font-size="7.2" text-anchor="middle" fill="${INK2}">呂宋島弧</text>
    <text x="242" y="164" font-size="7.6" fill="${INK2}">歐亞大陸板塊(西) ⇄ 菲律賓海板塊(東)</text>
  `, '圖 8.1　空氣塊抬升成雲公式交會幾何與臺灣東西地質分區板塊縫合剖面'),
};

module.exports = { SVGS };
