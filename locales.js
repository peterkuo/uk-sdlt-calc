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

if (typeof module !== 'undefined') module.exports = { messages, matchLanguage, detectLanguage };
