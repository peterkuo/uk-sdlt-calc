# uk-sdlt-calc 專案交接

## 目標與使用情境

- 獨立純靜態 Web App「UK Property Stamp Duty Calculator（`uk-sdlt-calc`）」，針對英國（**GB**）購屋者提供即時、無房貸仲介廣告、100% 本機零上傳的印花稅試算與級距拆解。
- 涵蓋英國三大轄區：**England & Northern Ireland（SDLT）**、**Scotland（LBTT）**、**Wales（LTT）**，支援首購減免（First-Time Buyer relief）、追加住宅稅率（Additional Property / ADS / Higher LTT）與非英國居民 +2% 附加稅（僅 SDLT）。

## 地區分類與公開清單投遞資訊（給 `webApps` 公關窗口）

- **地區分類**：**(A) 類硬地區限定 App**
- **ISO 3166-1 alpha-2 代碼**：`GB`（須於 `webApps` 清單條目標記 **`data-region="GB"`**）
- **版號與發表狀態**：`v001`（頁首顯示 **`v001 · Beta`**，公開清單同步加註低調 **`Beta`** 標籤）
- **介面語系**：Beta 期依授權僅提供目標地區英式英文（`en`）；`tools/directory-names.json` 已填齊全部 18 語系簡短公開名稱（並標註 UK／英國）。
- **簡短賣點摘要（供公開清單參考）**：計算英國英格蘭／北愛 SDLT、蘇格蘭 LBTT 與威爾斯 LTT 印花稅與各級距明細，含首購減免、二套房加徵與非居民附加稅，零廣告純本機試算。

## 檔案分工、資料保存、版本與快取機制

- `calc-kit.js` / `calc-descriptor.js` / `tools/calculator-kit/*` / `tools/oracles/index.json` / `tools/batch-profile.json` / `tools/batch-probes.mjs`：單倉獨立 `calculator-kit` v1.1.0 確定性 BigInt DAG 引擎（便士 × 10,000 精確比例，零浮點誤差）、29 筆獨立 Oracle、R230 探針與鎖檔。
- `tax-engine.js`：輕薄單一真相轉接層（100% 委託 `CalculatorKit.createCalculatorEngine(CalculatorDescriptor)`），保留 `MAX_PRICE`、`SURCHARGE_THRESHOLD`、`SDLT_FTB_LIMIT`、`REGIME_META`、`calculateStampDuty`，並新增 `LAW_META`、`isLawReviewDue`、`parsePriceStrict`、`evaluateStrictRaw`。
- `app.js` / `style.css` / `index.html`：無印風格極簡 UI、嚴格負價／非法字元／超上限拒絕與即時撤回（根治 `UK-SDLT-CALC-P1-001`）、固定顯示 `Total incl. tax` 與獨立 `FTB saving` 徽章、`LAW_META.reviewDue` 低調黃條（`2027-04-01` 起顯示）、Top-Layer `#toast`（含 Reset 4.2 秒 Undo）、Share / Copy summary 深度連結、以及「？」內 `#helpShareApp`（承接 `origin/main` `ab0ba95`）與 `id="moreApps"`（R197）。
- `localStorage` 鍵：`uk-sdlt-calc.state.v1`（`schemaVersion: 1`，原鍵無損續用，已通過升級與回退演練）。
- `sw.js` / `site.js` / `download.js` / `versions.js` / `tools/offline.mjs`：沿用 `webapp-kit` 雙軌快取隔離（`sw.js` 已納入 `calc-kit.js` 與 `calc-descriptor.js`）、離線單檔打包與歷史版本封存。

## Parity Matrix（`v004 · Beta` A 軌 `calculator-kit` 同位取代）

