'use strict';

(function (root) {
  const MAX_PRICE = 100000000;
  const SURCHARGE_THRESHOLD = 40000;
  const SDLT_FTB_LIMIT = 500000;

  const SDLT_STANDARD = [
    [0, 125000, 0],
    [125000, 250000, 0.02],
    [250000, 925000, 0.05],
    [925000, 1500000, 0.10],
    [1500000, Infinity, 0.12]
  ];

  const SDLT_FTB = [
    [0, 300000, 0],
    [300000, 500000, 0.05]
  ];

  const LBTT_STANDARD = [
    [0, 145000, 0],
    [145000, 250000, 0.02],
    [250000, 325000, 0.05],
    [325000, 750000, 0.10],
    [750000, Infinity, 0.12]
  ];

  const LBTT_FTB = [
    [0, 175000, 0],
    [175000, 250000, 0.02],
    [250000, 325000, 0.05],
    [325000, 750000, 0.10],
    [750000, Infinity, 0.12]
  ];

  const LTT_MAIN = [
    [0, 225000, 0],
    [225000, 400000, 0.06],
    [400000, 750000, 0.075],
    [750000, 1500000, 0.10],
    [1500000, Infinity, 0.12]
  ];

  const LTT_HIGHER = [
    [0, 180000, 0.05],
    [180000, 250000, 0.085],
    [250000, 400000, 0.10],
    [400000, 750000, 0.125],
    [750000, 1500000, 0.15],
    [1500000, Infinity, 0.17]
  ];

  const REGIME_META = {
    england: {
      id: 'england',
      label: 'England & Northern Ireland',
      shortLabel: 'England & NI',
      taxName: 'SDLT',
      taxFullName: 'Stamp Duty Land Tax',
      authority: 'HMRC',
      effectiveNote: 'Rates from 1 April 2025',
      roundDownPound: true
    },
    scotland: {
      id: 'scotland',
      label: 'Scotland',
      shortLabel: 'Scotland',
      taxName: 'LBTT',
      taxFullName: 'Land and Buildings Transaction Tax',
      authority: 'Revenue Scotland',
      effectiveNote: '2025/26 rates (8% ADS from 5 Dec 2024)',
      roundDownPound: true
    },
    wales: {
      id: 'wales',
      label: 'Wales',
      shortLabel: 'Wales',
      taxName: 'LTT',
      taxFullName: 'Land Transaction Tax',
      authority: 'Welsh Revenue Authority',
      effectiveNote: '2025/26 rates (higher rates from 11 Dec 2024)',
      roundDownPound: false
    }
  };

  function normalisePrice(value) {
    const num = Number(value);
    if (!Number.isFinite(num) || num <= 0) return 0;
    const clamped = Math.min(num, MAX_PRICE);
    return Math.round(clamped * 100) / 100;
  }

  function sliceBands(price, bands, extraRate = 0) {
    const rows = [];
    let rawTotal = 0;
    let marginalRate = 0;
    for (const [from, to, baseRate] of bands) {
      const rate = baseRate + extraRate;
      const taxable = price > from ? Math.max(0, Math.min(price, to) - from) : 0;
      const tax = taxable * rate;
      rawTotal += tax;
      if (price > from && price <= to) {
        marginalRate = rate;
      } else if (price > from && to === Infinity) {
        marginalRate = rate;
      }
      rows.push({
        from,
        to,
        baseRate,
        extraRate,
        rate,
        taxable,
        tax,
        kind: 'band'
      });
    }
    if (price === 0 && rows.length > 0) {
      marginalRate = rows[0].rate;
    }
    return { rows, rawTotal, marginalRate };
  }

  function roundPenny(amount) {
    return Math.round(amount * 100) / 100;
  }

  function calculateStampDuty(input = {}) {
    const nation = Object.hasOwn(REGIME_META, input.nation) ? input.nation : 'england';
    const buyerType = ['mover', 'ftb', 'additional'].includes(input.buyerType) ? input.buyerType : 'mover';
    const nonUkResident = Boolean(input.nonUkResident);
    const price = normalisePrice(input.price);
    const meta = REGIME_META[nation];
    const meetsSurchargeThreshold = price >= SURCHARGE_THRESHOLD;
    const notes = [];

    let rows = [];
    let rawTotal = 0;
    let marginalRate = 0;
    let ftbApplied = false;
    let ftbSaving = 0;
    let additionalApplied = false;
    let nonResidentApplied = false;

    if (nation === 'england') {
      const isAdditional = buyerType === 'additional';
      const isFtb = buyerType === 'ftb';

      if (isFtb && price > SDLT_FTB_LIMIT) {
        notes.push('ftb_cliff_exceeded');
      }

      if ((isAdditional || nonUkResident) && price > 0 && !meetsSurchargeThreshold) {
        notes.push('under_40k_surcharge_exempt');
      }

      additionalApplied = isAdditional && meetsSurchargeThreshold;
      nonResidentApplied = nonUkResident && meetsSurchargeThreshold;

      const useFtbBands = isFtb && price <= SDLT_FTB_LIMIT;
      ftbApplied = useFtbBands;

      const baseBands = useFtbBands ? SDLT_FTB : SDLT_STANDARD;
      const extraRate = (additionalApplied ? 0.05 : 0) + (nonResidentApplied ? 0.02 : 0);
      const calc = sliceBands(price, baseBands, extraRate);
      rows = calc.rows;
      rawTotal = calc.rawTotal;
      marginalRate = calc.marginalRate;

      if (useFtbBands && price > 0) {
        const standardCalc = sliceBands(price, SDLT_STANDARD, nonResidentApplied ? 0.02 : 0);
        ftbSaving = Math.max(0, Math.floor(standardCalc.rawTotal) - Math.floor(rawTotal));
      }
      if (isAdditional && meetsSurchargeThreshold) {
        notes.push('replacement_refund_36m');
      }
    } else if (nation === 'scotland') {
      const isAdditional = buyerType === 'additional';
      const isFtb = buyerType === 'ftb';

      if (nonUkResident) {
        notes.push('non_resident_england_only');
      }
      if (isAdditional && price > 0 && !meetsSurchargeThreshold) {
        notes.push('under_40k_surcharge_exempt');
      }

      additionalApplied = isAdditional && meetsSurchargeThreshold;
      ftbApplied = isFtb;

      const baseBands = isFtb ? LBTT_FTB : LBTT_STANDARD;
      const calc = sliceBands(price, baseBands, 0);
      rows = calc.rows;
      rawTotal = calc.rawTotal;
      marginalRate = calc.marginalRate;

      if (additionalApplied) {
        const adsTax = price * 0.08;
        rawTotal += adsTax;
        marginalRate += 0.08;
        rows.push({
          from: 0,
          to: price,
          baseRate: 0.08,
          extraRate: 0,
          rate: 0.08,
          taxable: price,
          tax: adsTax,
          kind: 'ads'
        });
        notes.push('replacement_refund_36m');
      }

      if (isFtb && price > 0) {
        const standardCalc = sliceBands(price, LBTT_STANDARD, 0);
        ftbSaving = Math.max(0, Math.floor(standardCalc.rawTotal) - Math.floor(rawTotal));
      }
    } else {
      const isAdditional = buyerType === 'additional';
      const isFtb = buyerType === 'ftb';

      if (isFtb) {
        notes.push('wales_no_ftb');
      }
      if (nonUkResident) {
        notes.push('non_resident_england_only');
      }
      if (isAdditional && price > 0 && !meetsSurchargeThreshold) {
        notes.push('under_40k_surcharge_exempt');
      }

      additionalApplied = isAdditional && meetsSurchargeThreshold;
      const baseBands = additionalApplied ? LTT_HIGHER : LTT_MAIN;
      const calc = sliceBands(price, baseBands, 0);
      rows = calc.rows;
      rawTotal = calc.rawTotal;
      marginalRate = calc.marginalRate;

      if (additionalApplied) {
        notes.push('replacement_refund_36m');
      }
    }

    const totalTax = meta.roundDownPound ? Math.floor(rawTotal) : roundPenny(rawTotal);
    const effectiveRate = price > 0 ? (totalTax / price) * 100 : 0;
    const totalCost = roundPenny(price + totalTax);

    return {
      nation,
      meta,
      price,
      buyerType,
      nonUkResident,
      ftbApplied,
      ftbSaving,
      additionalApplied,
      nonResidentApplied,
      rows,
      rawTotal: roundPenny(rawTotal),
      totalTax,
      effectiveRate,
      marginalRate: price > 0 ? marginalRate * 100 : 0,
      totalCost,
      notes
    };
  }

  const api = {
    MAX_PRICE,
    SURCHARGE_THRESHOLD,
    SDLT_FTB_LIMIT,
    REGIME_META,
    calculateStampDuty
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.UKStampDuty = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
