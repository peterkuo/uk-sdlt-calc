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
const errorBanner = el('errorBanner');

let toastTimer = 0;
let undoSnapshot = null;
let state = { ...DEFAULTS };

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
  if (!num || num <= 0) return '';
  const hasPence = Math.abs(num - Math.round(num)) > 0.001;
  return num.toLocaleString('en-GB', {
    minimumFractionDigits: 0,
    maximumFractionDigits: hasPence ? 2 : 0
  });
}

function parsePriceText(raw) {
  const cleaned = String(raw || '').replace(/[^0-9.]/g, '');
  if (!cleaned) return 0;
  const parts = cleaned.split('.');
  const normalized = parts.length > 1 ? parts[0] + '.' + parts.slice(1).join('').slice(0, 2) : parts[0];
  const val = Number(normalized);
  if (!Number.isFinite(val) || val < 0) return 0;
  return Math.min(val, window.UKStampDuty.MAX_PRICE);
}

function formatRate(rateFraction) {
  const pct = rateFraction * 100;
  return Number.isInteger(Math.round(pct * 10) / 10) && Math.abs(pct - Math.round(pct)) < 0.001
    ? `${Math.round(pct)}%`
    : `${pct.toFixed(1)}%`;
}

function sanitizeState(raw) {
  if (!raw || typeof raw !== 'object') return { ...DEFAULTS };
  const nation = ['england', 'scotland', 'wales'].includes(raw.nation) ? raw.nation : DEFAULTS.nation;
  const buyerType = ['mover', 'ftb', 'additional'].includes(raw.buyerType) ? raw.buyerType : DEFAULTS.buyerType;
  const priceNum = Number(raw.price);
  const price = Number.isFinite(priceNum) && priceNum >= 0
    ? Math.min(Math.round(priceNum * 100) / 100, window.UKStampDuty.MAX_PRICE)
    : DEFAULTS.price;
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
      return sanitizeState({
        nation: params.get('nation'),
        price: params.has('price') ? Number(params.get('price')) : DEFAULTS.price,
        buyerType: params.get('buyer'),
        nonUkResident: params.get('nonresident') === '1' || params.get('nonresident') === 'true'
      });
    }
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return sanitizeState(JSON.parse(raw));
  } catch {}
  return { ...DEFAULTS };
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

function render() {
  const result = window.UKStampDuty.calculateStampDuty(state);
  window.__lastResult = result;

  for (const btn of document.querySelectorAll('#nationGroup [data-nation]')) {
    btn.setAttribute('aria-checked', String(btn.dataset.nation === state.nation));
  }
  for (const btn of document.querySelectorAll('#buyerGroup [data-buyer]')) {
    btn.setAttribute('aria-checked', String(btn.dataset.buyer === state.buyerType));
  }
  for (const btn of document.querySelectorAll('.chip-btn[data-price]')) {
    btn.classList.toggle('active', Number(btn.dataset.price) === state.price);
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

  el('regimeNote').textContent = `${result.meta.authority} · ${result.meta.effectiveNote}`;
  el('taxTypeLabel').textContent = `Estimated ${result.meta.taxName}`;
  el('totalTax').textContent = formatGBP(result.totalTax);
  el('effectiveRate').textContent = `${result.effectiveRate.toFixed(2)}%`;
  el('marginalRate').textContent = formatRate(result.marginalRate / 100);

  if (result.ftbSaving > 0) {
    el('thirdMetricLabel').textContent = 'FTB saving';
    el('thirdMetricValue').textContent = formatGBP(result.ftbSaving);
    el('reliefBadge').textContent = `Saves ${formatGBP(result.ftbSaving)}`;
    el('reliefBadge').hidden = false;
  } else {
    el('thirdMetricLabel').textContent = 'Total incl. tax';
    el('thirdMetricValue').textContent = formatGBP(result.totalCost);
    el('reliefBadge').hidden = true;
  }

  renderNotices(result);
  renderBreakdown(result);
}

function applyState(next, options = {}) {
  state = sanitizeState(next);
  if (options.syncInput) {
    priceInput.value = formatInputPrice(state.price);
  }
  if (options.save !== false) saveState();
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
  applyState({ ...state, price: 0 }, { syncInput: true });
  priceInput.focus();
};

priceInput.addEventListener('input', () => {
  const parsed = parsePriceText(priceInput.value);
  applyState({ ...state, price: parsed }, { syncInput: false });
});

priceInput.addEventListener('blur', () => {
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
  const text = buildSummaryText(window.__lastResult || window.UKStampDuty.calculateStampDuty(state));
  const ok = await copyText(text);
  showToast(ok ? messages.en.copiedToast : messages.en.copyFallbackToast);
};

el('shareResult').onclick = async () => {
  const result = window.__lastResult || window.UKStampDuty.calculateStampDuty(state);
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

el('resetBtn').onclick = () => {
  const prev = { ...state };
  applyState({ ...DEFAULTS }, { syncInput: true });
  showToast(messages.en.resetToast, { durationMs: 4200, undoState: prev });
};

el('help').onclick = () => dialog.showModal();

el('recoverBtn').onclick = () => {
  try { localStorage.removeItem(STORAGE_KEY); } catch {}
  if (errorBanner) errorBanner.hidden = true;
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
  state.nation !== DEFAULTS.nation ||
  state.price !== DEFAULTS.price ||
  state.buyerType !== DEFAULTS.buyerType ||
  state.nonUkResident !== DEFAULTS.nonUkResident;

translateStatic();
state = loadInitialState();
priceInput.value = formatInputPrice(state.price);
render();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
