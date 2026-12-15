/**
 * 學測國文科 Editorial 單欄精簡向量插圖庫
 * 所有圖表嚴格遵守：黑白底＋單一朱紅強調色 (#b5382a)、無漸層陰影、1:1 等比幾何 (U6, U8)
 */
const SVGS = {
  roadmap: `<svg viewBox="0 0 440 190" xmlns="http://www.w3.org/2000/svg" font-family="Noto Sans TC, Microsoft JhengHei, sans-serif">
  <rect x="0" y="0" width="440" height="190" fill="#ffffff"/>
  <text x="12" y="18" font-size="9" font-weight="700" fill="#b5382a" letter-spacing="0.08em">SCORE ARCHITECTURE ・ 學測國文 100 總分結構與奪分路徑</text>
  <line x1="12" y1="26" x2="428" y2="26" stroke="#141413" stroke-width="1.2"/>

  <!-- 左側：國綜 50 分 -->
  <rect x="14" y="38" width="198" height="86" fill="#f7f5f0" stroke="#141413" stroke-width="1.1"/>
  <text x="24" y="56" font-size="10.5" font-weight="700" fill="#141413">第壹／貳節：國綜（原始 100 分 × 0.5）</text>
  <text x="24" y="74" font-size="9" fill="#5c5850">• 單選題（第 1–24 題 × 2 分）＝ 48 分</text>
  <text x="24" y="90" font-size="9" fill="#5c5850">• 多選題（第 25–31 題 × 4 分）＝ 28 分</text>
  <text x="24" y="106" font-size="9" fill="#5c5850">• 混合題（單選 4＋非選 20） ＝ 24 分</text>
  <text x="164" y="118" font-size="9.5" font-weight="700" fill="#b5382a">→ 占 50%</text>

  <!-- 中間加號 -->
  <text x="220" y="86" text-anchor="middle" font-size="15" font-weight="700" fill="#141413">＋</text>

  <!-- 右側：國寫 50 分 -->
  <rect x="230" y="38" width="196" height="86" fill="#f8efec" stroke="#b5382a" stroke-width="1.1"/>
  <text x="240" y="56" font-size="10.5" font-weight="700" fill="#b5382a">第參節：國寫（原始 50 分 ＝ 50 總分）</text>
  <text x="240" y="75" font-size="9" fill="#141413">• 第一題 知性題（80字4分＋400字21分）</text>
  <text x="240" y="92" font-size="9" fill="#141413">• 第二題 情意題（不限字數・感性敘寫）</text>
  <text x="240" y="109" font-size="9" fill="#5c5850">• 每題實拿 16 分以上即具頂標競爭力</text>
  <text x="374" y="118" font-size="9.5" font-weight="700" fill="#b5382a">→ 占 50%</text>

  <!-- 底部總結槓 -->
  <line x1="14" y1="138" x2="426" y2="138" stroke="#d5d0c5" stroke-width="1"/>
  <text x="14" y="156" font-size="9.2" font-weight="700" fill="#141413">實戰時間配速表（雙節合計 180 分鐘）：</text>
  <text x="14" y="174" font-size="8.8" fill="#5c5850">國綜 90 分鐘：單選 32 分鐘 ／ 多選 28 分鐘 ／ 混合 25 分鐘 ／ 畫卡複查 5 分鐘</text>
  <text x="14" y="187" font-size="8.8" fill="#5c5850">國寫 90 分鐘：審題定架構 10 分鐘 ／ 知性 35 分鐘 ／ 情意 40 分鐘 ／ 校對錯字 5 分鐘</text>
</svg>`,

  u1: `<svg viewBox="0 0 440 155" xmlns="http://www.w3.org/2000/svg" font-family="Noto Sans TC, Microsoft JhengHei, sans-serif">
  <rect x="0" y="0" width="440" height="155" fill="#ffffff"/>
  <text x="12" y="18" font-size="9" font-weight="700" fill="#b5382a" letter-spacing="0.06em">INTELLECTUAL ESSAY ・ 知性題 80 / 400 字配比與四段結構</text>
  <line x1="12" y1="24" x2="428" y2="24" stroke="#141413" stroke-width="1"/>

  <!-- 問題一（4分） -->
  <rect x="14" y="34" width="122" height="106" fill="#f7f5f0" stroke="#141413" stroke-width="1"/>
  <text x="22" y="52" font-size="9.8" font-weight="700" fill="#141413">問題(一) 4 分｜80字</text>
  <line x1="22" y1="58" x2="128" y2="58" stroke="#d5d0c5" stroke-width="1"/>
  <text x="22" y="75" font-size="8.6" fill="#5c5850">1. 直接依文本摘要</text>
  <text x="22" y="90" font-size="8.6" fill="#5c5850">2. 條列正反或甲乙</text>
  <text x="22" y="105" font-size="8.6" fill="#5c5850">3. 禁止額外夾議抒情</text>
  <text x="22" y="125" font-size="8.4" font-weight="700" fill="#b5382a">限字：多寫一字即扣 1 分</text>

  <!-- 箭頭 -->
  <line x1="140" y1="87" x2="156" y2="87" stroke="#141413" stroke-width="1.2"/>
  <polygon points="154,83 160,87 154,91" fill="#141413"/>

  <!-- 問題二（21分・四段） -->
  <rect x="164" y="34" width="262" height="106" fill="#ffffff" stroke="#141413" stroke-width="1.1"/>
  <text x="174" y="52" font-size="9.8" font-weight="700" fill="#b5382a">問題(二) 21 分｜400 字四段節奏（每行 21 字）</text>
  <line x1="174" y1="58" x2="416" y2="58" stroke="#d5d0c5" stroke-width="1"/>

  <rect x="174" y="66" width="54" height="62" fill="#f7f5f0" stroke="#141413" stroke-width="0.9"/>
  <text x="201" y="84" text-anchor="middle" font-size="8.6" font-weight="700" fill="#141413">一段 70字</text>
  <text x="201" y="100" text-anchor="middle" font-size="8" fill="#5c5850">界定立場</text>
  <text x="201" y="114" text-anchor="middle" font-size="8" fill="#5c5850">亮明旗幟</text>

  <rect x="234" y="66" width="60" height="62" fill="#f8efec" stroke="#b5382a" stroke-width="0.9"/>
  <text x="264" y="84" text-anchor="middle" font-size="8.6" font-weight="700" fill="#b5382a">二段 130字</text>
  <text x="264" y="100" text-anchor="middle" font-size="8" fill="#141413">論據＋實例</text>
  <text x="264" y="114" text-anchor="middle" font-size="8" fill="#5c5850">正面支撐</text>

  <rect x="300" y="66" width="60" height="62" fill="#f7f5f0" stroke="#141413" stroke-width="0.9"/>
  <text x="330" y="84" text-anchor="middle" font-size="8.6" font-weight="700" fill="#141413">三段 130字</text>
  <text x="330" y="100" text-anchor="middle" font-size="8" fill="#5c5850">先讓後反駁</text>
  <text x="330" y="114" text-anchor="middle" font-size="8" fill="#5c5850">或條件界線</text>

  <rect x="366" y="66" width="50" height="62" fill="#f7f5f0" stroke="#141413" stroke-width="0.9"/>
  <text x="391" y="84" text-anchor="middle" font-size="8.6" font-weight="700" fill="#141413">四段 65字</text>
  <text x="391" y="100" text-anchor="middle" font-size="8" fill="#5c5850">總結昇華</text>
  <text x="391" y="114" text-anchor="middle" font-size="8" fill="#b5382a">絕不超字</text>
</svg>`,

  u2: `<svg viewBox="0 0 440 165" xmlns="http://www.w3.org/2000/svg" font-family="Noto Sans TC, Microsoft JhengHei, sans-serif">
  <rect x="0" y="0" width="440" height="165" fill="#ffffff"/>
  <text x="12" y="17" font-size="9" font-weight="700" fill="#b5382a" letter-spacing="0.06em">EMOTIONAL ESSAY ARC ・ 情意題四幕情緒曲線與慢鏡頭配置</text>
  <line x1="12" y1="23" x2="428" y2="23" stroke="#141413" stroke-width="1"/>

  <!-- 軸線 -->
  <line x1="40" y1="138" x2="420" y2="138" stroke="#8b857a" stroke-width="1"/>
  <line x1="40" y1="40" x2="40" y2="138" stroke="#8b857a" stroke-width="1"/>
  <text x="35" y="48" text-anchor="end" font-size="8" fill="#5c5850">高張力</text>
  <text x="35" y="136" text-anchor="end" font-size="8" fill="#5c5850">平靜</text>

  <!-- 敘事曲線 (保留上下充足標籤空間) -->
  <path d="M 52 118 Q 108 110 156 96 C 202 82 232 122 260 112 C 288 102 302 68 330 68 C 358 68 380 86 408 98" fill="none" stroke="#141413" stroke-width="2"/>

  <!-- 四個節點 -->
  <circle cx="68" cy="115" r="4" fill="#141413"/>
  <text x="68" y="102" font-size="8.4" font-weight="700" fill="#141413">一、物象定格</text>
  <text x="68" y="131" font-size="7.6" fill="#5c5850">感官場景起手</text>

  <circle cx="158" cy="95" r="4" fill="#141413"/>
  <text x="158" y="81" text-anchor="middle" font-size="8.4" font-weight="700" fill="#141413">二、生活褶皺與執拗</text>
  <text x="206" y="128" text-anchor="middle" font-size="7.6" fill="#5c5850">不完美的摩擦與誤解</text>

  <circle cx="328" cy="68" r="5" fill="#b5382a"/>
  <text x="328" y="42" text-anchor="middle" font-size="9" font-weight="700" fill="#b5382a">三、慢鏡頭轉折點</text>
  <text x="328" y="55" text-anchor="middle" font-size="7.8" fill="#b5382a">細節鬆動心理（核心得分區）</text>

  <circle cx="408" cy="98" r="4" fill="#141413"/>
  <text x="418" y="114" text-anchor="end" font-size="8.4" font-weight="700" fill="#141413">四、克制留白收尾</text>
  <text x="418" y="127" text-anchor="end" font-size="7.6" fill="#5c5850">回扣開頭物象・不說教</text>
</svg>`,

  u3: `<svg viewBox="0 0 440 135" xmlns="http://www.w3.org/2000/svg" font-family="Noto Sans TC, Microsoft JhengHei, sans-serif">
  <rect x="0" y="0" width="440" height="135" fill="#ffffff"/>
  <text x="12" y="18" font-size="9" font-weight="700" fill="#b5382a" letter-spacing="0.06em">HYBRID NON-CHOICE PROTOCOL ・ 混合題 24 分雙要素採分流程</text>
  <line x1="12" y1="24" x2="428" y2="24" stroke="#141413" stroke-width="1"/>

  <rect x="14" y="38" width="118" height="78" fill="#f7f5f0" stroke="#141413" stroke-width="1"/>
  <text x="73" y="56" text-anchor="middle" font-size="9.5" font-weight="700" fill="#141413">① 精準畫出問題子項</text>
  <text x="73" y="75" text-anchor="middle" font-size="8.4" fill="#5c5850">對照配分（如 6 分＝2×3）</text>
  <text x="73" y="92" text-anchor="middle" font-size="8.4" fill="#5c5850">標註字數限制（如 30/80 字）</text>
  <text x="73" y="108" text-anchor="middle" font-size="8.4" fill="#b5382a">不可漏答任一小題</text>

  <line x1="136" y1="77" x2="154" y2="77" stroke="#141413" stroke-width="1.2"/>
  <polygon points="152,73 158,77 152,81" fill="#141413"/>

  <rect x="162" y="38" width="122" height="78" fill="#f8efec" stroke="#b5382a" stroke-width="1"/>
  <text x="223" y="56" text-anchor="middle" font-size="9.5" font-weight="700" fill="#b5382a">② 跨文本語意轉譯</text>
  <text x="223" y="75" text-anchor="middle" font-size="8.4" fill="#141413">忌照抄艱澀文言原文</text>
  <text x="223" y="92" text-anchor="middle" font-size="8.4" fill="#141413">須譯為「因果或條件白話」</text>
  <text x="223" y="108" text-anchor="middle" font-size="8.4" fill="#5c5850">例：樹有根＋無私財之喻</text>

  <line x1="288" y1="77" x2="306" y2="77" stroke="#141413" stroke-width="1.2"/>
  <polygon points="304,73 310,77 304,81" fill="#141413"/>

  <rect x="314" y="38" width="112" height="78" fill="#f7f5f0" stroke="#141413" stroke-width="1"/>
  <text x="370" y="56" text-anchor="middle" font-size="9.5" font-weight="700" fill="#141413">③ 點清受詞＋核對字數</text>
  <text x="370" y="75" text-anchor="middle" font-size="8.4" fill="#5c5850">補齊省略之主詞／對象</text>
  <text x="370" y="92" text-anchor="middle" font-size="8.4" fill="#5c5850">如 114「面對困難的態度」</text>
  <text x="370" y="108" text-anchor="middle" font-size="8.4" fill="#b5382a">壓線精簡・關鍵字居前</text>
</svg>`,

  u6: `<svg viewBox="0 0 440 245" xmlns="http://www.w3.org/2000/svg" font-family="Noto Sans TC, Microsoft JhengHei, sans-serif">
  <!-- 1:1 等比例歐氏幾何圖（同心圓與射線投影精確座標，嚴禁拉伸形變） -->
  <rect x="0" y="0" width="440" height="245" fill="#ffffff"/>
  <text x="12" y="17" font-size="9" font-weight="700" fill="#b5382a" letter-spacing="0.06em">ISOTROPIC ORBIT GEOMETRY (1:1) ・ 112 學測木星／土星「順行→留→逆行」幾何視運動</text>
  <line x1="12" y1="23" x2="428" y2="23" stroke="#141413" stroke-width="1"/>

  <!-- 背景天球黃道帶 y=38 -->
  <line x1="65" y1="40" x2="225" y2="40" stroke="#141413" stroke-width="1.4"/>
  <text x="234" y="43" font-size="8.4" font-weight="700" fill="#141413">背景恆星（向東為右 →）</text>

  <!-- 1:1 同心圓軌道，圓心 S=(140, 178), rE=38, rP=80 -->
  <circle cx="140" cy="178" r="80" fill="none" stroke="#8b857a" stroke-width="1" stroke-dasharray="3,2"/>
  <circle cx="140" cy="178" r="38" fill="none" stroke="#141413" stroke-width="1.1"/>
  <circle cx="140" cy="178" r="4" fill="#b5382a"/>
  <text x="148" y="182" font-size="8.5" font-weight="700" fill="#b5382a">太陽 S</text>

  <!-- 五組精確座標射線 (Ey->Py 延至 y=40):
       E1(104.3,191.0)->P1(123.4,99.7)->A1(137.1,40)
       E2(108.9,156.2)->P2(131.6,98.4)->A2(156.9,40)
       E3(140.0,140.0)->P3(140.0,98.0)->A3(140.0,40)
       E4(171.1,156.2)->P4(148.4,98.4)->A4(123.1,40)
       E5(175.7,191.0)->P5(156.6,99.7)->A5(142.9,40) -->
  <line x1="104.3" y1="191.0" x2="137.1" y2="40" stroke="#d5d0c5" stroke-width="1"/>
  <line x1="108.9" y1="156.2" x2="156.9" y2="40" stroke="#8b857a" stroke-width="1" stroke-dasharray="2,2"/>
  <line x1="140.0" y1="140.0" x2="140.0" y2="40" stroke="#b5382a" stroke-width="1.3"/>
  <line x1="171.1" y1="156.2" x2="123.1" y2="40" stroke="#8b857a" stroke-width="1" stroke-dasharray="2,2"/>
  <line x1="175.7" y1="191.0" x2="142.9" y2="40" stroke="#d5d0c5" stroke-width="1"/>

  <!-- 地球五個位置 -->
  <circle cx="104.3" cy="191.0" r="2.6" fill="#141413"/>
  <circle cx="108.9" cy="156.2" r="2.6" fill="#141413"/>
  <circle cx="140.0" cy="140.0" r="3.2" fill="#b5382a"/>
  <circle cx="171.1" cy="156.2" r="2.6" fill="#141413"/>
  <circle cx="175.7" cy="191.0" r="2.6" fill="#141413"/>
  <text x="90" y="194" font-size="8" fill="#141413">E1</text>
  <text x="95" y="156" font-size="8" fill="#141413">E2</text>
  <text x="145" y="136" font-size="8" font-weight="700" fill="#b5382a">E3</text>
  <text x="176" y="156" font-size="8" fill="#141413">E4</text>
  <text x="180" y="194" font-size="8" fill="#141413">E5</text>

  <!-- 外行星五個位置 -->
  <circle cx="123.4" cy="99.7" r="2.6" fill="#5c5850"/>
  <circle cx="131.6" cy="98.4" r="2.6" fill="#5c5850"/>
  <circle cx="140.0" cy="98.0" r="3.2" fill="#b5382a"/>
  <circle cx="148.4" cy="98.4" r="2.6" fill="#5c5850"/>
  <circle cx="156.6" cy="99.7" r="2.6" fill="#5c5850"/>
  <text x="108" y="96" font-size="8" fill="#5c5850">P1</text>
  <text x="163" y="96" font-size="8" fill="#5c5850">P5</text>

  <!-- 天球視投影轉折路徑（略偏移y=34..40繪製S字折返示範） -->
  <circle cx="137.1" cy="40" r="2.4" fill="#5c5850"/>
  <circle cx="156.9" cy="40" r="2.8" fill="#141413"/>
  <circle cx="140.0" cy="40" r="3" fill="#b5382a"/>
  <circle cx="123.1" cy="40" r="2.8" fill="#141413"/>
  <circle cx="142.9" cy="40" r="2.4" fill="#5c5850"/>
  <text x="123" y="34" text-anchor="middle" font-size="7.8" font-weight="700" fill="#141413">留2</text>
  <text x="157" y="34" text-anchor="middle" font-size="7.8" font-weight="700" fill="#141413">留1</text>

  <!-- 右側重點整理卡 -->
  <rect x="242" y="56" width="186" height="174" fill="#f7f5f0" stroke="#141413" stroke-width="1"/>
  <text x="252" y="75" font-size="9.5" font-weight="700" fill="#141413">視運動幾何判讀口訣</text>
  <line x1="252" y1="81" x2="418" y2="81" stroke="#d5d0c5" stroke-width="1"/>
  <text x="252" y="99" font-size="8.6" fill="#141413">1. E1→E2：外行星視線向右「順行」</text>
  <text x="252" y="118" font-size="8.6" fill="#b5382a" font-weight="700">2. E2（留1）→ E4（留2）：</text>
  <text x="260" y="133" font-size="8.4" fill="#141413">內側地球角速度較快「追越」外行星</text>
  <text x="260" y="148" font-size="8.4" fill="#b5382a">視位置在背景星空向西反折（逆行）！</text>
  <text x="252" y="169" font-size="8.6" fill="#141413">3. E4→E5：地球離去後恢復向右「順行」</text>
  <line x1="252" y1="180" x2="418" y2="180" stroke="#d5d0c5" stroke-width="1"/>
  <text x="252" y="198" font-size="8.2" fill="#5c5850">• 112 國綜測驗重點：非行星真的停下</text>
  <text x="252" y="213" font-size="8.2" fill="#5c5850">  倒退，而是兩者圓軌道視線幾何交會！</text>
</svg>`,

  u8: `<svg viewBox="0 0 440 198" xmlns="http://www.w3.org/2000/svg" font-family="Noto Sans TC, Microsoft JhengHei, sans-serif">
  <!-- 1:1 等比例正五邊形五行相生相剋模型 (圓心 122, 108, 半徑 R=60) -->
  <rect x="0" y="0" width="440" height="198" fill="#ffffff"/>
  <text x="12" y="16" font-size="9" font-weight="700" fill="#b5382a" letter-spacing="0.06em">WUXING PENTAGON (1:1) ・ 114 學測錢乙《小兒藥證直訣》補母瀉子法則</text>
  <line x1="12" y1="22" x2="428" y2="22" stroke="#141413" stroke-width="1"/>

  <!-- 外圈參考圓與正五邊形 (木0: 122,48 | 火1: 179.1,89.5 | 土2: 157.3,156.5 | 金3: 86.7,156.5 | 水4: 64.9,89.5) -->
  <circle cx="122" cy="108" r="60" fill="none" stroke="#eeebe4" stroke-width="1"/>
  <polygon points="122,48 157.3,156.5 64.9,89.5 179.1,89.5 86.7,156.5" fill="none" stroke="#8b857a" stroke-width="1" stroke-dasharray="3,2"/>
  <polygon points="122,48 179.1,89.5 157.3,156.5 86.7,156.5 64.9,89.5" fill="none" stroke="#141413" stroke-width="1.5"/>

  <!-- 關鍵生剋醒目線 -->
  <line x1="157.3" y1="156.5" x2="86.7" y2="156.5" stroke="#b5382a" stroke-width="2.4"/>
  <line x1="86.7" y1="156.5" x2="64.9" y2="89.5" stroke="#b5382a" stroke-width="1.8"/>

  <!-- 五大臟器等半徑節點 -->
  <circle cx="122" cy="48" r="14.5" fill="#f7f5f0" stroke="#141413" stroke-width="1.2"/>
  <text x="122" y="46.5" text-anchor="middle" font-size="8" font-weight="700" fill="#141413">木・肝</text>
  <text x="122" y="56" text-anchor="middle" font-size="6.8" fill="#5c5850">青</text>

  <circle cx="179.1" cy="89.5" r="14.5" fill="#f7f5f0" stroke="#141413" stroke-width="1.2"/>
  <text x="179.1" y="88" text-anchor="middle" font-size="8" font-weight="700" fill="#141413">火・心</text>
  <text x="179.1" y="97.5" text-anchor="middle" font-size="6.8" fill="#5c5850">赤</text>

  <circle cx="157.3" cy="156.5" r="14.5" fill="#f8efec" stroke="#b5382a" stroke-width="1.5"/>
  <text x="157.3" y="155" text-anchor="middle" font-size="8" font-weight="700" fill="#b5382a">土・脾</text>
  <text x="157.3" y="164.5" text-anchor="middle" font-size="6.8" fill="#5c5850">黃</text>
  <text x="157.3" y="183" text-anchor="middle" font-size="8" font-weight="700" fill="#b5382a">▲ 母（先補）</text>

  <circle cx="86.7" cy="156.5" r="14.5" fill="#f8efec" stroke="#b5382a" stroke-width="1.5"/>
  <text x="86.7" y="155" text-anchor="middle" font-size="8" font-weight="700" fill="#b5382a">金・肺</text>
  <text x="86.7" y="164.5" text-anchor="middle" font-size="6.8" fill="#5c5850">白</text>
  <text x="86.7" y="183" text-anchor="middle" font-size="8" font-weight="700" fill="#141413">▲ 子（後瀉）</text>

  <circle cx="64.9" cy="89.5" r="14.5" fill="#f7f5f0" stroke="#141413" stroke-width="1.2"/>
  <text x="64.9" y="88" text-anchor="middle" font-size="8" font-weight="700" fill="#141413">水・腎</text>
  <text x="64.9" y="97.5" text-anchor="middle" font-size="6.8" fill="#5c5850">黑</text>

  <!-- 右側錢乙醫案拆解表 -->
  <rect x="234" y="32" width="194" height="156" fill="#f7f5f0" stroke="#141413" stroke-width="1"/>
  <text x="244" y="49" font-size="9.2" font-weight="700" fill="#141413">錢乙「培土生金」治則邏輯</text>
  <line x1="244" y1="54" x2="418" y2="54" stroke="#d5d0c5" stroke-width="1"/>
  <text x="244" y="70" font-size="8.2" fill="#141413">• 順時針實線＝相生（前生後為母）</text>
  <text x="244" y="84" font-size="8.2" fill="#5c5850">• 內五芒星虛線＝相剋（隔一相剋）</text>
  <line x1="244" y1="93" x2="418" y2="93" stroke="#d5d0c5" stroke-width="1"/>
  <text x="244" y="109" font-size="8.4" font-weight="700" fill="#b5382a">114 #23–24 原題情境：</text>
  <text x="244" y="124" font-size="8.2" fill="#141413">1. 病患兼見「脾土虛」與「肺金實」</text>
  <text x="244" y="138" font-size="8.2" fill="#141413">2. 忌直接瀉肺，恐再耗傷脾土本氣</text>
  <text x="244" y="152" font-size="8.2" font-weight="700" fill="#b5382a">3. 先以「益黃散」補脾土（母）</text>
  <text x="244" y="166" font-size="8.2" fill="#141413">4. 待飲食復常，再「瀉白散」瀉肺</text>
  <text x="244" y="181" font-size="7.8" fill="#5c5850">總則：虛則補其母，實則瀉其子。</text>
</svg>`
};

module.exports = { SVGS };
