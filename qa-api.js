// Pavo Clone QA — REAL API success path (node stdlib only)
// Starts mock-api.js as a child process, points the clone's own API config
// (same localStorage shape the app uses) at it, and drives the app's own
// runGeneration/callReal code in a vm harness with REAL fetch.
// Asserts non-demo results for LLM, image, and async-polled video.
// Usage: node qa-api.js
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const { spawn } = require('child_process');

const PORT = 8791;
const BASE = 'http://127.0.0.1:' + PORT + '/v1';

// ---------- DOM stub (same minimal shape as qa-runtime.js) ----------
function makeEl(id) {
  const el = {
    id, value: '', textContent: '', innerHTML: '', checked: false, disabled: false,
    title: '', dataset: {}, style: {}, _children: {}, _handlers: {},
    _classes: new Set(),
    classList: {
      add: c => el._classes.add(c),
      remove: c => el._classes.delete(c),
      toggle: (c, f) => { if (f === undefined) f = !el._classes.has(c); f ? el._classes.add(c) : el._classes.delete(c); return f; },
      contains: c => el._classes.has(c),
    },
    querySelector(sel) { if (!el._children[sel]) el._children[sel] = makeEl(id + '|' + sel); return el._children[sel]; },
    querySelectorAll() { return []; },
    addEventListener(ev, fn) { el._handlers[ev] = fn; },
    scrollIntoView() {}, focus() {},
    click() {},
    getBoundingClientRect() { return { left: 0, top: 0, width: 200 }; },
  };
  return el;
}
const registry = new Map();
function byId(id) { if (!registry.has(id)) registry.set(id, makeEl(id)); return registry.get(id); }
const docHandlers = {};
const documentStub = {
  querySelector(sel) { if (sel.startsWith('#')) return byId(sel.slice(1).split(' ')[0]); return makeEl(sel); },
  querySelectorAll() { return []; },
  addEventListener(ev, fn) { docHandlers[ev] = fn; },
  createElement() { const a = makeEl('a'); a.click = () => {}; return a; },
  title: '',
};
function storageStub() {
  const m = new Map();
  return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), _map: m };
}
const localStorage = storageStub(), sessionStorage = storageStub();
const sandbox = {
  console, setTimeout, clearTimeout, setInterval: () => 999, clearInterval: () => {},
  document: documentStub, localStorage, sessionStorage,
  location: { hash: '#/' }, history: { back() {} },
  alert: () => {}, confirm: () => true,
  navigator: { clipboard: { writeText: () => Promise.resolve() } },
  fetch: (...args) => fetch(...args), // REAL fetch to the mock server
  Blob: class { constructor(parts) { this.parts = parts; } },
  URL: { createObjectURL: () => 'blob:qa', revokeObjectURL: () => {} },
  FileReader: class { readAsDataURL() { this.result = 'data:image/png;base64,QA'; if (this.onload) this.onload(); } readAsText() { this.result = '# x'; if (this.onload) this.onload(); } },
  window: { addEventListener: () => {}, scrollTo: () => {} },
  addEventListener: () => {},
};
sandbox.window.document = documentStub;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8'), sandbox, { filename: 'app.js' });
const G = name => sandbox[name];

let pass = 0, fail = 0; const fails = [];
function ok(cond, label, extra = '') {
  if (cond) { pass++; console.log('PASS  ' + label); }
  else { fail++; fails.push(label + (extra ? ' :: ' + extra : '')); console.log('FAIL  ' + label + (extra ? ' :: ' + extra : '')); }
}
async function waitFor(fn, timeoutMs = 8000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) { if (await fn()) return true; await new Promise(r => setTimeout(r, 100)); }
  return false;
}

