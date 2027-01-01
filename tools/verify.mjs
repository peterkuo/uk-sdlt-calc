import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML, stripWhitelistedWebAppsLinks } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const require = createRequire(import.meta.url);
const { messages, detectLanguage, matchLanguage } = require('../locales.js');
const { calculateStampDuty, parsePriceStrict, LAW_META, isLawReviewDue } = require('../tax-engine.js');
const descriptor = require('../calc-descriptor.js');
import { createCalculatorEngine } from './calculator-kit/runtime/engine.mjs';
const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('England & NI SDLT calculations (from 1 Apr 2025)', () => {
  // Standard residential
  assert.equal(calculateStampDuty({ nation: 'england', price: 125000, buyerType: 'mover' }).totalTax, 0);
  assert.equal(calculateStampDuty({ nation: 'england', price: 250000, buyerType: 'mover' }).totalTax, 2500);
  assert.equal(calculateStampDuty({ nation: 'england', price: 350000, buyerType: 'mover' }).totalTax, 7500);
  assert.equal(calculateStampDuty({ nation: 'england', price: 1000000, buyerType: 'mover' }).totalTax, 43750);
  assert.equal(calculateStampDuty({ nation: 'england', price: 2000000, buyerType: 'mover' }).totalTax, 153750);

  // First-Time Buyer relief & £500k cliff-edge
  const ftb350 = calculateStampDuty({ nation: 'england', price: 350000, buyerType: 'ftb' });
  assert.equal(ftb350.totalTax, 2500);
  assert.equal(ftb350.ftbSaving, 5000);
  assert.equal(calculateStampDuty({ nation: 'england', price: 500000, buyerType: 'ftb' }).totalTax, 10000);
  const ftbCliff = calculateStampDuty({ nation: 'england', price: 500001, buyerType: 'ftb' });
  assert.equal(ftbCliff.totalTax, 15000); // rounded down from £15,000.05
  assert.ok(ftbCliff.notes.includes('ftb_cliff_exceeded'));

  // Additional property (+5%) and £40k threshold
  assert.equal(calculateStampDuty({ nation: 'england', price: 39999, buyerType: 'additional' }).totalTax, 0);
  assert.equal(calculateStampDuty({ nation: 'england', price: 40000, buyerType: 'additional' }).totalTax, 2000);
  assert.equal(calculateStampDuty({ nation: 'england', price: 350000, buyerType: 'additional' }).totalTax, 25000);

  // Non-UK resident (+2%) stacking & £40k threshold
  assert.equal(calculateStampDuty({ nation: 'england', price: 39999, buyerType: 'mover', nonUkResident: true }).totalTax, 0);
  assert.equal(calculateStampDuty({ nation: 'england', price: 350000, buyerType: 'mover', nonUkResident: true }).totalTax, 14500);
  assert.equal(calculateStampDuty({ nation: 'england', price: 350000, buyerType: 'ftb', nonUkResident: true }).totalTax, 9500);
  assert.equal(calculateStampDuty({ nation: 'england', price: 350000, buyerType: 'additional', nonUkResident: true }).totalTax, 32000);
});

test('Scotland LBTT calculations (2025/26, 8% ADS from 5 Dec 2024)', () => {
  assert.equal(calculateStampDuty({ nation: 'scotland', price: 145000, buyerType: 'mover' }).totalTax, 0);
  assert.equal(calculateStampDuty({ nation: 'scotland', price: 250000, buyerType: 'mover' }).totalTax, 2100);
  assert.equal(calculateStampDuty({ nation: 'scotland', price: 350000, buyerType: 'mover' }).totalTax, 8350);

  // First-Time Buyer relief (0% to £175k, no upper cap)
  const ftb350 = calculateStampDuty({ nation: 'scotland', price: 350000, buyerType: 'ftb' });
  assert.equal(ftb350.totalTax, 7750);
  assert.equal(ftb350.ftbSaving, 600);
  const ftb800 = calculateStampDuty({ nation: 'scotland', price: 800000, buyerType: 'ftb' });
  assert.equal(ftb800.ftbSaving, 600);

  // Additional Dwelling Supplement (8% on full price >= £40k)
  assert.equal(calculateStampDuty({ nation: 'scotland', price: 39999, buyerType: 'additional' }).totalTax, 0);
  assert.equal(calculateStampDuty({ nation: 'scotland', price: 40000, buyerType: 'additional' }).totalTax, 3200);
  assert.equal(calculateStampDuty({ nation: 'scotland', price: 350000, buyerType: 'additional' }).totalTax, 36350);

  // Non-UK resident surcharge does not apply in Scotland
  const scotNonRes = calculateStampDuty({ nation: 'scotland', price: 350000, buyerType: 'mover', nonUkResident: true });
  assert.equal(scotNonRes.totalTax, 8350);
  assert.ok(scotNonRes.notes.includes('non_resident_england_only'));
});

