'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "uk-sdlt-calc",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "C",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "GB",
    "jurisdiction": "United Kingdom (England & Northern Ireland SDLT; Scotland LBTT; Wales LTT)",
    "taxYear": "2025-26 / 2026-27 (from 1 Apr 2025)",
    "effectiveFrom": "2025-04-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-04-01",
    "authority": "HMRC (SDLT), Revenue Scotland (LBTT), Welsh Revenue Authority (LTT)",
    "officialUrl": "https://www.gov.uk/stamp-duty-land-tax/residential-property-rates",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/London",
    "sources": [
      "HMRC (GOV.UK) — SDLT residential property rates effective 1 April 2025 (£125k nil-rate, FTB £300k/£500k cliff, +5% additional property, +2% non-UK resident, £40k threshold, rounded down to whole £1)",
      "Revenue Scotland — LBTT 2025/26 rates (FTB £175k nil-rate, 8% ADS on full price >= £40k from 5 Dec 2024, rounded down to whole £1)",
      "Welsh Revenue Authority — LTT 2025/26 rates (main rates, higher residential rates from 11 Dec 2024 >= £40k, exact penny precision)"
    ],
    "exclusions": [
      "Excludes shared ownership, linked transactions, corporate 15%/17% super-rate, mixed-use, and multiple dwellings relief."
    ],
    "assumptions": [
      "All monetary inputs and calculations use exact BigInt integer GBP pence (£1 = 100 pence) scaled by 10,000 internally to eliminate floating-point drift.",
      "SDLT and LBTT final tax totals round FLOOR to whole GBP; Wales LTT final tax rounds HALF_UP to nearest penny (£0.01)."
    ]
  },
  "ruleSets": [
    {
      "id": "uk-property-tax-2025-2026",
      "from": "2025-04-01",
      "toExclusive": "2027-04-01",
      "paramsRef": "uk2025"
    }
  ],
  "format": {
    "currency": "GBP",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "nation",
      "type": "enum",
      "options": [
        "england",
        "scotland",
        "wales"
      ],
      "default": "england",
      "privacy": "public",
      "required": true
    },
    {
      "id": "price",
      "type": "money",
      "min": "0",
      "max": "10000000000",
      "default": "350000.00",
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "buyerType",
      "type": "enum",
      "options": [
        "mover",
        "ftb",
        "additional"
      ],
      "default": "mover",
      "privacy": "public",
      "required": true
    },
    {
      "id": "nonUkResident",
      "type": "boolean",
      "default": false,
      "privacy": "public",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "uk-250k",
      "kind": "synthetic",
      "values": {
        "nation": "england",
        "price": "250000.00",
        "buyerType": "mover",
        "nonUkResident": false
      }
    },
    {
      "id": "uk-350k",
      "kind": "synthetic",
      "values": {
        "nation": "england",
        "price": "350000.00",
        "buyerType": "mover",
        "nonUkResident": false
      }
    },
    {
      "id": "uk-500k-ftb",
      "kind": "synthetic",
      "values": {
        "nation": "england",
        "price": "500000.00",
        "buyerType": "ftb",
        "nonUkResident": false
      }
    },
    {
      "id": "uk-750k",
      "kind": "synthetic",
      "values": {
        "nation": "england",
        "price": "750000.00",
        "buyerType": "mover",
        "nonUkResident": false
      }
    }
  ],
  "params": {
    "uk2025": {
      "maxPricePence": "10000000000",
      "surchargeThresholdPence": "4000000",
      "sdltFtbLimitPence": "50000000",
      "sdltStd0": [
        {
          "upTo": "125000",
          "rateNum": "0"
        },
        {
          "upTo": "250000",
          "rateNum": "200"
        },
        {
          "upTo": "925000",
          "rateNum": "500"
        },
        {
          "upTo": "1500000",
          "rateNum": "1000"
        },
        {
          "upTo": null,
          "rateNum": "1200"
        }
      ],
      "sdltStd200": [
        {
          "upTo": "125000",
          "rateNum": "200"
        },
        {
          "upTo": "250000",
          "rateNum": "400"
        },
        {
          "upTo": "925000",
          "rateNum": "700"
        },
        {
          "upTo": "1500000",
          "rateNum": "1200"
        },
        {
          "upTo": null,
          "rateNum": "1400"
        }
      ],
      "sdltStd500": [
        {
          "upTo": "125000",
          "rateNum": "500"
        },
        {
          "upTo": "250000",
          "rateNum": "700"
        },
        {
          "upTo": "925000",
          "rateNum": "1000"
        },
        {
          "upTo": "1500000",
          "rateNum": "1500"
        },
        {
          "upTo": null,
          "rateNum": "1700"
        }
      ],
      "sdltStd700": [
        {
          "upTo": "125000",
          "rateNum": "700"
        },
        {
          "upTo": "250000",
          "rateNum": "900"
        },
        {
          "upTo": "925000",
          "rateNum": "1200"
        },
        {
          "upTo": "1500000",
          "rateNum": "1700"
        },
        {
          "upTo": null,
          "rateNum": "1900"
        }
      ],
      "sdltFtb0": [
        {
          "upTo": "300000",
          "rateNum": "0"
        },
        {
          "upTo": "500000",
          "rateNum": "500"
        }
      ],
      "sdltFtb200": [
        {
          "upTo": "300000",
          "rateNum": "200"
        },
        {
          "upTo": "500000",
          "rateNum": "700"
        }
      ],
      "lbttStd": [
        {
          "upTo": "145000",
          "rateNum": "0"
        },
        {
          "upTo": "250000",
          "rateNum": "200"
        },
        {
          "upTo": "325000",
          "rateNum": "500"
        },
        {
          "upTo": "750000",
          "rateNum": "1000"
        },
        {
          "upTo": null,
          "rateNum": "1200"
        }
      ],
      "lbttFtb": [
        {
          "upTo": "175000",
          "rateNum": "0"
        },
        {
          "upTo": "250000",
          "rateNum": "200"
        },
        {
          "upTo": "325000",
          "rateNum": "500"
        },
        {
          "upTo": "750000",
          "rateNum": "1000"
        },
        {
          "upTo": null,
          "rateNum": "1200"
        }
      ],
      "lbttAdsRateBps": "800",
      "lttMain": [
        {
          "upTo": "225000",
          "rateNum": "0"
        },
        {
          "upTo": "400000",
          "rateNum": "600"
        },
        {
          "upTo": "750000",
          "rateNum": "750"
        },
        {
          "upTo": "1500000",
          "rateNum": "1000"
        },
        {
          "upTo": null,
          "rateNum": "1200"
        }
      ],
      "lttHigher": [
        {
          "upTo": "180000",
          "rateNum": "500"
        },
        {
          "upTo": "250000",
          "rateNum": "850"
        },
        {
          "upTo": "400000",
          "rateNum": "1000"
        },
        {
          "upTo": "750000",
          "rateNum": "1250"
        },
        {
          "upTo": "1500000",
          "rateNum": "1500"
        },
        {
          "upTo": null,
          "rateNum": "1700"
        }
      ]
    }
  },
  "nodes": [
    {
      "id": "checkedPrice",
      "op": "round.clamp",
      "args": [
        "$in.price"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxPricePence",
      "errorField": "price"
    },
    {
      "id": "isPricePositive",
      "op": "logic.gt",
      "args": [
        "$n.checkedPrice",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "meetsSurchargeThreshold",
      "op": "logic.gte",
      "args": [
        "$n.checkedPrice",
        "$p.surchargeThresholdPence"
      ]
    },
    {
      "id": "isEngland",
      "op": "logic.eq",
      "args": [
        "$in.nation",
        {
          "literal": "england"
        }
      ]
    },
    {
      "id": "isScotland",
      "op": "logic.eq",
      "args": [
        "$in.nation",
        {
          "literal": "scotland"
        }
      ]
    },
    {
      "id": "isWales",
      "op": "logic.eq",
      "args": [
        "$in.nation",
        {
          "literal": "wales"
        }
      ]
    },
    {
      "id": "isFtb",
      "op": "logic.eq",
      "args": [
        "$in.buyerType",
        {
          "literal": "ftb"
        }
      ]
    },
    {
      "id": "isAdditional",
      "op": "logic.eq",
      "args": [
        "$in.buyerType",
        {
          "literal": "additional"
        }
      ]
    },
    {
      "id": "priceWithinSdltFtb",
      "op": "logic.lte",
      "args": [
        "$n.checkedPrice",
        "$p.sdltFtbLimitPence"
      ]
    },
    {
      "id": "priceAboveSdltFtb",
      "op": "logic.gt",
      "args": [
        "$n.checkedPrice",
        "$p.sdltFtbLimitPence"
      ]
    },
    {
      "id": "priceScaled",
      "op": "math.mul",
      "args": [
        "$n.checkedPrice",
        {
          "int": "10000"
        }
      ]
    },
    {
      "id": "engAdditionalApplied",
      "op": "logic.and",
      "args": [
        "$n.isEngland",
        "$n.isAdditional",
        "$n.meetsSurchargeThreshold"
      ]
    },
    {
      "id": "engNonResApplied",
      "op": "logic.and",
      "args": [
        "$n.isEngland",
        "$in.nonUkResident",
        "$n.meetsSurchargeThreshold"
      ]
    },
    {
      "id": "engFtbApplied",
      "op": "logic.and",
      "args": [
        "$n.isEngland",
        "$n.isFtb",
        "$n.priceWithinSdltFtb"
      ]
    },
    {
      "id": "engFtbCliffExceeded",
      "op": "logic.and",
      "args": [
        "$n.isEngland",
        "$n.isFtb",
        "$n.priceAboveSdltFtb"
      ]
    },
    {
      "id": "scoAdditionalApplied",
      "op": "logic.and",
      "args": [
        "$n.isScotland",
        "$n.isAdditional",
        "$n.meetsSurchargeThreshold"
      ]
    },
    {
      "id": "scoFtbApplied",
      "op": "logic.and",
      "args": [
        "$n.isScotland",
        "$n.isFtb"
      ]
    },
    {
      "id": "walAdditionalApplied",
      "op": "logic.and",
      "args": [
        "$n.isWales",
        "$n.isAdditional",
        "$n.meetsSurchargeThreshold"
      ]
    },
    {
      "id": "notEngland",
      "op": "logic.not",
      "args": [
        "$n.isEngland"
      ]
    },
    {
      "id": "notMeetsThreshold",
      "op": "logic.not",
      "args": [
        "$n.meetsSurchargeThreshold"
      ]
    },
    {
      "id": "engAnySurchargeIntent",
      "op": "logic.or",
      "args": [
        "$n.isAdditional",
        "$in.nonUkResident"
      ]
    },
    {
      "id": "engUnder40kExempt",
      "op": "logic.and",
      "args": [
        "$n.isEngland",
        "$n.engAnySurchargeIntent",
        "$n.isPricePositive",
        "$n.notMeetsThreshold"
      ]
    },
    {
      "id": "otherUnder40kExempt",
      "op": "logic.and",
      "args": [
        "$n.notEngland",
        "$n.isAdditional",
        "$n.isPricePositive",
        "$n.notMeetsThreshold"
      ]
    },
    {
      "id": "under40kExempt",
      "op": "logic.or",
      "args": [
        "$n.engUnder40kExempt",
        "$n.otherUnder40kExempt"
      ]
    },
    {
      "id": "walesNoFtb",
      "op": "logic.and",
      "args": [
        "$n.isWales",
        "$n.isFtb"
      ]
    },
    {
      "id": "nonResEnglandOnly",
      "op": "logic.and",
      "args": [
        "$n.notEngland",
        "$in.nonUkResident"
      ]
    },
    {
      "id": "anyAddOrWal",
      "op": "logic.or",
      "args": [
        "$n.engAdditionalApplied",
        "$n.scoAdditionalApplied",
        "$n.walAdditionalApplied"
      ]
    },
    {
      "id": "additionalApplied",
      "op": "logic.or",
      "args": [
        "$n.anyAddOrWal"
      ]
    },
    {
      "id": "nonResidentApplied",
      "op": "logic.or",
      "args": [
        "$n.engNonResApplied"
      ]
    },
    {
      "id": "ftbApplied",
      "op": "logic.or",
      "args": [
        "$n.engFtbApplied",
        "$n.scoFtbApplied"
      ]
    },
    {
      "id": "replacementRefundEligible",
      "op": "logic.or",
      "args": [
        "$n.anyAddOrWal"
      ]
    },
    {
      "id": "sdltStd0Tier",
      "op": "tier.progressive",
      "args": [
        "$n.priceScaled",
        "$p.sdltStd0"
      ],
      "rateDenominator": 10000,
      "thresholdScale": {
        "int": "1000000"
      },
      "roundAt": "total",
      "rounding": "FLOOR"
    },
    {
      "id": "sdltStd200Tier",
      "op": "tier.progressive",
      "args": [
        "$n.priceScaled",
        "$p.sdltStd200"
      ],
      "rateDenominator": 10000,
      "thresholdScale": {
        "int": "1000000"
      },
      "roundAt": "total",
      "rounding": "FLOOR"
    },
    {
      "id": "sdltStd500Tier",
      "op": "tier.progressive",
      "args": [
        "$n.priceScaled",
        "$p.sdltStd500"
      ],
      "rateDenominator": 10000,
      "thresholdScale": {
        "int": "1000000"
      },
      "roundAt": "total",
      "rounding": "FLOOR"
    },
    {
      "id": "sdltStd700Tier",
      "op": "tier.progressive",
      "args": [
        "$n.priceScaled",
        "$p.sdltStd700"
      ],
      "rateDenominator": 10000,
      "thresholdScale": {
        "int": "1000000"
      },
      "roundAt": "total",
      "rounding": "FLOOR"
    },
    {
      "id": "sdltFtb0Tier",
      "op": "tier.progressive",
      "args": [
        "$n.priceScaled",
        "$p.sdltFtb0"
      ],
      "rateDenominator": 10000,
      "thresholdScale": {
        "int": "1000000"
      },
      "roundAt": "total",
      "rounding": "FLOOR"
    },
    {
      "id": "sdltFtb200Tier",
      "op": "tier.progressive",
      "args": [
        "$n.priceScaled",
        "$p.sdltFtb200"
      ],
      "rateDenominator": 10000,
      "thresholdScale": {
        "int": "1000000"
      },
      "roundAt": "total",
      "rounding": "FLOOR"
    },
    {
      "id": "engStdWithAdd",
      "op": "logic.if",
      "args": [
        "$n.engNonResApplied",
        "$n.sdltStd700Tier",
        "$n.sdltStd500Tier"
      ]
    },
    {
      "id": "engStdNoAdd",
      "op": "logic.if",
      "args": [
        "$n.engNonResApplied",
        "$n.sdltStd200Tier",
        "$n.sdltStd0Tier"
      ]
    },
    {
      "id": "engStdTier",
      "op": "logic.if",
      "args": [
        "$n.engAdditionalApplied",
        "$n.engStdWithAdd",
        "$n.engStdNoAdd"
      ]
    },
    {
      "id": "engFtbTier",
      "op": "logic.if",
      "args": [
        "$n.engNonResApplied",
        "$n.sdltFtb200Tier",
        "$n.sdltFtb0Tier"
      ]
    },
    {
      "id": "engActiveScaled",
      "op": "logic.if",
      "args": [
        "$n.engFtbApplied",
        "$n.engFtbTier",
        "$n.engStdTier"
      ]
    },
    {
      "id": "engActiveMarginal",
      "op": "logic.if",
      "args": [
        "$n.engFtbApplied",
        "$n.engFtbTier.marginalRateNum",
        "$n.engStdTier.marginalRateNum"
      ]
    },
    {
      "id": "engActiveBreakdown",
      "op": "logic.if",
      "args": [
        "$n.engFtbApplied",
        "$n.engFtbTier.breakdown",
        "$n.engStdTier.breakdown"
      ]
    },
    {
      "id": "engTotalGbp",
      "op": "math.divRound",
      "args": [
        "$n.engActiveScaled",
        {
          "int": "1000000"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "engTotalPence",
      "op": "math.mul",
      "args": [
        "$n.engTotalGbp",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "engStdNoAddGbp",
      "op": "math.divRound",
      "args": [
        "$n.engStdNoAdd",
        {
          "int": "1000000"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "engRawSavingGbp",
      "op": "math.sub",
      "args": [
        "$n.engStdNoAddGbp",
        "$n.engTotalGbp"
      ]
    },
    {
      "id": "engPosSavingGbp",
      "op": "math.max",
      "args": [
        "$n.engRawSavingGbp",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "engSavingActive",
      "op": "logic.and",
      "args": [
        "$n.engFtbApplied",
        "$n.isPricePositive"
      ]
    },
    {
      "id": "engFtbSavingPence",
      "op": "logic.if",
      "args": [
        "$n.engSavingActive",
        {
          "int": "1"
        },
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "engFtbSavingPenceVal",
      "op": "math.mul",
      "args": [
        "$n.engPosSavingGbp",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "engFtbSavingFinal",
      "op": "math.mul",
      "args": [
        "$n.engFtbSavingPence",
        "$n.engFtbSavingPenceVal"
      ]
    },
    {
      "id": "lbttStdTier",
      "op": "tier.progressive",
      "args": [
        "$n.priceScaled",
        "$p.lbttStd"
      ],
      "rateDenominator": 10000,
      "thresholdScale": {
        "int": "1000000"
      },
      "roundAt": "total",
      "rounding": "FLOOR"
    },
    {
      "id": "lbttFtbTier",
      "op": "tier.progressive",
      "args": [
        "$n.priceScaled",
        "$p.lbttFtb"
      ],
      "rateDenominator": 10000,
      "thresholdScale": {
        "int": "1000000"
      },
      "roundAt": "total",
      "rounding": "FLOOR"
    },
    {
      "id": "scoBaseScaled",
      "op": "logic.if",
      "args": [
        "$n.scoFtbApplied",
        "$n.lbttFtbTier",
        "$n.lbttStdTier"
      ]
    },
    {
      "id": "scoBaseMarginal",
      "op": "logic.if",
      "args": [
        "$n.scoFtbApplied",
        "$n.lbttFtbTier.marginalRateNum",
        "$n.lbttStdTier.marginalRateNum"
      ]
    },
    {
      "id": "scoBreakdown",
      "op": "logic.if",
      "args": [
        "$n.scoFtbApplied",
        "$n.lbttFtbTier.breakdown",
        "$n.lbttStdTier.breakdown"
      ]
    },
    {
      "id": "scoAdsScaledFull",
      "op": "math.mul",
      "args": [
        "$n.checkedPrice",
        "$p.lbttAdsRateBps"
      ]
    },
    {
      "id": "scoAdsScaled",
      "op": "logic.if",
      "args": [
        "$n.scoAdditionalApplied",
        "$n.scoAdsScaledFull",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "scoAdsPence",
      "op": "math.divRound",
      "args": [
        "$n.scoAdsScaled",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "scoTotalScaled",
      "op": "math.add",
      "args": [
        "$n.scoBaseScaled",
        "$n.scoAdsScaled"
      ]
    },
    {
      "id": "scoTotalGbp",
      "op": "math.divRound",
      "args": [
        "$n.scoTotalScaled",
        {
          "int": "1000000"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "scoTotalPence",
      "op": "math.mul",
      "args": [
        "$n.scoTotalGbp",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "scoMarginalWithAds",
      "op": "math.add",
      "args": [
        "$n.scoBaseMarginal",
        "$p.lbttAdsRateBps"
      ]
    },
    {
      "id": "scoActiveMarginal",
      "op": "logic.if",
      "args": [
        "$n.scoAdditionalApplied",
        "$n.scoMarginalWithAds",
        "$n.scoBaseMarginal"
      ]
    },
    {
      "id": "scoStdBaseGbp",
      "op": "math.divRound",
      "args": [
        "$n.lbttStdTier",
        {
          "int": "1000000"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "scoFtbBaseGbp",
      "op": "math.divRound",
      "args": [
        "$n.lbttFtbTier",
        {
          "int": "1000000"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "scoRawSavingGbp",
      "op": "math.sub",
      "args": [
        "$n.scoStdBaseGbp",
        "$n.scoFtbBaseGbp"
      ]
    },
    {
      "id": "scoPosSavingGbp",
      "op": "math.max",
      "args": [
        "$n.scoRawSavingGbp",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "scoSavingActive",
      "op": "logic.and",
      "args": [
        "$n.scoFtbApplied",
        "$n.isPricePositive"
      ]
    },
    {
      "id": "scoSavingFlag",
      "op": "logic.if",
      "args": [
        "$n.scoSavingActive",
        {
          "int": "1"
        },
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "scoFtbSavingVal",
      "op": "math.mul",
      "args": [
        "$n.scoPosSavingGbp",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "scoFtbSavingFinal",
      "op": "math.mul",
      "args": [
        "$n.scoSavingFlag",
        "$n.scoFtbSavingVal"
      ]
    },
    {
      "id": "lttMainTier",
      "op": "tier.progressive",
      "args": [
        "$n.priceScaled",
        "$p.lttMain"
      ],
      "rateDenominator": 10000,
      "thresholdScale": {
        "int": "1000000"
      },
      "roundAt": "total",
      "rounding": "HALF_UP"
    },
    {
      "id": "lttHigherTier",
      "op": "tier.progressive",
      "args": [
        "$n.priceScaled",
        "$p.lttHigher"
      ],
      "rateDenominator": 10000,
      "thresholdScale": {
        "int": "1000000"
      },
      "roundAt": "total",
      "rounding": "HALF_UP"
    },
    {
      "id": "walActiveScaled",
      "op": "logic.if",
      "args": [
        "$n.walAdditionalApplied",
        "$n.lttHigherTier",
        "$n.lttMainTier"
      ]
    },
    {
      "id": "walActiveMarginal",
      "op": "logic.if",
      "args": [
        "$n.walAdditionalApplied",
        "$n.lttHigherTier.marginalRateNum",
        "$n.lttMainTier.marginalRateNum"
      ]
    },
    {
      "id": "walBreakdown",
      "op": "logic.if",
      "args": [
        "$n.walAdditionalApplied",
        "$n.lttHigherTier.breakdown",
        "$n.lttMainTier.breakdown"
      ]
    },
    {
      "id": "walTotalPence",
      "op": "math.divRound",
      "args": [
        "$n.walActiveScaled",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "walTotalGbp",
      "op": "math.divRound",
      "args": [
        "$n.walTotalPence",
        {
          "int": "100"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "nonEngTotalPence",
      "op": "logic.if",
      "args": [
        "$n.isScotland",
        "$n.scoTotalPence",
        "$n.walTotalPence"
      ]
    },
    {
      "id": "totalTaxPence",
      "op": "logic.if",
      "args": [
        "$n.isEngland",
        "$n.engTotalPence",
        "$n.nonEngTotalPence"
      ]
    },
    {
      "id": "nonEngTotalGbp",
      "op": "logic.if",
      "args": [
        "$n.isScotland",
        "$n.scoTotalGbp",
        "$n.walTotalGbp"
      ]
    },
    {
      "id": "totalTaxGbp",
      "op": "logic.if",
      "args": [
        "$n.isEngland",
        "$n.engTotalGbp",
        "$n.nonEngTotalGbp"
      ]
    },
    {
      "id": "nonEngRawTotalScaled",
      "op": "logic.if",
      "args": [
        "$n.isScotland",
        "$n.scoTotalScaled",
        "$n.walActiveScaled"
      ]
    },
    {
      "id": "rawTotalScaled",
      "op": "logic.if",
      "args": [
        "$n.isEngland",
        "$n.engActiveScaled",
        "$n.nonEngRawTotalScaled"
      ]
    },
    {
      "id": "rawTotalPence",
      "op": "math.divRound",
      "args": [
        "$n.rawTotalScaled",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "nonEngFtbSaving",
      "op": "logic.if",
      "args": [
        "$n.isScotland",
        "$n.scoFtbSavingFinal",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ftbSavingPence",
      "op": "logic.if",
      "args": [
        "$n.isEngland",
        "$n.engFtbSavingFinal",
        "$n.nonEngFtbSaving"
      ]
    },
    {
      "id": "nonEngMarginal",
      "op": "logic.if",
      "args": [
        "$n.isScotland",
        "$n.scoActiveMarginal",
        "$n.walActiveMarginal"
      ]
    },
    {
      "id": "rawMarginalBps",
      "op": "logic.if",
      "args": [
        "$n.isEngland",
        "$n.engActiveMarginal",
        "$n.nonEngMarginal"
      ]
    },
    {
      "id": "marginalRateBps",
      "op": "logic.if",
      "args": [
        "$n.isPricePositive",
        "$n.rawMarginalBps",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "totalCostPence",
      "op": "math.add",
      "args": [
        "$n.checkedPrice",
        "$n.totalTaxPence"
      ]
    },
    {
      "id": "safePriceDenom",
      "op": "logic.if",
      "args": [
        "$n.isPricePositive",
        "$n.checkedPrice",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "rawEffRateBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalTaxPence",
        {
          "int": "10000"
        },
        "$n.safePriceDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "effectiveRateBps",
      "op": "logic.if",
      "args": [
        "$n.isPricePositive",
        "$n.rawEffRateBps",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nonEngBreakdown",
      "op": "logic.if",
      "args": [
        "$n.isScotland",
        "$n.scoBreakdown",
        "$n.walBreakdown"
      ]
    },
    {
      "id": "activeBreakdown",
      "op": "logic.if",
      "args": [
        "$n.isEngland",
        "$n.engActiveBreakdown",
        "$n.nonEngBreakdown"
      ]
    }
  ],
  "outputs": [
    {
      "id": "checkedPrice",
      "ref": "$n.checkedPrice",
      "type": "money"
    },
    {
      "id": "totalTaxPence",
      "ref": "$n.totalTaxPence",
      "type": "money"
    },
    {
      "id": "totalTaxGbp",
      "ref": "$n.totalTaxGbp",
      "type": "integer",
      "unit": "GBP"
    },
    {
      "id": "rawTotalPence",
      "ref": "$n.rawTotalPence",
      "type": "money"
    },
    {
      "id": "totalCostPence",
      "ref": "$n.totalCostPence",
      "type": "money"
    },
    {
      "id": "ftbSavingPence",
      "ref": "$n.ftbSavingPence",
      "type": "money"
    },
    {
      "id": "scoAdsPence",
      "ref": "$n.scoAdsPence",
      "type": "money"
    },
    {
      "id": "effectiveRateBps",
      "ref": "$n.effectiveRateBps",
      "type": "integer",
      "unit": "bps"
    },
    {
      "id": "marginalRateBps",
      "ref": "$n.marginalRateBps",
      "type": "integer",
      "unit": "bps"
    },
    {
      "id": "ftbApplied",
      "ref": "$n.ftbApplied",
      "type": "boolean"
    },
    {
      "id": "ftbCliffExceeded",
      "ref": "$n.engFtbCliffExceeded",
      "type": "boolean"
    },
    {
      "id": "additionalApplied",
      "ref": "$n.additionalApplied",
      "type": "boolean"
    },
    {
      "id": "nonResidentApplied",
      "ref": "$n.nonResidentApplied",
      "type": "boolean"
    },
    {
      "id": "under40kExempt",
      "ref": "$n.under40kExempt",
      "type": "boolean"
    },
    {
      "id": "walesNoFtb",
      "ref": "$n.walesNoFtb",
      "type": "boolean"
    },
    {
      "id": "nonResEnglandOnly",
      "ref": "$n.nonResEnglandOnly",
      "type": "boolean"
    },
    {
      "id": "replacementRefundEligible",
      "ref": "$n.replacementRefundEligible",
      "type": "boolean"
    },
    {
      "id": "activeBreakdown",
      "ref": "$n.activeBreakdown",
      "type": "breakdown"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "totalTaxPence",
          "effectiveRateBps",
          "marginalRateBps",
          "totalCostPence"
        ]
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "SDLT-SPOT-1-STD-250K",
      "SDLT-SPOT-2-STD-400K",
      "SDLT-SPOT-3-FTB-400K",
      "SDLT-SPOT-4-FTB-550K",
      "SDLT-SPOT-5-ADD-300K",
      "SDLT-FTB-CLIFF-500001",
      "SDLT-ADD-NONRES-350K",
      "LBTT-ADD-350K",
      "LTT-PENNY-225001",
      "LTT-ADD-350K",
      "SDLT-FLOAT-10M-NONRES",
      "SDLT-FLOAT-10M-ADD",
      "LTT-FLOAT-707077-HALFUP",
      "LTT-FLOAT-1217234-90-ADD"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": false,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