(async () => {
  const child = spawn(process.execPath, [path.join(__dirname, 'mock-api.js')], { env: { ...process.env, PORT: String(PORT) }, stdio: 'pipe' });
  try {
    const up = await waitFor(async () => { try { const r = await fetch(BASE + '/models'); return r.ok; } catch (e) { return false; } });
    ok(up, 'A0 mock server starts and serves GET /v1/models');
    if (!up) throw new Error('mock server did not start');

    docHandlers.DOMContentLoaded();

    // Configure the clone exactly as saveApi() would persist it.
    const cfg = {};
    for (const cap of ['llm', 'image', 'video']) cfg[cap] = { enabled: true, baseUrl: BASE, apiKey: 'test-key', model: 'mock-' + cap };
    cfg.video.statusPath = '/video/generations/{id}';
    localStorage.setItem('pavo_api_config', JSON.stringify(cfg));
    ok(G('isConfigured')('llm') && G('isConfigured')('image') && G('isConfigured')('video'), 'A1 all three capabilities configured against mock');

    // Test-connection path (GET /models) succeeds for real now.
    const llmPanel = byId('cfg-llm');
    llmPanel.querySelector('[name=baseUrl]').value = BASE;
    llmPanel.querySelector('[name=apiKey]').value = 'test-key';
    await G('testApi')('llm');
    ok(llmPanel.querySelector('.test-result').textContent.includes('连接成功'), 'A2 testApi succeeds against mock /models', llmPanel.querySelector('.test-result').textContent);

    // LLM real path
    const llm = await G('runGeneration')('llm', 'hello pavo', {});
    ok(llm.real === true, 'A3 LLM generation is REAL (not demo)');
    ok(llm.result.type === 'text' && llm.result.text.includes('Mock LLM reply'), 'A4 LLM returns mock chat completion text', llm.result.text);

    // Image real path (b64_json PNG)
    const img = await G('runGeneration')('image', 'a small town', {});
    ok(img.real === true && img.result.type === 'image', 'A5 image generation is REAL');
    ok(img.result.url.startsWith('data:image/png;base64,'), 'A6 image result is a data: PNG URL from b64_json');
    const pngBytes = Buffer.from(img.result.url.split(',')[1], 'base64');
    ok(pngBytes.length > 20 && pngBytes[0] === 0x89 && pngBytes[1] === 0x50, 'A7 returned b64 decodes to a real PNG (magic bytes)');

    // Video real path — async submit (no URL) -> polling -> succeeded URL
    const vid = await G('runGeneration')('video', 'ocean timelapse', { pollIntervalMs: 50, pollTimeoutMs: 10000 });
    ok(vid.real === true && vid.result.type === 'video', 'A8 video generation is REAL via async task');
    ok(vid.result.url.endsWith('/sample.mp4'), 'A9 video polling resolved to the sample.mp4 URL', vid.result.url);
    ok(!!vid.result.taskId, 'A10 submit returned a task id that was polled', String(vid.result.taskId));
    const stats = await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json();
    ok(stats.videoSubmit >= 1 && stats.videoPolls >= 1, 'A11 mock recorded submit + at least one status poll', JSON.stringify(stats));
    ok(stats.chat >= 1 && stats.images >= 1 && stats.models >= 1, 'A12 mock recorded chat/images/models calls', JSON.stringify(stats));
    const mp4 = await fetch(vid.result.url);
    ok(mp4.ok && (mp4.headers.get('content-type') || '').includes('video/mp4'), 'A13 resolved video URL serves video/mp4 bytes');

    // Direct-URL video shape still accepted (unit-level: extractVideoUrl)
    ok(G('extractVideoUrl')({ data: [{ url: 'http://x/v.mp4' }] }) === 'http://x/v.mp4' && G('extractVideoUrl')({ url: 'http://y/v.mp4' }) === 'http://y/v.mp4', 'A14 direct-URL response shapes still parsed (back-compat)');
  } catch (e) {
    fail++; fails.push('HARNESS ' + e.message); console.error('HARNESS ERROR', e);
  } finally {
    child.kill();
  }
  console.log('\nAPI SUMMARY: pass=' + pass + ' fail=' + fail);
  if (fails.length) console.log('FAILURES:\n- ' + fails.join('\n- '));
  process.exit(fail ? 1 : 0);
})();
