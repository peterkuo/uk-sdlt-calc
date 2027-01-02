'use strict';

const el = id => document.getElementById(id);
const STORAGE_KEY = 'uk-sdlt-calc.state.v1';
const DEFAULTS = Object.freeze({
  nation: 'england',
  price: 350000,
  buyerType: 'mover',
  nonUkResident: false
});

const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const toastUndo = el('toastUndo');
const priceInput = el('priceInput');
const priceBox = el('priceBox');
const priceErrorEl = el('priceError');
const errorBanner = el('errorBanner');
const lawReviewBanner = el('lawReviewBanner');

let toastTimer = 0;
let undoSnapshot = null;
let state = { ...DEFAULTS };
let activePriceError = null; // null | 'empty' | 'negative' | 'invalid' | 'range'

function showErrorRecovery() {
  if (errorBanner) errorBanner.hidden = false;
}

window.addEventListener('error', showErrorRecovery);
window.addEventListener('unhandledrejection', showErrorRecovery);

function hideToast() {
  clearTimeout(toastTimer);
  toast.classList.remove('show');
  toastUndo.hidden = true;
  undoSnapshot = null;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
}

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 2000;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.undoState) {
    undoSnapshot = { ...options.undoState };
    toastUndo.hidden = false;
  } else {
    undoSnapshot = null;
    toastUndo.hidden = true;
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(hideToast, durationMs);
}

toastUndo.onclick = () => {
  if (!undoSnapshot) return;
  const restored = { ...undoSnapshot };
  hideToast();
  activePriceError = null;
  applyState(restored, { syncInput: true, save: true });
  showToast(messages.en.undoneToast);
};

function formatGBP(amount, forceDecimals = false) {
  const num = Number(amount) || 0;
  const hasPence = forceDecimals || Math.abs(num - Math.round(num)) > 0.001;
  return '£' + num.toLocaleString('en-GB', {
    minimumFractionDigits: hasPence ? 2 : 0,
    maximumFractionDigits: hasPence ? 2 : 0
  });
}

function formatInputPrice(num) {
  if (!Number.isFinite(num) || num < 0) return '';
  if (num === 0) return '0';
  const hasPence = Math.abs(num - Math.round(num)) > 0.001;
  return num.toLocaleString('en-GB', {
    minimumFractionDigits: 0,
    maximumFractionDigits: hasPence ? 2 : 0
  });
}

function formatRate(rateFraction) {
  const pct = rateFraction * 100;
  return Math.abs(pct - Math.round(pct)) < 0.001
    ? `${Math.round(pct)}%`
    : `${pct.toFixed(1)}%`;
}

function classifyPriceError(parsed) {
  if (parsed.ok) return null;
  if (parsed.status === 'missing' || parsed.reason === 'empty') return 'empty';
  if (parsed.reason === 'negative-not-allowed' || parsed.reason === 'bare-sign') return 'negative';
  if (parsed.status === 'outOfRange' || parsed.reason === 'above-max' || parsed.reason === 'below-min') return 'range';
  if (parsed.reason === 'forbidden-symbol' && /[－−-]/.test(String(priceInput?.value || ''))) return 'negative';
  return 'invalid';
}

function priceErrorMessage(code) {
  const t = messages.en;
  if (code === 'empty') return t.priceErrorEmpty;
  if (code === 'negative') return t.priceErrorNegative;
  if (code === 'range') return t.priceErrorRange;
  return t.priceErrorInvalid;
}

function sanitizeState(raw) {
  if (!raw || typeof raw !== 'object') return { ...DEFAULTS };
  const nation = ['england', 'scotland', 'wales'].includes(raw.nation) ? raw.nation : DEFAULTS.nation;
  const buyerType = ['mover', 'ftb', 'additional'].includes(raw.buyerType) ? raw.buyerType : DEFAULTS.buyerType;
  let price = DEFAULTS.price;
  if (raw.price !== undefined && raw.price !== null && raw.price !== '') {
    const parsed = window.UKStampDuty.parsePriceStrict(raw.price);
    if (parsed.ok) price = parsed.value;
  }
  return {
    nation,
    price,
    buyerType,
    nonUkResident: Boolean(raw.nonUkResident)
  };
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      schemaVersion: 1,
      ...state
    }));
  } catch {}
}