test('Wales LTT calculations (2025/26, exact penny precision, higher rates from 11 Dec 2024)', () => {
  assert.equal(calculateStampDuty({ nation: 'wales', price: 225000, buyerType: 'mover' }).totalTax, 0);
  assert.equal(calculateStampDuty({ nation: 'wales', price: 350000, buyerType: 'mover' }).totalTax, 7500);
  assert.equal(calculateStampDuty({ nation: 'wales', price: 500000, buyerType: 'mover' }).totalTax, 18000);
  assert.equal(calculateStampDuty({ nation: 'wales', price: 225001, buyerType: 'mover' }).totalTax, 0.06);

  // Wales has no separate FTB relief
  const walesFtb = calculateStampDuty({ nation: 'wales', price: 350000, buyerType: 'ftb' });
  assert.equal(walesFtb.totalTax, 7500);
  assert.ok(walesFtb.notes.includes('wales_no_ftb'));

  // Higher residential rates >= £40k
  assert.equal(calculateStampDuty({ nation: 'wales', price: 39999, buyerType: 'additional' }).totalTax, 0);
  assert.equal(calculateStampDuty({ nation: 'wales', price: 40000, buyerType: 'additional' }).totalTax, 2000);
  assert.equal(calculateStampDuty({ nation: 'wales', price: 350000, buyerType: 'additional' }).totalTax, 24950);

  // Non-UK resident surcharge does not apply in Wales
  const walesNonRes = calculateStampDuty({ nation: 'wales', price: 350000, buyerType: 'mover', nonUkResident: true });
  assert.equal(walesNonRes.totalTax, 7500);
  assert.ok(walesNonRes.notes.includes('non_resident_england_only'));
});

