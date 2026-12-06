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

    // V22.3: pin the three-view template loader OFF for the legacy suites
    // below (they predate it and assert portrait-only sheet requests, and
    // the harness must not depend on the live Pages file); the V22.3
    // section at the end re-stubs it per case.
    sandbox.loadThreeViewTemplate = async () => '';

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
    ok(vstats.lastImageBody.size === '1K' && vstats.lastImageBody.ratio === '16:9', 'A27 V22.4 three-view strip request uses the official size tier + 16:9 ratio (3-panel strip; 21:9 retired)', JSON.stringify({ size: vstats.lastImageBody.size, ratio: vstats.lastImageBody.ratio }));
    ok(typeof vstats.lastImageBody.prompt === 'string' && vstats.lastImageBody.prompt.includes('横版图片') && vstats.lastImageBody.prompt.includes('恰好三个全身分格') && vstats.lastImageBody.prompt.includes('正面全身') && vstats.lastImageBody.prompt.includes('侧面全身') && vstats.lastImageBody.prompt.includes('背面全身') && vstats.lastImageBody.prompt.includes('不得出现面部特写或半身像分格') && !vstats.lastImageBody.prompt.includes('恰好四个分格'), 'A27b V22.4 strip prompt: exactly 3 full-body panels （正面/侧面/背面）, close-up panel banned from the model request', String(vstats.lastImageBody.prompt).slice(0, 120));
    ok(lk0b.threeViewSrc.startsWith('data:image/png') && lk0b.src === refUrl && lk0b.tvNote.includes('图生图'), 'A28 three-view stored separately from the portrait and labeled reference-generated', lk0b.tvNote);
    ok(lk0b.tvStripSrc === '' && lk0b.threeViewSrc.startsWith('data:image/png') && lk0b.tvFallback === true && lk0b.tvNote.includes('三视图（特写拼合失败，仅三格）'), 'A28b fallback: no canvas/Image in the harness -> strip stored as the sheet and flagged; V22.10: the data-URI strip is NOT duplicated on tvStripSrc', lk0b.tvNote);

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

    // V17: episode segment generation is wired to the project's OWN asset
    // library — a shot's @referenced looks' generated images are fed into the
    // keyframe (image) and video requests instead of being display-only.
    const segP17 = (over = {}) => Object.assign({ name: '片段1', duration: 5, prompt: '@张飞 - 基础形象 走进 @隆中 - 基础形象', status: '未生成', kf: '未生成', video: '未生成', src: '', videoUrl: '', log: [], kfHist: [], videoHist: [] }, over);
    const proj17 = { id: 987001, title: 'V17参考测试', style: '三国真人古风', assets: {
      characters: [{ id: 'v17c1', name: '张飞', looks: [{ name: '基础形象', desc: '张飞', src: 'data:image/png;base64,REFZF', grad: 1 }] }],
      scenes: [{ id: 'v17s1', name: '隆中', looks: [{ name: '基础形象', desc: '隆中', src: 'https://cdn.example.test/longzhong.png', grad: 2 }, { name: '雪景', desc: '隆中雪景', src: 'https://cdn.example.test/longzhong-snow.png', grad: 3 }] }],
      props: [] }, episodes: [] };
    const sh17 = { name: '拜访', prompt: '@张飞 - 基础形象 走进 @隆中 - 基础形象', refs: ['张飞 - 基础形象', '隆中 - 基础形象'], segments: [] };
    const ep17 = { n: 1, title: '测试集', shots: [sh17] };
    const sgA = segP17(); sh17.segments.push(sgA);
    const okA = await G('genSegmentCore')(proj17, ep17, sh17, sgA, 'image', null);
    let s17 = await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json();
    ok(okA && Array.isArray(s17.lastImageBody.image) && s17.lastImageBody.image.length === 2 && s17.lastImageBody.image[0] === 'data:image/png;base64,REFZF' && s17.lastImageBody.image[1] === 'https://cdn.example.test/longzhong.png', 'A37 keyframe request carries the referenced asset-library images in @ref order (data URI + http URL)', JSON.stringify(s17.lastImageBody.image || null));
    ok(sgA.kf === '已生成' && sgA.kfNote === '参考：张飞、隆中' && (sgA.kfHist[sgA.kfHist.length - 1] || {}).note === '参考：张飞、隆中', 'A38 keyframe result + history entry record which references were used', sgA.kfNote);

    // Video with http asset images but no keyframe yet -> Agnes reference mode
    // (data-URI references cannot be used for video and are skipped).
    const sgB = segP17(); sh17.segments.push(sgB);
    const okB = await G('genSegmentCore')(proj17, ep17, sh17, sgB, 'video', null);
    s17 = await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json();
    ok(okB && s17.lastAgnesBody.mode === 'reference' && JSON.stringify(s17.lastAgnesBody.images) === JSON.stringify(['https://cdn.example.test/longzhong.png']), 'A39 video submits reference mode with the http asset images only', JSON.stringify(s17.lastAgnesBody));
    ok(sgB.video === '已生成' && sgB.videoNote === '参考：隆中' && (sgB.videoHist[sgB.videoHist.length - 1] || {}).note === '参考：隆中', 'A40 video history entry records the reference used', sgB.videoNote);

    // Video where the only referenced image is a local data URI -> text mode
    // with the honest label (Agnes needs public URLs).
    const proj17b = { id: 987002, title: 'V17本地图测试', style: '现代都市写实风', assets: {
      characters: [{ id: 'v17c2', name: '张飞', looks: [{ name: '基础形象', desc: '张飞', src: 'data:image/png;base64,REFZF', grad: 1 }] }],
      scenes: [{ id: 'v17s2', name: '隆中', looks: [{ name: '基础形象', desc: '隆中', src: '', grad: 2 }] }],
      props: [] }, episodes: [] };
    const sh17b = { name: '独行', prompt: '@张飞 - 基础形象', refs: ['张飞 - 基础形象', '隆中 - 基础形象'], segments: [] };
    const ep17b = { n: 1, title: '测试集', shots: [sh17b] };
    const sgC = segP17({ prompt: '@张飞 - 基础形象' }); sh17b.segments.push(sgC);
    const okC = await G('genSegmentCore')(proj17b, ep17b, sh17b, sgC, 'video', null);
    s17 = await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json();
    ok(okC && s17.lastAgnesBody.mode === 'text' && !s17.lastAgnesBody.images && sgC.videoNote === '本地图片无法作视频参考，已按文字生成', 'A41 data-URI-only references fall back to text mode with the honest label', sgC.videoNote + ' / ' + JSON.stringify(s17.lastAgnesBody));

    // Referenced assets with NO generated image -> text-only keyframe + label;
    // and a named look （雪景） resolves to that look's image, not the default.
    const proj17c = { id: 987003, title: 'V17未生成测试', style: '现代都市写实风', assets: {
      characters: [{ id: 'v17c3', name: '张飞', looks: [{ name: '基础形象', desc: '张飞', src: '', grad: 1 }] }],
      scenes: [{ id: 'v17s3', name: '隆中', looks: [{ name: '基础形象', desc: '隆中', src: '', grad: 2 }] }],
      props: [] }, episodes: [] };
    const sh17c = { name: '空镜', prompt: '@张飞 - 基础形象', refs: ['张飞 - 基础形象', '隆中 - 基础形象'], segments: [] };
    const ep17c = { n: 1, title: '测试集', shots: [sh17c] };
    const sgD = segP17({ prompt: '@张飞 - 基础形象' }); sh17c.segments.push(sgD);
    await G('genSegmentCore')(proj17c, ep17c, sh17c, sgD, 'image', null);
    s17 = await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json();
    ok(s17.lastImageBody && !s17.lastImageBody.image && sgD.kfNote === '参考资产尚未生成形象，已按文字生成', 'A42 un-generated referenced assets -> text-only keyframe with the honest label', sgD.kfNote);
    proj17c.assets.scenes[0].looks.push({ name: '雪景', desc: '隆中雪景', src: 'https://cdn.example.test/snow.png', grad: 3 });
    const sh17d = { name: '雪夜', prompt: '@隆中 - 雪景', refs: ['隆中 - 雪景'], segments: [] };
    const ep17d = { n: 1, title: '测试集', shots: [sh17d] };
    const sgE = segP17({ prompt: '@隆中 - 雪景' }); sh17d.segments.push(sgE);
    await G('genSegmentCore')(proj17c, ep17d, sh17d, sgE, 'image', null);
    s17 = await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json();
    ok(Array.isArray(s17.lastImageBody.image) && s17.lastImageBody.image.length === 1 && s17.lastImageBody.image[0] === 'https://cdn.example.test/snow.png' && sgE.kfNote === '参考：隆中', 'A43 a named look （雪景） resolves to that look image, not the default look', JSON.stringify(s17.lastImageBody.image || null));

    // A segment whose generated keyframe is a public URL drives video
    // keyframe mode (first_frame), ahead of asset references.
    const sgF = segP17({ src: 'https://cdn.example.test/kf.png', kf: '已生成' }); sh17.segments.push(sgF);
    const okF = await G('genSegmentCore')(proj17, ep17, sh17, sgF, 'video', null);
    s17 = await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json();
    ok(okF && s17.lastAgnesBody.mode === 'keyframe' && s17.lastAgnesBody.first_frame === 'https://cdn.example.test/kf.png' && sgF.videoNote === '首帧：本片段关键帧', 'A44 http keyframe drives video keyframe mode (first_frame) with its label', JSON.stringify(s17.lastAgnesBody));

    // V18: regeneration is append-only — generating a keyframe twice keeps
    // BOTH results as history entries (each with note + timestamp), the
    // first entry is never overwritten, and current = the newest entry.
    const sgG = segP17(); sh17.segments.push(sgG);
    await G('genSegmentCore')(proj17, ep17, sh17, sgG, 'image', null);
    const gFirst = JSON.stringify(sgG.kfHist[0]);
    await G('genSegmentCore')(proj17, ep17, sh17, sgG, 'image', null);
    ok(sgG.kfHist.length === 2 && sgG.kfSel === 1 && JSON.stringify(sgG.kfHist[0]) === gFirst && sgG.kfHist.every(h => h.note === '参考：张飞、隆中' && !!h.time) && sgG.src === sgG.kfHist[1].src, 'A45 keyframe regeneration appends: history holds both generations, first entry untouched, current = newest', JSON.stringify(sgG.kfHist.map(h => h.time)));

    // The SELECTED keyframe (not merely the newest) is what video generation
    // forwards as first_frame: select entry #0 of two and generate a video.
    const sgH = segP17({ kf: '已生成', kfSel: 0, src: 'https://cdn.example.test/kf-A.png',
      kfHist: [{ src: 'https://cdn.example.test/kf-A.png', grad: 1, note: '参考：张飞、隆中', time: '10:00:01' }, { src: 'https://cdn.example.test/kf-B.png', grad: 2, note: '参考：张飞、隆中', time: '10:02:03' }] });
    sh17.segments.push(sgH);
    const okH = await G('genSegmentCore')(proj17, ep17, sh17, sgH, 'video', null);
    s17 = await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json();
    ok(okH && s17.lastAgnesBody.mode === 'keyframe' && s17.lastAgnesBody.first_frame === 'https://cdn.example.test/kf-A.png' && sgH.kfSel === 0, 'A46 the selected (older) keyframe entry is forwarded as first_frame, not the newest one', JSON.stringify(s17.lastAgnesBody));

    // Videos are append-only too.
    const sgI = segP17(); sh17.segments.push(sgI);
    await G('genSegmentCore')(proj17, ep17, sh17, sgI, 'video', null);
    const iFirst = JSON.stringify(sgI.videoHist[0]);
    await G('genSegmentCore')(proj17, ep17, sh17, sgI, 'video', null);
    ok(sgI.videoHist.length === 2 && sgI.videoSel === 1 && JSON.stringify(sgI.videoHist[0]) === iFirst && sgI.videoUrl === sgI.videoHist[1].url, 'A47 video regeneration appends: both generations kept, current = newest', JSON.stringify(sgI.videoHist.map(h => h.time)));

    // V19: anchoring. Six references (4 characters + 1 scene + 1 prop) in a
    // scrambled @order must be sent kind-first （角色→场景→道具）, capped at
    // 5, with the squeezed-out asset named in the note; the sent prompt
    // opens with the 【参考图说明】 mapping and contains no @chips; the
    // STORED prompt keeps its @chips untouched.
    const proj48 = { id: 987101, title: 'V19锚定测试', style: '三国真人古风', assets: {
      characters: [
        { id: 'a48zf', name: '张飞', looks: [{ name: '基础形象', desc: '张飞', src: 'https://cdn.example.test/zf.png', grad: 1 }] },
        { id: 'a48lb', name: '刘备', looks: [{ name: '基础形象', desc: '刘备', src: 'https://cdn.example.test/lb.png', grad: 1 }] },
        { id: 'a48gy', name: '关羽', looks: [{ name: '基础形象', desc: '关羽', src: 'https://cdn.example.test/gy.png', grad: 1 }] },
        { id: 'a48pr', name: '仆人', looks: [{ name: '基础形象', desc: '仆人', src: 'https://cdn.example.test/pr.png', grad: 1 }] }],
      scenes: [{ id: 'a48lz', name: '隆中', looks: [{ name: '基础形象', desc: '隆中', src: 'https://cdn.example.test/lz.png', grad: 2 }] }],
      props: [{ id: 'a48mt', name: '摩托', looks: [{ name: '基础形象', desc: '摩托', src: 'https://cdn.example.test/mt.png', grad: 3 }] }] }, episodes: [] };
    const sh48 = { name: '首次拜访·摩托', prompt: '三兄弟到访', refs: ['隆中 - 基础形象', '摩托 - 基础形象', '仆人 - 基础形象', '关羽 - 基础形象', '刘备 - 基础形象', '张飞 - 基础形象'], segments: [] };
    const ep48 = { n: 1, title: '测试集', shots: [sh48] };
    const sg48 = segP17({ prompt: '@仆人 - 基础形象 在 @隆中 - 基础形象 门口拦住 @张飞 - 基础形象' }); sh48.segments.push(sg48);
    await G('genSegmentCore')(proj48, ep48, sh48, sg48, 'image', null);
    s17 = await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json();
    const sentImgs48 = s17.lastImageBody.image || [];
    ok(JSON.stringify(sentImgs48) === JSON.stringify(['https://cdn.example.test/pr.png', 'https://cdn.example.test/gy.png', 'https://cdn.example.test/lb.png', 'https://cdn.example.test/zf.png', 'https://cdn.example.test/lz.png']), 'A48 references are sent 角色→场景→道具 (stable by @order), capped at 5', JSON.stringify(sentImgs48));
    const sentPrompt48 = s17.lastImageBody.prompt || '';
    ok(sentPrompt48.startsWith('【参考图说明】第1张参考图是角色「仆人」（基础形象）') && sentPrompt48.includes('第5张参考图是场景「隆中」（基础形象）') && sentPrompt48.includes('不得更换人物形象') && !sentPrompt48.includes('@'), 'A49 keyframe send-draft opens with the per-image 【参考图说明】 mapping and has every @chip replaced by a plain name', sentPrompt48.slice(0, 80));
    const lastKf48 = sg48.kfHist[sg48.kfHist.length - 1] || {};
    ok(sg48.kfNote === '参考：仆人、关羽、刘备、张飞、隆中（摩托因上限未传入）' && JSON.stringify((lastKf48.refs || []).map(r => r.name)) === JSON.stringify(['仆人', '关羽', '刘备', '张飞', '隆中']) && sg48.prompt.includes('@仆人 - 基础形象'), 'A50 the capped-out asset （摩托） is named in the note, the entry keeps the references actually sent, and the STORED prompt is untouched', sg48.kfNote);

    // V19 video reference mode: @refs become <Picture N> in the sent draft,
    // with the same mapping paragraph up front.
    const sh49 = { name: '到访', prompt: '下马', refs: ['张飞 - 基础形象', '隆中 - 基础形象'], segments: [] };
    const ep49 = { n: 1, title: '测试集', shots: [sh49] };
    const sg49 = segP17({ prompt: '@张飞 - 基础形象 在 @隆中 - 基础形象 前下马' }); sh49.segments.push(sg49);
    await G('genSegmentCore')(proj48, ep49, sh49, sg49, 'video', null);
    s17 = await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json();
    const sentVideo49 = s17.lastAgnesBody || {};
    const lastVid49 = sg49.videoHist[sg49.videoHist.length - 1] || {};
    ok(sentVideo49.mode === 'reference' && JSON.stringify(sentVideo49.images) === JSON.stringify(['https://cdn.example.test/zf.png', 'https://cdn.example.test/lz.png']) && String(sentVideo49.prompt).includes('<Picture 1>是角色「张飞」（基础形象）') && String(sentVideo49.prompt).includes('<Picture 2>是场景「隆中」（基础形象）') && String(sentVideo49.prompt).includes('<Picture 1> 在 <Picture 2> 前下马') && !String(sentVideo49.prompt).includes('@') && JSON.stringify((lastVid49.refs || []).map(r => r.name)) === JSON.stringify(['张飞', '隆中']), 'A51 video reference send-draft maps @refs to <Picture N> with the mapping paragraph, and the entry keeps its references', String(sentVideo49.prompt).slice(0, 100));

    // V22: the project's 风格库 selection now rides on every SENT prompt
    // (before V22 it only leaked in via auto-composed asset descriptions
    // and never reached keyframe/video requests at all).
    const segP22 = (over = {}) => Object.assign({ name: '片段1', duration: 5, prompt: '少女走进小镇', status: '未生成', kf: '未生成', video: '未生成', src: '', videoUrl: '', log: [], kfHist: [], videoHist: [] }, over);
    const proj22 = { id: 987201, title: 'V22风格测试', style: '宫崎骏画风', assets: { characters: [], scenes: [], props: [] }, episodes: [] };
    const sh22 = { name: '开场', prompt: '少女走进小镇', refs: [], segments: [] };
    const ep22 = { n: 1, title: '测试集', shots: [sh22] };
    const sg22a = segP22(); sh22.segments.push(sg22a);
    await G('genSegmentCore')(proj22, ep22, sh22, sg22a, 'image', null);
    s17 = await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json();
    ok(String(s17.lastImageBody.prompt).includes('，整体视觉风格：宫崎骏画风') && sg22a.prompt === '少女走进小镇', 'A52 keyframe request carries the built-in style directive; the STORED segment prompt is unchanged', String(s17.lastImageBody.prompt));
    const sg22b = segP22(); sh22.segments.push(sg22b);
    await G('genSegmentCore')(proj22, ep22, sh22, sg22b, 'video', null);
    s17 = await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json();
    ok(String((s17.lastAgnesBody || {}).prompt).includes('，整体视觉风格：宫崎骏画风'), 'A53 video request carries the built-in style directive', String((s17.lastAgnesBody || {}).prompt));
    // A saved 自定义风格 rides verbatim — the user's own text IS the directive.
    localStorage.setItem('pavo_playlet_styles', JSON.stringify(['低饱和胶片感的县城故事风格']));
    const proj22c = { id: 987202, title: 'V22自定义风格', style: '低饱和胶片感的县城故事风格', assets: { characters: [{ id: 'v22c1', name: '小满', looks: [{ name: '基础形象', desc: '一位县城少女', src: '', grad: 1 }] }], scenes: [], props: [] }, episodes: [] };
    await G('regenAssetCore')(proj22c, '角色', proj22c.assets.characters[0], null);
    s17 = await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json();
    ok(String(s17.lastImageBody.prompt).includes('，低饱和胶片感的县城故事风格') && !String(s17.lastImageBody.prompt).includes('整体视觉风格：低饱和'), 'A54 custom style text rides the asset request verbatim (no 整体视觉风格 prefix)', String(s17.lastImageBody.prompt));
    // A description that already names the style gets no duplicate directive.
    const proj22d = { id: 987203, title: 'V22去重', assetStyle: '90年代写实电影风格', style: '', assets: { characters: [{ id: 'v22d1', name: '林小夏', looks: [{ name: '基础形象', desc: '一位少女。画面风格为90年代写实电影风格。', src: '', grad: 1 }] }], scenes: [], props: [] }, episodes: [] };
    await G('regenAssetCore')(proj22d, '角色', proj22d.assets.characters[0], null);
    s17 = await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json();
    ok(!String(s17.lastImageBody.prompt).includes('整体视觉风格'), 'A55 a description already naming the style is sent without a duplicate directive', String(s17.lastImageBody.prompt));
    ok(G('threeViewPrompt')({ name: '小满' }, { name: '基础形象', desc: '一位少女' }, proj22).includes('，整体视觉风格：宫崎骏画风'), 'A56 three-view sheet prompt carries the style directive');
    localStorage.removeItem('pavo_playlet_styles');

    // V22.3: fixed NEUTRAL template replaces V22.2 sibling anchoring. The
    // wire payload is [portrait, template data URI]; a sibling character's
    // sheet present in the same project must NEVER ride along — the V22.2
    // design leaked 刘备's face into 关羽's close-up panel, regression-
    // tested explicitly in A57b/A59 below.
    const TPL_URI = 'data:image/jpeg;base64,TVTPLATE';
    sandbox.loadThreeViewTemplate = async () => TPL_URI;
    const stT = G('getState')();
    stT.playletId = -1; stT.playletAssetDetail = { type: 'characters', idx: 0 }; stT.playletAssetLook = 0;
    const tvChars = G('currentPlaylet')().assets.characters;
    const PORTRAIT_URL = 'http://127.0.0.1:' + PORT + '/tv-portrait.png';
    const SIBLING_URL = 'http://127.0.0.1:' + PORT + '/tv-anchor.png';
    tvChars.forEach(ch => (ch.looks || []).forEach(l => { l.threeViewSrc = ''; }));
    tvChars[1].looks[0].threeViewSrc = SIBLING_URL; // a sibling sheet EXISTS in the project…
    tvChars[0].looks[0].src = PORTRAIT_URL; tvChars[0].looks[0].threeViewSrc = ''; tvChars[0].looks[0].tvNote = '';
    tvChars[0].looks[0].desc = '测试角色，黑色长发，红色外套';
    await G('genPlayletThreeView')();
    let tstats = await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json();
    ok(JSON.stringify(tstats.lastImageBody.image) === JSON.stringify([PORTRAIT_URL, TPL_URI]), 'A57a sheet request sends image[] = [portrait, fixed template] in that exact order', JSON.stringify(tstats.lastImageBody.image));
    ok(!JSON.stringify(tstats.lastImageBody.image || []).includes(SIBLING_URL), 'A57b REGRESSION （刘备-face failure): the sibling sheet present in the project is NOT in the payload', JSON.stringify(tstats.lastImageBody.image));
    ok(String(tstats.lastImageBody.prompt).includes('无脸的灰色人体模型版式模板') && String(tstats.lastImageBody.prompt).includes('人物的面部只能来自第1张参考图'), 'A57c sheet prompt assigns image 2 the faceless-mannequin layout role', String(tstats.lastImageBody.prompt).slice(0, 160));
    ok(G('currentPlaylet')().assets.characters[0].looks[0].tvNote.includes('版式参考：固定模板'), 'A57d history note records the fixed template', G('currentPlaylet')().assets.characters[0].looks[0].tvNote);
    const lk57 = G('currentPlaylet')().assets.characters[0].looks[0];
    ok(lk57.tvStripSrc === '' && lk57.threeViewSrc.startsWith('data:image/png') && lk57.tvFallback === true && lk57.tvNote.includes('三视图（特写拼合失败，仅三格）'), 'A57f fallback path on the wire flow: harness has no canvas, so the strip is stored as the sheet + fallback labeled in the note; V22.10: no data-URI duplicate on tvStripSrc', lk57.tvNote);
    ok(G('currentPlaylet')().assets.characters[0].looks[0].desc === '测试角色，黑色长发，红色外套', 'A57e the stored description is never mutated by sheet generation');
    // Template unavailable -> portrait-only request, solo role wording, honest note.
    sandbox.loadThreeViewTemplate = async () => '';
    const PORTRAIT2_URL = 'http://127.0.0.1:' + PORT + '/tv-portrait2.png';
    tvChars[0].looks[0].src = PORTRAIT2_URL; tvChars[0].looks[0].tvNote = '';
    await G('genPlayletThreeView')();
    tstats = await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json();
    ok(JSON.stringify(tstats.lastImageBody.image) === JSON.stringify([PORTRAIT2_URL]) && !String(tstats.lastImageBody.prompt).includes('第2张参考图') && String(tstats.lastImageBody.prompt).includes('形象与参考图中的正面照完全一致'), 'A58 template unavailable -> image[] = [portrait] only, solo role wording', JSON.stringify(tstats.lastImageBody.image));
    ok(G('currentPlaylet')().assets.characters[0].looks[0].tvNote.includes('未用版式模板'), 'A58b history note honestly records the missing template', G('currentPlaylet')().assets.characters[0].looks[0].tvNote);
    // Even with TWO sibling sheets in the project, the payload stays
    // [portrait, template] — siblings never enter the request.
    sandbox.loadThreeViewTemplate = async () => TPL_URI;
    tvChars[2].looks[0].threeViewSrc = 'http://127.0.0.1:' + PORT + '/tv-anchor-late.png';
    await G('genPlayletThreeView')();
    tstats = await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json();
    ok(JSON.stringify(tstats.lastImageBody.image) === JSON.stringify([PORTRAIT2_URL, TPL_URI]) && !JSON.stringify(tstats.lastImageBody.image || []).includes('tv-anchor'), 'A59 two sibling sheets in the project -> payload is still [portrait, template]; no sibling sheet is ever sent', JSON.stringify(tstats.lastImageBody.image));
    // V22.3: character base-portrait requests carry an explicit 9:16 ratio
    // (before V22.3 no ratio parameter was sent at all — see QA.md V22.3).
    const stR = G('getState')();
    stR.playletId = -1; stR.playletAssetDetail = { type: 'characters', idx: 1 }; stR.playletAssetLook = 0;
    await G('genPlayletAssetImage')();
    tstats = await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json();
    ok(tstats.lastImageBody.ratio === '9:16', 'A60 character base-portrait request sends ratio 9:16 explicitly', JSON.stringify({ ratio: tstats.lastImageBody.ratio }));

    // V22.5: composition must work with REAL cross-origin images. The strip
    // is requested as base64 on Agnes-shaped configs (data URI = always
    // canvas-safe); the outcome is flagged on the look; a fallback sheet
    // still renders as the 4-panel layout in the DOM.
    const stT61 = G('getState')();
    stT61.playletId = -1; stT61.playletAssetDetail = { type: 'characters', idx: 0 }; stT61.playletAssetLook = 0;
    sandbox.loadThreeViewTemplate = async () => TPL_URI;
    const cfg61 = JSON.parse(localStorage.getItem('pavo_api_config'));
    cfg61.image.model = 'agnes-image-2.5-flash';
    localStorage.setItem('pavo_api_config', JSON.stringify(cfg61));
    const lk61 = tvChars[0].looks[0];
    lk61.src = PORTRAIT2_URL; lk61.threeViewSrc = ''; lk61.tvStripSrc = ''; lk61.tvNote = ''; lk61.tvFallback = false;
    await G('genPlayletThreeView')();
    tstats = await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json();
    ok(tstats.lastImageBody.return_base64 === true && tstats.lastImageBody.response_format === 'b64_json' && tstats.lastImageBody.extra_body && tstats.lastImageBody.extra_body.response_format === 'b64_json', 'A61 Agnes-shaped config: the strip request asks for base64 output (return_base64 + top-level response_format + extra_body.response_format=b64_json; V22.7 added the OpenAI-standard top-level field)', JSON.stringify({ rb: tstats.lastImageBody.return_base64, rf: tstats.lastImageBody.response_format, eb: tstats.lastImageBody.extra_body }));
    ok(lk61.tvStripSrc === '' && lk61.threeViewSrc.startsWith('data:image/png') && lk61.tvFallback === true && lk61.tvNote.includes('特写拼合失败'), 'A62 the returned strip is a data URI; the no-canvas harness takes the fallback and the look is FLAGGED tvFallback with the honest note; V22.10: the strip lives only in threeViewSrc (tvStripSrc dropped)', lk61.tvNote);
    // Non-Agnes config: the plain URL flow is untouched (no b64 fields).
    cfg61.image.model = 'mock-image';
    localStorage.setItem('pavo_api_config', JSON.stringify(cfg61));
    lk61.threeViewSrc = ''; lk61.tvStripSrc = ''; lk61.tvNote = ''; lk61.tvFallback = false;
    await G('genPlayletThreeView')();
    tstats = await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json();
    ok(!('return_base64' in tstats.lastImageBody) && !('extra_body' in tstats.lastImageBody), 'A63 non-Agnes config keeps the plain URL flow (no base64 fields in the strip request)', JSON.stringify(Object.keys(tstats.lastImageBody)));
    // Display guarantee on real flow data: the fallback look renders the
    // DOM 4-panel composite; a composed sheet renders as the single image.
    const html64 = G('playletAssetDetailHtml')(G('currentPlaylet')());
    ok(html64.includes('plad-sheetfb') && html64.includes('tv-p1') && html64.includes(PORTRAIT2_URL) && html64.includes('tv-strip'), 'A64 fallback sheet renders the DOM 4-panel composite in the asset detail page');
    lk61.threeViewSrc = 'data:image/jpeg;base64,COMPOSED'; lk61.tvFallback = false;
    const html64b = G('playletAssetDetailHtml')(G('currentPlaylet')());
    ok(!html64b.includes('plad-sheetfb') && html64b.includes('data:image/jpeg;base64,COMPOSED'), 'A64b composed sheet renders as the single stored image');

    // V22.6: character portraits are requested as base64 on Agnes-shaped
    // configs, so a freshly generated portrait is itself a Data URI and the
    // three-view sheet can compose end-to-end (the V22.5 gap: the strip was
    // a Data URI but the portrait was still a no-CORS CDN URL, so the file
    // still fell back). Agnes config: the portrait request carries the b64
    // fields and the look stores a Data URI with portraitB64=true.
    const cfg65 = JSON.parse(localStorage.getItem('pavo_api_config'));
    cfg65.image.model = 'agnes-image-2.5-flash';
    localStorage.setItem('pavo_api_config', JSON.stringify(cfg65));
    const stT65 = G('getState')();
    stT65.playletId = -1; stT65.playletAssetDetail = { type: 'characters', idx: 0 }; stT65.playletAssetLook = 0;
    const lk65 = tvChars[0].looks[0];
    lk65.src = ''; lk65.portraitB64 = false;
    await G('genPlayletAssetImage')();
    tstats = await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json();
    ok(tstats.lastImageBody.return_base64 === true && tstats.lastImageBody.response_format === 'b64_json' && tstats.lastImageBody.extra_body && tstats.lastImageBody.extra_body.response_format === 'b64_json' && tstats.lastImageBody.ratio === '9:16', 'A65 Agnes-shaped config: the character-portrait request asks for base64 output (return_base64 + response_format + extra_body.response_format=b64_json) at ratio 9:16', JSON.stringify({ rb: tstats.lastImageBody.return_base64, ratio: tstats.lastImageBody.ratio }));
    ok(lk65.src.startsWith('data:image/png') && lk65.portraitB64 === true, 'A65b Agnes portrait is stored as a Data URI with portraitB64=true', lk65.src.slice(0, 30));
    // Non-Agnes config: no b64 fields on the portrait request (plain URL flow).
    // (The mock always answers b64_json, so the stored form is only proven
    // at the request level here; URL storage with portraitB64=false is
    // covered by R48d in the runtime harness.)
    cfg65.image.model = 'mock-image';
    localStorage.setItem('pavo_api_config', JSON.stringify(cfg65));
    lk65.src = ''; lk65.portraitB64 = false;
    await G('genPlayletAssetImage')();
    tstats = await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json();
    ok(!('return_base64' in tstats.lastImageBody) && !('extra_body' in tstats.lastImageBody), 'A66 non-Agnes config: the portrait request carries no base64 fields', JSON.stringify(Object.keys(tstats.lastImageBody)));
    // Auto-chain: the portrait step of a three-view generation also asks
    // for base64 (Agnes), so the chained strip request references a Data
    // URI portrait and the look keeps portraitB64=true.
    cfg65.image.model = 'agnes-image-2.5-flash';
    localStorage.setItem('pavo_api_config', JSON.stringify(cfg65));
    sandbox.loadThreeViewTemplate = async () => TPL_URI;
    // Clear BOTH the look src and the asset-level src: assetLooks restores
    // looks[0].src from a.src when no look has one, which would skip the chain.
    lk65.src = ''; tvChars[0].src = ''; lk65.portraitB64 = false; lk65.threeViewSrc = ''; lk65.tvStripSrc = ''; lk65.tvNote = ''; lk65.tvFallback = false;
    const bodiesBefore67 = (await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json()).imageBodies.length;
    await G('genPlayletThreeView')();
    tstats = await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json();
    const newBodies67 = tstats.imageBodies.slice(bodiesBefore67);
    ok(newBodies67.length === 2 && newBodies67[0].return_base64 === true && newBodies67[0].extra_body && newBodies67[0].extra_body.response_format === 'b64_json' && newBodies67[1].return_base64 === true, 'A67 auto-chain portrait step requests base64 (and the strip does too) — two image calls, both b64', JSON.stringify(newBodies67.map(b => ({ rb: b.return_base64, ratio: b.ratio }))));
    ok(lk65.src.startsWith('data:image/png') && lk65.portraitB64 === true && lk65.threeViewSrc.startsWith('data:image/png') && lk65.tvStripSrc === '', 'A67b chained portrait stored as Data URI with portraitB64=true; sheet also a Data URI; V22.10: no strip duplicate on tvStripSrc', lk65.tvNote);

    // V22.7: the REAL provider shapes. Every b64 proof above ran against
    // the mock's default branch, which returns b64_json UNCONDITIONALLY —
    // circular evidence (the live V22.6 failure disproved the assumption
    // for the real provider). The mock now has fixtures for the shapes a
    // real provider can actually answer with; the client's diagnostics
    // must attribute each one correctly.
    const stT68 = G('getState')();
    stT68.playletId = -1; stT68.playletAssetDetail = { type: 'characters', idx: 0 }; stT68.playletAssetLook = 0;
    sandbox.loadThreeViewTemplate = async () => TPL_URI;
    const origDesc68 = lk65.desc;
    // Shape 1: provider IGNORES the base64 fields and returns only a URL.
    byId('plad-desc').value = '测试角色 __url_only__，黑色长发';
    lk65.desc = '测试角色 __url_only__，黑色长发';
    lk65.src = ''; lk65.portraitB64 = false; lk65.portraitDiag = null;
    await G('genPlayletAssetImage')();
    tstats = await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json();
    ok(tstats.lastImageBody.return_base64 === true && tstats.lastImageBody.response_format === 'b64_json', 'A68 the portrait request DID ask for base64 (the fixture provider ignores it)', JSON.stringify({ rb: tstats.lastImageBody.return_base64, rf: tstats.lastImageBody.response_format }));
    ok(lk65.src.includes('/sample.png') && lk65.portraitB64 === false && lk65.portraitStore === 'url-response' && lk65.portraitDiag && lk65.portraitDiag.resp === 'url' && lk65.portraitDiag.req === true && lk65.portraitDiag.dropped === false, 'A68b URL-only response: portrait stored as a URL and the diag records resp=url / store=url-response (provider ignored the b64 fields)', JSON.stringify(lk65.portraitDiag) + ' src=' + lk65.src);
    // ...and the three-view built on it: the note must name the portrait leg.
    lk65.threeViewSrc = ''; lk65.tvStripSrc = ''; lk65.tvNote = ''; lk65.tvFallback = false; lk65.tvDiag = null;
    await G('genPlayletThreeView')();
    ok(lk65.tvFallback === true && lk65.threeViewSrc === lk65.tvStripSrc && lk65.tvStripSrc.includes('/sample.png') && lk65.tvNote.includes('拼合失败：portrait-url') && lk65.tvNote.includes('下载文件为三格原条'), 'A69 URL-only strip + URL portrait: sheet falls back and the note names the leg （拼合失败：portrait-url) with the honest download clause', lk65.tvNote);
    ok(lk65.tvDiag && lk65.tvDiag.portrait === 'url' && lk65.tvDiag.strip === 'url' && lk65.tvDiag.reason === 'portrait-url' && lk65.tvDiag.stripResp === 'url' && lk65.tvDiag.portraitResp === 'url', 'A69b tvDiag records both inputs as url with both provider response shapes url', JSON.stringify(lk65.tvDiag));
    // Shape 2: provider REJECTS the base64 fields (HTTP 400) — the retry
    // ladder drops b64 and the plain request returns a URL.
    byId('plad-desc').value = '测试角色 __b64_reject__，黑色长发';
    lk65.src = ''; lk65.portraitB64 = false; lk65.portraitDiag = null;
    await G('genPlayletAssetImage')();
    ok(lk65.src.includes('/sample.png') && lk65.portraitDiag && lk65.portraitDiag.dropped === true && lk65.portraitDiag.resp === 'url' && lk65.portraitStore === 'url-response', 'A70 b64-rejecting provider: generation still succeeds with a URL portrait and the diag records dropped=true (distinguishable from the ignores-fields shape)', JSON.stringify(lk65.portraitDiag));
    // Shape 3: provider HONORS base64 (the mock default) — diag records
    // resp=b64 / store=data, and with both inputs as data the harness
    // composition failure is attributable to the missing canvas alone.
    byId('plad-desc').value = '测试角色，黑色长发，红色外套';
    lk65.desc = origDesc68;
    lk65.src = ''; lk65.portraitB64 = false; lk65.portraitDiag = null;
    await G('genPlayletAssetImage')();
    ok(lk65.src.startsWith('data:image/png') && lk65.portraitB64 === true && lk65.portraitDiag && lk65.portraitDiag.resp === 'b64' && lk65.portraitDiag.store === 'data', 'A71 b64-honored response: portrait stored as a Data URI with diag resp=b64 / store=data', JSON.stringify(lk65.portraitDiag));
    lk65.threeViewSrc = ''; lk65.tvStripSrc = ''; lk65.tvNote = ''; lk65.tvFallback = false; lk65.tvDiag = null;
    await G('genPlayletThreeView')();
    ok(lk65.tvDiag && lk65.tvDiag.portrait === 'data' && lk65.tvDiag.strip === 'data' && lk65.tvDiag.reason === 'no-canvas' && lk65.tvNote.includes('拼合失败：no-canvas') && !lk65.tvNote.includes('下载文件为三格原条'), 'A71b both inputs data: the only remaining blocker is the harness canvas (reason no-canvas, no provider-link clause in the note)', lk65.tvNote);

    // V22.8: FULL-FLOW note-format lock. The live V22.7 test produced a
    // note byte-identical to the OLD (pre-V22.7) format, which raised the
    // question whether some live path emits the fallback note without the
    // reason clause (H1) or the browser executed a stale build (H2). The
    // source has exactly ONE emitter (genPlayletThreeView) and it appends
    // '；拼合失败：'+failReason unconditionally — these tests pin the EXACT
    // full stored note string for both real-provider fixtures so the
    // format can never silently regress to the old shape.
    const FALLBACK_SEG = '；三视图（特写拼合失败，仅三格）；拼合失败：portrait-url；下载文件为三格原条：接口返回的是图片链接，浏览器无法合并外站图片';
    // Fixture 1: __url_only__ — portrait (URL) + three-view, exact note.
    byId('plad-desc').value = '测试角色 __url_only__，黑色长发';
    lk65.desc = '测试角色 __url_only__，黑色长发';
    lk65.src = ''; lk65.portraitB64 = false; lk65.portraitDiag = null; lk65.portraitStore = '';
    await G('genPlayletAssetImage')();
    lk65.threeViewSrc = ''; lk65.tvStripSrc = ''; lk65.tvNote = ''; lk65.tvFallback = false; lk65.tvDiag = null;
    await G('genPlayletThreeView')();
    console.log('A72 EXACT NOTE (__url_only__ full flow): ' + lk65.tvNote);
    ok(lk65.tvNote === '由正面照参考生成（图生图）；版式参考：固定模板' + FALLBACK_SEG, 'A72 V22.8 full-flow note is EXACTLY the new format (head + fallback segment with 拼合失败：portrait-url + download clause) — the old format ending at 仅三格）is unreachable', lk65.tvNote);
    // Fixture 2: __b64_reject__ — portrait (ladder-dropped URL) + three-view.
    byId('plad-desc').value = '测试角色 __b64_reject__，黑色长发';
    lk65.desc = '测试角色 __b64_reject__，黑色长发';
    lk65.src = ''; lk65.portraitB64 = false; lk65.portraitDiag = null; lk65.portraitStore = '';
    await G('genPlayletAssetImage')();
    lk65.threeViewSrc = ''; lk65.tvStripSrc = ''; lk65.tvNote = ''; lk65.tvFallback = false; lk65.tvDiag = null;
    await G('genPlayletThreeView')();
    console.log('A73 EXACT NOTE (__b64_reject__ full flow): ' + lk65.tvNote);
    ok(lk65.tvNote.endsWith(FALLBACK_SEG) && !lk65.tvNote.endsWith('仅三格）') && lk65.tvDiag && lk65.tvDiag.reason === 'portrait-url', 'A73 V22.8 b64_reject full flow: the stored note ends with the canonical fallback segment naming portrait-url (never the old format)', lk65.tvNote);
    // V22.9: RENDER-level caption assertion on this real flow's output.
    // A72/A73 pin the STORED note; the live V22.8 failure showed a stale
    // stored note rendered under the sheet (the generation's write had
    // failed silently and the page re-read storage), so now pin what the
    // asset-detail page actually RENDERS for a fresh generation: the
    // current note WITH its reason clause, the compact diag line built
    // from look.tvDiag (input kinds + failing leg), and the generation
    // time (look.tvTime, new in V22.9).
    const html74 = G('playletAssetDetailHtml')(G('currentPlaylet')());
    ok(html74.includes('拼合失败：portrait-url') && html74.includes('拼合诊断：') && html74.includes('失败环节=portrait-url') && html74.includes('正面照=url') && html74.includes('生成时间 ') && !!lk65.tvTime, 'A74 V22.9 render-level: the asset-detail caption area shows the current generation note (reason clause) + diag line (kinds + failing leg) + generation time', String(lk65.tvTime));
    lk65.desc = origDesc68; byId('plad-desc').value = origDesc68;

    // V22.11: per-type generation guards on the wire. A prop whose STORED
    // description carries scene/person clauses in its body (the live
    // defects: 摩托车 with a background, 白马 with a person) must still
    // produce an object-only request — the closing guard clause outvotes
    // the body — while the stored description stays byte-identical.
    const propDescScene = '独立道具产品摄影，纯白色背景，无人物、无环境。一辆现代摩托车，停在草庐门前，与古风环境形成强烈的反差萌。完整展示道具本体，不裁切，不单独展示局部组件。采用干净清晰的产品摄影方式，准确表现材质、纹理、颜色、结构、功能和细节。';
    const proj75 = { id: 987301, title: 'V22.11道具守卫', style: '', assets: { characters: [], scenes: [], props: [{ id: 'v211mt', name: '摩托', looks: [{ name: '基础形象', desc: propDescScene, src: '', grad: 3 }] }] }, episodes: [] };
    await G('regenAssetCore')(proj75, '道具', proj75.assets.props[0], null);
    let s75 = await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json();
    const sentProp75 = String(s75.lastImageBody.prompt || '');
    ok(sentProp75.includes('只呈现道具本体') && sentProp75.includes('不得出现任何人物、人形、骑手或驾驶者') && sentProp75.includes('道具主体居中并尽量占满画面') && sentProp75.includes('一律以本句为准将其忽略'), 'A75 prop regen (library/batch core): the payload carries the object-only guard as a closing override, even though the stored desc body names a scene', sentProp75.slice(-140));
    ok(proj75.assets.props[0].looks[0].desc === propDescScene, 'A75b the STORED prop description is byte-identical after generation (guard is send-time only)');
    // A prop that IS an animal: the guard bans the person, never the horse.
    const proj76 = { id: 987302, title: 'V22.11白马', style: '', assets: { characters: [], scenes: [], props: [{ id: 'v211bm', name: '白马', looks: [{ name: '基础形象', desc: '一匹通体雪白的骏马，毛色光亮，神骏非凡，由南宫英雄牵着出场', src: '', grad: 2 }] }] }, episodes: [] };
    await G('regenAssetCore')(proj76, '道具', proj76.assets.props[0], null);
    s75 = await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json();
    const sentProp76 = String(s75.lastImageBody.prompt || '');
    ok(sentProp76.includes('一匹通体雪白的骏马') && sentProp76.includes('不得出现任何人物、人形、骑手或驾驶者') && sentProp76.includes('只呈现道具本体'), 'A76 白马 prop: the horse (the prop subject itself) rides in the payload while the guard bans the person leading it', sentProp76.slice(-140));
    ok(proj76.assets.props[0].looks[0].desc === '一匹通体雪白的骏马，毛色光亮，神骏非凡，由南宫英雄牵着出场', 'A76b the STORED 白马 description is byte-identical after generation');
    // Asset-detail 智能生成 path for a prop: a user-edited scene-laden
    // desc text is guarded on the wire too.
    const stT77 = G('getState')();
    stT77.playletId = -1; stT77.playletAssetDetail = { type: 'props', idx: 0 }; stT77.playletAssetLook = 0;
    const prop77 = G('currentPlaylet')().assets.props[0];
    const origDesc77 = prop77.looks[0].desc;
    byId('plad-desc').value = '一辆现代摩托车，停在草庐门前，旁边站着一位骑手';
    await G('genPlayletAssetImage')();
    s75 = await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json();
    const sentProp77 = String(s75.lastImageBody.prompt || '');
    ok(sentProp77.includes('只呈现道具本体') && sentProp77.includes('不得出现任何人物、人形、骑手或驾驶者'), 'A77 asset-detail 智能生成 for a prop carries the object-only guard on the wire', sentProp77.slice(-140));
    ok(prop77.looks[0].desc === origDesc77, 'A77b the stored prop description is unchanged by detail-page generation');
    byId('plad-desc').value = origDesc77;
    // Three-view strip payload: the fill-frame requirement rides along.
    const stT78 = G('getState')();
    stT78.playletId = -1; stT78.playletAssetDetail = { type: 'characters', idx: 0 }; stT78.playletAssetLook = 0;
    sandbox.loadThreeViewTemplate = async () => TPL_URI;
    const lk78 = G('currentPlaylet')().assets.characters[0].looks[0];
    const origDesc78 = lk78.desc;
    lk78.src = PORTRAIT2_URL; lk78.threeViewSrc = ''; lk78.tvStripSrc = ''; lk78.tvNote = ''; lk78.tvFallback = false;
    await G('genPlayletThreeView')();
    s75 = await (await fetch('http://127.0.0.1:' + PORT + '/__stats')).json();
    const sentTv78 = String(s75.lastImageBody.prompt || '');
    ok(sentTv78.includes('人物高度不低于分格高度的90%') && sentTv78.includes('头顶接近分格上边缘') && sentTv78.includes('不得使用远景构图') && sentTv78.includes('不得出现大面积空白留白'), 'A78 three-view strip payload carries the fill-frame requirement + far-shot negatives', sentTv78.slice(0, 200));
    ok(lk78.desc === origDesc78, 'A78b the stored character description is unchanged by sheet generation');
  } catch (e) {
    fail++; fails.push('HARNESS ' + e.message); console.error('HARNESS ERROR', e);
  } finally {
    child.kill();
  }
  console.log('\nAPI SUMMARY: pass=' + pass + ' fail=' + fail);
  if (fails.length) console.log('FAILURES:\n- ' + fails.join('\n- '));
  process.exit(fail ? 1 : 0);
})();
