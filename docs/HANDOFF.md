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

- `tax-engine.js`：純計算引擎（SDLT / LBTT / LTT 級距、£40,000 附加稅門檻、SDLT £500,000 首購懸崖與無條件捨去至英鎊、LTT 精確至便士）。
- `app.js` / `style.css` / `index.html`：無印風格極簡 UI、即時試算、Top-Layer `#toast`（含 Reset 4.2 秒 Undo）、Share / Copy summary 含深度連結 `#nation=...&price=...&buyer=...&nonresident=...`、法定免責聲明。
- `localStorage` 鍵：`uk-sdlt-calc.state.v1`（含 `schemaVersion: 1`，全程包於 `try/catch` 容錯）。
- `sw.js` / `site.js` / `download.js` / `versions.js` / `tools/offline.mjs`：沿用 `webapp-kit` 雙軌快取隔離、離線單檔打包與歷史版本架構。

## 本機預覽、測試、建置及發布指令

```powershell
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node ..\webapp-kit\tools\stability-lint.mjs uk-sdlt-calc
node ..\webapp-kit\tools\stability-smoke.mjs uk-sdlt-calc
```

## GitHub 儲存庫與發布狀態

- 待本輪測試與發布完成後更新。
