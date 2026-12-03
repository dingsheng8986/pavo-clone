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

    // Agnes-shaped video contract: POST /videos + host-root full-URL polling.
    const agnesCfg = {};
    for (const cap of ['llm', 'image', 'video']) agnesCfg[cap] = { enabled: true, baseUrl: BASE, apiKey: 'test-key', model: 'mock-' + cap };
    agnesCfg.video.model = 'video-model-test';
    agnesCfg.video.videoSubmitPath = '/videos';
    agnesCfg.video.statusPath = 'http://127.0.0.1:' + PORT + '/agnesapi?video_id={id}';
    localStorage.setItem('pavo_api_config', JSON.stringify(agnesCfg));
    ok(G('isConfigured')('video') && G('getCfg')().video.videoSubmitPath === '/videos', 'A15 Agnes-style video config loads (submit path /videos, full-URL status template)');

    const agnesVid = await G('runGeneration')('video', 'agnes harbor at dusk', { duration: 7, size: '720P', ratio: '9:16', pollIntervalMs: 50, pollTimeoutMs: 10000 });
    ok(agnesVid.real === true && agnesVid.result.type === 'video' && agnesVid.result.url.endsWith('/sample.mp4'), 'A16 Agnes-style video completes via video_id polling', agnesVid.result && agnesVid.result.url);
    ok(String(agnesVid.result.taskId || '').startsWith('agnes-task-'), 'A17 Agnes submit response video_id extracted as task id', String(agnesVid.result.taskId));
    let astats = await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json();
    ok(astats.agnesSubmit >= 1 && astats.lastAgnesBody && astats.lastAgnesBody.mode === 'text' && astats.lastAgnesBody.seconds === '7' && astats.lastAgnesBody.size === '720P' && astats.lastAgnesBody.aspect_ratio === '9:16' && astats.lastAgnesBody.model === 'video-model-test', 'A18 mock received Agnes text-mode body (mode/seconds string/size/aspect_ratio/model)', JSON.stringify(astats.lastAgnesBody));
    ok(astats.agnesPolls >= 1 && astats.lastAgnesPoll && astats.lastAgnesPoll.video_id === agnesVid.result.taskId && astats.lastAgnesPoll.model_name === '', 'A19 text-mode poll hit full-URL template with video_id and no model_name', JSON.stringify(astats.lastAgnesPoll));

    const keyVid = await G('runGeneration')('video', 'animate the keyframes', { duration: 4, firstFrame: 'https://cdn.example.test/first.png', lastFrame: 'https://cdn.example.test/last.png', pollIntervalMs: 50, pollTimeoutMs: 10000 });
    astats = await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json();
    ok(keyVid.real === true && astats.lastAgnesBody.mode === 'keyframe' && astats.lastAgnesBody.first_frame === 'https://cdn.example.test/first.png' && astats.lastAgnesBody.last_frame === 'https://cdn.example.test/last.png', 'A20 keyframe mode sends first_frame/last_frame', JSON.stringify(astats.lastAgnesBody));
    ok(astats.lastAgnesPoll && astats.lastAgnesPoll.model_name === 'video-model-test', 'A21 keyframe-mode poll appends model_name', JSON.stringify(astats.lastAgnesPoll));

    let submitQueueMsg = '';
    try { await G('runGeneration')('video', '__queue_full__', { pollIntervalMs: 50, pollTimeoutMs: 10000 }); } catch (e) { submitQueueMsg = e.message; }
    ok(submitQueueMsg.includes('Video queue is full'), 'A22 submit queue_full error surfaces provider message', submitQueueMsg);
    let pollQueueMsg = '';
    try { await G('runGeneration')('video', '__poll_queue_full__', { pollIntervalMs: 50, pollTimeoutMs: 10000 }); } catch (e) { pollQueueMsg = e.message; }
    ok(pollQueueMsg.includes('Video queue is full'), 'A23 poll queue_full error surfaces provider message', pollQueueMsg);

    const noStatusCfg = { model: 'video-model-test', videoSubmitPath: '/videos', statusPath: 'http://127.0.0.1:' + PORT + '/agnesapi?video_id={id}' };
    const noStatusUrl = await G('pollVideoResult')(BASE.replace(/\/v1$/, ''), { Authorization: 'Bearer test-key' }, noStatusCfg, 'no-status', { pollIntervalMs: 50, pollTimeoutMs: 10000 });
    ok(noStatusUrl.endsWith('/sample.mp4'), 'A24 poll response with a video URL but no status field is treated as complete', noStatusUrl);

    // V12: asset detail 智能生成 goes through the configured image API and stores the result on the look
    const beforeImg = (await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json()).images;
    const stA = G('getState')();
    stA.playletId = -1; stA.playletAssetDetail = { type: 'characters', idx: 0 }; stA.playletAssetLook = 0;
    await G('genPlayletAssetImage')();
    const afterImg = (await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json()).images;
    const look0 = G('currentPlaylet')().assets.characters[0].looks[0];
    ok(afterImg > beforeImg && look0.src.startsWith('data:image/png'), 'A25 asset detail generation calls the image API and stores the PNG on the look', look0.src.slice(0, 30));

    // V13 three-view: official-contract reference request (image: string[], size tier, ratio)
    const stV = G('getState')();
    stV.playletId = -1; stV.playletAssetDetail = { type: 'characters', idx: 0 }; stV.playletAssetLook = 0;
    const refUrl = 'http://127.0.0.1:' + PORT + '/ref-main.png';
    const lk0 = G('currentPlaylet')().assets.characters[0].looks[0];
    lk0.src = refUrl; lk0.threeViewSrc = ''; lk0.tvNote = '';
    const refBefore = (await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json()).imageRefAttempts;
    await G('genPlayletThreeView')();
    let vstats = await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json();
    const lk0b = G('currentPlaylet')().assets.characters[0].looks[0];
    ok(vstats.imageRefAttempts > refBefore && Array.isArray(vstats.lastImageBody.image) && vstats.lastImageBody.image.includes(refUrl), 'A26 three-view request carries the front portrait in the top-level image: string[] field', JSON.stringify(vstats.lastImageBody).slice(0, 220));
    ok(vstats.lastImageBody.size === '1K' && vstats.lastImageBody.ratio === '21:9', 'A27 three-view request uses the official size tier + WIDE 21:9 ratio (single landscape sheet)', JSON.stringify({ size: vstats.lastImageBody.size, ratio: vstats.lastImageBody.ratio }));
    ok(typeof vstats.lastImageBody.prompt === 'string' && vstats.lastImageBody.prompt.includes('横版宽幅') && vstats.lastImageBody.prompt.includes('面部特写') && vstats.lastImageBody.prompt.includes('侧面全身') && vstats.lastImageBody.prompt.includes('背面全身'), 'A27b three-view request uses the dedicated sheet prompt (four views in a row: 特写/正面/侧面/背面）', String(vstats.lastImageBody.prompt).slice(0, 120));
    ok(lk0b.threeViewSrc.startsWith('data:image/png') && lk0b.src === refUrl && lk0b.tvNote.includes('图生图'), 'A28 three-view stored separately from the portrait and labeled reference-generated', lk0b.tvNote);

    // Provider rejects the reference field -> exactly one text-only retry, labeled downgrade
    lk0b.desc = '__ref_unsupported__ 测试角色描述'; lk0b.threeViewSrc = ''; lk0b.tvNote = '';
    await G('genPlayletThreeView')();
    vstats = await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json();
    const lk0c = G('currentPlaylet')().assets.characters[0].looks[0];
    ok(lk0c.threeViewSrc.startsWith('data:image/png') && lk0c.tvNote.includes('降级'), 'A29 rejected reference field retries text-only and labels the downgrade', lk0c.tvNote);
    ok(vstats.lastImageBody && !vstats.lastImageBody.image, 'A30 the retry request drops the reference field');

    // No front portrait -> auto-chain: portrait first, then three-view referencing the
    // fresh Data-URI portrait (official docs allow Data URI references).
    stV.playletAssetDetail = { type: 'characters', idx: 1 }; stV.playletAssetLook = 0;
    const lk1 = G('currentPlaylet')().assets.characters[1].looks[0];
    lk1.src = ''; lk1.threeViewSrc = ''; lk1.tvNote = '';
    const imgBefore = (await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json()).images;
    await G('genPlayletThreeView')();
    const imgAfter = (await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json()).images;
    vstats = await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json();
    const lk1b = G('currentPlaylet')().assets.characters[1].looks[0];
    ok(imgAfter - imgBefore === 2 && lk1b.src.startsWith('data:image/png') && lk1b.threeViewSrc.startsWith('data:image/png'), 'A31 missing portrait auto-chains: portrait + three-view in two image calls', 'delta=' + (imgAfter - imgBefore));
    ok(Array.isArray(vstats.lastImageBody.image) && String(vstats.lastImageBody.image[0]).startsWith('data:image/png') && lk1b.tvNote.includes('图生图'), 'A32 chained three-view references the fresh Data-URI portrait', lk1b.tvNote);

    // Batch failure isolation: one __fail__ asset must not stop the other selected asset
    const pA = G('currentPlaylet')();
    const cA = pA.assets.characters[0], cB = pA.assets.characters[1];
    cA.looks[0].desc = '__fail__ 会失败的角色'; cB.looks[0].desc = '正常角色';
    G('getState')().assetBatchSel = ['characters:' + cA.id, 'characters:' + cB.id];
    await G('batchGenSelectedAssets')();
    const sumA = G('getState')().lastBatchSummary;
    const pAfter = G('currentPlaylet')();
    const cAa = pAfter.assets.characters.find(x => x.id === cA.id), cBa = pAfter.assets.characters.find(x => x.id === cB.id);
    ok(sumA && sumA.ok === 1 && sumA.fail === 1 && sumA.total === 2, 'A33 batch summary: one success + one failure, batch not aborted', JSON.stringify(sumA));
    ok((cAa.demoNote || '').includes('失败') && cBa.looks[0].src.startsWith('data:image/png'), 'A34 failed asset is labeled, successful asset stored its image');

    // V15: portrait framing guard — a composed character's base-portrait request
    // carries the framing suffix on the wire; the stored 描述 is never modified.
    const stP = G('getState')();
    stP.playletId = -1; stP.playletAssetDetail = { type: 'characters', idx: 2 }; stP.playletAssetLook = 0;
    const compLook = G('currentPlaylet')().assets.characters[2].looks[0];
    ok(!compLook.desc.includes('三视图') && compLook.desc.includes('单人正面全身站立') && compLook.desc.includes('比例9:16'), 'A35a composed seed character （李晓雅） base description is portrait-form', compLook.desc.slice(0, 60));
    byId('plad-desc').value = compLook.desc;
    await G('genPlayletAssetImage')();
    let pstats = await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json();
    ok(pstats.lastImageBody.prompt === compLook.desc + '，单人正面全身站立，纯白色背景，全身完整入镜不裁切', 'A35b base-portrait request for a composed character carries the framing suffix', String(pstats.lastImageBody.prompt).slice(-44));
    ok(G('currentPlaylet')().assets.characters[2].looks[0].desc === compLook.desc && G('currentPlaylet')().assets.characters[2].looks[0].src.startsWith('data:image/png'), 'A35c stored 描述 unchanged by the guard (suffix is send-only); portrait stored');

    // V15: verbatim originals (which carry 三视图 wording) are sent exactly as
    // stored — read the pristine seed copy from storage (the live object above
    // had its desc overwritten by the A33 failure fixture).
    const verbDesc = G('samplePlaylets')().find(p => p.id === -1).assets.characters[0].looks[0].desc;
    ok(verbDesc.startsWith('以三视图与角色设定图的形式呈现林小夏的形象') && verbDesc.includes('四个视角'), 'A36a verbatim 林小夏 prompt intact in seed storage (three-view wording included)');
    stP.playletAssetDetail = { type: 'characters', idx: 0 }; stP.playletAssetLook = 0;
    byId('plad-desc').value = verbDesc;
    await G('genPlayletAssetImage')();
    pstats = await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json();
    ok(pstats.lastImageBody.prompt === verbDesc, 'A36b verbatim prompt is sent as-is (no framing suffix appended)', String(pstats.lastImageBody.prompt).slice(0, 40));
  } catch (e) {
    fail++; fails.push('HARNESS ' + e.message); console.error('HARNESS ERROR', e);
  } finally {
    child.kill();
  }
  console.log('\nAPI SUMMARY: pass=' + pass + ' fail=' + fail);
  if (fails.length) console.log('FAILURES:\n- ' + fails.join('\n- '));
  process.exit(fail ? 1 : 0);
})();