| 功能／賣點 | 狀態 | 說明 |
|---|---|---|
| England & NI SDLT（2025-04-01 起級距、FTB £300k/£500k 懸崖、+5% 追加、+2% 非居民、£40k 門檻、捨去至 £1） | `preserved` | BigInt DAG 單一真相運算 |
| Scotland LBTT（2025/26、FTB £175k 無上限、8% ADS ≥ £40k、捨去至 £1、非居民免徵提示） | `preserved` | 與 base tax 合併後一次捨去至 £1 |
| Wales LTT（2025/26、無 FTB 減免提示、Higher rates ≥ £40k、精確至便士） | `preserved` | `HALF_UP` 精確至便士 |
| £10M+ SDLT 非居民/追加稅率少 £1 與 Wales LTT `.xx5` 少 1 便士（舊版 IEEE-754 浮點誤差） | `corrected` | 三方對拍 2,094 組抓出 15 筆舊浮點誤差，已補 4 筆永久回歸 Oracle |
| 負價／空值／非法字元／超上限輸入拒絕（`UK-SDLT-CALC-P1-001`） | `improved` | 改用 `parsePriceStrict`，離焦絕不轉正，立即撤回 `—` 並停用 Share/Copy |
| 選中框統一對比、固定顯示含稅總價與並列 FTB 省額、尾數規則說明、`button:disabled` 樣式 | `improved` | 回應 `CODEX-REVIEW.md`（88→95+） |
| `LAW_META` + `reviewDue` 黃條（R130/R196）、`--top-gap: 12px`（R195）、`id="moreApps"`（R197） | `improved` | 清零 `stability-lint --strict` 兩條 warnings |
| `#helpShareApp`、`uk-sdlt-calc.state.v1`、`#fragment` 連結、`offline.html`、`sw.js`、`history/v001–v003.html` | `preserved` | 零功能閹割 |

## 本機預覽、測試、建置及發布指令

```powershell
node tools/icons.mjs
node tools/offline.mjs
node --test tools/verify.mjs
node ..\webapp-kit\tools\verify-calc-app.mjs uk-sdlt-calc --require-law-spec --smoke
node ..\webapp-kit\tools\stability-lint.mjs uk-sdlt-calc --strict
node ..\webapp-kit\tools\stability-smoke.mjs uk-sdlt-calc
```

## GitHub 儲存庫與發布狀態

- **儲存庫**：`https://github.com/peterkuo/uk-sdlt-calc`（Public，分支 `main`）
- **Pages 正式網址**：`https://peterkuo.github.io/uk-sdlt-calc/`（來源 `main` / `/`）
- **版本**：`v004 · Beta`（`version.js` 為 `v004`，合併 `origin/main` `ab0ba95` 與 `dfc0078`，並以 `publish-app.mjs` 封存 `v003` 至 `history/v003.html`）
- **公開目錄同步**：執行 `publish-app.mjs uk-sdlt-calc --sync --queue` 投遞 `v004` 至 `directory-queue`（保留 `data-region="GB"` 與 `Beta` 標記）。
- **Local 測試清單**：已透過 `tools/catalog.mjs --add` 登記並執行 `--refresh`。

## 已測項目與結果、實機待測項目

- **2027-01-01 A 軌 `calculator-kit` 同位取代（`v004 · Beta`）**：
  - `check-law-spec.mjs uk-sdlt-calc --require-r0-verified`：`R0-VERIFIED` PASS。
  - 三方對拍（舊引擎 × 新引擎 × 獨立 BigInt 參考公式）：`2,094` 組，新引擎 vs 獨立 Oracle `0` 差異、`tax-engine.js` 轉接層 vs 原生引擎 `0` 差異、抓出舊版 IEEE-754 浮點誤差 `15` 筆（`corrected`）。
  - 突變測試 `5/5` 攔截、狀態遷移與回退演練 `PASS`。
  - `node --test tools/verify.mjs`：`24/24` PASS。
  - `verify-calc-app.mjs uk-sdlt-calc --require-law-spec --smoke`：29 Oracles / 5 R230 probes / `stability-lint --strict` `0 error / 0 warn` / `stability-smoke` `8/8` gates PASS。
  - 雙端無頭 Edge 實機截圖（`1280×800` / `390×844`）：一屏完納、手機 `scrollW=390`、`header=50.6px`、零裁切、負價 `−350000` 離焦拒改且撤回 `—`、`offline.html` `file://` 可用（評審團 2.1 自評 95/100，0 P0/P1）。
- **待實機項目**：iPhone / iPad Safari 與 Android Chrome 實機「加入主畫面」安裝及轉正前（移除 `Beta`）5 角色黑盒 Persona QA。