function loadInitialState() {
  const hash = location.hash ? location.hash.slice(1) : '';
  if (hash) {
    const params = new URLSearchParams(hash);
    if (params.has('nation') || params.has('price') || params.has('buyer') || params.has('nonresident')) {
      const base = sanitizeState({
        nation: params.get('nation'),
        buyerType: params.get('buyer'),
        nonUkResident: params.get('nonresident') === '1' || params.get('nonresident') === 'true'
      });
      if (params.has('price')) {
        const rawPrice = params.get('price') ?? '';
        const parsed = window.UKStampDuty.parsePriceStrict(rawPrice);
        if (parsed.ok) {
          return { state: { ...base, price: parsed.value }, draftText: formatInputPrice(parsed.value), errorCode: null };
        }
        return {
          state: base,
          draftText: rawPrice,
          errorCode: parsed.status === 'missing' ? 'empty'
            : (parsed.reason === 'negative-not-allowed' || /[－−-]/.test(rawPrice) ? 'negative'
              : (parsed.status === 'outOfRange' ? 'range' : 'invalid'))
        };
      }
      return { state: base, draftText: formatInputPrice(base.price), errorCode: null };
    }
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = sanitizeState(JSON.parse(raw));
      return { state: parsed, draftText: formatInputPrice(parsed.price), errorCode: null };
    }
  } catch {}
  return { state: { ...DEFAULTS }, draftText: formatInputPrice(DEFAULTS.price), errorCode: null };
}

function buildShareURL() {
  const base = location.protocol === 'file:'
    ? 'https://peterkuo.github.io/uk-sdlt-calc/'
    : location.origin + location.pathname;
  const params = new URLSearchParams({
    nation: state.nation,
    price: String(state.price),
    buyer: state.buyerType,
    nonresident: state.nonUkResident ? '1' : '0'
  });
  return `${base}#${params.toString()}`;
}

function buildSummaryText(result) {
  const buyerLabel = result.buyerType === 'ftb'
    ? 'First-Time Buyer'
    : result.buyerType === 'additional'
      ? 'Additional Property'
      : 'Home Mover';
  const lines = [
    `UK Stamp Duty Estimate (${result.meta.shortLabel} · ${result.meta.taxName})`,
    `Price: ${formatGBP(result.price)}`,
    `Buyer: ${buyerLabel}${result.nation === 'england' && result.nonUkResident ? ' + Non-UK Resident (+2%)' : ''}`,
    `Estimated ${result.meta.taxName}: ${formatGBP(result.totalTax)} (${result.effectiveRate.toFixed(2)}% effective)`,
    `Total incl. tax: ${formatGBP(result.totalCost)}`
  ];
  if (result.ftbSaving > 0) {
    lines.push(`First-Time Buyer saving: ${formatGBP(result.ftbSaving)}`);
  }
  lines.push(`Rounding rule: ${result.meta.roundDownPound ? 'Rounded down to nearest £1' : 'Exact to the penny (£0.01)'}`);
  lines.push(`Breakdown link: ${buildShareURL()}`);
  lines.push('For local estimation only — not formal legal or tax advice.');
  return lines.join('\n');
}

