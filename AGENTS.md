# uk-sdlt-calc 專案規則

此為獨立的 GitHub Pages Web App「UK Property Stamp Duty Calculator（`uk-sdlt-calc`）」。先讀相鄰的 `../webapp-kit/AGENTS.md` 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

## 本專案分類與例外（經授權定案）

- **地區類別與代碼**：**(A) 類硬地區限定 App**，地區代碼（ISO 3166-1 alpha-2）為 **`GB`**（`data-region="GB"`），專用於英國住宅不動產交易稅制：
  - **England & Northern Ireland**：Stamp Duty Land Tax（SDLT，自 2025 年 4 月 1 日起適用之新級距，含 5% 追加住宅稅率與 2% 非英國居民附加稅）
  - **Scotland**：Land and Buildings Transaction Tax（LBTT，2025/26 稅年，含首購 £175,000 免稅門檻與 2024 年 12 月 5 日起實施之 8% Additional Dwelling Supplement）
  - **Wales**：Land Transaction Tax（LTT，2025/26 稅年，含 2024 年 12 月 11 日起實施之高稅率級距與分分計稅不捨去規則）
- **介面語系例外（Beta 期）**：`v001 · Beta` 僅提供目標地區英式英文（`en` / en-GB 拼字與術語），頂列不設多語系下拉選單；待日後拍板轉正前，再評估是否擴充 18 語系 UI。`tools/directory-names.json` 仍維持完整 18 語系簡短名稱以供公開清單 `webApps` 收錄。
- **法定免責底線**：結果區與「？」說明頁須清楚標示「僅供本機試算參考，非正式法律／稅務意見」及所依據之英國官方稅制生效日期。
- **味蕾與隱私底線**：嚴守 `TASTE.md` 無印風格實體工具美學、零房貸仲介廣告（zero mortgage-broker spam）、100% 本機零上傳、`offline.html` 單檔離線完整可用。

## 開發與發布流程

- 每次施工先依共用開工流程檢查規範更新，按固定順序讀本專案 `AGENTS.md` → `docs/HANDOFF.md` → `docs/KNOWLEDGE.md` → `docs/RIGHTS.md`。
- 修改交付內容後執行 `node tools/prepare-preview.mjs` 準備版號與 `offline.html`，接著跑 `node --test tools/verify.mjs`、共用庫 `node ../webapp-kit/tools/stability-lint.mjs uk-sdlt-calc` 與 `node ../webapp-kit/tools/stability-smoke.mjs uk-sdlt-calc`。
- 版號維持三位數 `v001` 格式（`version.js` 保持 `const RELEASE = 'v001';`），Beta 期頁首版號旁顯示 `v001 · Beta`。
- 公開清單 `webApps` 同步時，須標註為 `(A)` 類硬地區限定並加上 `data-region="GB"` 與低調 `Beta` 標籤。
