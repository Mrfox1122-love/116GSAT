/**
 * Printable Vector Illustrations (Editorial Monochrome + Accent) for 學測社會科 核心講義 PDF
 * Max viewBox width 430px to match A4 margins without scaling overflow.
 */
'use strict';

const SVGS = {
  mindmap: `<figure>
    <svg viewBox="0 0 430 190" xmlns="http://www.w3.org/2000/svg">
      <rect x="4" y="4" width="422" height="182" fill="#faf7f0" stroke="#141413" stroke-width="1"/>
      <text x="14" y="21" font-size="10.5" font-weight="700" fill="#141413">學測社會 13 單元三科統合權重與知識架構</text>
      <!-- 中央核心 -->
      <rect x="162" y="72" width="106" height="44" fill="#141413"/>
      <text x="215" y="91" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff">社會 144 分</text>
      <text x="215" y="106" text-anchor="middle" font-size="8.5" fill="#d5cfc2">模擬均分／4屆實測</text>
      <!-- 左上 歷史 -->
      <rect x="14" y="34" width="122" height="58" fill="#fff" stroke="#b5382a" stroke-width="1.3"/>
      <text x="22" y="49" font-size="9.5" font-weight="700" fill="#b5382a">歷史 (40.1%｜模擬48)</text>
      <text x="22" y="63" font-size="8.2" fill="#4a4842">U1 世界史與現代轉折</text>
      <text x="22" y="75" font-size="8.2" fill="#4a4842">U2 臺灣多元與地權</text>
      <text x="22" y="87" font-size="8.2" fill="#4a4842">U3 中國與東亞海域網</text>
      <line x1="136" y1="68" x2="162" y2="85" stroke="#b5382a" stroke-width="1.3"/>
      <!-- 左下 地理 -->
      <rect x="14" y="106" width="122" height="68" fill="#fff" stroke="#2e6e9e" stroke-width="1.3"/>
      <text x="22" y="121" font-size="9.5" font-weight="700" fill="#2e6e9e">地理 (31.1%｜模擬48)</text>
      <text x="22" y="134" font-size="8.2" fill="#4a4842">U4 地形氣候與地圖 GIS</text>
      <text x="22" y="146" font-size="8.2" fill="#4a4842">U5 人口轉型・都市中地</text>
      <text x="22" y="158" font-size="8.2" fill="#4a4842">U6 產業 GPN・區域整合</text>
      <text x="22" y="170" font-size="8.2" fill="#4a4842">跨科：環境風險與資源</text>
      <line x1="136" y1="128" x2="162" y2="104" stroke="#2e6e9e" stroke-width="1.3"/>
      <!-- 右側 公民與社會 -->
      <rect x="294" y="34" width="122" height="140" fill="#fff" stroke="#141413" stroke-width="1.3"/>
      <text x="302" y="49" font-size="9.5" font-weight="700" fill="#141413">公民 (28.8%｜模擬48)</text>
      <text x="302" y="65" font-size="8.2" fill="#4a4842">U7 個體總體經濟與外匯</text>
      <text x="302" y="79" font-size="8.2" fill="#4a4842">・供需、外部性、貿易</text>
      <text x="302" y="96" font-size="8.2" fill="#4a4842">U8 政治憲政・選舉計算</text>
      <text x="302" y="110" font-size="8.2" fill="#4a4842">・防衛性民主與人權</text>
      <text x="302" y="127" font-size="8.2" fill="#4a4842">U9 法律原理暨媒體文化</text>
      <text x="302" y="141" font-size="8.2" fill="#4a4842">・民刑行政救濟＋深偽</text>
      <text x="302" y="162" font-size="8.2" font-weight="700" fill="#b5382a">※ 第貳部分共 68 分決勝</text>
      <line x1="268" y1="94" x2="294" y2="94" stroke="#141413" stroke-width="1.3"/>
    </svg>
    <figcaption>圖 0・學測社會三科十三單元架構暨 48/48/48 配分分布全景圖</figcaption>
  </figure>`,

  u1_timeline: `<figure>
    <svg viewBox="0 0 430 138" xmlns="http://www.w3.org/2000/svg">
      <rect x="4" y="4" width="422" height="130" fill="#faf7f0" stroke="#141413" stroke-width="1"/>
      <text x="14" y="21" font-size="10" font-weight="700" fill="#141413">圖 2・臺灣多政權層累與族群產業轉型軸 (1624–2000s)</text>
      <line x1="24" y1="62" x2="406" y2="62" stroke="#141413" stroke-width="1.8"/>
      <!-- Nodes -->
      <circle cx="36" cy="62" r="4" fill="#b5382a"/>
      <text x="20" y="48" font-size="8.5" font-weight="700" fill="#b5382a">1624 荷西</text>
      <text x="18" y="80" font-size="7.8" fill="#4a4842">大員轉口</text>
      <text x="18" y="92" font-size="7.8" fill="#4a4842">贌社鹿皮</text>
      <circle cx="106" cy="62" r="4" fill="#141413"/>
      <text x="88" y="48" font-size="8.5" font-weight="700" fill="#141413">1661 明鄭</text>
      <text x="86" y="80" font-size="7.8" fill="#4a4842">軍屯墾殖</text>
      <text x="86" y="92" font-size="7.8" fill="#4a4842">海商反清</text>
      <circle cx="182" cy="62" r="4.5" fill="#2e6e9e"/>
      <text x="162" y="48" font-size="8.5" font-weight="700" fill="#2e6e9e">1683 清領</text>
      <text x="152" y="80" font-size="7.8" fill="#4a4842">渡臺禁令／土牛</text>
      <text x="152" y="92" font-size="7.8" fill="#4a4842">1860 開港茶樟</text>
      <text x="152" y="104" font-size="7.8" fill="#b5382a">1885 建省近代化</text>
      <circle cx="272" cy="62" r="4.5" fill="#141413"/>
      <text x="252" y="48" font-size="8.5" font-weight="700" fill="#141413">1895 日治</text>
      <text x="242" y="80" font-size="7.8" fill="#4a4842">無方針→同化</text>
      <text x="242" y="92" font-size="7.8" fill="#4a4842">議會請願(1921)</text>
      <text x="242" y="104" font-size="7.8" fill="#4a4842">南進皇民(1937)</text>
      <circle cx="356" cy="62" r="4.5" fill="#b5382a"/>
      <text x="336" y="48" font-size="8.5" font-weight="700" fill="#b5382a">1945 戰後</text>
      <text x="328" y="80" font-size="7.8" fill="#4a4842">228/威權/土改</text>
      <text x="328" y="92" font-size="7.8" fill="#4a4842">1987 解嚴直選</text>
      <text x="328" y="104" font-size="7.8" fill="#2e6e9e">多元文化社會</text>
    </svg>
    <figcaption>圖 2・近四百年臺灣政權迭替暨制度轉折分期座標軸</figcaption>
  </figure>`,

  u2_china_east: `<figure>
    <svg viewBox="0 0 430 142" xmlns="http://www.w3.org/2000/svg">
      <rect x="4" y="4" width="422" height="134" fill="#faf7f0" stroke="#141413" stroke-width="1"/>
      <text x="14" y="21" font-size="10" font-weight="700" fill="#141413">圖 3・中國社會流動轉向暨 16–19 世紀東亞海域雙重變奏</text>
      <!-- Left Box: Imperial Institutional Shift -->
      <rect x="14" y="34" width="194" height="92" fill="#fff" stroke="#141413" stroke-width="1"/>
      <text x="22" y="49" font-size="9" font-weight="700" fill="#141413">中國歷代統治與社會結構演進</text>
      <text x="22" y="65" font-size="8" fill="#4a4842">● 商鞅→秦：封建退位・編戶齊民郡縣</text>
      <text x="22" y="79" font-size="8" fill="#4a4842">● 魏晉：九品官人（上品無寒門）</text>
      <text x="22" y="93" font-size="8" fill="#2e6e9e">● 唐宋：科舉糊名＋解除坊市宵禁＋交子</text>
      <text x="22" y="107" font-size="8" fill="#b5382a">● 明清：廢相→內閣票擬＋一條鞭法／攤丁入地</text>
      <!-- Right Box: East Asia Maritime Network -->
      <rect x="220" y="34" width="196" height="92" fill="#fff" stroke="#2e6e9e" stroke-width="1"/>
      <text x="228" y="49" font-size="9" font-weight="700" fill="#2e6e9e">東亞律令文化圈至近代條約港</text>
      <text x="228" y="65" font-size="8" fill="#4a4842">● 7 世紀：遣唐使大化革新（唐風化）</text>
      <text x="228" y="79" font-size="8" fill="#4a4842">● 16–17c：日本石見銀＋馬尼拉美洲銀→月港</text>
      <text x="228" y="93" font-size="8" fill="#b5382a">● 1840–95：鴉片南京條約→明治維新・乙未</text>
      <text x="228" y="107" font-size="8" fill="#4a4842">● 1950 後：韓戰美援・東亞四小龍雁行起飛</text>
    </svg>
    <figcaption>圖 3・中國內部社會制度演進與東亞海域秩序重組對照圖</figcaption>
  </figure>`,

  u3_west: `<figure>
    <svg viewBox="0 0 430 136" xmlns="http://www.w3.org/2000/svg">
      <rect x="4" y="4" width="422" height="128" fill="#faf7f0" stroke="#141413" stroke-width="1"/>
      <text x="14" y="21" font-size="10" font-weight="700" fill="#141413">圖 1・世界現代性誕生與二十世紀政經擺盪主軸</text>
      <rect x="14" y="34" width="124" height="86" fill="#fff" stroke="#141413"/>
      <text x="22" y="49" font-size="8.8" font-weight="700" fill="#b5382a">思潮與革命時代</text>
      <text x="22" y="63" font-size="7.9" fill="#4a4842">・雅典直接民主(限男子)</text>
      <text x="22" y="76" font-size="7.9" fill="#4a4842">・文藝復興／科學革命</text>
      <text x="22" y="89" font-size="7.9" fill="#4a4842">・1517 新教天職累積倫理</text>
      <text x="22" y="102" font-size="7.9" fill="#4a4842">・啟蒙三權與美法憲政</text>
      <line x1="138" y1="76" x2="152" y2="76" stroke="#141413" stroke-width="1.4"/>
      <rect x="152" y="34" width="126" height="86" fill="#fff" stroke="#141413"/>
      <text x="160" y="49" font-size="8.8" font-weight="700" fill="#2e6e9e">雙波工業與瓜分世界</text>
      <text x="160" y="63" font-size="7.9" fill="#4a4842">・紡織煤鐵→電力化重工</text>
      <text x="160" y="76" font-size="7.9" fill="#4a4842">・馬克思社會主義批判</text>
      <text x="160" y="89" font-size="7.9" fill="#4a4842">・新帝國主義瓜分亞非</text>
      <text x="160" y="102" font-size="7.9" fill="#4a4842">・一戰與巴黎和會自決潮</text>
      <line x1="278" y1="76" x2="292" y2="76" stroke="#141413" stroke-width="1.4"/>
      <rect x="292" y="34" width="124" height="86" fill="#fff" stroke="#141413"/>
      <text x="300" y="49" font-size="8.8" font-weight="700" fill="#141413">危機・冷戰・全球重構</text>
      <text x="300" y="63" font-size="7.9" fill="#4a4842">・1929 恐慌→極權威瑪</text>
      <text x="300" y="76" font-size="7.9" fill="#4a4842">・古巴危機熱線與非殖</text>
      <text x="300" y="89" font-size="7.9" fill="#4a4842">・1973 石油停滯通膨</text>
      <text x="300" y="102" font-size="7.9" fill="#4a4842">・數位 AI 與歐盟碳權</text>
    </svg>
    <figcaption>圖 1・近現代西方思潮啟蒙、兩波工業帝國主義與冷戰結構脈絡圖</figcaption>
  </figure>`,

  u4_topo: `<figure>
    <svg viewBox="0 0 430 168" xmlns="http://www.w3.org/2000/svg">
      <rect x="4" y="4" width="422" height="160" fill="#faf7f0" stroke="#141413" stroke-width="1"/>
      <text x="14" y="21" font-size="10" font-weight="700" fill="#141413">圖 4・等高線地形判讀暨 GIS「環域＋疊圖」空間分析模式</text>
      <!-- 左半：1:1 等軸谷線/陡緩坡圖 -->
      <rect x="14" y="32" width="194" height="122" fill="#fff" stroke="#141413"/>
      <path d="M 24,52 Q 80,68 106,46 Q 124,78 196,62" fill="none" stroke="#8c7a62" stroke-width="1.2"/>
      <text x="176" y="58" font-size="8" fill="#4a4842">200</text>
      <path d="M 24,78 Q 84,96 112,68 Q 130,104 196,90" fill="none" stroke="#8c7a62" stroke-width="1.2"/>
      <text x="176" y="86" font-size="8" fill="#4a4842">150</text>
      <path d="M 24,104 Q 88,118 118,90 Q 136,124 196,114" fill="none" stroke="#8c7a62" stroke-width="1.2"/>
      <text x="176" y="110" font-size="8" fill="#4a4842">100</text>
      <line x1="106" y1="42" x2="122" y2="118" stroke="#2e6e9e" stroke-width="1.6" stroke-dasharray="4 2"/>
      <text x="22" y="134" font-size="8.2" font-weight="700" fill="#2e6e9e">V 字指高處＝溪谷水流反向低處</text>
      <text x="22" y="147" font-size="8" fill="#b5382a">坡度(%)＝高差 ÷ 實地水平距離 ×100%</text>
      <!-- 右半：GIS Buffer + Overlay 概念層 -->
      <rect x="220" y="32" width="196" height="122" fill="#fff" stroke="#2e6e9e"/>
      <text x="228" y="48" font-size="8.8" font-weight="700" fill="#2e6e9e">GIS 三大實戰空間分析對照</text>
      <polygon points="242,68 310,56 322,74 254,86" fill="#eef4f9" stroke="#2e6e9e"/>
      <text x="330" y="72" font-size="8" fill="#141413">1. 環域 Buffer（定距帶）</text>
      <polygon points="242,96 310,84 322,102 254,114" fill="#fcf6f4" stroke="#b5382a"/>
      <text x="330" y="100" font-size="8" fill="#141413">2. 疊圖 Overlay（風險篩）</text>
      <line x1="242" y1="132" x2="318" y2="132" stroke="#141413" stroke-width="1.5" stroke-dasharray="3 2"/>
      <text x="330" y="135" font-size="8" fill="#141413">3. 路網阻礙（最省時）</text>
    </svg>
    <figcaption>圖 4・地形圖判讀公式與地理資訊系統三大高頻空間檢索原則</figcaption>
  </figure>`,

  u5_christaller: `<figure>
    <svg viewBox="0 0 430 165" xmlns="http://www.w3.org/2000/svg">
      <rect x="4" y="4" width="422" height="157" fill="#faf7f0" stroke="#141413" stroke-width="1"/>
      <text x="14" y="21" font-size="10" font-weight="700" fill="#141413">圖 5・克里斯塔勒等軸正六邊形中地市場區 ＋ 人口轉型五期曲線</text>
      <!-- 左半 1:1 Regular Hexagons -->
      <g transform="translate(88, 92)">
        <polygon points="36,0 18,31 -18,31 -36,0 -18,-31 18,-31" fill="#fcf6f4" stroke="#b5382a" stroke-width="1.5"/>
        <polygon points="54,-31 72,0 54,31 36,0" fill="none" stroke="#8c7a62" stroke-width="1"/>
        <polygon points="-54,-31 -72,0 -54,31 -36,0" fill="none" stroke="#8c7a62" stroke-width="1"/>
        <circle cx="0" cy="0" r="4" fill="#b5382a"/>
        <text x="-20" y="14" font-size="8" font-weight="700" fill="#b5382a">高階中地</text>
        <text x="-66" y="48" font-size="7.8" fill="#4a4842">高階＝大商閾・大商品圈・數少</text>
      </g>
      <!-- 右半 人口轉型模型 -->
      <rect x="208" y="34" width="208" height="116" fill="#fff" stroke="#141413"/>
      <line x1="224" y1="133" x2="404" y2="133" stroke="#141413"/>
      <line x1="224" y1="133" x2="224" y2="48" stroke="#141413"/>
      <!-- 出生率(紅) & 死亡率(藍) -->
      <path d="M 226,62 L 282,63 Q 318,74 344,102 Q 366,120 398,121" fill="none" stroke="#b5382a" stroke-width="1.8"/>
      <path d="M 226,65 L 254,67 Q 274,107 308,110 L 398,112" fill="none" stroke="#2e6e9e" stroke-width="1.8" stroke-dasharray="4 2"/>
      <text x="232" y="55" font-size="7.8" fill="#b5382a">粗出生率 (CBR)</text>
      <text x="276" y="126" font-size="7.8" fill="#2e6e9e">粗死亡率 (CDR)</text>
      <text x="328" y="80" font-size="7.5" font-weight="700" fill="#141413">臺灣：負成長高齡</text>
      <text x="228" y="145" font-size="7.6" fill="#4a4842">Stage1   Stage2(非)   Stage3   Stage4→5(臺日歐)</text>
    </svg>
    <figcaption>圖 5・正六邊形無重疊中地結構與人口轉型四＋一階段演變圖</figcaption>
  </figure>`,

  u6_gpn: `<figure>
    <svg viewBox="0 0 430 144" xmlns="http://www.w3.org/2000/svg">
      <rect x="4" y="4" width="422" height="136" fill="#faf7f0" stroke="#141413" stroke-width="1"/>
      <text x="14" y="21" font-size="10" font-weight="700" fill="#141413">圖 6・全球生產網絡微笑曲線 (GPN) 與世界三大區域脆弱議題</text>
      <!-- Smile curve -->
      <path d="M 28,48 Q 112,118 198,48" fill="none" stroke="#2e6e9e" stroke-width="2.2"/>
      <text x="20" y="43" font-size="8" font-weight="700" fill="#2e6e9e">北美矽谷(設計專利)</text>
      <text x="113" y="104" text-anchor="middle" font-size="8" font-weight="700" fill="#b5382a">臺韓製造／東南亞封測組裝</text>
      <text x="150" y="43" font-size="8" font-weight="700" fill="#2e6e9e">全球品牌行銷通路</text>
      <text x="48" y="124" font-size="7.8" fill="#4a4842">各國依比較優勢垂直／水平空間專業分工</text>
      <!-- Right regional box -->
      <rect x="232" y="34" width="184" height="96" fill="#fff" stroke="#141413"/>
      <text x="240" y="49" font-size="8.6" font-weight="700" fill="#141413">高頻三大區域考題速覽</text>
      <text x="240" y="64" font-size="7.8" fill="#4a4842">● 歐洲：統一歐元 vs 分裂財政矛盾</text>
      <text x="240" y="78" font-size="7.8" fill="#4a4842">● 非洲：殖民單線鐵路與鈷鑽資源詛咒</text>
      <text x="240" y="92" font-size="7.8" fill="#4a4842">● 拉美：安第斯高地四季如春聚落帶</text>
      <text x="240" y="106" font-size="7.8" fill="#b5382a">● 東南亞：爪哇火山沃土／燒芭＋移工</text>
    </svg>
    <figcaption>圖 6・微笑曲線產業國際空間分工與歐非拉美東南亞區域比較圖</figcaption>
  </figure>`,

  u7_econ: `<figure>
    <svg viewBox="0 0 430 160" xmlns="http://www.w3.org/2000/svg">
      <rect x="4" y="4" width="422" height="152" fill="#faf7f0" stroke="#141413" stroke-width="1"/>
      <text x="14" y="21" font-size="10" font-weight="700" fill="#141413">圖 7・負外部性皮古碳稅內部化 (DWL) 暨央行外匯市場阻升操作</text>
      <!-- Left: Negative Externality -->
      <line x1="36" y1="134" x2="188" y2="134" stroke="#141413" stroke-width="1.3"/>
      <line x1="36" y1="134" x2="36" y2="38" stroke="#141413" stroke-width="1.3"/>
      <line x1="48" y1="100" x2="162" y2="44" stroke="#b5382a" stroke-width="1.7"/>
      <text x="165" y="48" font-size="8" font-weight="700" fill="#b5382a">SMC</text>
      <line x1="48" y1="125" x2="162" y2="68" stroke="#141413" stroke-width="1.5"/>
      <text x="165" y="72" font-size="8" fill="#141413">PMC=S</text>
      <line x1="50" y1="45" x2="166" y2="122" stroke="#2e6e9e" stroke-width="1.7"/>
      <text x="168" y="122" font-size="8" fill="#2e6e9e">D=MB</text>
      <polygon points="103,79 128,96 128,61" fill="rgba(181,56,42,0.22)" stroke="#b5382a"/>
      <text x="72" y="146" font-size="7.8" fill="#4a4842">Q* ＜ Qm 課碳費消滅 DWL</text>
      <!-- Right: FX Intervention -->
      <line x1="242" y1="134" x2="404" y2="134" stroke="#141413" stroke-width="1.3"/>
      <line x1="242" y1="134" x2="242" y2="38" stroke="#141413" stroke-width="1.3"/>
      <text x="218" y="48" font-size="8" fill="#141413">E</text>
      <line x1="262" y1="46" x2="366" y2="122" stroke="#141413" stroke-width="1.5"/>
      <text x="368" y="125" font-size="7.5" font-weight="700" fill="#141413">D0</text>
      <line x1="286" y1="42" x2="390" y2="118" stroke="#2e6e9e" stroke-width="1.6" stroke-dasharray="3 2"/>
      <text x="392" y="119" font-size="7.5" font-weight="700" fill="#2e6e9e">D1</text>
      <line x1="258" y1="114" x2="352" y2="48" stroke="#141413" stroke-width="1.5"/>
      <text x="354" y="48" font-size="7.5" font-weight="700" fill="#141413">S0</text>
      <line x1="286" y1="124" x2="380" y2="58" stroke="#b5382a" stroke-width="1.5" stroke-dasharray="4 2"/>
      <text x="382" y="59" font-size="7.5" font-weight="700" fill="#b5382a">S1</text>
      <text x="256" y="146" font-size="7.8" fill="#2e6e9e">出口多 S↑→ 臺幣升；央行買匯使 D→D1 阻升</text>
    </svg>
    <figcaption>圖 7・碳定價皮古稅修正負外部性（左）與央行外匯干預阻升機制（右）</figcaption>
  </figure>`,

  u8_elect: `<figure>
    <svg viewBox="0 0 430 132" xmlns="http://www.w3.org/2000/svg">
      <rect x="4" y="4" width="422" height="124" fill="#faf7f0" stroke="#141413" stroke-width="1"/>
      <text x="14" y="21" font-size="10" font-weight="700" fill="#141413">圖 8・國會兩票制並立／聯立差異公式暨憲政權力制衡圖</text>
      <rect x="14" y="34" width="200" height="84" fill="#fff" stroke="#2e6e9e"/>
      <text x="22" y="49" font-size="8.6" font-weight="700" fill="#2e6e9e">單一選區兩票制核心公式比對</text>
      <text x="22" y="66" font-size="8" fill="#141413">● 並立(臺日): 總＝區域＋(不分區×得票%)</text>
      <text x="22" y="80" font-size="8" fill="#b5382a">→ 區域大黨超額過半・5%門檻淘汰小黨</text>
      <text x="22" y="96" font-size="8" fill="#141413">● 聯立(德國): 總＝(全院總席×得票%)</text>
      <text x="22" y="110" font-size="8" fill="#4a4842">→ 扣區域後補滿不分區・票票最等值</text>
      <rect x="224" y="34" width="192" height="84" fill="#fff" stroke="#141413"/>
      <text x="232" y="49" font-size="8.6" font-weight="700" fill="#141413">憲法原則與德國防衛性民主機制</text>
      <text x="232" y="66" font-size="8" fill="#4a4842">● 我國：雙首長制少數政府覆議/不信任</text>
      <text x="232" y="80" font-size="8" fill="#4a4842">● 德國《基本法》：建設性倒閣＋5%</text>
      <text x="232" y="95" font-size="8" fill="#b5382a">● 防衛性民主：禁反憲政政黨（司法院</text>
      <text x="232" y="109" font-size="8" fill="#b5382a">  憲法法庭超然獨立審查違憲政黨解散）</text>
    </svg>
    <figcaption>圖 8・兩票並立制與聯立制運算比較暨憲政防衛機制精要圖</figcaption>
  </figure>`,
};

module.exports = { SVGS };