function renderNotices(result) {
  const box = el('notices');
  const items = [];

  if (result.notes.includes('ftb_cliff_exceeded')) {
    items.push({
      tone: 'is-warn',
      text: 'First-Time Buyer relief only applies up to £500,000 in England & NI. Standard residential SDLT rates apply to the entire price.'
    });
  }
  if (result.notes.includes('wales_no_ftb')) {
    items.push({
      tone: 'is-warn',
      text: 'Wales Land Transaction Tax (LTT) has no separate First-Time Buyer relief; main residential rates apply.'
    });
  }
  if (result.notes.includes('under_40k_surcharge_exempt')) {
    items.push({
      tone: 'is-good',
      text: 'Properties under £40,000 are exempt from additional property and non-UK resident surcharges.'
    });
  }
  if (result.notes.includes('non_resident_england_only')) {
    items.push({
      tone: '',
      text: `The 2% non-UK resident surcharge applies only to England & NI (SDLT), not ${result.meta.shortLabel} (${result.meta.taxName}).`
    });
  }
  if (result.notes.includes('replacement_refund_36m')) {
    items.push({
      tone: '',
      text: 'Replacing your main home? You may reclaim the additional property surcharge if you sell your previous main residence within 36 months.'
    });
  }

  box.replaceChildren();
  for (const item of items) {
    const p = document.createElement('p');
    p.className = 'notice-box' + (item.tone ? ' ' + item.tone : '');
    p.textContent = item.text;
    box.append(p);
  }
}

function renderBreakdown(result) {
  const tbody = el('breakdownBody');
  tbody.replaceChildren();
  for (const row of result.rows) {
    const tr = document.createElement('tr');
    if (row.kind === 'ads') {
      tr.className = 'is-ads';
    } else if (row.taxable <= 0) {
      tr.className = 'is-zero';
    }

    const bandCell = document.createElement('td');
    if (row.kind === 'ads') {
      bandCell.textContent = 'ADS (8% of full price)';
    } else if (row.to === Infinity) {
      bandCell.textContent = `Over ${formatGBP(row.from)}`;
    } else {
      bandCell.textContent = `${formatGBP(row.from)} – ${formatGBP(row.to)}`;
    }

    const sliceCell = document.createElement('td');
    sliceCell.className = 'num';
    sliceCell.textContent = formatGBP(row.taxable);

    const rateCell = document.createElement('td');
    rateCell.className = 'num';
    rateCell.textContent = row.extraRate > 0
      ? `${formatRate(row.rate)} (${formatRate(row.baseRate)}+${formatRate(row.extraRate)})`
      : formatRate(row.rate);

    const taxCell = document.createElement('td');
    taxCell.className = 'num';
    taxCell.textContent = formatGBP(row.tax);

    tr.append(bandCell, sliceCell, rateCell, taxCell);
    tbody.append(tr);
  }
}

function syncControls() {
  for (const btn of document.querySelectorAll('#nationGroup [data-nation]')) {
    btn.setAttribute('aria-checked', String(btn.dataset.nation === state.nation));
  }
  for (const btn of document.querySelectorAll('#buyerGroup [data-buyer]')) {
    btn.setAttribute('aria-checked', String(btn.dataset.buyer === state.buyerType));
  }
  for (const btn of document.querySelectorAll('.chip-btn[data-price]')) {
    btn.classList.toggle('active', !activePriceError && Number(btn.dataset.price) === state.price);
  }

  el('ftbSub').textContent = state.nation === 'england'
    ? 'Relief up to £500k'
    : state.nation === 'scotland'
      ? '0% up to £175k'
      : 'No separate relief';

  el('additionalSub').textContent = state.nation === 'england'
    ? '+5% surcharge'
    : state.nation === 'scotland'
      ? '+8% ADS'
      : 'Higher LTT bands';

  const nonResBtn = el('nonResidentToggle');
  nonResBtn.setAttribute('aria-checked', String(state.nonUkResident));
  nonResBtn.classList.toggle('is-muted', state.nation !== 'england');
  el('nonResState').textContent = state.nonUkResident
    ? (state.nation === 'england' ? 'On (+2%)' : 'N/A')
    : 'Off';
  el('nonResHint').textContent = state.nation === 'england'
    ? messages.en.nonResHintEngland
    : messages.en.nonResHintExempt;

  const meta = window.UKStampDuty.REGIME_META[state.nation];
  el('regimeNote').textContent = `${meta.authority} · ${meta.effectiveNote}`;
  el('taxTypeLabel').textContent = `Estimated ${meta.taxName}`;

  if (lawReviewBanner) {
    lawReviewBanner.hidden = !window.UKStampDuty.isLawReviewDue();
  }
}

