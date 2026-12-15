'use strict';

// Monochrome (#141413 ink, #5c5850 muted, #d5d0c5 rule) + Vermilion (#b5382a) Editorial SVGs
// Single-column viewBox="0 0 440 ..." so graphics never collide with column edges in print A4.

const SVGS = {
  roadmap: `<svg viewBox="0 0 440 164" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="學測英文 100 分題型配重與 100 分鐘配速條">
  <rect x="0" y="0" width="440" height="164" fill="#ffffff"/>
  <text x="12" y="18" font-family="Noto Sans TC, sans-serif" font-size="10" font-weight="700" fill="#141413">100 分滿分權重與 100 分鐘標準配速帶（含劃卡 3m）</text>
  <!-- Part bars: width scaled 4.1px per point, total = 410px from x=15 -->
  <rect x="15" y="34" width="41" height="24" fill="#141413"/>
  <rect x="57" y="34" width="41" height="24" fill="#2d2c28"/>
  <rect x="99" y="34" width="41" height="24" fill="#5c5850"/>
  <rect x="141" y="34" width="33" height="24" fill="#8b8478"/>
  <rect x="175" y="34" width="98" height="24" fill="#b5382a"/>
  <rect x="274" y="34" width="41" height="24" fill="#eeebe4" stroke="#141413" stroke-width="1"/>
  <rect x="316" y="34" width="33" height="24" fill="#f7f5f0" stroke="#141413" stroke-width="1"/>
  <rect x="350" y="34" width="75" height="24" fill="#b5382a" fill-opacity="0.14" stroke="#b5382a" stroke-width="1.2"/>

  <text x="35" y="49" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="8.5" font-weight="700" fill="#ffffff">詞彙 10</text>
  <text x="77" y="49" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="8.5" font-weight="700" fill="#ffffff">綜合 10</text>
  <text x="119" y="49" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="8.5" font-weight="700" fill="#ffffff">選填 10</text>
  <text x="157" y="49" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="8" font-weight="700" fill="#ffffff">篇章 8</text>
  <text x="224" y="49" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="9" font-weight="700" fill="#ffffff">閱讀測驗 24 分</text>
  <text x="294" y="49" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="8.5" font-weight="700" fill="#141413">混合 10</text>
  <text x="332" y="49" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="8" font-weight="700" fill="#141413">翻譯 8</text>
  <text x="387" y="49" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="8.5" font-weight="700" fill="#b5382a">作文 20 分</text>

  <!-- Pacing bracket lines -->
  <line x1="15" y1="68" x2="174" y2="68" stroke="#141413" stroke-width="1.2"/>
  <line x1="15" y1="64" x2="15" y2="72" stroke="#141413" stroke-width="1.2"/>
  <line x1="174" y1="64" x2="174" y2="72" stroke="#141413" stroke-width="1.2"/>
  <text x="94" y="81" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="8.5" font-weight="700" fill="#141413">第一階段 32 分鐘（速搶 38 分）</text>

  <line x1="176" y1="68" x2="315" y2="68" stroke="#b5382a" stroke-width="1.2"/>
  <line x1="176" y1="64" x2="176" y2="72" stroke="#b5382a" stroke-width="1.2"/>
  <line x1="315" y1="64" x2="315" y2="72" stroke="#b5382a" stroke-width="1.2"/>
  <text x="245" y="81" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="8.5" font-weight="700" fill="#b5382a">第二階段 38 分鐘（細讀 34 分）</text>

  <line x1="317" y1="68" x2="425" y2="68" stroke="#141413" stroke-width="1.2"/>
  <line x1="317" y1="64" x2="317" y2="72" stroke="#141413" stroke-width="1.2"/>
  <line x1="425" y1="64" x2="425" y2="72" stroke="#141413" stroke-width="1.2"/>
  <text x="371" y="81" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="8.5" font-weight="700" fill="#141413">第三階段 30 分鐘（28 分）</text>

  <!-- 115 Grade thresholds -->
  <line x1="15" y1="98" x2="425" y2="98" stroke="#d5d0c5" stroke-width="1"/>
  <text x="15" y="114" font-family="Noto Sans TC, sans-serif" font-size="8.5" font-weight="700" fill="#141413">115 年級距 I = 6.09733 五標落點參照：</text>
  <rect x="15" y="124" width="78" height="28" fill="#f7f5f0" stroke="#d5d0c5"/>
  <text x="54" y="136" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="8" fill="#5c5850">底標 3 級</text>
  <text x="54" y="147" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="8.5" font-weight="700" fill="#141413">&gt; 12.19</text>

  <rect x="97" y="124" width="78" height="28" fill="#f7f5f0" stroke="#d5d0c5"/>
  <text x="136" y="136" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="8" fill="#5c5850">後標 5 級</text>
  <text x="136" y="147" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="8.5" font-weight="700" fill="#141413">&gt; 24.39</text>

  <rect x="179" y="124" width="78" height="28" fill="#f7f5f0" stroke="#d5d0c5"/>
  <text x="218" y="136" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="8" fill="#5c5850">均標 8 級</text>
  <text x="218" y="147" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="8.5" font-weight="700" fill="#141413">&gt; 42.68</text>

  <rect x="261" y="124" width="78" height="28" fill="#f7f5f0" stroke="#141413"/>
  <text x="300" y="136" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="8" fill="#5c5850">前標 11 級</text>
  <text x="300" y="147" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="8.5" font-weight="700" fill="#141413">&gt; 60.97</text>

  <rect x="343" y="124" width="82" height="28" fill="#f5eae8" stroke="#b5382a"/>
  <text x="384" y="136" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="8" font-weight="700" fill="#b5382a">頂標 13 級 / 15 級</text>
  <text x="384" y="147" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="8.2" font-weight="700" fill="#b5382a">&gt; 73.17 / 85.36</text>
</svg>`,

  u1: `<svg viewBox="0 0 440 232" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="115 學測第 38 題堅忍號南極漂流 1:1 等比例向量航線圖">
  <rect x="0" y="0" width="440" height="232" fill="#ffffff"/>
  <!-- 1:1 isotropic grid (scale 52px per unit; origin (0,0) at (290, 62)) -->
  <line x1="70" y1="62" x2="380" y2="62" stroke="#d5d0c5" stroke-width="0.8"/>
  <line x1="70" y1="114" x2="380" y2="114" stroke="#d5d0c5" stroke-width="0.6" stroke-dasharray="3 3"/>
  <line x1="70" y1="166" x2="380" y2="166" stroke="#d5d0c5" stroke-width="0.6" stroke-dasharray="3 3"/>
  <line x1="290" y1="22" x2="290" y2="208" stroke="#d5d0c5" stroke-width="0.8"/>
  <line x1="238" y1="22" x2="238" y2="208" stroke="#d5d0c5" stroke-width="0.6" stroke-dasharray="3 3"/>
  <line x1="186" y1="22" x2="186" y2="208" stroke="#d5d0c5" stroke-width="0.6" stroke-dasharray="3 3"/>
  <line x1="134" y1="22" x2="134" y2="208" stroke="#d5d0c5" stroke-width="0.6" stroke-dasharray="3 3"/>

  <text x="16" y="18" font-family="Noto Sans TC, sans-serif" font-size="9.5" font-weight="700" fill="#141413">115 閱讀第 38 題：堅忍號船體航跡 vs 船員棄船求援動線（1:1 等比例座標）</text>
  <text x="382" y="34" font-family="Noto Sans TC, sans-serif" font-size="7.8" fill="#5c5850">比例 1:1 (x=y)</text>

  <!-- Trajectory points (Endurance ship route = solid vermilion; Crew after sinking = dashed gray):
       Origin O = (290, 62) South Georgia (0, 0)
       A = Trap in ice (-1.5, -2.1) -> (212, 171)
       B = Crushed & sank (-2.2, -1.3) -> (176, 130) [ENDURANCE STOPS HERE]
       C = Crew lifeboat to Elephant Island (-1.2, 0.2) -> (228, 52)
       Return C -> O: 800 nmi NE -->
  <path d="M290,62 L212,171 L176,130" fill="none" stroke="#b5382a" stroke-width="2.1"/>
  <polygon points="181,136 176,130 185,131" fill="#b5382a"/>
  <path d="M176,130 L228,52 L284,61" fill="none" stroke="#5c5850" stroke-width="1.4" stroke-dasharray="4 3"/>
  <polygon points="289,62 280,58 281,65" fill="#5c5850"/>

  <!-- Nodes -->
  <circle cx="290" cy="62" r="4" fill="#141413"/>
  <circle cx="212" cy="171" r="4" fill="#b5382a"/>
  <circle cx="176" cy="130" r="4.5" fill="#b5382a"/>
  <circle cx="228" cy="52" r="3.5" fill="#5c5850"/>

  <!-- Annotations -->
  <text x="298" y="59" font-family="Noto Sans TC, sans-serif" font-size="8.4" font-weight="700" fill="#141413">起點 / 救援終點：南喬治亞島</text>
  <text x="298" y="72" font-family="Noto Sans TC, sans-serif" font-size="7.8" fill="#5c5850">South Georgia (0, 0)</text>

  <text x="220" y="176" font-family="Noto Sans TC, sans-serif" font-size="8.3" font-weight="700" fill="#b5382a">Step 1：堅忍號受困海冰</text>
  <text x="220" y="188" font-family="Noto Sans TC, sans-serif" font-size="7.8" fill="#5c5850">Weddell Sea (實線＝船體航跡)</text>

  <text x="48" y="128" font-family="Noto Sans TC, sans-serif" font-size="8.4" font-weight="700" fill="#b5382a">Step 2：船體壓碎沉沒（航跡止此）</text>
  <text x="48" y="140" font-family="Noto Sans TC, sans-serif" font-size="7.8" fill="#5c5850">棄船改駐浮冰・未曾抵達象島</text>

  <text x="112" y="48" font-family="Noto Sans TC, sans-serif" font-size="8.2" font-weight="700" fill="#5c5850">虛線：船員救生艇登象島</text>
  <text x="112" y="60" font-family="Noto Sans TC, sans-serif" font-size="7.6" fill="#5c5850">Elephant I. → 800 海里求援</text>

  <text x="16" y="216" font-family="Noto Sans TC, sans-serif" font-size="8" fill="#141413">考場破題：#38 問的是「堅忍號船體航跡（route of the Endurance）」，不可把船員後來搭小艇的虛線誤畫為船軌！</text>
</svg>`,

  u2: `<svg viewBox="0 0 440 175" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="學測英文兩段式引導寫作 20 分架構圖">
  <rect x="0" y="0" width="440" height="175" fill="#ffffff"/>
  <text x="12" y="18" font-family="Noto Sans TC, sans-serif" font-size="9.8" font-weight="700" fill="#141413">20 分引導寫作：兩段式黃金結構（建議字數 140–180 字，&ge; 120 字底線）</text>

  <!-- Paragraph 1 -->
  <rect x="12" y="30" width="202" height="104" fill="#f7f5f0" stroke="#141413" stroke-width="1.2"/>
  <rect x="12" y="30" width="202" height="22" fill="#141413"/>
  <text x="113" y="45" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="9" font-weight="700" fill="#ffffff">第一段｜現象描寫與立場定錨（65–85 字）</text>
  <text x="22" y="68" font-family="Noto Sans TC, sans-serif" font-size="8.5" font-weight="700" fill="#141413">1. 主題句 (Topic Sentence)：直點圖片對比／情境</text>
  <text x="22" y="83" font-family="Noto Sans TC, sans-serif" font-size="8.2" fill="#5c5850">   使用倒裝、分詞構句或關係子句開篇定調</text>
  <text x="22" y="100" font-family="Noto Sans TC, sans-serif" font-size="8.5" font-weight="700" fill="#141413">2. 細節支持 (2–3 句)：視覺證據＋因果推演</text>
  <text x="22" y="115" font-family="Noto Sans TC, sans-serif" font-size="8.2" fill="#5c5850">   避免「每幅圖各自寫一段流水帳」失焦扣分</text>
  <text x="22" y="129" font-family="Noto Sans TC, sans-serif" font-size="8.2" fill="#b5382a">3. 小結過渡：銜接第二段省思／行動</text>

  <!-- Arrow -->
  <line x1="216" y1="82" x2="225" y2="82" stroke="#b5382a" stroke-width="1.8"/>
  <polygon points="229,82 222,78 222,86" fill="#b5382a"/>

  <!-- Paragraph 2 -->
  <rect x="230" y="30" width="198" height="104" fill="#f5eae8" stroke="#b5382a" stroke-width="1.2"/>
  <rect x="230" y="30" width="198" height="22" fill="#b5382a"/>
  <text x="329" y="45" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="9" font-weight="700" fill="#ffffff">第二段｜個人經驗與深化省思（75–95 字）</text>
  <text x="240" y="68" font-family="Noto Sans TC, sans-serif" font-size="8.5" font-weight="700" fill="#141413">1. 回應指令：切合「經驗／原因／選擇」</text>
  <text x="240" y="83" font-family="Noto Sans TC, sans-serif" font-size="8.2" fill="#5c5850">   例：115 養寵物轉折、114 群體壓力的抉擇</text>
  <text x="240" y="100" font-family="Noto Sans TC, sans-serif" font-size="8.5" font-weight="700" fill="#141413">2. 具體事例：感官／心理轉折取代空泛口號</text>
  <text x="240" y="115" font-family="Noto Sans TC, sans-serif" font-size="8.2" fill="#5c5850">   拒絕 "It is very good for us to..."</text>
  <text x="240" y="129" font-family="Noto Sans TC, sans-serif" font-size="8.2" fill="#b5382a">3. 強有力結尾：呼應主旨＋價值昇華</text>

  <!-- Rubric footer bar -->
  <rect x="12" y="142" width="416" height="24" fill="#eeebe4" stroke="#d5d0c5"/>
  <text x="220" y="157" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="8.5" font-weight="700" fill="#141413">大考中心分項配分（總分 20）：內容 5 分 ＋ 組織 5 分 ＋ 文法句構 5 分 ＋ 字彙拼字 5 分（字數不足扣 1–2 分）</text>
</svg>`,

  u5: `<svg viewBox="0 0 440 155" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="文意選填 10 選 10 詞性消去濾網">
  <rect x="0" y="0" width="440" height="155" fill="#ffffff"/>
  <text x="12" y="18" font-family="Noto Sans TC, sans-serif" font-size="9.8" font-weight="700" fill="#141413">文意選填（21–30 題）詞性四步濾網：先判結構位置，再看語意搭配</text>

  <rect x="12" y="30" width="96" height="82" fill="#f7f5f0" stroke="#141413"/>
  <text x="60" y="48" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="8.8" font-weight="700" fill="#141413">Step 1 標詞性</text>
  <text x="20" y="65" font-family="Noto Sans TC, sans-serif" font-size="8" fill="#5c5850">掃 (A)–(J) 標記：</text>
  <text x="20" y="79" font-family="Noto Sans TC, sans-serif" font-size="8" fill="#141413">N / V / Adj / Adv</text>
  <text x="20" y="93" font-family="Noto Sans TC, sans-serif" font-size="8" fill="#b5382a">注意兼類詞如</text>
  <text x="20" y="105" font-family="Noto Sans TC, sans-serif" font-size="8" fill="#b5382a">V-ing / V-pp</text>

  <polygon points="116,71 110,67 110,75" fill="#141413"/>

  <rect x="118" y="30" width="102" height="82" fill="#f7f5f0" stroke="#141413"/>
  <text x="169" y="48" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="8.8" font-weight="700" fill="#141413">Step 2 看槽位</text>
  <text x="125" y="65" font-family="Noto Sans TC, sans-serif" font-size="8" fill="#5c5850">• 冠/介詞後 → N</text>
  <text x="125" y="79" font-family="Noto Sans TC, sans-serif" font-size="8" fill="#5c5850">• 缺主述動詞 → V</text>
  <text x="125" y="93" font-family="Noto Sans TC, sans-serif" font-size="8" fill="#5c5850">• 名詞前/be後 → Adj</text>
  <text x="125" y="105" font-family="Noto Sans TC, sans-serif" font-size="8" fill="#5c5850">• 修飾V/Adj → Adv</text>

  <polygon points="228,71 222,67 222,75" fill="#141413"/>

  <rect x="230" y="30" width="98" height="82" fill="#f5eae8" stroke="#b5382a"/>
  <text x="279" y="48" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="8.8" font-weight="700" fill="#b5382a">Step 3 時態與單複</text>
  <text x="237" y="65" font-family="Noto Sans TC, sans-serif" font-size="8" fill="#141413">• 動詞看 -s / -ed</text>
  <text x="237" y="79" font-family="Noto Sans TC, sans-serif" font-size="8" fill="#141413">• 名詞看可數單複</text>
  <text x="237" y="93" font-family="Noto Sans TC, sans-serif" font-size="8" fill="#b5382a">• 動名詞/分詞不與</text>
  <text x="237" y="105" font-family="Noto Sans TC, sans-serif" font-size="8" fill="#b5382a">  限定動詞混用</text>

  <polygon points="336,71 330,67 330,75" fill="#b5382a"/>

  <rect x="338" y="30" width="90" height="82" fill="#f7f5f0" stroke="#141413"/>
  <text x="383" y="48" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="8.8" font-weight="700" fill="#141413">Step 4 語意複驗</text>
  <text x="345" y="66" font-family="Noto Sans TC, sans-serif" font-size="8" fill="#5c5850">同詞性剩 2 選 1：</text>
  <text x="345" y="81" font-family="Noto Sans TC, sans-serif" font-size="8" fill="#141413">• 檢固定介系詞</text>
  <text x="345" y="95" font-family="Noto Sans TC, sans-serif" font-size="8" fill="#141413">• 正負評價語氣</text>
  <text x="345" y="107" font-family="Noto Sans TC, sans-serif" font-size="8" fill="#141413">• 已選即劃掉</text>

  <rect x="12" y="122" width="416" height="22" fill="#eeebe4" stroke="#d5d0c5"/>
  <text x="220" y="136" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="8.4" font-weight="700" fill="#141413">實戰鐵則：不照順序硬解！先把「只有一個候選詞性（如 Adv、複數 N）」的空格瞬間秒殺。</text>
</svg>`,

  u6: `<svg viewBox="0 0 440 164" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="115 新式 5 選 4 篇章結構前後句銜接模型">
  <rect x="0" y="0" width="440" height="164" fill="#ffffff"/>
  <text x="12" y="18" font-family="Noto Sans TC, sans-serif" font-size="9.8" font-weight="700" fill="#141413">115 新式「5 選 4」篇章結構：雙向鎖鏈對接與干擾項排除</text>

  <!-- Left Context -->
  <rect x="12" y="32" width="128" height="72" fill="#f7f5f0" stroke="#141413"/>
  <text x="76" y="49" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="8.8" font-weight="700" fill="#141413">空格前句（上文線索）</text>
  <text x="20" y="66" font-family="Noto Sans TC, sans-serif" font-size="8" fill="#5c5850">1. 新導入名詞／研究對象</text>
  <text x="20" y="80" font-family="Noto Sans TC, sans-serif" font-size="8" fill="#5c5850">2. 時序／因果起點</text>
  <text x="20" y="94" font-family="Noto Sans TC, sans-serif" font-size="8" fill="#5c5850">3. 問句或懸而未決現象</text>

  <line x1="140" y1="68" x2="156" y2="68" stroke="#b5382a" stroke-width="1.8"/>
  <polygon points="159,68 152,64 152,72" fill="#b5382a"/>

  <!-- Target Blank -->
  <rect x="160" y="32" width="120" height="72" fill="#f5eae8" stroke="#b5382a" stroke-width="1.4"/>
  <text x="220" y="49" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="8.8" font-weight="700" fill="#b5382a">正確選項 (A–E 其一)</text>
  <text x="168" y="66" font-family="Noto Sans TC, sans-serif" font-size="8" fill="#141413">• 代名詞指涉：this / such /</text>
  <text x="168" y="79" font-family="Noto Sans TC, sans-serif" font-size="8" fill="#141413">  they / the system 回指前文</text>
  <text x="168" y="94" font-family="Noto Sans TC, sans-serif" font-size="8" fill="#141413">• 轉折詞：However / Instead</text>

  <line x1="280" y1="68" x2="296" y2="68" stroke="#b5382a" stroke-width="1.8"/>
  <polygon points="299,68 292,64 292,72" fill="#b5382a"/>

  <!-- Right Context -->
  <rect x="300" y="32" width="128" height="72" fill="#f7f5f0" stroke="#141413"/>
  <text x="364" y="49" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="8.8" font-weight="700" fill="#141413">空格後句（承接驗證）</text>
  <text x="308" y="66" font-family="Noto Sans TC, sans-serif" font-size="8" fill="#5c5850">1. "For example" 需前有通則</text>
  <text x="308" y="80" font-family="Noto Sans TC, sans-serif" font-size="8" fill="#5c5850">2. "Yet/Despite this" 轉折錨</text>
  <text x="308" y="94" font-family="Noto Sans TC, sans-serif" font-size="8" fill="#5c5850">3. "They" 必先出現複數名詞</text>

  <!-- Distractor box -->
  <rect x="12" y="114" width="416" height="38" fill="#eeebe4" stroke="#d5d0c5"/>
  <text x="20" y="129" font-family="Noto Sans TC, sans-serif" font-size="8.4" font-weight="700" fill="#b5382a">5 選 4 唯一干擾選項的三種偽裝（防誤選檢查）：</text>
  <text x="20" y="143" font-family="Noto Sans TC, sans-serif" font-size="8.1" fill="#141413">① 同主題但跨界離題　② 指涉詞（this/they）在前後文找不到對象　③ 與後句語意重複或時間倒錯</text>
</svg>`,

  u8: `<svg viewBox="0 0 440 162" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="中譯英八段式斷詞與扣 0.5 分原則示意圖">
  <rect x="0" y="0" width="440" height="162" fill="#ffffff"/>
  <text x="12" y="18" font-family="Noto Sans TC, sans-serif" font-size="9.6" font-weight="700" fill="#141413">中譯英評分機制：每題 4 分＝四個語意單位 × 1 分（每處拼寫/時態/單複小錯扣 0.5 分）</text>

  <!-- 4 chunks example (115 #1 model) -->
  <text x="12" y="38" font-family="Noto Sans TC, sans-serif" font-size="8.4" fill="#5c5850">示範（115 第 1 題）：不同的國家對「時間」的觀念不同， / 這往往會導致誤解， / 並影響人際關係。</text>

  <rect x="12" y="48" width="100" height="58" fill="#f7f5f0" stroke="#141413"/>
  <text x="62" y="63" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="8.2" font-weight="700" fill="#b5382a">Chunk 1 (1 pt)</text>
  <text x="62" y="78" text-anchor="middle" font-family="Georgia, serif" font-size="8.2" fill="#141413">Different countries</text>
  <text x="62" y="92" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="7.6" fill="#5c5850">主詞＋複數檢測</text>

  <rect x="117" y="48" width="104" height="58" fill="#f7f5f0" stroke="#141413"/>
  <text x="169" y="63" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="8.2" font-weight="700" fill="#b5382a">Chunk 2 (1 pt)</text>
  <text x="169" y="78" text-anchor="middle" font-family="Georgia, serif" font-size="8.2" fill="#141413">hold distinct concepts</text>
  <text x="169" y="92" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="7.6" fill="#5c5850">of time（動詞現在式）</text>

  <rect x="226" y="48" width="100" height="58" fill="#f5eae8" stroke="#b5382a"/>
  <text x="276" y="63" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="8.2" font-weight="700" fill="#b5382a">Chunk 3 (1 pt)</text>
  <text x="276" y="78" text-anchor="middle" font-family="Georgia, serif" font-size="8.2" fill="#141413">, which often leads to</text>
  <text x="276" y="92" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="7.6" fill="#141413">非限定關代（禁 ,it）</text>

  <rect x="331" y="48" width="97" height="58" fill="#f7f5f0" stroke="#141413"/>
  <text x="379" y="63" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="8.2" font-weight="700" fill="#b5382a">Chunk 4 (1 pt)</text>
  <text x="379" y="78" text-anchor="middle" font-family="Georgia, serif" font-size="8.2" fill="#141413">misunderstandings &amp;</text>
  <text x="379" y="92" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="7.6" fill="#5c5850">affects relationships.</text>

  <rect x="12" y="114" width="416" height="38" fill="#eeebe4" stroke="#d5d0c5"/>
  <text x="220" y="129" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="8.1" font-weight="700" fill="#141413">五大必檢「0.5 分止血點」：① 時態一致　② 主動語態與主謂一致</text>
  <text x="220" y="143" text-anchor="middle" font-family="Noto Sans TC, sans-serif" font-size="8.1" font-weight="700" fill="#b5382a">③ 逗點不接完整句（禁 run-on 跑馬燈）　④ 可數複數名詞加 s　⑤ 冠詞／介詞搭配</text>
</svg>`
};

module.exports = SVGS;
