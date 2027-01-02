'use strict';

const messages = {
  "en": {
    "name": "English (UK)",
    "appTitle": "UK Stamp Duty",
    "appSubtitle": "SDLT · LBTT · LTT",
    "pastTitle": "Version history",
    "pastCurrent": "Current version",
    "pastHint": "Open a fixed version in a new tab with separate settings, or download its HTML file. Your current app stays unchanged.",
    "openPast": "Open",
    "savePast": "Download",
    "pastAll": "Show all versions",
    "pastLoading": "Loading…",
    "pastEmpty": "No earlier versions available.",
    "pastUnavailable": "Connect to the internet and reopen version history to retry.",
    "language": "Language",
    "auto": "Automatic",
    "help": "Help & tax rules",
    "close": "Close",
    "installApple": "In Safari, tap Share → Add to Home Screen → Add.",
    "installAndroid": "In Chrome, open the ⋮ menu and choose Install or Add to Home screen. Follow the prompts.",
    "download": "Download offline HTML",
    "browserUpdates": "Your browser checks for updates when you open this page.",
    "updates": "To update this installed app, select “Check for updates and install”. The new version takes effect next time you open it.",
    "downloadHelp": "Save the current version as an offline HTML file. This does not update the installed app. Download again for a newer version.",
    "fixedVersion": "This offline HTML file never updates itself, even online. Download a new copy from the site for future tax-year updates.",
    "author": "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    "feedback": "Report issue / suggestion / wish",
    "otherApps": "Explore other tools by TaiOne ↗",
    "clear": "Reset",
    "checkUpdate": "Check for updates and install",
    "checking": "Checking…",
    "latest": "Already up to date.",
    "updated": "Update saved. It will apply next time you open the app.",
    "updateFailed": "Update failed. Try again when online.",
    "nationHeading": "Country / Tax Regime",
    "priceLabel": "Property purchase price",
    "buyerHeading": "Buyer circumstances",
    "nonResLabel": "Non-UK resident (+2% surcharge)",
    "nonResHintEngland": "Applies to England & Northern Ireland SDLT when price is £40,000 or more.",
    "nonResHintExempt": "Not charged in Scotland (LBTT) or Wales (LTT).",
    "copySummary": "Copy summary",
    "shareSummary": "Share",
    "resetDefaults": "Reset",
    "undo": "Undo",
    "breakdownTitle": "Tax band breakdown",
    "colBand": "Price band",
    "colSlice": "Taxable slice",
    "colRate": "Rate",
    "colTax": "Tax",
    "copiedToast": "Summary copied to clipboard.",
    "copyFallbackToast": "Copy unavailable — select and copy from the summary.",
    "resetToast": "Reset to £350,000 England & NI Home Mover.",
    "undoneToast": "Previous calculation restored.",
    "disclaimerShort": "For local estimation only — not formal legal, tax, or conveyancing advice. 100% client-side; zero data leaves your device.",
    "helpIntroTitle": "Scope & UK tax sources (GB)",
    "helpIntroBody": "Designed specifically for residential property purchases in the **United Kingdom (GB)**: **England & Northern Ireland (SDLT)** from **1 April 2025**, **Scotland (LBTT)** for **2025/26** (including 8% ADS from 5 December 2024), and **Wales (LTT)** for **2025/26** (including higher residential rates from 11 December 2024).",
    "helpRulesBody": "All calculations run **100% locally** in your browser with **zero broker ads or data uploads**. Check the **Tax band breakdown** for slice-by-slice calculations, **First-Time Buyer cliff-edge alerts** (over £500,000 in England & NI), and **£40,000 surcharge thresholds**.",
    "helpDisclaimerBody": "**Important:** Results are **for local estimation only** and do not constitute formal legal, tax, or financial advice. Complex transactions (shared ownership, linked purchases, corporate buyers, mixed-use, or multiple dwellings) may require specialist conveyancing advice.",
    "helpLinkBody": "Use **Share** or **Copy summary** on the main screen to save or send a readable tax breakdown along with a direct link to the same scenario.",
    "shareApp": "Share this app",
    "priceErrorEmpty": "Enter a property price (£0 or more) to calculate.",
    "priceErrorNegative": "Property price cannot be negative. Enter £0 or more.",
    "priceErrorInvalid": "Enter a valid GBP amount (digits, optional commas, up to 2 decimal places).",
    "priceErrorRange": "Property price must be between £0 and £100,000,000.",
    "lawReviewBanner": "Scheduled tax-rate review checkpoint passed (1 Apr 2027). Confirm current official HMRC / Revenue Scotland / WRA rates before relying on this estimate."
  }
};

function matchLanguage(tag) {
  if (!tag) return;
  const base = String(tag).toLowerCase().replaceAll('_', '-').split('-')[0];
  if (base === 'en') return 'en';
}

function detectLanguage() {
  return 'en';
}


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _t = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _t.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _t.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();
if (typeof module !== 'undefined') module.exports = { messages, matchLanguage, detectLanguage };
