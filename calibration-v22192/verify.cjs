// V22.19.2 real-browser verification: fresh project outline -> assets ->
// next -> generate storyboard (mock LLM) -> per-shot regen keyframe (history)
// -> video enables -> edit dialogue/duration/prompt -> regen payload asserts
// -> character card head visible. Mock API only, no user quota.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require(process.env.HOME + '/workspace/modelscope-contests/record-tools/node_modules/playwright-core');
const ROOT = path.join(__dirname, '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const staticServer = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = path.join(ROOT, p === '/' ? 'standalone.html' : p);
  fs.readFile(file, (e, data) => { if (e) { res.writeHead(404); return res.end('nf'); } res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' }); res.end(data); });
});
const { server: mock } = require(path.join(ROOT, 'mock-api.js'));
const results = [];
const ok = (cond, label, extra = '') => { results.push([!!cond, label, extra]); console.log((cond ? 'PASS  ' : 'FAIL  ') + label + (extra ? ' :: ' + extra : '')); };

(async () => {
  await new Promise(r => staticServer.listen(0, '127.0.0.1', r));
  await new Promise(r => mock.listen(0, '127.0.0.1', r));
  const webPort = staticServer.address().port, mockPort = mock.address().port;
  const base = `http://127.0.0.1:${webPort}`, mockBase = `http://127.0.0.1:${mockPort}/v1`;
  const exe = fs.readdirSync(process.env.HOME + '/.cache/ms-playwright').filter(d => d.startsWith('chromium-')).sort().pop();
  const browser = await chromium.launch({ executablePath: `${process.env.HOME}/.cache/ms-playwright/${exe}/chrome-linux64/chrome`, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 919 } });
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));
  page.on('dialog', d => d.accept());

  // Vertical full-body portrait fixture: head at the very top — a center
  // crop in the landscape card would cut it off, top-anchor keeps it.
  const portrait = 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="360" height="640"><rect width="360" height="640" fill="#f4f4f4"/><circle cx="180" cy="95" r="62" fill="#e8b48c"/><path d="M118 95a62 62 0 0 1 124 0l0-18a62 40 0 0 0-124 0z" fill="#222"/><circle cx="158" cy="95" r="6" fill="#222"/><circle cx="202" cy="95" r="6" fill="#222"/><path d="M110 640 L140 190 Q180 165 220 190 L250 640 Z" fill="#1d5c3a"/><rect x="160" y="150" width="40" height="46" fill="#e8b48c"/></svg>`);
  await page.addInitScript(({ mockBase, portrait }) => {
    const cfg = cap => ({ enabled: true, baseUrl: mockBase, apiKey: 'test-key', model: 'mock-' + cap });
    localStorage.setItem('pavo_api_config', JSON.stringify({ llm: cfg('llm'), image: cfg('image'), video: { ...cfg('video'), videoSubmitPath: '/video/generations', statusPath: '/video/generations/{id}' } }));
    localStorage.setItem('pavo_popup_seen', '1');
    const look = (desc, src) => [{ name: '基础形象', desc, src: src || '', grad: 1, threeViewSrc: '', tvStripSrc: '', tvGrad: 0, tvNote: '', tvTime: '', tvFallback: false, portraitB64: false }];
    const proj = { id: 991001, title: '分镜验收剧', style: '现代都市写实风', ratio: '9:16', source: 'upload', step: 1, unlocked: 1, autoSync: true, grad: 2, created: '2026-12-27 10:00', sample: false,
      scriptText: '第一集 重逢\n【开场】林小满走进面馆，刘账房迎上来。刘账房：“少东家，债主又来催了！”林小满：“别慌，先把面煮上。”\n【冲突】钱坤带着伙计闯进来。钱坤：“听说换了东家？”林小满：“请坐，尝尝葱油面。”',
      ideaText: '', outline: { genre: '都市情感', audience: '18–35 岁短剧观众', summary: '林小满接手面馆，与钱坤交锋。' },
      assets: { characters: [
          { id: 'vc1', name: '林小满', lead: true, grad: 1, src: portrait, gen: 1, looks: look('林小满正面全身', portrait) },
          { id: 'vc2', name: '刘账房', grad: 2, src: '', gen: 1, looks: look('刘账房') },
          { id: 'vc3', name: '钱坤', grad: 3, src: '', gen: 1, looks: look('钱坤') }],
        scenes: [{ id: 'vs1', name: '面馆', grad: 4, src: '', gen: 1, looks: look('面馆内景') }], props: [] },
      episodes: [{ n: 1, title: '重逢', status: '已完成', final: false, shots: [
        { name: '开场', prompt: '开场镜头：交代人物与场景，建立本集氛围。', refs: [], segments: [{ name: '片段1', duration: 5, prompt: '', status: '未生成', kf: '未生成', video: '未生成', src: '', videoUrl: '', kfNote: '', videoNote: '', log: [], kfHist: [], videoHist: [], kfSel: -1, videoSel: -1 }] },
        { name: '冲突升级', prompt: '冲突镜头：矛盾正面爆发，人物情绪拉满。', refs: [], segments: [{ name: '片段1', duration: 7, prompt: '', status: '未生成', kf: '未生成', video: '未生成', src: '', videoUrl: '', kfNote: '', videoNote: '', log: [], kfHist: [], videoHist: [], kfSel: -1, videoSel: -1 }] }] }] };
    localStorage.setItem('pavo_playlets', JSON.stringify([proj]));
  }, { mockBase, portrait });

  await page.goto(`${base}/standalone.html#/playlet/review/991001`, { waitUntil: 'load' });
  await page.waitForTimeout(600);
  let text = await page.locator('#pl-review-content').innerText();
  ok(text.includes('剧本大纲') && text.includes('未生成分镜'), 'step1 outline shows 未生成分镜 honestly', '');
  // 下一步 -> assets
  await page.locator('.pl-bottombar button.primary').click();
  await page.waitForTimeout(400);
  text = await page.locator('#pl-review-content').innerText();
  ok(text.includes('资产库') && text.includes('林小满'), 'step2 asset library');
  const imgBox = await page.locator('img.pl-asset-characters').first().boundingBox();
  const objPos = await page.locator('img.pl-asset-characters').first().evaluate(el => getComputedStyle(el).objectPosition + '|' + getComputedStyle(el).objectFit);
  ok(objPos.startsWith('50% 0%') && objPos.includes('cover'), 'character card img top-anchored cover', objPos + ' box=' + JSON.stringify(imgBox));
  await page.screenshot({ path: path.join(__dirname, 'asset-cards-heads.png') });
  // 下一步 -> step3
  await page.locator('.pl-bottombar button.primary').click();
  await page.waitForTimeout(400);
  text = await page.locator('#pl-review-content').innerText();
  ok(text.includes('下一步：生成分镜资料') && text.includes('生成分镜'), 'step3 landing: 生成分镜 obvious');
  await page.screenshot({ path: path.join(__dirname, 'step3-generate-storyboard.png') });
  // 生成分镜 (mock LLM)
  await page.getByRole('button', { name: '生成分镜', exact: true }).first().click();
  await page.waitForFunction(() => document.querySelector('#pl-review-content').innerText.includes('镜头'), null, { timeout: 8000 });
  await page.waitForTimeout(400);
  text = await page.locator('#pl-review-content').innerText();
  ok(/5镜头|镜头/.test(text) && text.includes('Agent LLM'), 'storyboard generated via mock Agent LLM, source labeled', text.slice(0, 200).replace(/\n/g, ' '));
  // open episode
  await page.getByRole('button', { name: '打开分集' }).first().click();
  await page.waitForTimeout(500);
  text = await page.locator('#pl-review-content').innerText();
  ok(text.includes('分镜 1') && text.includes('台词') && text.includes('场景：面馆') && text.includes('重新生成分镜图') && text.includes('一键生成全部分镜图'), 'episode detail: shots with dialogue/scene + regen actions');
  const videoBtn = page.locator('.pl-shot').first().getByRole('button', { name: '重新生成视频' });
  ok(await videoBtn.isDisabled(), 'per-shot video regen disabled before keyframe');
  await page.screenshot({ path: path.join(__dirname, 'episode-storyboard.png') });
  // per-shot regen keyframe twice -> history appends, video enables
  await page.locator('.pl-shot').first().getByRole('button', { name: '重新生成分镜图' }).click();
  await page.waitForFunction(() => document.querySelector('#pl-review-content').innerText.includes('关键帧：已生成'), null, { timeout: 15000 });
  ok(!(await videoBtn.isDisabled()), 'video regen enables once keyframe exists');
  await page.locator('.pl-shot').first().getByRole('button', { name: '重新生成分镜图' }).click();
  await page.waitForTimeout(2500);
  const histLen = await page.evaluate(() => JSON.parse(localStorage.getItem('pavo_playlets'))[0].episodes[0].shots[0].segments[0].kfHist.length);
  ok(histLen === 2, 'second keyframe regen appends history (previous kept)', 'kfHist=' + histLen);
  // edit dialogue/duration/prompt
  await page.locator('.pl-shot').first().getByRole('button', { name: /编辑分镜/ }).click();
  await page.waitForTimeout(300);
  await page.fill('#plm-shot-dialogue', '林小满：“编辑后的新台词。”');
  await page.fill('#plm-shot-duration', '9');
  await page.fill('#plm-shot-prompt', '编辑后的画面提示词XYZ，林小满在面馆门口回头');
  await page.screenshot({ path: path.join(__dirname, 'edit-shot-modal.png') });
  await page.getByRole('button', { name: '保存', exact: true }).click();
  await page.waitForTimeout(400);
  const saved = await page.evaluate(() => { const sh = JSON.parse(localStorage.getItem('pavo_playlets'))[0].episodes[0].shots[0]; return { d: sh.dialogue, dur: sh.duration, segDur: sh.segments[0].duration, prompt: sh.prompt }; });
  ok(saved.d.includes('编辑后的新台词') && saved.dur === 9 && saved.segDur === 9 && saved.prompt.includes('XYZ'), 'edit modal saves dialogue/duration/prompt', JSON.stringify(saved));
  // regen keyframe -> edited prompt in image payload
  await page.locator('.pl-shot').first().getByRole('button', { name: '重新生成分镜图' }).click();
  await page.waitForTimeout(2500);
  let stats = await (await fetch(`http://127.0.0.1:${mockPort}/__stats`)).json();
  ok(String(stats.lastImageBody.prompt).includes('编辑后的画面提示词XYZ'), 'edited prompt is what gets sent (image payload)', String(stats.lastImageBody.prompt).slice(0, 120));
  ok(stats.chatBodies.some(b => JSON.stringify(b).includes('拆成分镜')), 'storyboard request went to Agent LLM chat endpoint');
  // regen video -> first_frame + dialogue + duration in payload
  await page.locator('.pl-shot').first().getByRole('button', { name: '重新生成视频' }).click();
  await page.waitForFunction(() => document.querySelector('#pl-review-content').innerText.includes('视频：已生成'), null, { timeout: 20000 });
  stats = await (await fetch(`http://127.0.0.1:${mockPort}/__stats`)).json();
  ok(!!stats.lastVideoBody.first_frame && String(stats.lastVideoBody.prompt).includes('编辑后的新台词') && stats.lastVideoBody.duration === 9,
    'video submit carries keyframe first_frame + edited dialogue + duration', JSON.stringify({ ff: String(stats.lastVideoBody.first_frame).slice(0, 40), dur: stats.lastVideoBody.duration, prompt: String(stats.lastVideoBody.prompt).slice(0, 100) }));
  // 一键生成全部分镜图 processes all shots
  const imgBefore = stats.images;
  await page.getByRole('button', { name: '一键生成全部分镜图' }).click();
  await page.waitForTimeout(6000);
  stats = await (await fetch(`http://127.0.0.1:${mockPort}/__stats`)).json();
  ok(stats.images - imgBefore >= 5, '一键生成全部分镜图 processes all 5 shots', 'images +' + (stats.images - imgBefore));
  await page.screenshot({ path: path.join(__dirname, 'episode-after-regen.png') });
  ok(errors.length === 0, 'console/pageerror 0', errors.join(' | ').slice(0, 300));

  await browser.close(); staticServer.close(); mock.close();
  const fail = results.filter(r => !r[0]).length;
  console.log(`\nBROWSER SUMMARY: pass=${results.length - fail} fail=${fail}`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('VERIFY ERROR', e); process.exit(2); });