test('manual update instructions require a visible update control', () => {
  const page = read('index.html');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('GB region marker, en-GB Beta locale and complete data-text labels', () => {
  const page = read('index.html');
  assert.match(page, /<html[^>]+data-region="GB"/);
  assert.equal(Object.keys(messages).length, 1);
  assert.ok(messages.en);
  assert.equal(detectLanguage(['en-GB']), 'en');
  assert.equal(detectLanguage(['zh-TW']), 'en');
  assert.equal(matchLanguage('en-GB'), 'en');
  for (const [, field] of page.matchAll(/data-text="([^"]+)"/g)) {
    assert.ok(messages.en[field]?.trim(), 'Missing en key for ' + field);
  }
});

test('one portable file with same version and full license', () => {
  const html = read('offline.html');
  assert.equal(html, offlineHTML(), 'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  assert.match(read('version.js').trim(), /^const RELEASE = 'v(?:\d{3}|[1-9]\d{3,})';$/);
  assert.ok(html.includes(read('version.js').trim()));
  const stripped = stripWhitelistedWebAppsLinks(html);
  assert.doesNotMatch(stripped, /(?:href|src)\s*=|goatcounter|google-site-verification/i);
  assert.match(html, /id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?app=uk-sdlt-calc&amp;lang=en"/);
  assert.match(html, /id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/"/);
  assert.doesNotMatch(read('style.css'), /@import\b|url\(/i);
  assert.match(read('index.html'), /href="\.\/offline\.html" download=/);
});

test('keyboard shortcuts trigger the download link', () => {
  let keydown, calls = 0;
  runInNewContext(read('download.js'), {
    document: {
      addEventListener(type, fn) { if (type === 'keydown') keydown = fn; },
      getElementById(id) { assert.equal(id, 'offline'); return { click() { calls++; } }; }
    }
  });
  for (const [ctrlKey, metaKey] of [[false, true], [true, false], [false, false]]) {
    keydown({ ctrlKey, metaKey, key: 's', cancelable: true, preventDefault() {} });
  }
  assert.equal(calls, 2);
});

test('cache and home screen assets are local', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url), url);
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.scope, './');
  assert.equal(manifest.start_url, './');
  for (const icon of manifest.icons) assert.ok(files.has(icon.src), icon.src);
});

test('Help distinguishes browser and installed updates from fixed offline files', () => {
  const page = read('index.html');
  const file = read('offline.html');
  assert.match(page, /id="update"[\s\S]*data-text="checkUpdate"/);
  assert.match(page, /id="update"[\s\S]*?data-text="browserUpdates"[\s\S]*?id="offline"[\s\S]*?data-text="downloadHelp"/);
  assert.match(file, /data-text="fixedVersion"/);
  assert.doesNotMatch(file, /data-text="updates"|serviceWorker|location\.reload|id="offline"|id="update"|\bfetch\(/);
  for (const key of ['checking', 'latest', 'updated', 'updateFailed', 'checkUpdate']) {
    assert.ok(messages.en[key]?.trim());
  }
  assert.ok(messages.en.updates.includes(messages.en.checkUpdate) && messages.en.downloadHelp.includes('HTML'));
  assert.ok(messages.en.updates && messages.en.browserUpdates && messages.en.updates !== messages.en.browserUpdates && messages.en.fixedVersion.includes('HTML'));
  assert.match(page, /<dialog\b(?:(?!<\/dialog>)[\s\S])*id="update"/);
});

test('a download keeps the blank HTML for the displayed release', async () => {
  const file = read('offline.html');
  for (const match of [true, false]) {
    const link = { href: './offline.html' };
    const urls = [];
    runInNewContext(read('version.js') + '\n' + read('download.js'), {
      document: { getElementById: () => link, addEventListener() {} },
      installedMode: true,
      window: { caches: {} },
      navigator: { serviceWorker: { ready: Promise.resolve({ scope: 'https://example.org/app/' }) } },
      caches: {
        match: async (url, options) => {
          assert.equal(options.cacheName, 'webapp:https://example.org/app/:manual');
          return new Response(match ? file : file.replace(read('version.js').trim(), "const RELEASE = 'other';"));
        }
      },
      URL: { createObjectURL(blob) { urls.push(blob); return 'blob:snapshot'; } }
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(link.href, match ? 'blob:snapshot' : './offline.html');
    if (match) assert.equal(await urls[0].text(), file);
  }
});

test('opening and worker replacement keep the installed release until a manual request', async () => {
  const events = {}, calls = [], replies = [];
  let online = 2, installed = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const cache = {
    match: async () => version(installed),
    addAll: async requests => {
      calls.push('install');
      assert.ok(requests.length > 5);
      if (online === 4) throw Error('incomplete download');
      installed = online;
    }
  };
  const self = {
    registration: { scope: 'https://example.org/app/' },
    addEventListener(type, fn) { events[type] = fn; },
    skipWaiting() {},
    clients: { claim() {} }
  };
  runInNewContext(read('sw.js'), {
    self,
    Request: class {},
    caches: { open: async () => cache, keys: async () => ['webapp:https://example.org/other/:manual'] },
    fetch: async url => { calls.push(url); return version(online); }
  });
  let ready;
  const event = { waitUntil(p) { ready = p; }, ports: [{ postMessage: n => replies.push(n) }] };
  for (const stage of ['install', 'activate']) {
    events[stage](event);
    await ready;
  }
  assert.deepEqual(calls, []);
  for (online of [2, 3, 4]) {
    events.message({ ...event, data: 'check-and-update' });
    await ready;
  }
  assert.deepEqual(calls, ['./version.js', './version.js', 'install', './version.js', 'install']);
  assert.deepEqual(replies, [2, 3, null]);
  assert.equal(installed, 3);
});

test('only a click checks for updates and work in progress prevents a reload', async () => {
  for (const busy of [false, true]) {
    let checks = 0, reloads = 0;
    const hint = { dataset: { text: 'browserUpdates' } };
    const elements = { update: {}, updateStatus: { dataset: {} } };
    const document = {
      documentElement: { lang: 'en' },
      visibilityState: 'visible',
      getElementById: id => elements[id],
      querySelector: q => q === '[data-text="browserUpdates"]' ? hint : q === 'dialog' ? { open: true } : null
    };
    const active = {
      postMessage(message, [port]) {
        assert.equal(message, 'check-and-update');
        checks++;
        port.postMessage(10);
      }
    };
    const navigator = {
      standalone: true,
      serviceWorker: { controller: active, register: async () => ({}), ready: Promise.resolve({ active }) }
    };
    const window = { hasCustomCalculation: () => busy };
    runInNewContext(read('site.js'), {
      document, window, navigator, messages, RELEASE: 'v009',
      matchLanguage: () => 'en', URLSearchParams, MessageChannel, setTimeout, clearTimeout,
      location: { protocol: 'https:', search: '', reload: () => reloads++ }
    });
    assert.equal(hint.dataset.text, 'updates');
    assert.equal(hint.textContent, messages.en.updates);
    assert.equal(checks, 0);
    await elements.update.onclick();
    assert.equal(checks, 1);
    assert.equal(reloads, busy ? 0 : 1);
    assert.equal(elements.updateStatus.textContent, messages.en.updated);
  }
});

test('reserve extra space below the top inset', () => {
  assert.match(read('index.html'), /viewport-fit=cover/);
  const css = read('style.css');
  assert.match(css, /calc\(env\(safe-area-inset-top,\s*0px\) \+ var\(--top-gap\)\)/);
  assert.match(css, /--top-gap:\s*[1-9]\d*px/);
});

test('localized public directory names (all 18 languages)', () => {
  const names = JSON.parse(read('tools/directory-names.json'));
  assert.equal(Object.keys(names).length, 18);
  validateDirectoryNames(names, 'uk-sdlt-calc');
});

test('browser launches advance independently from installed windows, including offline retries', async () => {
  const scope = 'https://example.org/app/';
  const events = {}, state = { manual: 1, browser: 1 };
  let online = 2, checks = 0, broken = false;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const mode = key => key.split(':').at(-1);
  const caches = {
    open: async key => ({
      match: async () => version(state[mode(key)]),
      addAll: async () => { if (broken) throw Error('offline'); state[mode(key)] = online; }
    }),
    match: async (file, { cacheName }) => new Response('<head></head><script src="./app.js"></script>' + state[mode(cacheName)])
  };
  const self = { registration: { scope }, addEventListener(k, fn) { events[k] = fn; } };
  runInNewContext(read('sw.js'), {
    self, caches, Request: class {}, Response, URL, setTimeout, clearTimeout,
    fetch: async () => { checks++; return version(online); }
  });
  async function open(search) {
    let result;
    events.fetch({ request: { url: scope + search, mode: 'navigate', method: 'GET' }, respondWith(p) { result = p; } });
    return (await result).text();
  }
  assert.match(await open('?lang=en'), /navigator.standalone/);
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 0);
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 1);
  online = 3; broken = true;
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 2);
  broken = false;
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 2);
  assert.match(await open('?__launch=browser'), /__assets=browser.*3$/);
  assert.deepEqual(state, { manual: 1, browser: 3 });
});

