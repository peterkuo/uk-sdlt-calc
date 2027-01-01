'use strict';

// Single-source-of-truth adapter delegating all UK residential property tax rules
// (England & NI SDLT, Scotland LBTT, Wales LTT) to calculator-kit + calc-descriptor.js.
(function (root) {
  const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
  const CK = isNodeCjs
    ? require('./calc-kit.js')
    : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
  const DESCRIPTOR = isNodeCjs
    ? require('./calc-descriptor.js')
    : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

  if (!CK || !DESCRIPTOR) {
    throw new Error('CalculatorKit and CalculatorDescriptor must be loaded before tax-engine.js');
  }

  const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
  const PARAMS = DESCRIPTOR.params.uk2025;
  const MAX_PRICE = Number(BigInt(PARAMS.maxPricePence) / 100n);
  const SURCHARGE_THRESHOLD = Number(BigInt(PARAMS.surchargeThresholdPence) / 100n);
  const SDLT_FTB_LIMIT = Number(BigInt(PARAMS.sdltFtbLimitPence) / 100n);

  // Annual statutory review checkpoint (not a sunset; R130/R196).
  const LAW_META = Object.freeze({
    region: DESCRIPTOR.LAW_META.region,
    jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
    taxYear: DESCRIPTOR.LAW_META.taxYear,
    effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
    effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
    reviewDue: DESCRIPTOR.LAW_META.reviewDue,
    authority: DESCRIPTOR.LAW_META.authority,
    officialUrl: DESCRIPTOR.LAW_META.officialUrl
  });

  function isLawReviewDue(now = new Date()) {
    const dt = now instanceof Date ? now : new Date(now);
    const day = dt.getFullYear() * 10000 + (dt.getMonth() + 1) * 100 + dt.getDate();
    return day >= Number(LAW_META.reviewDue.replaceAll('-', ''));
  }

  const REGIME_META = Object.freeze({
    england: Object.freeze({
      id: 'england',
      label: 'England & Northern Ireland',
      shortLabel: 'England & NI',
      taxName: 'SDLT',
      taxFullName: 'Stamp Duty Land Tax',
      authority: 'HMRC',
      effectiveNote: 'Rates from 1 April 2025 · Rounded down to £1',
      roundDownPound: true
    }),
    scotland: Object.freeze({
      id: 'scotland',
      label: 'Scotland',
      shortLabel: 'Scotland',
      taxName: 'LBTT',
      taxFullName: 'Land and Buildings Transaction Tax',
      authority: 'Revenue Scotland',
      effectiveNote: '2025/26 (8% ADS from 5 Dec 2024) · Rounded down to £1',
      roundDownPound: true
    }),
    wales: Object.freeze({
      id: 'wales',
      label: 'Wales',
      shortLabel: 'Wales',
      taxName: 'LTT',
      taxFullName: 'Land Transaction Tax',
      authority: 'Welsh Revenue Authority',
      effectiveNote: '2025/26 (higher rates from 11 Dec 2024) · Exact to the penny',
      roundDownPound: false
    })
  });

  function normaliseRawPriceString(raw) {
    if (raw === undefined || raw === null) return '';
    if (typeof raw === 'number') {
      if (!Number.isFinite(raw)) return '__INVALID__';
      // Avoid scientific notation for integers / penny amounts
      return Number.isInteger(raw) ? String(raw) : raw.toFixed(2).replace(/\.?0+$/, '');
    }
    if (typeof raw === 'bigint') return raw.toString();
    return String(raw);
  }

  // Strict UK GBP parser: never strips negative signs, stray letters, or excess decimals.
  function parsePriceStrict(raw) {
    const str = normaliseRawPriceString(raw);
    const parsed = CK.parseStrictInputNumber(str, {
      digits: 2,
      decimal: '.',
      group: ',',
      allowGrouping: true,
      signed: false,
      min: 0n,
      max: BigInt(PARAMS.maxPricePence)
    });
    if (parsed.status !== 'ok') {
      return { ok: false, status: parsed.status, reason: parsed.reason || parsed.status, value: null, pence: null };
    }
    const pence = parsed.value;
    return {
      ok: true,
      status: 'ok',
      reason: null,
      pence,
      value: Number(pence) / 100
    };
  }

  function evaluateStrictRaw(input = {}, options = {}) {
    const now = options.now instanceof Date ? options.now : new Date();
    const nation = Object.hasOwn(REGIME_META, input.nation) ? input.nation : 'england';
    const buyerType = ['mover', 'ftb', 'additional'].includes(input.buyerType) ? input.buyerType : 'mover';
    const nonUkResident = Boolean(input.nonUkResident);
    const priceCheck = parsePriceStrict(input.price);
    const evalDate = options.evaluationDate || DESCRIPTOR.LAW_META.effectiveFrom;

    if (!priceCheck.ok) {
      return {
        ok: false,
        status: priceCheck.status,
        errorField: 'price',
        reason: priceCheck.reason,
        nation,
        buyerType,
        nonUkResident,
        meta: REGIME_META[nation],
        reviewDue: isLawReviewDue(now),
        snapshot: null
      };
    }

    const evalRes = kitEngine.evaluate({
      nation,
      price: CK.formatMinorToDecimalString(priceCheck.pence, 2, '.'),
      buyerType,
      nonUkResident
    }, { evaluationDate: evalDate, now });

    if (!evalRes.actionsAllowed || !evalRes.snapshot) {
      return {
        ok: false,
        status: evalRes.status,
        errorField: evalRes.errorField || 'price',
        reason: evalRes.reason || 'invalid-calculation',
        nation,
        buyerType,
        nonUkResident,
        meta: REGIME_META[nation],
        reviewDue: isLawReviewDue(now),
        snapshot: null
      };
    }

    const out = evalRes.snapshot.outputs;
    const meta = REGIME_META[nation];
    const extraBps = nation === 'england'
      ? (out.additionalApplied ? 500 : 0) + (out.nonResidentApplied ? 200 : 0)
      : 0;
    const extraRate = extraBps / 10000;

    // Project exact BigInt tier breakdown (pence * 10,000 internal scale) to GBP display rows.
    const rows = (out.activeBreakdown || []).map(entry => {
      const from = Number(entry.from);
      const to = entry.upTo === null ? Infinity : Number(entry.upTo);
      const rateBps = Number(entry.rateNum);
      const rate = rateBps / 10000;
      const baseRate = Math.max(0, rateBps - extraBps) / 10000;
      const taxable = Number(entry.taxable) / 1000000;
      const tax = entry.unroundedNum !== undefined
        ? Number(entry.unroundedNum) / 10000000000
        : Number(entry.charge) / 1000000;
      return { from, to, baseRate, extraRate, rate, taxable, tax, kind: 'band' };
    });

    if (nation === 'scotland' && out.additionalApplied) {
      const priceGbp = Number(out.checkedPrice) / 100;
      rows.push({
        from: 0,
        to: priceGbp,
        baseRate: 0.08,
        extraRate: 0,
        rate: 0.08,
        taxable: priceGbp,
        tax: Number(out.scoAdsPence) / 100,
        kind: 'ads'
      });
    }

    const notes = [];
    if (out.ftbCliffExceeded) notes.push('ftb_cliff_exceeded');
    if (out.walesNoFtb) notes.push('wales_no_ftb');
    if (out.under40kExempt) notes.push('under_40k_surcharge_exempt');
    if (out.nonResEnglandOnly) notes.push('non_resident_england_only');
    if (out.replacementRefundEligible) notes.push('replacement_refund_36m');

    const price = Number(out.checkedPrice) / 100;
    const totalTax = Number(out.totalTaxPence) / 100;
    const rawTotal = Number(out.rawTotalPence) / 100;
    const totalCost = Number(out.totalCostPence) / 100;
    const ftbSaving = Number(out.ftbSavingPence) / 100;
    const effectiveRate = price > 0 ? (totalTax / price) * 100 : 0;
    const marginalRate = Number(out.marginalRateBps) / 100;

    return {
      ok: true,
      status: 'ok',
      errorField: null,
      reason: null,
      nation,
      meta,
      price,
      buyerType,
      nonUkResident,
      ftbApplied: Boolean(out.ftbApplied),
      ftbSaving,
      additionalApplied: Boolean(out.additionalApplied),
      nonResidentApplied: Boolean(out.nonResidentApplied),
      rows,
      rawTotal,
      totalTax,
      effectiveRate,
      marginalRate,
      totalCost,
      notes,
      reviewDue: isLawReviewDue(now),
      snapshot: evalRes.snapshot
    };
  }

  // Legacy-compatible entry point (returns strict error object when price is invalid/negative).
  function calculateStampDuty(input = {}, options = {}) {
    return evaluateStrictRaw(input, options);
  }

  const api = {
    LAW_META,
    isLawReviewDue,
    MAX_PRICE,
    SURCHARGE_THRESHOLD,
    SDLT_FTB_LIMIT,
    REGIME_META,
    parsePriceStrict,
    evaluateStrictRaw,
    calculateStampDuty
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.UKStampDuty = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