function renderRetracted(errorCode) {
  window.__lastResult = null;
  priceInput.setAttribute('aria-invalid', 'true');
  if (priceBox) priceBox.classList.add('is-invalid');
  if (priceErrorEl) {
    priceErrorEl.textContent = priceErrorMessage(errorCode);
    priceErrorEl.hidden = false;
  }
  el('totalTax').textContent = '—';
  el('totalTax').classList.add('is-retracted');
  el('effectiveRate').textContent = '—';
  el('marginalRate').textContent = '—';
  el('thirdMetricLabel').textContent = 'Total incl. tax';
  el('thirdMetricValue').textContent = '—';
  el('reliefBadge').hidden = true;
  el('notices').replaceChildren();
  const emptyRow = document.createElement('tr');
  emptyRow.className = 'is-empty';
  const emptyCell = document.createElement('td');
  emptyCell.colSpan = 4;
  emptyCell.textContent = 'Enter a valid property price to view the tax band breakdown.';
  emptyRow.append(emptyCell);
  el('breakdownBody').replaceChildren(emptyRow);
  el('shareResult').disabled = true;
  el('copySummary').disabled = true;
}

function render() {
  syncControls();
  if (activePriceError) {
    renderRetracted(activePriceError);
    return;
  }

  const result = window.UKStampDuty.evaluateStrictRaw(state);
  if (!result.ok) {
    activePriceError = classifyPriceError(result);
    renderRetracted(activePriceError);
    return;
  }

  window.__lastResult = result;
  priceInput.removeAttribute('aria-invalid');
  if (priceBox) priceBox.classList.remove('is-invalid');
  if (priceErrorEl) {
    priceErrorEl.textContent = '';
    priceErrorEl.hidden = true;
  }
  el('totalTax').classList.remove('is-retracted');
  el('totalTax').textContent = formatGBP(result.totalTax);
  el('effectiveRate').textContent = `${result.effectiveRate.toFixed(2)}%`;
  el('marginalRate').textContent = formatRate(result.marginalRate / 100);
  // Keep Total incl. tax always visible alongside the FTB saving badge.
  el('thirdMetricLabel').textContent = 'Total incl. tax';
  el('thirdMetricValue').textContent = formatGBP(result.totalCost);

  if (result.ftbSaving > 0) {
    el('reliefBadge').textContent = `FTB saving: ${formatGBP(result.ftbSaving)}`;
    el('reliefBadge').hidden = false;
  } else {
    el('reliefBadge').hidden = true;
  }

  el('shareResult').disabled = false;
  el('copySummary').disabled = false;
  renderNotices(result);
  renderBreakdown(result);
}

function applyState(next, options = {}) {
  state = sanitizeState(next);
  if (options.syncInput) {
    activePriceError = null;
    priceInput.value = formatInputPrice(state.price);
  }
  if (options.save !== false && !activePriceError) saveState();
  render();
}

