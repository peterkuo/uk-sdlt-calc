# uk-sdlt-calc 專案知識庫

> 最後壓縮日期：2027-01-01
> 本檔為 `uk-sdlt-calc` 專案專屬知識（壓縮後建議 ≤ 150 行）。完整規則見 `../../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 為英國（GB）購屋與轉售試算情境提供 100% 本機、無房貸仲介推銷廣告、離線單檔可用的 SDLT / LBTT / LTT 印花稅級距拆解工具。

### 🏛️ 不可動憲法原則
- 嚴格歸類為 **(A) 類硬地區限定 App**（`data-region="GB"`），公式與生效日期必須對齊 HMRC、Revenue Scotland 與 Welsh Revenue Authority 官方規則。
- 零房貸仲介垃圾廣告、零資料上傳、離線單檔 `offline.html` 完整可用。
- 結果區與「？」說明頁一律清楚標示「僅供本機試算參考，非正式法律／稅務意見」及所依據之稅制年度／生效日。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-26`：「Covers England/NI SDLT, Scotland LBTT, and Wales LTT bands including First-Time Buyer relief, additional property surcharge, and non-UK resident surcharge with zero mortgage-broker spam.」
- `2026-12-26`：「地區代碼（ISO 3166-1 alpha-2）：`GB`……介面語系：僅提供目標地區英文（`en`，符合 GB 當地拼字與術語，例如 en-GB 英式英文），免硬翻 18 語 UI。」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-26`｜**英國三地進位規則不同**｜HMRC（SDLT）與 Revenue Scotland（LBTT）最終應繳稅額均**無條件捨去至整數英鎊**（`Math.floor`），但威爾斯稅務局（WRA, LTT）規定**不進位不捨去、精確計算至便士（£0.01）**。本工具已依轄區分別實作，避免差 £1 或便士誤差。
- `2026-12-26`｜**2025 年 4 月起 SDLT 門檻回調與懸崖**｜英格蘭與北愛爾蘭 SDLT 自 2025-04-01 起標準免稅額由 £250k 調降回 **£125,000**，首購免稅額由 £425k 調降回 **£300,000**、上限由 £625k 調降回 **£500,000**（超過 £500k 整筆失去首購優惠）；追加住宅稅率為 **+5%**（≥ £40,000）。蘇格蘭 ADS 自 2024-12-05 起調升為整筆總價 **8%**（≥ £40,000）；威爾斯高稅率自 2024-12-11 起調升（£0–£180k 為 5% 起跳，且威爾斯無首購優惠）。
- `2026-12-26`｜**Beta 單語與轉正條件**｜目前 `v001 · Beta` 依授權僅提供 `en`（en-GB），轉正移除 `Beta` 前再依 `publishing.md` 補齊 18 語系 UI（若需要）並通過 5 角色黑盒 Persona QA。

## ⭐ 第三層：核心決策與踩坑解法（按重要度排序）

### 關鍵決策
- `2027-01-01`｜**A 軌同位取代改採 `calculator-kit` BigInt DAG 單一真相引擎（`v004 · Beta`）**：以便士 × 10,000（`£1 = 1,000,000` scaled units）作為內部整數運算單位，SDLT/LBTT 與蘇格蘭 ADS 合併後一次 `FLOOR` 至整數英鎊，Wales LTT 最後 `HALF_UP` 至便士。`tax-engine.js` 退居輕薄轉接層並導出標準 `LAW_META`／`isLawReviewDue`（`reviewDue: 2027-04-01`）。
- `2026-12-26`｜**`tools/history.mjs` 與 `tools/verify.mjs` 雙白名單**：同時放行 `#feedback` 與 R042/R197 `#moreApps`（及舊 `#directoryLink`）的 `https://peterkuo.github.io/webApps/` 連結，讓 `offline.html` 與歷史封存同時符合零外部依賴驗證。

### 踩坑與解法
- `2027-01-01`｜**舊浮點引擎 £10M+ 與 Wales `.xx5` 捨入誤差（三方對拍抓出 15 筆 `corrected`）**：舊 `tax-engine.js` 因 JS `0.12 + 0.02`、`0.05 + 0.02` 浮點尾差導致 £10M 非居民/追加 SDLT `Math.floor` 少算 £1（£1,313,749 vs £1,313,750；£1,613,749 vs £1,613,750），且 Wales LTT £707,077.00 與 £1,217,234.90 少進位 1 便士（`33530.774999999994`）。換代為 BigInt 精確比例後根治並固化 4 筆回歸 Oracle。
- `2027-01-01`｜**負價離焦自動變正（`UK-SDLT-CALC-P1-001`）**：舊 `parsePriceText` 先用正規表達式刪光非數字字元導致負號蒸發。改用 `CalculatorKit.parseStrictInputNumber`（`signed: false`），非法/空值/負價/超上限一律撤回輸出（`—`）、停用 Share/Copy、離焦不改寫原草稿，並同步修復輸入 `0` 離焦誤清空問題。
- `2027-01-01`｜**`origin/main` 分支分叉整併提醒**：`origin/main` 已含 `ab0ba95`（`#helpShareApp`）與 `dfc0078`（`v003` + `history/v002.html`），與本機 `eb9df6d`（`docs/LAW-SPEC.md`）分叉；同位取代時須完整保留 `#helpShareApp`、`docs/LAW-SPEC.md` 與 `history/v002.html`，以正常 merge commit 推進至 `v004`。
- `2026-12-27`｜**`display: grid` 單欄 + `<input>` 內稟寬度撐爆手機版面（R157 實證）**：`.field-group` 加 `grid-template-columns: minmax(0, 1fr)`、`.price-box` 加 `width: 100%; min-width: 0`、`#priceInput` 加 `size="1"` 與 `width: 0; flex: 1 1 0%; min-width: 0`。

### 🚫 故意不做／已否決方案（Anti-Patterns）
- `2026-12-26`｜**不做房貸／地產商聯播網導流或動態利率 API 抓取**｜違背零上傳、純靜態離線與零仲介廣告憲法。
- `2026-12-26`｜**不把 2% 非居民附加稅套用到蘇格蘭 LBTT 或威爾斯 LTT**｜該 2% 附加稅依英國法規僅適用於英格蘭與北愛爾蘭 SDLT。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）
