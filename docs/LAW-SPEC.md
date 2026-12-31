# LAW-SPEC: UK England & NI Residential Stamp Duty Land Tax (SDLT 2025–2026) (`uk-sdlt-calc`)

## 1. Metadata & Effective Window
- **App Slug**: `uk-sdlt-calc`
- **Jurisdiction**: United Kingdom (England & Northern Ireland — HM Revenue & Customs / HMRC)
- **Statute / Scheme**: Finance Act 2003 (Rates Effective 1 April 2025 — £125,000 Nil-Rate Band, First-Time Buyer £300,000 Nil-Rate / £500,000 Cap, & +5% Additional Property Surcharge)
- **Active Law Window**: `2025-04-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-04-01`
- **Currency & Rounding**: GBP (£); rounded to whole pounds / 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | HM Revenue & Customs (GOV.UK) | Stamp Duty Land Tax: Residential Property Rates (Effective 1 April 2025 — £125k / £250k / £925k / £1.5M Bands) | https://www.gov.uk/stamp-duty-land-tax/residential-property-rates |
| S2 | HM Revenue & Customs (GOV.UK) | SDLT First-Time Buyers' Relief (£300,000 Nil-Rate, £500,000 Max Price) & Higher Rates (+5% Additional Property Surcharge) | https://www.gov.uk/guidance/stamp-duty-land-tax-buying-an-additional-residential-property |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `purchasePriceGbp` | number | `> 0` | `400000` | Residential property consideration in GBP. |
| `buyerType` | enum | `standard` \| `first_time_buyer` \| `additional_property` | `standard` | Controls SDLT band schedule (`first_time_buyer` relief only applies if `purchasePriceGbp <= 500000`). |

### 3.2 Core Statutory Constants (Effective 1 April 2025 – 2026, S1, S2)
1. **Standard Residential**: `0–£125k`: `0%`; `£125k–£250k`: `2%`; `£250k–£925k`: `5%`; `£925k–£1.5M`: `10%`; `>£1.5M`: `12%`.
2. **First-Time Buyer (`purchasePriceGbp <= £500,000`)**: `0–£300k`: `0%`; `£300k–£500k`: `5%` (if `> £500,000`, reverts completely to Standard Residential).
3. **Additional Property**: **`+5%`** surcharge on every Standard band (`5% / 7% / 10% / 15% / 17%`).

### 3.3 Exact Calculation Algorithm
```text
if buyerType == 'first_time_buyer' and purchasePriceGbp <= 500000:
  sdltGbp = round2(max(0, purchasePriceGbp - 300000) * 0.05)
else:
  surcharge = (buyerType == 'additional_property') ? 0.05 : 0
  sdltGbp = round2(progressiveStandardSdlt(purchasePriceGbp, surcharge))
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Standard £250,000 -> 125k×0% + 125k×2% = £2,500)**: `purchasePriceGbp=250000, buyerType=standard, sdltGbp=2500` (S1).
2. **Case 2 (Standard £400,000 -> £2,500 + 150k×5% = £10,000)**: `purchasePriceGbp=400000, buyerType=standard, sdltGbp=10000` (S1).
3. **Case 3 (First-Time Buyer £400,000 <= £500k -> 300k×0% + 100k×5% = £5,000)**: `purchasePriceGbp=400000, buyerType=first_time_buyer, sdltGbp=5000` (S2).
4. **Case 4 (First-Time Buyer £550,000 > £500k cliff -> Standard £2,500 + 300k×5% = £17,500)**: `purchasePriceGbp=550000, buyerType=first_time_buyer, sdltGbp=17500` (S2).
5. **Case 5 (Additional Property £300,000 -> 125k×5% + 125k×7% + 50k×10% = £20,000)**: `purchasePriceGbp=300000, buyerType=additional_property, sdltGbp=20000` (S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified England & NI SDLT rates effective 1 April 2025 (£125k nil-rate, FTB £300k/£500k, +5% additional surcharge) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | R0 read-only runtime audit confirmed MATCH across all 5 England & NI 2025-2026 SDLT spot checks (tax-engine.js £2,500/£10,000/£5,000/£17,500/£20,000); upgraded to R0-VERIFIED. | S1, S2 |