test('one public GoatCounter visit, isolated from private URLs and offline use', () => {
  const entry = 'https://peterkuo.github.io/uk-sdlt-calc/';
  const code = read('site.js').split('// Count public page visits only.')[1].split('// End page count.')[0];
  function simulate(url, online = true, frame = false) {
    const hits = [], handlers = new Set();
    const document = {
      visibilityState: 'hidden', title: 'private',
      addEventListener: (_, fn) => handlers.add(fn),
      removeEventListener: (_, fn) => handlers.delete(fn)
    };
    const self = {};
    runInNewContext(code.slice(code.indexOf('\n')), {
      location: new URL(url), navigator: { onLine: online }, window: { self, top: frame ? {} : self },
      document, fetch: (u, options) => { hits.push([new URL(u), options]); return Promise.reject(Error('blocked')); }
    });
    assert.equal(hits.length, 0);
    document.visibilityState = 'visible';
    for (let i = 0; i < 2; i++) for (const fn of handlers) fn();
    return hits;
  }
  for (const suffix of ['?lang=en#price=500000', 'index.html']) {
    const hits = simulate(entry + suffix);
    assert.equal(hits.length, 1);
    const [[u, options]] = hits;
    assert.equal(u.origin + u.pathname, 'https://taione.goatcounter.com/count');
    assert.deepEqual([...u.searchParams.keys()], ['p', 't', 'rnd']);
    assert.equal(u.searchParams.get('p'), '/uk-sdlt-calc/');
    assert.equal(u.searchParams.get('t'), 'uk-sdlt-calc');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.referrerPolicy, 'origin');
  }
  for (const addr of ['file:///uk-sdlt-calc/index.html', 'http://localhost/uk-sdlt-calc/',
    'https://example.org/uk-sdlt-calc/', entry + 'other.html', entry + 'offline.html', entry + 'nested/']) {
    assert.equal(simulate(addr).length, 0);
  }
  assert.equal(simulate(entry, false).length, 0);
  assert.equal(simulate(entry, true, true).length, 0);
});