function translateStatic() {
  const t = messages.en;
  document.documentElement.lang = 'en';
  document.documentElement.dir = 'ltr';
  el('version').textContent = `${RELEASE} · Beta`;
  el('help').setAttribute('aria-label', t.help);
  el('close').setAttribute('aria-label', t.close);
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const fb = el('feedback');
  if (fb) {
    const params = new URLSearchParams({ app: 'uk-sdlt-calc', v: RELEASE, lang: 'en' });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
}

for (const btn of document.querySelectorAll('#nationGroup [data-nation]')) {
  btn.onclick = () => applyState({ ...state, nation: btn.dataset.nation });
}

for (const btn of document.querySelectorAll('#buyerGroup [data-buyer]')) {
  btn.onclick = () => applyState({ ...state, buyerType: btn.dataset.buyer });
}

for (const btn of document.querySelectorAll('.chip-btn[data-price]')) {
  btn.onclick = () => applyState({ ...state, price: Number(btn.dataset.price) }, { syncInput: true });
}

el('nonResidentToggle').onclick = () => {
  applyState({ ...state, nonUkResident: !state.nonUkResident });
};

el('clearPrice').onclick = () => {
  priceInput.value = '';
  activePriceError = 'empty';
  render();
  priceInput.focus();
};

function handlePriceEdit() {
  const parsed = window.UKStampDuty.parsePriceStrict(priceInput.value);
  if (!parsed.ok) {
    activePriceError = classifyPriceError(parsed);
    render();
    return;
  }
  activePriceError = null;
  applyState({ ...state, price: parsed.value }, { syncInput: false, save: true });
}

priceInput.addEventListener('input', handlePriceEdit);
priceInput.addEventListener('change', handlePriceEdit);
priceInput.addEventListener('blur', () => {
  if (activePriceError) return; // Never silently rewrite an invalid or negative draft into a positive price.
  priceInput.value = formatInputPrice(state.price);
});

async function copyText(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

el('copySummary').onclick = async () => {
  if (activePriceError || !window.__lastResult) return;
  const text = buildSummaryText(window.__lastResult);
  const ok = await copyText(text);
  showToast(ok ? messages.en.copiedToast : messages.en.copyFallbackToast);
};

el('shareResult').onclick = async () => {
  if (activePriceError || !window.__lastResult) return;
  const result = window.__lastResult;
  const text = buildSummaryText(result);
  const url = buildShareURL();
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: `UK Stamp Duty: ${formatGBP(result.totalTax)} (${result.meta.taxName})`,
        text,
        url
      });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  const ok = await copyText(text);
  showToast(ok ? messages.en.copiedToast : messages.en.copyFallbackToast);
};

const helpShareAppBtn = el('helpShareApp');
if (helpShareAppBtn) {
  helpShareAppBtn.onclick = async () => {
    const appUrl = (location.protocol === 'http:' || location.protocol === 'https:')
      ? (location.origin + location.pathname)
      : 'https://peterkuo.github.io/uk-sdlt-calc/';
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: document.title || 'UK Stamp Duty', url: appUrl });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    const ok = await copyText(appUrl);
    showToast(ok ? messages.en.copiedToast : messages.en.copyFallbackToast);
  };
}

el('resetBtn').onclick = () => {
  const prev = { ...state };
  activePriceError = null;
  applyState({ ...DEFAULTS }, { syncInput: true });
  showToast(messages.en.resetToast, { durationMs: 4200, undoState: prev });
};

el('help').onclick = () => dialog.showModal();

el('recoverBtn').onclick = () => {
  try { localStorage.removeItem(STORAGE_KEY); } catch {}
  if (errorBanner) errorBanner.hidden = true;
  activePriceError = null;
  applyState({ ...DEFAULTS }, { syncInput: true, save: true });
};

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT' && !dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.hasCustomCalculation = () =>
  Boolean(activePriceError) ||
  state.nation !== DEFAULTS.nation ||
  state.price !== DEFAULTS.price ||
  state.buyerType !== DEFAULTS.buyerType ||
  state.nonUkResident !== DEFAULTS.nonUkResident;

translateStatic();
const boot = loadInitialState();
state = boot.state;
priceInput.value = boot.draftText;
activePriceError = boot.errorCode;
render();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined' || typeof document.getElementById !== 'function') return;
  function getFields() {
    var form = (document.querySelector && (document.querySelector('main form') || document.querySelector('form') || document.querySelector('main'))) || document.body;
    if (!form || typeof form.querySelectorAll !== 'function') return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el || !el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    if (typeof location === 'undefined') return;
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = typeof v.closest === 'function' ? v.closest('.kpi, .kpi-card, .metric, div') : null;
      var lblEl = card && typeof card.querySelector === 'function' ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1 && typeof document.querySelectorAll === 'function') {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol || '');
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = (document.documentElement && document.documentElement.lang) || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn || typeof btn.addEventListener !== 'function') return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      try {
        btn.disabled = !!copyBtn.disabled;
        new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
          .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
      } catch (_) {}
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      if (typeof area.focus === 'function') area.focus();
      if (typeof area.select === 'function') area.select();
    }
  }
  try {
    if (document.readyState === 'loading' && typeof document.addEventListener === 'function') {
      document.addEventListener('DOMContentLoaded', initShareResult);
    } else {
      initShareResult();
    }
  } catch (_) {}
})();
