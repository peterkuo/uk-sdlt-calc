# UK Property Stamp Duty Calculator (`uk-sdlt-calc`)

An offline-ready static calculator for UK residential property transaction taxes (**GB region-specific**):
- **England & Northern Ireland — SDLT** (rates from 1 April 2025, First-Time Buyer relief up to £500,000, +5% additional property surcharge ≥ £40,000, +2% non-UK resident surcharge ≥ £40,000, rounded down to the nearest £1)
- **Scotland — LBTT** (2025/26 bands, First-Time Buyer nil-rate band up to £175,000 with no upper price cap, 8% Additional Dwelling Supplement on full price ≥ £40,000 from 5 December 2024, rounded down to the nearest £1)
- **Wales — LTT** (2025/26 main residential bands from £225,000 and higher residential bands from 11 December 2024, exact to the penny with no rounding down, no separate First-Time Buyer relief)

Zero mortgage-broker spam, zero tracking of entered figures, and 100% client-side execution.

> **Disclaimer:** For local estimation only — not formal legal, tax, or conveyancing advice.

## Live & Directory

- Live site: `https://peterkuo.github.io/uk-sdlt-calc/`
- Public directory: [TaiOne Web Apps](https://peterkuo.github.io/webApps/)

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/uk-sdlt-calc/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input and actions. Local previews, offline launches and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S` or **? → Download offline HTML** to save a standalone `offline.html` copy. Downloaded files stay on their saved release even when online.

## Development

Use Node.js 22.15+ or 24+ and Git from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