test('history stays on demand, separate from offline files and automatic upgrades', () => {
  const page = read('index.html'), worker = read('sw.js');
  assert.match(page, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="versions"[\s\S]*?<\/dialog>/);
  assert.match(page, /src="\.\/versions\.js"/);
  assert.ok(worker.includes("'./versions.js'"));
  assert.doesNotMatch(worker, /\.\/history\//);
  assert.doesNotMatch(read('offline.html'), /id="versions"|\.\/history\/|src="\.\/versions\.js"/);
  for (const key of ['pastTitle', 'pastCurrent', 'pastHint', 'openPast', 'savePast', 'pastAll',
    'pastLoading', 'pastEmpty', 'pastUnavailable']) {
    assert.ok(messages.en[key]?.trim(), key);
  }
});

test('archive index is complete, newest first, with isolated, fixed, licensed copies', () => {
  const rows = JSON.parse(read('history/index.json'));
  const blocked = JSON.parse(read('tools/blocked-versions.json'));
  assert.ok(Array.isArray(rows) && Array.isArray(blocked));
  const files = ['index.json'];
  let previous = Infinity;
  for (const version of blocked) assert.match(version, /^v\d{3,}$/);
  for (const { version, date, commit } of rows) {
    assert.match(version, /^v\d{3,}$/);
    assert.ok(!blocked.includes(version), version + ' is blocked');
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(commit, /^[0-9a-f]{40}$/);
    const number = Number(version.slice(1));
    assert.ok(number > 0 && number < previous);
    previous = number;
    const file = version + '.html';
    files.push(file);
    const html = read('history/' + file);
    assert.ok(html.includes("const RELEASE = '" + version + "';"));
    assert.match(html, /Content-Security-Policy.*default-src 'none'/);
    assert.match(html, /MIT License/);
    assert.doesNotMatch(html, /serviceWorker|goatcounter|indexedDB|sessionStorage|\bfetch\s*\(/i);
    for (const call of html.matchAll(/localStorage\.\w+\((.*)/g)) {
      assert.ok(call[1].startsWith("'archive:uk-sdlt-calc:" + version + ":' + "), file);
    }
  }
  assert.deepEqual(readdirSync('history').sort(), files.sort());
});

test('archive builder refuses networked, unlicensed or unsupported storage copies', () => {
  const html = read('offline.html'), license = read('LICENSE');
  const version = html.match(/const RELEASE = '(v\d+)';/)[1];
  assert.match(fixedHTML(html, version, license), /Content-Security-Policy/);
  assert.throws(() => fixedHTML(html + 'fetch(url)', version, license));
  assert.throws(() => fixedHTML(html, version, ''));
  assert.throws(() => fixedHTML(html + 'localStorage.clear()', version, license));
});

test('preview server allows every local asset referenced by index.html and sw.js', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) files.add(url);
  for (const f of files) {
    if (f === './') continue;
    const rel = f.replace(/^\.\//, '');
    assert.ok(isAllowedPreviewFile(rel), 'preview.mjs must allow ' + rel);
  }
});

test('interactive controls with ids in index.html are wired in scripts', () => {
  const html = read('index.html');
  const scripts = readdirSync('.').filter(f => f.endsWith('.js') && f !== 'sw.js').map(read).join('\n');
  const dialogFormCloseIds = new Set(
    [...html.matchAll(/<form[^>]*method="dialog"[^>]*>[\s\S]*?<\/form>/gi)]
      .flatMap(m => [...m[0].matchAll(/<button\b[^>]*\bid="([^"]+)"/gi)].map(b => b[1]))
  );
  for (const [, tag, id] of html.matchAll(/<(button|select|input)\b[^>]*\bid="([^"]+)"/gi)) {
    if (dialogFormCloseIds.has(id)) continue;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const wired = new RegExp(`(['"\`#])${escaped}\\b`).test(scripts) ||
      new RegExp(`data-(?:nation|buyer|price)=`).test(html.match(new RegExp(`<${tag}[^>]*id="${escaped}"[^>]*>`))?.[0] || '');
    assert.ok(wired, `Orphan <${tag} id="${id}"> in index.html is never referenced by any script`);
  }
});

test('calculator-kit descriptor parity, all independent Oracles, and float regressions', () => {
  const descJson = JSON.parse(read('tools/calculator-kit/descriptor.json'));
  assert.deepStrictEqual(descriptor, descJson);
  const oracleDoc = JSON.parse(read('tools/oracles/index.json'));
  const engine = createCalculatorEngine(descriptor);
  assert.ok(oracleDoc.cases.length >= 25);
  for (const oc of oracleDoc.cases) {
    const res = engine.evaluate(oc.input, { evaluationDate: '2025-04-01' });
    assert.equal(res.actionsAllowed, true, oc.id);
    for (const [k, exp] of Object.entries(oc.expected)) {
      const got = typeof res.snapshot.outputs[k] === 'bigint' ? res.snapshot.outputs[k].toString() : res.snapshot.outputs[k];
      assert.equal(got, exp, `${oc.id}.${k}`);
    }
    const viaAdapter = calculateStampDuty({
      nation: oc.input.nation,
      price: oc.input.price,
      buyerType: oc.input.buyerType,
      nonUkResident: oc.input.nonUkResident
    });
    assert.equal(viaAdapter.ok, true, `adapter ${oc.id}`);
    if (oc.expected.totalTaxPence !== undefined) {
      assert.equal(Math.round(viaAdapter.totalTax * 100), Number(oc.expected.totalTaxPence), `adapter totalTax ${oc.id}`);
    }
  }
});

test('strict price validation rejects negatives/malformed inputs and enforces LAW_META reviewDue', () => {
  for (const bad of ['', '   ', '-350000', '\u2212350000', '-0.01', 'abc', '350000.123', '12,34', '100000000.01']) {
    const p = parsePriceStrict(bad);
    assert.equal(p.ok, false, `must reject ${JSON.stringify(bad)}`);
    assert.equal(calculateStampDuty({ nation: 'england', price: bad, buyerType: 'ftb' }).ok, false);
  }
  assert.equal(parsePriceStrict('0').value, 0);
  assert.equal(parsePriceStrict('350,000').value, 350000);
  assert.equal(parsePriceStrict('225001.50').value, 225001.5);
  assert.equal(LAW_META.region, 'GB');
  assert.equal(LAW_META.reviewDue, '2027-04-01');
  assert.equal(isLawReviewDue(new Date('2027-03-31T12:00:00Z')), false);
  assert.equal(isLawReviewDue(new Date('2027-04-01T12:00:00Z')), true);
});

test('state storage key preserves schemaVersion 1 round-trip compatibility', () => {
  const saved = { schemaVersion: 1, nation: 'scotland', price: 425000, buyerType: 'ftb', nonUkResident: false };
  const raw = JSON.stringify(saved);
  const parsed = JSON.parse(raw);
  assert.equal(parsed.schemaVersion, 1);
  assert.equal(parsePriceStrict(parsed.price).value, 425000);
  const calcOut = calculateStampDuty(parsed);
  assert.equal(calcOut.ok, true);
  assert.equal(calcOut.ftbSaving, 600);
  assert.equal(calcOut.totalTax, 15250);
  assert.match(read('app.js'), /const STORAGE_KEY = 'uk-sdlt-calc\.state\.v1';/);
  assert.match(read('app.js'), /#helpShareApp|el\('helpShareApp'\)/);
});
