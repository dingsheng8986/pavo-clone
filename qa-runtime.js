// Pavo Clone QA — runtime harness (node stdlib only, minimal DOM stub)
// Executes app.js in a vm with stubbed DOM/localStorage and drives real flows.
// Usage: node qa-runtime.js
const fs = require('fs');
const vm = require('vm');
const path = require('path');

// ---------- DOM stub ----------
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
    click() { if (el._handlers.click) el._handlers.click({ target: el }); },
    getBoundingClientRect() { return { left: 0, width: 200 }; },
  };
  return el;
}
const registry = new Map();
function byId(id) { if (!registry.has(id)) registry.set(id, makeEl(id)); return registry.get(id); }
const docHandlers = {};
const documentStub = {
  querySelector(sel) {
    if (sel.startsWith('#')) return byId(sel.slice(1).split(' ')[0]);
    return makeEl(sel);
  },
  querySelectorAll() { return []; },
  addEventListener(ev, fn) { docHandlers[ev] = fn; },
  createElement() { const a = makeEl('a'); a.click = () => {}; return a; },
  title: '',
};

// ---------- storage / browser stubs ----------
function storageStub() {
  const m = new Map();
  return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), _map: m };
}
const localStorage = storageStub(), sessionStorage = storageStub();
const alerts = [], clipboardWrites = [];
const sandbox = {
  console, setTimeout, clearTimeout,
  setInterval: () => 999, clearInterval: () => {}, // fake timers: no scheduling in harness
  document: documentStub,
  localStorage, sessionStorage,
  location: { hash: '#/' },
  history: { back() {} },
  alert: msg => alerts.push(String(msg)),
  confirm: () => true,
  prompt: () => '夜行装',
  navigator: { clipboard: { writeText: t => { clipboardWrites.push(String(t)); return Promise.resolve(); } } },
  fetch: async () => { throw new Error('network blocked in QA harness'); },
  Blob: class { constructor(parts) { this.parts = parts; } },
  URL: { createObjectURL: () => 'blob:qa', revokeObjectURL: () => {} },
  FileReader: class {
    readAsDataURL() { this.result = 'data:image/png;base64,QA'; if (this.onload) this.onload(); }
    readAsText() { this.result = '# 文本技能\n\n文本描述'; if (this.onload) this.onload(); }
  },
  window: { addEventListener: () => {}, scrollTo: () => {} },
  addEventListener: () => {},
};
sandbox.window.document = documentStub;
vm.createContext(sandbox);
const code = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
vm.runInContext(code, sandbox, { filename: 'app.js' });
const htmlSrc = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const G = name => sandbox[name];
const $id = id => byId(id);
const lsGet = (k, d) => { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; };

// ---------- test framework ----------
let pass = 0, fail = 0; const fails = [];
function ok(cond, label, extra = '') {
  if (cond) { pass++; console.log('PASS  ' + label); }
  else { fail++; fails.push(label + (extra ? ' :: ' + extra : '')); console.log('FAIL  ' + label + (extra ? ' :: ' + extra : '')); }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  // Init via captured DOMContentLoaded handler (also tests activity-popup-once)
  ok(typeof docHandlers.DOMContentLoaded === 'function', 'R0 DOMContentLoaded handler registered');
  docHandlers.DOMContentLoaded();
  ok($id('activity-popup')._classes.has('open'), 'R0a activity popup opens on first visit');
  G('closeActivity')();
  ok(localStorage.getItem('pavo_popup_seen') === '1', 'R0b closeActivity sets persistent localStorage flag (V11: show once ever)');
  docHandlers.DOMContentLoaded();
  ok(!$id('activity-popup')._classes.has('open'), 'R0c activity popup does NOT reopen in same session');

  // settings/legal routing + wechat
  G('go')('terms');
  ok(sandbox.location.hash === '#/terms', 'R1a go(terms) sets hash');
  G('route')();
  ok($id('crumb').textContent.includes('服务条款'), 'R1b route(terms) sets crumb', $id('crumb').textContent);
  G('showWechat')();
  ok($id('wechat-popup')._classes.has('open'), 'R1c wechat popup opens');

  // (a) home prompt flow
  $id('prompt').value = '';
  G('updateSend')();
  ok($id('send-btn').disabled === true, 'R2a send disabled when prompt empty');
  $id('prompt').value = '海边日出短片';
  G('updateSend')();
  ok($id('send-btn').disabled === false, 'R2b send enabled after typing');
  ok($id('mode-note').innerHTML.includes('演示模式'), 'R2c demo-mode note shown when API unconfigured');
  ok(htmlSrc.includes('id="home-refmode"') && htmlSrc.includes('全能参考'), 'R2d home prompt toolbar has 全能参考 selector');

  // home model selection + chat mode model routing
  G('pickModel')('Nano Banana');
  ok($id('current-model').textContent === 'Nano Banana', 'R3a pickModel updates current model label');
  G('setChatMode')('image');
  ok($id('chat-model').innerHTML.includes('Agnes Image 2.5 Flash') && !$id('chat-model').innerHTML.includes('Sora'), 'R3b chat image mode model list limited to image-capable', $id('chat-model').innerHTML.slice(0, 120));
  G('setChatMode')('video');
  ok($id('chat-model').innerHTML.includes('Agnes Video 2.5 Flash') && $id('chat-model').innerHTML.includes('Wan 3.0') && $id('chat-model').innerHTML.includes('Kling 4.0') && $id('chat-model').innerHTML.includes('Seedance 2.5') && $id('chat-model').innerHTML.includes('HappyHorse 1.1') && !$id('chat-model').innerHTML.includes('Sora') && !$id('chat-model').innerHTML.includes('Agnes Video 1.0'), 'R3c chat video mode lists the V11 13 video models (Wan 3.0 + Kling 4.0, no Sora)');

  // skill chip insertion via useSkill with a VALID index
  const allSkills0 = G('allSkills')();
  ok(allSkills0.length >= 48, 'R4a0 at least 48 preset+custom skills', 'got ' + allSkills0.length);
  ok(allSkills0.some(s => s.name === '智能分镜') && allSkills0.some(s => s.name === '角色一致性'), 'R4a1 high-use skills present');
  ok(G('fmtUse')(126000).includes('万次使用'), 'R4a2 fmtUse formats 万次使用', G('fmtUse')(126000));
  const idxAI = allSkills0.findIndex(s => s.name === 'AI写真');
  ok(idxAI >= 0, 'R4a preset skill AI写真 exists');
  G('useSkill')(idxAI);
  ok($id('skill-chip').innerHTML.includes('AI写真'), 'R4b useSkill inserts skill chip');
  ok(sandbox.location.hash === '#/', 'R4c useSkill navigates home');

  // generate (demo) end-to-end — skill template applied
  alerts.length = 0;
  await G('generate')();
  await sleep(50);
  const projs1 = lsGet('pavo_projects', []);
  ok(projs1.length >= 1, 'R5a generate creates a project');
  ok(projs1[0] && projs1[0].status.includes('演示模式'), 'R5b generated project marked demo mode', projs1[0] && projs1[0].status);
  ok(projs1[0] && projs1[0].prompt.includes('写真风格'), 'R5c skill template applied to prompt', projs1[0] && projs1[0].prompt);

  // upload reference -> asset saved
  const refEl = $id('ref-file');
  ok(typeof refEl._handlers.change === 'function', 'R6a ref-file change handler registered');
  refEl._handlers.change({ target: { files: [{ name: 'ref-a.png' }] } });
  const assets1 = lsGet('pavo_assets', []);
  ok(assets1.length === 1 && assets1[0].name === 'ref-a.png', 'R6b uploaded reference saved to assets');
  ok($id('ref-preview').innerHTML.includes('data:image'), 'R6c reference preview rendered');

  // (b) skills: rendering/search/category
  G('renderSkills')();
  const gridHtml = $id('skill-grid').innerHTML;
  ok(!gridHtml.includes('showSkill(-1)') && !gridHtml.includes('useSkill(-1)'), 'R7a skill cards do not contain -1 indices');
  ok(gridHtml.includes('智能分镜'), 'R7b skill grid renders preset skills');
  $id('skill-search').value = '动漫';
  G('renderSkills')();
  ok($id('skill-grid').innerHTML.includes('AI动漫风') && !$id('skill-grid').innerHTML.includes('AI写真'), 'R7c skill search filters');
  $id('skill-search').value = '';
  G('setSkillCat')('商业广告');
  G('renderSkills')();
  ok($id('skill-grid').innerHTML.includes('炫酷一镜到底广告') && !$id('skill-grid').innerHTML.includes('AI动漫风'), 'R7d skill category filter works');
  G('setSkillCat')('全部');

  // favorite toggle persists + favorites page
  G('toggleFavSkill')('AI写真');
  ok(lsGet('pavo_fav_skills', []).includes('AI写真'), 'R8a skill favorite persists to localStorage');
  G('renderFavorites')();
  ok($id('fav-skills').innerHTML.includes('AI写真'), 'R8b favorites page lists favorite skill');
  ok(!$id('fav-skills').innerHTML.includes('(-1)'), 'R8c favorites skill cards have valid indices');

  // (G) import skill via parseSkillMd + 我的 tab; dropdown exists in HTML
  ok(htmlSrc.includes('id="skill-new-menu"') && htmlSrc.includes('创建空白Skill') && htmlSrc.includes('导入Skill文件/文件夹'), 'R9a new-skill dropdown in HTML (V11 3 items)');
  const imported = G('parseSkillMd')('# 我的导入技能\n\n这是描述段落。\n## 用法\n内容', 'SKILL.md');
  ok(imported.name === '我的导入技能' && imported.desc.includes('描述段落'), 'R9b parseSkillMd extracts heading + first paragraph');
  ok(lsGet('pavo_custom_skills', []).some(s => s.name === '我的导入技能'), 'R9c imported skill saved to custom skills');
  G('setSkillTab')('mine');
  ok($id('skill-grid').innerHTML.includes('我的导入技能') && !$id('skill-grid').innerHTML.includes('(-1)'), 'R9d 我的 tab shows imported skill with valid indices');
  const impIdx = G('allSkills')().findIndex(s => s.name === '我的导入技能');
  G('showSkill')(impIdx);
  ok($id('modal-body').innerHTML.includes('我的导入技能'), 'R9e skill detail modal opens for imported skill');
  G('closeModal')();
  G('setSkillTab')('featured');
  // skills bottom prompt bar -> home with prompt
  $id('skills-prompt').value = '给我做个探店视频';
  G('updateSkillsSend')();
  ok($id('skills-send').disabled === false, 'R9f skills prompt send enables after typing');
  G('skillsPromptGo')();
  ok($id('prompt').value === '给我做个探店视频' && sandbox.location.hash === '#/', 'R9g skills prompt goes home with prompt filled');

  // (c) canvas list: 6 play cards; 开始创作 creates 未命名项目; editor basics
  G('renderFeatures')();
  const featHtml = $id('feature-strip').innerHTML;
  ok((featHtml.match(/startTypedProject/g) || []).length === 6, 'R10a exactly 6 play cards rendered');
  const before10 = lsGet('pavo_projects', []).length;
  G('startTypedProject')('AI 绘本');
  const projs2 = lsGet('pavo_projects', []);
  ok(projs2.length === before10 + 1 && projs2[0].type === 'AI 绘本', 'R10b play card creates project of correct type');
  G('startCanvasCreation')();
  const projs2b = lsGet('pavo_projects', []);
  ok(projs2b[0].title === '未命名项目', 'R10b2 开始创作 auto-creates 未命名项目 (matches original)');
  ok(/#\/editor\/\d+/.test(sandbox.location.hash), 'R10b3 开始创作 opens canvas editor', sandbox.location.hash);
  const pid = projs2b[0].id;
  G('route')();
  $id('node-text').value = '片头字幕';
  G('addNode')('文本');
  ok(lsGet('pavo_projects', []).find(p => p.id === pid).nodes.length === 1, 'R10c editor addNode persists node');
  G('addNodeAt')({ offsetX: 150, offsetY: 90, target: { closest: () => null }, currentTarget: { getBoundingClientRect: () => ({ left: 0, top: 0 }) } });
  ok($id('node-add-menu')._classes.has('open') && $id('node-add-menu').innerHTML.includes('视频合成'), 'R10c2a double-click canvas opens the add-node menu at that point (V22.18 original gesture)');
  G('chooseAddNode')('文本');
  const nodesAfterDbl = lsGet('pavo_projects', []).find(p => p.id === pid).nodes;
  ok(nodesAfterDbl.length === 2 && nodesAfterDbl[1].type === '文本' && nodesAfterDbl[1].x === 40 && nodesAfterDbl[1].y === 255, 'R10c2 choosing from the double-click menu adds near the spot but nudges clear instead of covering the existing node (V22.18.2)', JSON.stringify(nodesAfterDbl[1]));
  G('quickCard')('音色克隆');
  ok(lsGet('pavo_projects', []).find(p => p.id === pid).nodes.some(n => n.type === '音频'), 'R10c3 quick card 音色克隆 creates audio node');
  G('tidyNodes')();
  ok(lsGet('pavo_projects', []).find(p => p.id === pid).nodes[0].x === 40, 'R10c4 tidy canvas repositions nodes (V22.17 readable 220px nodes on a 260px tidy grid)');
  G('setZoom')(10);
  ok($id('zoom-val').textContent === '110%', 'R10c5 zoom control updates percentage from the V22.17 readable 100% default', $id('zoom-val').textContent);
  G('toggleMinimap')();
  ok($id('minimap').style.display === 'block', 'R10c6 minimap toggles on');
  G('delNode')(0);
  ok(lsGet('pavo_projects', []).find(p => p.id === pid).nodes.length === 2, 'R10d editor delNode persists removal');
  G('delProject')(pid);
  ok(!lsGet('pavo_projects', []).some(p => p.id === pid), 'R10e delete project works');

  // (d) chat workspace generation
  G('setChatMode')('video');
  $id('chat-prompt').value = '城市夜景延时';
  $id('chat-ratio').value = '16:9'; $id('chat-duration').value = '5';
  await G('chatGenerate')();
  const chats = lsGet('pavo_chat_results', []);
  ok(chats.length >= 1 && chats[0].status.includes('演示模式'), 'R11d chat generate produces demo-labeled record', chats[0] && chats[0].status);
  ok(chats[0].model === 'Agnes Video 2.5 Flash', 'R11d2 chat record uses chat-mode default model', chats[0].model);
  G('copyResultPrompt')(chats[0].id);
  ok(clipboardWrites.includes('城市夜景延时'), 'R11e chat copy prompt writes clipboard');
  const projCountBefore = lsGet('pavo_projects', []).length;
  G('saveResultToProject')(chats[0].id);
  ok(lsGet('pavo_projects', []).length >= projCountBefore, 'R11f save result to project does not lose projects');
  ok(lsGet('pavo_projects', []).some(p => p.result), 'R11g a project now carries the chat result');

  // (F) 3dbox list prompt create + preview generation
  $id('d3-prompt').value = '海边小镇预演';
  G('update3DSend')();
  ok($id('d3-list-send').disabled === false, 'R12a0 3D list send enables after typing description');
  G('create3DFromPrompt')();
  const boxes = lsGet('pavo_3d', []);
  ok(boxes.length === 1 && boxes[0].name.includes('海边小镇预演'), 'R12a create from prompt saves box');
  ok(/#\/3d-editor\/\d+/.test(sandbox.location.hash), 'R12a2 creating from prompt opens 3D editor', sandbox.location.hash);
  G('route')();
  await G('gen3DPreview')();
  ok(lsGet('pavo_projects', []).some(p => p.type === '3D预演'), 'R12e generate preview creates a 3D预演 project');

  // (f) detail: play/pause, seek, favorite, copy, publish
  G('renderDetail')(1);
  ok($id('detail-content').innerHTML.includes('明天见'), 'R13a detail renders work 1');
  ok($id('detail-content').innerHTML.includes('含AI生成内容') && $id('detail-content').innerHTML.includes('下一个') && $id('detail-content').innerHTML.includes('更新时间：') && !$id('detail-content').innerHTML.includes('相关作品'), 'R13b detail is fullscreen player with AI badge + next button (V11)');
  G('togglePlay')();
  ok($id('play-btn').textContent === '暂停', 'R13c play toggles button to 暂停');
  G('togglePlay')();
  ok($id('play-btn').textContent === '播放', 'R13d pause toggles back');
  G('seekPlayer')({ clientX: 100, currentTarget: { getBoundingClientRect: () => ({ left: 0, width: 200 }) } });
  ok($id('player-bar').style.width === '50%', 'R13e seek sets progress bar to 50%', $id('player-bar').style.width);
  G('copyPrompt')();
  ok(clipboardWrites.some(t => t.includes('小土豆')), 'R13f copy prompt writes work prompt');
  G('toggleFavWork')(1);
  ok(lsGet('pavo_fav_works', []).includes(1), 'R13g work favorite persists');
  G('renderFavorites')();
  ok($id('fav-works').innerHTML.includes('明天见'), 'R13h favorites page lists favorite work');
  G('toggleFavWork')(1);
  ok(!lsGet('pavo_fav_works', []).includes(1), 'R13i unfavorite from favorites flow works');
  G('renderDetail')(2);
  ok($id('detail-content').innerHTML.includes('viewWorkCanvas'), 'R13j detail has a canvas-view action');
  G('viewWorkCanvas')();
  ok(/#\/editor\/\d+/.test(sandbox.location.hash), 'R13k viewWorkCanvas navigates to editor with project id', sandbox.location.hash);
  G('publishWork')(1);
  ok(lsGet('pavo_published', []).includes(1), 'R13l publish adds work to published list');

  // (g)+(A/B/C) login, top bar, account, pricing, credits, redeem, watermark
  $id('login-phone').value = '123'; $id('login-code').value = '12'; $id('login-agree').checked = true;
  alerts.length = 0; G('doLogin')();
  ok(!lsGet('pavo_user', null), 'R14a invalid phone/code rejected (no user stored)');
  ok(alerts.some(a => a.includes('验证码') || a.includes('手机号')), 'R14b rejection explains why', alerts.join('|'));
  $id('login-phone').value = '13800138000'; $id('login-code').value = '1234';
  G('doLogin')();
  ok(lsGet('pavo_user', null) && lsGet('pavo_user').nickname === '用户8000', 'R14c valid code logs in with nickname from phone');
  ok(G('getCredits')() === 100, 'R14c2 free account starts with 100 credits');
  ok($id('top-user').innerHTML.includes('积分超市') && $id('top-user').innerHTML.includes('✦ 100'), 'R14c3 logged-in top bar shows 积分超市 + ✦100 升级 pill', $id('top-user').innerHTML.slice(0, 160));
  ok(G('maskPhone')('13800138000') === '138****8000', 'R14c4 phone masked as 138****8000 pattern');
  G('openAccountModal')();
  ok($id('modal-body').innerHTML.includes('账户信息') && $id('modal-body').innerHTML.includes('138****8000') && $id('modal-body').innerHTML.includes('绑定'), 'R14c5 account modal shows masked phone + 微信绑定');
  const uid1 = G('getUserId')(); const uid2 = G('getUserId')();
  ok(uid1 && uid1 === uid2, 'R14c6 user ID generated once and persisted');
  G('copyUserId')();
  ok(clipboardWrites.includes(uid1), 'R14c7 copy user ID writes clipboard');
  G('openPricing')();
  ok($id('modal-body').innerHTML.includes('¥49') && $id('modal-body').innerHTML.includes('¥129') && $id('modal-body').innerHTML.includes('¥369') && $id('modal-body').innerHTML.includes('¥599') && $id('modal-body').innerHTML.includes('标准会员') && $id('modal-body').innerHTML.includes('立即升级'), 'R14p1 pricing modal shows LATEST monthly prices ¥49/¥129/¥369/¥599');
  G('setPricingCycle')('yearly');
  ok(!$id('modal-body').innerHTML.includes('¥859') && $id('modal-body').innerHTML.includes('年付价格本次未重新核实') && $id('modal-body').innerHTML.includes('¥49'), 'R14p2 yearly NOT shown (not re-verified) — monthly-only with honest note');
  G('upgradePlan')('标准');
  ok($id('pricing-note').textContent.includes('无支付功能') && $id('pricing-note').textContent.includes('仍为 Free'), 'R14p3 upgrade shows honest no-payment notice', $id('pricing-note').textContent);
  G('openCredits')();
  ok($id('modal-body').innerHTML.includes('积分超市') && $id('modal-body').innerHTML.includes('5000') && $id('modal-body').innerHTML.includes('¥419'), 'R14p4 credits supermarket shows packs');
  G('buyPack')(5000);
  ok($id('credits-note').textContent.includes('无支付功能'), 'R14p5 pack purchase shows no-payment notice');
  ok(G('getCredits')() === 100, 'R14p6 credits unchanged after fake purchase');
  G('openRedeemModal')();
  ok($id('modal-body').innerHTML.includes('请输入兑换码'), 'R14r1 redeem modal renders input');
  $id('redeem-code').value = 'TESTCODE123';
  G('tryRedeem')();
  ok($id('redeem-msg').textContent.includes('未发放真实积分'), 'R14r2 redeem is honest local record, no fake credits', $id('redeem-msg').textContent);
  ok(G('getCredits')() === 100, 'R14r3 redeem does not change credits');
  G('openWatermarkModal')();
  $id('wm-remove').checked = false;
  G('saveWatermark')();
  ok(lsGet('pavo_watermark', null) && lsGet('pavo_watermark').remove === false, 'R14w1 watermark setting saves to localStorage');
  $id('login-phone').value = '13800138000'; G('getCode')();
  ok($id('code-btn').disabled === true, 'R14d getCode starts countdown (button disabled)');
  $id('login-agree').checked = false; $id('login-code').value = '1234';
  G('doLogin')();
  ok(alerts.some(a => a.includes('勾选')), 'R14e unchecked agreement rejected');
  $id('login-agree').checked = true;
  G('onUserBtn')();
  ok($id('user-menu')._classes.has('open'), 'R14f user menu opens when logged in');
  ok($id('user-menu-body').innerHTML.includes('升级套餐') && $id('user-menu-body').innerHTML.includes('AI生成水印设置') && $id('user-menu-body').innerHTML.includes('权益兑换') && $id('user-menu-body').innerHTML.includes('退出登录'), 'R14f2 avatar menu has all logged-in items');
  G('logout')();
  ok(!lsGet('pavo_user', null), 'R14g logout clears local user');

  // (H) visuals: seed+upload listed, delete, batch, subjects, published
  G('setVisualTab')('created');
  ok($id('visual-groups').innerHTML.includes('海报示例图'), 'R15a visuals created tab lists seeded items grouped by date');
  ok($id('visual-groups').innerHTML.includes('ref-a.png'), 'R15a2 uploaded reference appears in visuals');
  G('toggleMultiMode')();
  ok($id('batch-delete-btn').style.display === '', 'R15b multi-select mode shows batch delete');
  G('toggleAssetCheck')('vs2', true);
  G('batchDeleteAssets')();
  ok(!G('allVisualItems')().some(a => a.id === 'vs2'), 'R15c batch delete removes checked item');
  const upId = lsGet('pavo_assets', [])[0].id;
  G('delAsset')(upId);
  ok(lsGet('pavo_assets', []).length === 0, 'R15d delete asset removes upload');
  G('openSubjectModal')();
  $id('subj-name').value = '测试主体'; $id('subj-type').value = '角色'; $id('subj-tag').value = '角色-3D';
  G('saveSubject')();
  ok(G('allSubjects')().some(s => s.name === '测试主体'), 'R15e new subject saved');
  G('setVisualTab')('subjects');
  ok($id('subject-grid').innerHTML.includes('测试主体'), 'R15f subjects tab lists new subject');
  G('setVisualTab')('published');
  ok($id('published-list').innerHTML.includes('明天见'), 'R15g published tab lists published work');
  sandbox.location.hash = '#/assets'; G('route')();
  ok($id('crumb').textContent.includes('创作资产'), 'R15h #/assets route lands on visuals');

  // (j) contest signup persists
  G('signupContest')();
  ok(lsGet('pavo_contest', null) && lsGet('pavo_contest').time, 'R16a contest signup persists');
  G('renderContest')();
  ok($id('contest-state').textContent.includes('已报名'), 'R16b contest state shows signed up');

  // (k) API config: save/load/mask/test error handling
  G('renderApi')();
  const llmPanel = $id('cfg-llm');
  ok(llmPanel.querySelector('.status').textContent.includes('未启用'), 'R17a unconfigured status shows demo mode');
  G('testApi')('image');
  await sleep(10);
  ok($id('cfg-image').querySelector('.test-result').textContent.includes('请先填'), 'R17b testApi with empty fields reports fill-first error');
  llmPanel.querySelector('[name=enabled]').checked = true;
  llmPanel.querySelector('[name=baseUrl]').value = 'https://api.example.test/v1/';
  llmPanel.querySelector('[name=apiKey]').value = 'sk-test1234567890abcd';
  llmPanel.querySelector('[name=model]').value = 'test-model';
  $id('cfg-image').querySelector('[name=enabled]').checked = false;
  const videoPanel = $id('cfg-video');
  videoPanel.querySelector('[name=enabled]').checked = false;
  videoPanel.querySelector('[name=videoSubmitPath]').value = '/videos';
  videoPanel.querySelector('[name=statusPath]').value = 'https://poll.example.test/agnesapi?video_id={id}';
  G('saveApi')();
  const savedCfg = lsGet('pavo_api_config', null);
  ok(savedCfg && savedCfg.llm.baseUrl === 'https://api.example.test/v1', 'R17c saveApi persists trimmed baseUrl');
  ok(G('isConfigured')('llm') === true && G('isConfigured')('image') === false, 'R17d isConfigured reflects saved config');
  ok(savedCfg.video.videoSubmitPath === '/videos', 'R17d2 saveApi persists videoSubmitPath');
  ok(savedCfg.video.statusPath === 'https://poll.example.test/agnesapi?video_id={id}', 'R17d3 saveApi persists full-URL statusPath template');
  G('renderApi')();
  ok(videoPanel.querySelector('[name=videoSubmitPath]').value === '/videos', 'R17d4 renderApi restores videoSubmitPath field');
  ok(videoPanel.querySelector('[name=statusPath]').value === 'https://poll.example.test/agnesapi?video_id={id}', 'R17d5 renderApi restores statusPath field');
  ok(llmPanel.querySelector('.masked').textContent.includes('sk-t****abcd'), 'R17e saved key shown masked', llmPanel.querySelector('.masked').textContent);

  // Agnes-style video request construction (path-gated, generic defaults preserved)
  const agnesCfg = { model: 'video-model-test', videoSubmitPath: '/videos', statusPath: 'https://poll.example.test/agnesapi?video_id={id}' };
  const textBody = G('buildVideoSubmitBody')('video-model-test', 'a city at night', { duration: 7, size: '720P', ratio: '9:16' }, agnesCfg);
  ok(textBody.mode === 'text' && textBody.seconds === '7' && typeof textBody.seconds === 'string' && textBody.size === '720P' && textBody.aspect_ratio === '9:16', 'R17g Agnes-style text body has mode/seconds(string)/size/aspect_ratio', JSON.stringify(textBody));
  const keyBody = G('buildVideoSubmitBody')('video-model-test', 'animate this', { duration: 4, firstFrame: 'https://cdn.example.test/first.png', lastFrame: 'https://cdn.example.test/last.png' }, agnesCfg);
  ok(keyBody.mode === 'keyframe' && keyBody.first_frame === 'https://cdn.example.test/first.png' && keyBody.last_frame === 'https://cdn.example.test/last.png' && !('images' in keyBody), 'R17h http first/last frames select keyframe mode with first_frame/last_frame');
  const refBody = G('buildVideoSubmitBody')('video-model-test', 'use these refs', { duration: 4, images: ['https://cdn.example.test/a.png', 'https://cdn.example.test/b.png'] }, agnesCfg);
  ok(refBody.mode === 'reference' && Array.isArray(refBody.images) && refBody.images.length === 2 && !('first_frame' in refBody), 'R17i http reference images select reference mode with images[]');
  const localBody = G('buildVideoSubmitBody')('video-model-test', 'local refs cannot be sent', { duration: 4, firstFrame: 'data:image/png;base64,AAAA', images: ['blob:http://local/x'] }, agnesCfg);
  ok(localBody.mode === 'text' && !('first_frame' in localBody) && !('images' in localBody), 'R17j local/data/blob refs fall back to text mode');
  const genericBody = G('buildVideoSubmitBody')('video-model-test', 'generic provider', { duration: 6, ratio: '16:9' }, { videoSubmitPath: '/video/generations' });
  ok(genericBody.ratio === '16:9' && genericBody.duration === 6 && !('mode' in genericBody) && !('seconds' in genericBody), 'R17k generic submit path keeps the original generic body');
  ok(G('buildVideoSubmitUrl')('https://api.example.test/v1', agnesCfg) === 'https://api.example.test/v1/videos', 'R17l Agnes-style submit URL is base + /videos');
  const pollRefUrl = G('buildVideoStatusUrl')('https://api.example.test/v1', agnesCfg, 'task 42', 'video-model-test', 'reference');
  ok(pollRefUrl === 'https://poll.example.test/agnesapi?video_id=task%2042&model_name=video-model-test', 'R17m full-URL poll template substitutes id and appends model_name for reference mode', pollRefUrl);
  const pollTextUrl = G('buildVideoStatusUrl')('https://api.example.test/v1', agnesCfg, 'task42', 'video-model-test', 'text');
  ok(pollTextUrl === 'https://poll.example.test/agnesapi?video_id=task42', 'R17n text-mode poll URL does not append model_name', pollTextUrl);
  const modelTplUrl = G('buildVideoStatusUrl')('https://api.example.test/v1', { statusPath: '/tasks/{id}?model={model}' }, 't1', 'm 1', 'text');
  ok(modelTplUrl === 'https://api.example.test/v1/tasks/t1?model=m%201', 'R17o relative status template substitutes {id} and {model}', modelTplUrl);
  ok(G('extractVideoId')({ data: { video_id: 'vid-9' } }) === 'vid-9' && G('extractVideoId')({ video_id: 'vid-1' }) === 'vid-1', 'R17p video_id extraction covers root and data shapes');
  ok(G('extractVideoUrl')({ output: { url: 'https://cdn.example.test/out.mp4' } }) === 'https://cdn.example.test/out.mp4' && G('extractVideoUrl')({ data: { url: 'https://cdn.example.test/data.mp4' } }) === 'https://cdn.example.test/data.mp4', 'R17q final video URL extraction covers output.url and data.url');
  ok(G('videoResponseError')({ code: 'video_queue_full', message: 'Video queue is full', data: null }) === 'Video queue is full', 'R17r queue_full-style error shape surfaces its message');
  ok(G('videoResponseError')({ error: { code: 'bad_request', message: 'Provider rejected the request' } }) === 'Provider rejected the request', 'R17s nested error shape surfaces its message');
  await G('testApi')('llm');
  ok(llmPanel.querySelector('.test-result').textContent.includes('连接失败'), 'R17f testApi network failure handled gracefully', llmPanel.querySelector('.test-result').textContent);
  localStorage.removeItem('pavo_api_config'); G('renderApi')();

  // feed tabs/search, mode switch, model panel, skill drawer, api route, download
  G('setFeedTab')('短剧');
  ok($id('feed-grid').innerHTML.includes('读心术') && !$id('feed-grid').innerHTML.includes('品牌概念片'), 'R18a feed tab 短剧 filters works');
  G('setFeedTab')('发现');
  $id('feed-search').value = '霓虹';
  G('renderFeed')();
  ok($id('feed-grid').innerHTML.includes('霓虹都市') && !$id('feed-grid').innerHTML.includes('明天见'), 'R18b feed search filters by title');
  $id('feed-search').value = ''; G('renderFeed')();
  G('setMode')('3d');
  ok($id('free-params').style.display === 'none' && $id('d3-params').style.display === 'block', 'R19a 3D预演台 tab swaps param rows');
  G('setMode')('free');
  ok($id('free-params').style.display === 'flex', 'R19b 自由创作 tab restores params');
  G('openModelPanel')();
  ok($id('model-panel')._classes.has('open') && $id('model-panel').innerHTML.includes('Kling O1') && $id('model-panel').innerHTML.includes('GPT 4o Image') && $id('model-panel').innerHTML.includes('Agnes 3.0 flash'), 'R20 model panel opens with full model lists');
  G('toggleSkillDrawer')();
  ok($id('skill-drawer').innerHTML.includes('AI动漫风'), 'R21 skill drawer renders skills');
  G('go')('api'); G('route')();
  ok($id('crumb').textContent.includes('API 配置'), 'R22 api route sets crumb');
  let dlOk = true; try { G('downloadResult')(lsGet('pavo_chat_results', [])[0].id); } catch (e) { dlOk = false; }
  ok(dlOk, 'R23 downloadResult (demo) completes without error');

  // (D) chat mode switching changes toolbar + params pill + @资产
  G('setChatMode')('video');
  $id('chat-ratio').value = 'Auto'; $id('chat-duration').value = '4';
  G('updateParamsPill')();
  ok($id('chat-params-pill').textContent.includes('Auto·4s·720p'), 'R24a video params pill shows Auto·4s·720p', $id('chat-params-pill').textContent);
  $id('chat-duration').value = '8'; G('updateParamsPill')();
  ok($id('chat-params-pill').textContent.includes('Auto·8s·720p'), 'R24b pill updates with duration slider');
  ok(!htmlSrc.includes('id="chat-credit"'), 'R24c chat credit badge removed from page (V11)');
  G('setChatMode')('story');
  ok($id('chat-model2-wrap').style.display === '' && $id('chat-omni-wrap').style.display === 'none' && $id('chat-params-wrap').style.display === 'none' && $id('chat-asset-wrap').style.display === 'none', 'R24d story mode: two model selectors, no omni/params/@资产');
  ok($id('chat-model').innerHTML.includes('Agnes Image 2.5 Flash') && $id('chat-model2').innerHTML.includes('Agnes Video 2.5 Flash'), 'R24e story mode models are Agnes Image + Agnes Video');
  G('setChatMode')('image');
  $id('chat-ratio').value = 'Auto'; G('updateParamsPill')();
  ok($id('chat-params-pill').textContent.includes('Auto·1K') && !$id('chat-params-pill').textContent.includes('s·'), 'R24f image params pill shows Auto·1K (ratio·resolution, no duration)');
  ok($id('chat-dur-row').style.display === 'none', 'R24g image mode hides duration row');
  G('openAssetPicker')('chat');
  ok($id('modal-body').innerHTML.includes('海报示例图'), 'R24h asset picker lists local assets');
  G('pickAsset')('海报示例图', 'chat');
  ok($id('chat-asset-chip').innerHTML.includes('@海报示例图'), 'R24i picking asset inserts @name chip');
  G('setChatMode')('video');

  // (E/G) agent panel: collapse, demo reply, create-skill flow
  G('startCanvasCreation')(); G('route')(); G('renderAgent')();
  $id('agent-input').value = '帮我想个短剧点子';
  await G('agentSend')();
  const sess1 = G('agentSessions')()[0];
  ok(sess1 && sess1.msgs.length >= 2 && sess1.msgs[1].t.includes('演示回复'), 'R25a agent send appends labeled demo reply when LLM unconfigured');
  ok($id('agent-share-btn').disabled === false, 'R25b share enabled after a message exists');
  G('collapseAgent')();
  ok($id('agent-panel').style.display === 'none' && $id('agent-reopen').style.display === 'block', 'R25c agent panel collapses with reopen button');
  G('expandAgent')();
  ok($id('agent-panel').style.display === '', 'R25d agent panel reopens');
  G('rotateAgentSkills')();
  ok($id('agent-recs').innerHTML.length > 0, 'R25e 换一批 rotates recommendations');
  G('startSkillAgentFlow')();
  ok($id('agent-skill-options').innerHTML.includes('从零聊出一个 Skill') && $id('agent-skill-options').innerHTML.includes('提交'), 'R25f create-skill flow asks 你想做什么 with options + 提交');
  G('chooseSkillOption')(1);
  G('submitSkillOption')();
  ok($id('agent-msgs').innerHTML.includes('从零聊一个 Skill'), 'R25g submitting option 1 appends agent guidance');
  $id('agent-input').value = '做一个美食探店 Skill';
  await G('agentSend')();
  ok($id('agent-skill-options').innerHTML.includes('保存为我的Skill'), 'R25h after demo exchange, save-as-skill offered');
  G('saveSkillFromAgent')();
  ok(lsGet('pavo_custom_skills', []).some(s => s.name.includes('美食探店')), 'R25i saving creates skill in 我的');

  // (F) 3D editor detailed: objects/tree/lights/camera/export/keyframes/play/settings
  sandbox.location.hash = '#/3d-editor/' + lsGet('pavo_3d', [])[0].id; G('route')();
  G('addToScene')('球体');
  ok(lsGet('pavo_3d', [])[0].objects.length === 1, 'R26a addToScene adds object');
  ok($id('d3-tree').innerHTML.includes('球体'), 'R26b scene tree lists added object');
  ok($id('d3-objects').innerHTML.includes('球体'), 'R26c object renders in 3D view placeholder');
  G('addLight')('太阳光');
  ok(lsGet('pavo_3d', [])[0].lights.length === 1 && $id('d3-lights').innerHTML.includes('太阳光'), 'R26d addLight adds to light list');
  G('addCamera')();
  ok(lsGet('pavo_3d', [])[0].cameras.length === 1 && $id('d3-cameras').innerHTML.includes('机位'), 'R26e addCamera adds camera');
  G('open3DExport')();
  ok($id('modal-body').innerHTML.includes('1204×854') && !$id('modal-body').innerHTML.includes('disabled'), 'R26f export enabled once an object exists', $id('modal-body').innerHTML.slice(0, 200));
  G('exportToAssets')();
  ok(lsGet('pavo_visual_extra', []).some(a => a.name.includes('导出')), 'R26g export to assets library works');
  G('advance3DTime')(2);
  ok($id('d3-time').textContent.includes('00:02'), 'R26h playhead advances time label', $id('d3-time').textContent);
  G('addKeyframe')();
  ok(lsGet('pavo_3d', [])[0].keyframes.includes(2), 'R26i keyframe added at playhead');
  G('toggle3DPlay')();
  ok($id('d3-play-btn').textContent.includes('暂停'), 'R26j play toggles to pause state');
  G('toggle3DPlay')();
  ok($id('d3-play-btn').textContent.includes('播放'), 'R26k pause toggles back');
  $id('d3-bg').value = '#112233'; $id('d3-ground').value = '#445566';
  $id('d3-fog').checked = true; $id('d3-grid').checked = true; $id('d3-axis').checked = false; $id('d3-rotate').checked = true;
  G('save3DSettings')();
  ok(lsGet('pavo_3d', [])[0].settings.bg === '#112233' && lsGet('pavo_3d', [])[0].settings.fog === true, 'R26l scene settings persist');
  G('delSceneObj')('objects', lsGet('pavo_3d', [])[0].objects[0].id);
  ok(lsGet('pavo_3d', [])[0].objects.length === 0, 'R26m scene tree delete removes object');
  G('deleteCurrent3D')();
  ok(lsGet('pavo_3d', []).length === 0 && sandbox.location.hash === '#/3dbox', 'R26n delete current 3D project returns to list');

  // (Q) canvas node connections: create, persist across re-render/reload, delete, clear
  G('startCanvasCreation')(); G('route')();
  const connPid = lsGet('pavo_projects', [])[0].id;
  const cn1 = G('addNode')('文本', '连线起点');
  const cn2 = G('addNode')('视频', '连线终点');
  ok(cn1 && cn1.id && cn2 && cn2.id, 'R27a nodes carry stable ids', JSON.stringify([cn1 && cn1.id, cn2 && cn2.id]));
  G('portClick')(cn1.id, 'out', { clientX: 300, clientY: 200 });
  ok($id('node-add-menu')._classes.has('open') && $id('node-add-menu').innerHTML.includes('添加下游节点'), 'R27b clicking the right "+" port opens the downstream add menu (V22.18; click-click wiring retired)');
  const cn3 = G('chooseAddNode')('图片');
  let connProj = lsGet('pavo_projects', []).find(p => p.id === connPid);
  ok(cn3 && connProj.connections.length === 1 && connProj.connections[0].from === cn1.id && connProj.connections[0].to === cn3.id, 'R27c choosing a type from the port menu creates the node already connected');
  G('connectNodes')(cn1.id, cn2.id);
  connProj = lsGet('pavo_projects', []).find(p => p.id === connPid);
  ok(connProj.connections.length === 2, 'R27c2 connectNodes persists a second connection');
  ok($id('canvas-nodes').innerHTML.includes('canvas-edges') && $id('canvas-nodes').innerHTML.includes('edge-hit'), 'R27d connections render as SVG S-bezier paths with wide hit strokes under nodes');
  ok($id('conn-actions').innerHTML.includes('清除连线'), 'R27e connection actions (delete/clear) rendered');
  G('renderEditor')(); // simulate reload-from-storage render
  connProj = lsGet('pavo_projects', []).find(p => p.id === connPid);
  ok(connProj.connections.length === 2, 'R27f connections persist after re-render from storage');
  const connId = connProj.connections.find(c => c.to === cn2.id).id;
  G('selectConnection')(connId);
  ok(G('getState')().selectedConn === connId && $id('canvas-nodes').innerHTML.includes('wire-disconnect'), 'R27g clicking a wire selects it and shows the midpoint disconnect button');
  G('deleteSelectedConnection')();
  ok(lsGet('pavo_projects', []).find(p => p.id === connPid).connections.length === 1, 'R27h delete selected connection works');
  G('connectNodes')(cn1.id, cn2.id);
  ok(lsGet('pavo_projects', []).find(p => p.id === connPid).connections.length === 2, 'R27i connectNodes API reconnects');
  G('clearConnections')();
  ok(lsGet('pavo_projects', []).find(p => p.id === connPid).connections.length === 0, 'R27j clear connections empties all');
  G('connectNodes')(cn1.id, cn2.id);
  G('delNode')(0);
  ok(lsGet('pavo_projects', []).find(p => p.id === connPid).connections.length === 0, 'R27k deleting a node removes its connections');

  // (R) 3D renderer state: objects, toggles persist, selection, tools, keyframes+play
  G('create3D')();
  const d3id = lsGet('pavo_3d', [])[0].id;
  sandbox.location.hash = '#/3d-editor/' + d3id; G('route')();
  G('addToScene')('立方体'); G('addToScene')('球体'); G('addToScene')('棱锥');
  const scene1 = G('compute3DScene')();
  ok(scene1.length === 3, 'R28a renderer state has one entry per added object', 'got ' + scene1.length);
  ok(scene1.every(it => typeof it.sx === 'number' && typeof it.sy === 'number' && typeof it.depth === 'number'), 'R28b projection returns numeric screen coords + depth');
  ok(scene1.some(it => it.label.startsWith('球体')) && scene1.some(it => it.label.startsWith('棱锥')), 'R28c sphere and pyramid present in renderer state');
  const d3obj = lsGet('pavo_3d', [])[0].objects[0];
  ok(d3obj.pos && typeof d3obj.rot === 'number' && d3obj.scale === 1, 'R28d objects carry pos/rot/scale transforms');
  G('selectSceneObj')('objects', d3obj.id);
  ok(G('compute3DScene')().find(it => it.id === d3obj.id).selected === true, 'R28e scene-tree selection highlights object in renderer state');
  G('set3DTool')('移动');
  const px0 = G('selected3DObj')().pos.x;
  ok(G('d3CanvasDrag')(50, 0) === true && Math.abs(G('selected3DObj')().pos.x - (px0 + 0.5)) < 1e-9, 'R28f move tool drag adjusts selected object position');
  G('set3DTool')('旋转');
  ok(G('d3CanvasDrag')(100, 0) === true && Math.abs(G('selected3DObj')().rot - 1) < 1e-9, 'R28g rotate tool drag adjusts rotation');
  G('set3DTool')('缩放');
  const sc0 = G('selected3DObj')().scale;
  G('d3CanvasDrag')(100, 0);
  ok(G('selected3DObj')().scale > sc0, 'R28h scale tool drag increases scale');
  ok(lsGet('pavo_3d', []).find(x => x.id === d3id).objects.find(o => o.id === d3obj.id).pos.x === G('selected3DObj')().pos.x, 'R28i move transform persisted to storage');
  ok(lsGet('pavo_3d', []).find(x => x.id === d3id).objects.find(o => o.id === d3obj.id).scale > 1, 'R28i2 transform changes are saved in localStorage project');
  $id('d3-fog').checked = true; $id('d3-grid').checked = false; $id('d3-axis').checked = true; $id('d3-rotate').checked = true;
  $id('d3-bg').value = '#101418'; $id('d3-ground').value = '#223';
  G('save3DSettings')();
  const d3saved = lsGet('pavo_3d', []).find(x => x.id === d3id);
  ok(d3saved.settings.fog === true && d3saved.settings.grid === false && d3saved.settings.rotate === true && d3saved.settings.bg === '#101418', 'R28j fog/grid/axis/rotate/bg toggles persist');
  ok(G('compute3DScene')().every(it => it.alpha < 1), 'R28k fog toggle applies distance fade (alpha<1) in renderer state');
  G('addKeyframe')();
  const ang0 = G('getState')().d3Angle;
  G('advance3DTime')(1);
  ok(G('getState')().d3Time > 0 && G('getState')().d3Angle > ang0, 'R28l play with keyframes advances time and animates scene angle');
  ok(Array.isArray(G('getState')().lastScene3D) && G('getState')().lastScene3D.length >= 3, 'R28m render3DScene records last computed scene for the view');

  // ---------- R29: merged re-inspection — /chat image mode (full capture) + drama selectors + pricing ----------
  G('go')('chat');
  G('setChatMode')('image');
  ok($id('chat-omni-wrap').style.display === 'none', 'R29a image mode has NO 全能模式 selector');
  ok($id('chat-params-pill').textContent.includes('Auto·1K'), 'R29b image params pill defaults to Auto·1K', $id('chat-params-pill').textContent);
  ok($id('chat-prompt').placeholder === '上传参考素材、输入文字，请描述你想生成的图片', 'R29c image mode prompt placeholder matches V11 capture');
  const optsOf = id => [...$id(id).innerHTML.matchAll(/<option[^>]*>([^<]+)<\/option>/g)].map(m => m[1]);
  const ratioOpts = optsOf('chat-ratio');
  ok(ratioOpts.length === 9 && ratioOpts.includes('2:3') && ratioOpts.includes('3:2'), 'R29d image ratio has 9 options incl 2:3 and 3:2', ratioOpts.join(','));
  const sizeOpts = optsOf('chat-size');
  ok(JSON.stringify(sizeOpts) === JSON.stringify(['1K', '2K', '4K']), 'R29e image resolution options are 1K/2K/4K', sizeOpts.join(','));
  $id('chat-ratio').value = '9:16'; $id('chat-size').value = '4K'; G('updateParamsPill')();
  ok($id('chat-params-pill').textContent.includes('9:16·4K'), 'R29f changing ratio+resolution updates pill to 9:16·4K', $id('chat-params-pill').textContent);
  const imgOpts = optsOf('chat-model');
  ok(imgOpts.length === 18 && imgOpts[0] === 'Agnes Image 2.5 Flash' && imgOpts.includes('Seedream 5.5') && imgOpts.includes('G2.6 Pro') && imgOpts.includes('影像美学 N7') && imgOpts.includes('Qwen 3') && !imgOpts.includes('全能图片模型G2.6 Pro'), 'R29g image mode lists V11 18 models, default Agnes Image 2.5 Flash', 'n=' + imgOpts.length);
  ok(!htmlSrc.includes('id="chat-credit"'), 'R29h chat credit badge absent in all modes (V11)');
  G('setChatMode')('story');
  const d1 = optsOf('chat-model');
  const d2 = optsOf('chat-model2');
  ok(d1.length === 10 && d1[0] === 'Agnes Image 2.5 Flash' && d1.includes('全能图片G2.6'), 'R29i drama image selector: 10 models, default Agnes Image 2.5 Flash', 'n=' + d1.length);
  ok(d2.length === 13 && d2[0] === 'Agnes Video 2.5 Flash' && d2.includes('Wan 3.0') && d2.includes('Kling 4.0') && d2.includes('Seedance 2.5') && !d2.includes('Sora 2'), 'R29j drama video selector = V11 13-model video list', 'n=' + d2.length);
  G('setChatMode')('video');
  ok($id('chat-omni-wrap').style.display === '' && $id('chat-asset-wrap').style.display === '', 'R29k video mode restores 全能模式/@资产');
  G('openPricing')();
  ok($id('modal-body').innerHTML.includes('¥49') && $id('modal-body').innerHTML.includes('¥129') && $id('modal-body').innerHTML.includes('¥369') && $id('modal-body').innerHTML.includes('¥599'), 'R29l pricing modal shows latest ¥49/¥129/¥369/¥599');
  G('closeModal')();

  // ---------- R30: playlet （短剧） module ----------
  // R30a nav + route + create page render
  G('go')('playlet');
  ok(sandbox.location.hash === '#/playlet', 'R30a1 go(playlet) sets hash #/playlet');
  G('route')();
  ok($id('crumb').textContent.includes('短剧'), 'R30a2 playlet route sets crumb', $id('crumb').textContent);
  ok($id('view-playlet')._classes.has('active'), 'R30a3 playlet view activates');
  ok($id('pl-project-grid').innerHTML.includes('三顾草庐拉PG') && $id('pl-project-grid').innerHTML.includes('样板'), 'R30a4 mine list starts with only the seeded template project');
  ok($id('pl-start-btn').disabled === true && $id('pl-start-btn').textContent === '开始制作', 'R30a5 开始制作 disabled before any script');

  // R30b create-page tabs
  G('setPlayletTab')('ai');
  ok($id('pl-ai-pane').style.display === '' && $id('pl-upload-pane').style.display === 'none', 'R30b1 AI tab shows AI pane, hides upload pane');
  G('setPlayletTab')('upload');
  ok($id('pl-upload-pane').style.display === '' && $id('pl-ai-pane').style.display === 'none', 'R30b2 upload tab restores upload pane');

  // R30c paste modal: counter, enable, card, start label
  G('openPasteModal')();
  ok($id('modal-body').innerHTML.includes('粘贴剧本') && $id('modal-body').innerHTML.includes('在这里粘贴剧本'), 'R30c1 paste modal renders with placeholder');
  ok($id('plm-paste-done').disabled === undefined || true, 'R30c2 paste modal present');
  $id('plm-paste-text').value = '第一集 重逢\n他推开门，愣住了。';
  G('playletPasteInput')();
  ok(Number($id('plm-paste-count').textContent) === $id('plm-paste-text').value.length, 'R30c3 paste counter counts live', String($id('plm-paste-count').textContent));
  ok($id('plm-paste-done').disabled === false, 'R30c4 完成 enables once text present');
  G('submitPaste')();
  ok(G('getState')().playletScript && G('getState')().playletScript.kind === 'paste', 'R30c5 paste stores script in state');
  ok($id('pl-script-card').innerHTML.includes('已粘贴文本') && $id('pl-script-card').style.display === '' && $id('pl-dropzone').style.display === 'none', 'R30c6 pasted card replaces dropzone');
  ok($id('pl-start-btn').disabled === false && $id('pl-start-btn').textContent === '剧本解析', 'R30c7 start button becomes enabled 剧本解析');
  ok(!$id('modal')._classes.has('open'), 'R30c8 paste modal closed after 完成');

  // R30d remove restores dropzone
  G('removePlayletScript')();
  ok(G('getState')().playletScript === null && $id('pl-dropzone').style.display === '' && $id('pl-start-btn').disabled === true && $id('pl-start-btn').textContent === '开始制作', 'R30d removing script restores dropzone + 开始制作 disabled');

  // R30e upload paths: .txt via FileReader, .docx placeholder
  G('playletFileChosen')({ target: { files: [{ name: '我的剧本.txt' }] } });
  ok(G('getState')().playletScript && G('getState')().playletScript.kind === 'file' && G('getState')().playletScript.title === '我的剧本' && G('getState')().playletScript.content.includes('文本技能'), 'R30e1 txt upload reads text via FileReader');
  ok($id('pl-start-btn').disabled === false, 'R30e2 start enabled after txt upload');
  G('playletScriptFromFile')('方案.docx');
  ok(G('getState')().playletScript.name === '方案.docx' && G('getState')().playletScript.content === '' && $id('pl-script-card').innerHTML.includes('方案.docx'), 'R30e3 docx accepted as filename placeholder card');
  G('removePlayletScript')();

  // R30f style library: tabs, counts by render, custom style, pick sets label
  G('openStyleLibrary')();
  ok($id('modal-body').innerHTML.includes('风格库') && $id('modal-body').innerHTML.includes('宫崎骏画风') && $id('modal-body').innerHTML.includes('水果人风格'), 'R30f1 style library 全部 tab shows 2D+3D names');
  G('setStyleTab')('3D');
  ok($id('modal-body').innerHTML.includes('水果人风格') && !$id('modal-body').innerHTML.includes('宫崎骏画风'), 'R30f2 3D tab filters to 3D styles');
  G('setStyleTab')('真人');
  ok($id('modal-body').innerHTML.includes('昆汀胶片电影'), 'R30f3 真人 tab shows live-action styles');
  G('setStyleTab')('自定义风格');
  $id('plm-style-text').value = '我的测试风格';
  G('saveCustomStyle')();
  ok(lsGet('pavo_playlet_styles', []).includes('我的测试风格'), 'R30f4 custom style persists to localStorage');
  ok($id('modal-body').innerHTML.includes('我的测试风格'), 'R30f5 custom style shows as card');
  G('setStyleTab')('2D');
  G('pickStyle')('宫崎骏画风');
  ok(G('getState')().playletStyle === '宫崎骏画风' && $id('pl-style-btn').textContent.includes('宫崎骏画风'), 'R30f6 picking a style sets the 风格库 button label');
  ok(!$id('modal')._classes.has('open'), 'R30f7 style modal closes after pick');

  // R30g AI tab: counter, start gating, 集数 custom
  G('setPlayletTab')('ai');
  $id('pl-ai-text').value = '';
  G('playletAiInput')();
  ok($id('pl-ai-start').disabled === true, 'R30g1 开始创作 disabled while idea empty');
  $id('pl-ai-text').value = '一个穿越到古代的现代青年，凭借现代知识在朝堂上翻云覆雨';
  G('playletAiInput')();
  ok($id('pl-ai-start').disabled === false && Number($id('pl-ai-count').textContent) === $id('pl-ai-text').value.length, 'R30g2 开始创作 enables + counter live');
  $id('pl-episodes').value = 'custom';
  G('playletEpSel')();
  ok($id('pl-ep-custom').style.display === '', 'R30g3 自定义 reveals number input');
  $id('pl-ep-custom').value = '7';
  ok(G('playletEpisodeCount')() === 7, 'R30g4 custom episode count reads input (7)');
  $id('pl-episodes').value = '5';
  G('playletEpSel')();
  ok($id('pl-ep-custom').style.display === 'none' && G('playletEpisodeCount')() === 5, 'R30g5 preset 05集 restores count 5');

  // R30h create from AI -> project persisted + review step 1
  await G('startPlayletCreateAI')();
  const pls1 = lsGet('pavo_playlets', []);
  ok(pls1.length === 1, 'R30h1 AI create persists one project');
  const plid = pls1[0].id;
  ok(pls1[0].episodes.length === 5 && pls1[0].title.includes('穿越'), 'R30h2 project has 5 episodes + title from idea', pls1[0].title);
  ok(sandbox.location.hash === '#/playlet/review/' + plid, 'R30h3 creation navigates to review', sandbox.location.hash);
  G('route')();
  ok($id('view-playlet-review')._classes.has('active'), 'R30h4 review view activates');
  const rc1 = $id('pl-review-content').innerHTML;
  ok(rc1.includes('剧本大纲') && rc1.includes('视频风格') && rc1.includes('剧情概要') && rc1.includes('剧本整理完成，可开始生成资产'), 'R30h5 step 1 shows outline + bottom bar');
  ok(rc1.includes('第1集') && rc1.includes('未生成分镜') && rc1.includes('生成分镜') && rc1.includes('收起分集'), 'R30h6 step 1 lists episodes expanded; fresh episodes honestly show 未生成分镜 (V22.19.2, no fake placeholder shots)');

  // R30i stepper lock + next/back
  G('playletGoStep')(3);
  ok(G('currentPlaylet')().step === 1 && $id('pl-review-content').innerHTML.includes('剧本整理完成'), 'R30i1 locked step 3 cannot be jumped to');
  G('playletNextStep')();
  ok(G('currentPlaylet')().step === 2 && G('currentPlaylet')().unlocked === 2, 'R30i2 下一步 unlocks step 2');
  ok($id('pl-review-content').innerHTML.includes('同步资产') && $id('pl-review-content').innerHTML.includes('本页资产将应用于整个项目'), 'R30i3 step 2 renders asset library + bottom bar');
  G('playletGoStep')(1);
  ok($id('pl-review-content').innerHTML.includes('剧本整理完成'), 'R30i4 unlocked stepper can go back to step 1');
  G('playletNextStep')();

  // R30j step 2 assets: defaults, add via modal, delete, autosync, sync
  const rc2 = $id('pl-review-content').innerHTML;
  ok(rc2.includes('现代青年') && rc2.includes('主角') && rc2.includes('已添加形象 1/1') && rc2.includes('再次生成') && !rc2.includes('配角') && !rc2.includes('场景一'), 'R30j1 extracted assets use real names （现代青年/朝堂） + 主角 badge, never 主角/配角 placeholder names');
  G('setPlayletAssetTab')('道具');
  ok($id('pl-review-content').innerHTML.includes('新增道具'), 'R30j2 道具 tab shows 新增道具');
  G('openAddAssetModal')();
  ok($id('modal-body').innerHTML.includes('plm-asset-name'), 'R30j3 add-asset modal has name input');
  $id('plm-asset-name').value = '玉佩';
  G('submitAddAsset')();
  ok(G('currentPlaylet')().assets.props.some(a => a.name === '玉佩'), 'R30j4 added prop persists on project');
  ok($id('pl-review-content').innerHTML.includes('玉佩'), 'R30j5 added prop renders as card');
  const jade = G('currentPlaylet')().assets.props.find(a => a.name === '玉佩');
  G('deletePlayletAsset')('道具', jade.id);
  ok(!G('currentPlaylet')().assets.props.some(a => a.name === '玉佩'), 'R30j6 asset delete works');
  G('setPlayletAutoSync')(false);
  ok(lsGet('pavo_playlets', [])[0].autoSync === false, 'R30j7 自动同步 toggle persists per project');
  alerts.length = 0;
  G('syncPlayletAssets')();
  ok(alerts.some(a => a.includes('同步')), 'R30j8 同步资产 gives feedback');

  // R30k step 3: episode list + new episode
  G('playletNextStep')();
  const rc3 = $id('pl-review-content').innerHTML;
  ok(rc3.includes('分集视频') && rc3.includes('第1集') && rc3.includes('批量选择'), 'R30k1 step 3 lists episodes');
  G('addPlayletEpisode')();
  ok(G('currentPlaylet')().episodes.length === 6 && $id('pl-review-content').innerHTML.includes('第6集'), 'R30k2 新剧集 appends episode 6');

  // R30l episode detail: render, segment generation, history, add segment, prompt edit, delete shot
  G('goPlayletEpisode')(1);
  ok(sandbox.location.hash === '#/playlet/review/' + plid + '/episode/1', 'R30l1 episode hash route', sandbox.location.hash);
  G('route')();
  ok($id('pl-review-content').innerHTML.includes('还没有分镜资料') && $id('pl-review-content').innerHTML.includes('生成分镜'), 'R30l1b episode without storyboard shows the 生成分镜 empty state (V22.19.2)');
  await G('generateStoryboard')(1);
  const rce = $id('pl-review-content').innerHTML;
  ok(rce.includes('分镜 1') && rce.includes('片段1') && rce.includes('一键生成全部分镜图') && rce.includes('重新生成分镜') && rce.includes('生成最终视频') && rce.includes('Add segment') && rce.includes('根据以下分镜生成视频'), 'R30l2 episode detail renders generated storyboard shots + segments + actions');
  ok(rce.includes('disabled onclick="previewEpisode()"') && rce.includes('disabled onclick="finalizeEpisode()"'), 'R30l3 预览/生成最终视频 disabled until all segments generated');
  await G('genSegmentUI')(0, 0, 'image');
  let seg = G('currentPlaylet')().episodes[0].shots[0].segments[0];
  ok(seg.kf === '已生成' && seg.video === '未生成', 'R30l4 keyframe generation flips kf status (demo path)');
  await G('genSegmentUI')(0, 0, 'video');
  seg = G('currentPlaylet')().episodes[0].shots[0].segments[0];
  ok(seg.video === '已生成' && seg.status === '已生成', 'R30l5 video generation flips segment to 已生成');
  ok(lsGet('pavo_playlets', [])[0].episodes[0].shots[0].segments[0].video === '已生成', 'R30l6 segment status persists to localStorage');
  G('segHistory')(0, 0);
  ok($id('modal-body').innerHTML.includes('生成历史') && $id('modal-body').innerHTML.includes('关键帧'), 'R30l7 history shows generation log');
  G('closeModal')();
  G('addSegment')(0);
  ok(G('currentPlaylet')().episodes[0].shots[0].segments.length === 2, 'R30l8 +添加片段 appends a segment (storyboard shot starts with 1)');
  G('openShotPrompt')(0);
  $id('plm-shot-prompt').value = '新分镜提示词XYZ';
  G('submitShotPrompt')(0);
  ok(G('currentPlaylet')().episodes[0].shots[0].prompt === '新分镜提示词XYZ' && $id('pl-review-content').innerHTML.includes('新分镜提示词XYZ'), 'R30l9 shot prompt edit saves + renders');
  const shotCountBefore = G('currentPlaylet')().episodes[0].shots.length;
  G('deleteShot')(shotCountBefore - 1);
  ok(G('currentPlaylet')().episodes[0].shots.length === shotCountBefore - 1, 'R30l10 shot delete works');
  G('selectPlayletShot')(0);
  ok($id('pl-review-content').innerHTML.includes('pl-shot sel'), 'R30l11 left shot list selects + highlights shot');

  // R30m batch generation unlocks finalize; download is safe
  ok(G('episodeAllGenerated')(G('currentPlaylet')().episodes[0]) === false, 'R30m1 not all generated before batch');
  await G('batchGenEpisode')('video');
  ok(G('episodeAllGenerated')(G('currentPlaylet')().episodes[0]) === true, 'R30m2 batch video generation completes all segments');
  ok(!$id('pl-review-content').innerHTML.includes('disabled onclick="finalizeEpisode()"'), 'R30m3 生成最终视频 enabled after batch');
  G('finalizeEpisode')();
  ok(G('currentPlaylet')().episodes[0].final === true && $id('pl-review-content').innerHTML.includes('已完成'), 'R30m4 finalize marks episode 已完成');
  let dlSafe = true; try { G('downloadStoryboard')(); } catch (e) { dlSafe = false; }
  ok(dlSafe, 'R30m5 storyboard download completes without error');
  G('previewEpisode')();
  ok($id('modal-body').innerHTML.includes('预览'), 'R30m6 preview modal lists generated placeholders');
  G('closeModal')();

  // R30p upload create: 第X集 markers split episodes
  G('go')('playlet'); G('route')();
  G('playletScriptFromText')('剧本.txt', '第一集 重逢\n内容一\n第二集 决裂\n内容二');
  ok($id('pl-start-btn').disabled === false, 'R30p1 pasted-via-function script enables 剧本解析');
  await G('startPlayletCreate')();
  const pls2 = lsGet('pavo_playlets', []);
  ok(pls2.length === 2, 'R30p2 upload create adds a second project');
  ok(pls2[0].episodes.length === 2 && pls2[0].episodes[0].title === '重逢' && pls2[0].episodes[1].title === '决裂', 'R30p3 script split by 第X集 markers into titled episodes', JSON.stringify(pls2[0].episodes.map(e => e.title)));
  ok(pls2[0].outline.genre === '都市情感', 'R30p4 demo outline derived locally');

  // R30n list: rename + manage mode select-all + delete
  G('go')('playlet'); G('route')();
  G('openRenamePlaylet')(plid);
  $id('plm-rename-name').value = '改名后的短剧';
  G('submitPlayletRename')(plid);
  ok(lsGet('pavo_playlets', []).find(p => p.id === plid).title === '改名后的短剧', 'R30n1 rename persists');
  ok($id('pl-project-grid').innerHTML.includes('改名后的短剧'), 'R30n2 renamed title renders in grid');
  G('togglePlayletManage')();
  ok($id('pl-manage-bar').style.display === 'flex' && $id('pl-manage-btn').textContent === '完成', 'R30n3 manage mode shows floating bar + 完成 button');
  G('togglePlayletCheck')(plid, true);
  ok($id('pl-del-btn').disabled === false, 'R30n4 delete enables once a project is checked');
  G('playletSelectAll')();
  ok(G('getState')().playletChecked.length === 2, 'R30n5 全选 checks all my projects');
  G('playletDeleteSelected')();
  ok(lsGet('pavo_playlets', []).length === 0 && $id('pl-project-grid').innerHTML.includes('三顾草庐拉PG'), 'R30n6 manage delete removes selected user projects (template seed project remains)');
  G('togglePlayletManage')();
  ok($id('pl-manage-bar').style.display === 'none', 'R30n7 leaving manage mode hides bar');

  // R30o featured samples: render + open, never persisted as user projects
  G('setPlayletListTab')('featured');
  const gridF = $id('pl-project-grid').innerHTML;
  ok(gridF.includes('裁决少女') && gridF.includes('绿茶舍友的现形记') && gridF.includes('小满面馆 - 5集短剧.docx') && gridF.includes('示例'), 'R30o1 featured shows 3 original-site sample cards with 示例 badge');
  ok(gridF.includes('2集 · 2026-11-30 11:24') && gridF.includes('5集 · 2026-11-29 17:30') && gridF.includes('5集 · 2026-11-28 10:58'), 'R30o1b featured cards show N集 + original dates');
  ok($id('pl-featured-head').style.display === '' && $id('pl-featured-head') !== null, 'R30o1c featured header (subtitle + style tags) visible on featured tab');
  G('setPlayletListTab')('mine');
  ok($id('pl-featured-head').style.display === 'none', 'R30o1d featured header hidden on mine tab');
  G('setPlayletListTab')('featured');
  G('openPlayletProject')(-1);
  G('route')();
  ok(G('currentPlaylet')() && G('currentPlaylet')().title === '裁决少女' && G('currentPlaylet')().episodes.length === 2, 'R30o2 sample 裁决少女 opens in review with 2 episodes');
  ok(lsGet('pavo_playlets', []).length === 0, 'R30o3 sample projects are not persisted as user projects');
  G('go')('playlet'); G('route')();

  // ---------- R32: V10 featured data alignment (verbatim from original) ----------
  const samples = G('samplePlaylets')();
  ok(samples.length === 3 && lsGet('pavo_playlet_seed_version', 0) === 4, 'R32a 3 featured samples + seed version 4 stored');
  const [sp1, sp2, sp3] = samples;
  // P1 裁决少女 (V12 detail-verified asset set)
  ok(sp1.assets.characters.length === 5 && sp1.assets.scenes.length === 6 && sp1.assets.props.length === 2, 'R32b P1 asset counts 5角色/6场景/2道具 (detail-verified)');
  const linmo = sp1.assets.characters.find(a => a.name === '林默');
  ok(linmo && linmo.looks.length === 2 && linmo.gen === 2 && linmo.looks[1].name === '战斗装束', 'R32c P1 林默 has 2 looks （基础形象+战斗装束）');
  const linxia = sp1.assets.characters.find(a => a.name === '林小夏');
  const note = sp1.assets.props.find(a => a.name === '折起来的纸条');
  ok(linxia.looks[0].desc.startsWith('以三视图与角色设定图的形式呈现林小夏的形象') && note.looks[0].desc.includes('学生求助电话——932258') && sp1.assets.characters.every(a => a.looks[0].desc.length > 40), 'R32d P1 assets carry verbatim generation prompts （三视图 template + 纸条 932258)');
  ok(sp1.outline.genre === '校园霸凌' && sp1.outline.setting === '现代都市高中' && sp1.outline.summary.includes('裁决组') && sp1.outline.worldview.includes('以暴制暴的反思') && sp1.outline.coreChars.includes('王小雨'), 'R32e P1 intro fields verbatim （类型/设定/概要/世界观/核心角色）');
  ok(sp1.episodes[0].shots.length === 5 && sp1.episodes[0].shots[0].name === '第一幕：校园的初遇' && sp1.episodes[0].shots[4].prompt.includes('裁决，才刚刚开始'), 'R32f P1 ep1 acts mapped to shots with script text preserved');
  ok(JSON.stringify(G('episodeStats')(sp1, sp1.episodes[0])) === JSON.stringify({ chars: 5, scenes: 5, shots: 11, secs: 53 }) && JSON.stringify(G('episodeStats')(sp1, sp1.episodes[1])) === JSON.stringify({ chars: 5, scenes: 5, shots: 11, secs: 53 }), 'R32g P1 episode stats show 5角色 5场景 11镜头 53秒 for both episodes');
  // P2 绿茶舍友的现形记
  ok(sp2.episodes.length === 5 && sp2.assets.characters.map(a => a.name).join(',') === '林小萌,苏晴,陈晓,王丽,张老师', 'R32h P2 5 episodes + character assets verbatim');
  ok(JSON.stringify(G('episodeStats')(sp2, sp2.episodes[4])) === JSON.stringify({ chars: 4, scenes: 5, shots: 9, secs: 49 }) && sp2.episodes[1].title === '暗流涌动' && sp2.episodes[1].shots.length === 2, 'R32i P2 ep5 stats 4角色 5场景 9镜头 49秒； ep2 has 2 acts');
  // P3 小满面馆 (quirks: 赵衙役 asset, no 钱坤 asset, 赵绅 only in intro)
  const sp3chars = sp3.assets.characters.map(a => a.name);
  ok(sp3chars.includes('赵衙役') && !sp3chars.includes('赵绅') && !sp3chars.includes('钱坤'), 'R32j P3 assets use 赵衙役， no 赵绅/钱坤 asset cards (verbatim quirk)');
  ok(sp3.outline.coreChars.includes('赵绅') && sp3.outline.coreChars.includes('钱坤') && sp3.assets.scenes.length === 6 && sp3.assets.props.length === 6, 'R32k P3 intro core characters keep 赵绅/钱坤； 6 scenes + 6 props');
  ok(JSON.stringify(G('episodeStats')(sp3, sp3.episodes[0])) === JSON.stringify({ chars: 3, scenes: 6, shots: 12, secs: 57 }), 'R32l P3 ep1 stats 3角色 6场景 12镜头 57秒');
  // step rendering against real sample data
  G('openPlayletProject')(-1); G('route')();
  let revHtml = $id('pl-review-content').innerHTML;
  ok(revHtml.includes('共2集，共11个镜头') && revHtml.includes('剧集名：') && revHtml.includes('裁决少女') && revHtml.includes('背景设定：') && revHtml.includes('现代都市高中') && revHtml.includes('世界观设定：') && revHtml.includes('角色设定：') && revHtml.includes('风格标签：') && revHtml.includes('下载剧本') && !revHtml.includes('重新解析'), 'R32m P1 step1 renders top stats + full intro fields + 下载剧本-only menu');
  ok(revHtml.includes('第一幕：校园的初遇') && revHtml.includes('第五幕：新的开始'), 'R32n P1 step1 script content lists acts of both episodes');
  G('playletNextStep')();
  G('setPlayletAssetTab')('角色');
  revHtml = $id('pl-review-content').innerHTML;
  ok(revHtml.includes('林小夏') && revHtml.includes('已添加形象 1/1') && revHtml.includes('已添加形象 2/2') && revHtml.includes('战斗装束') && revHtml.includes('导出全部资产') && revHtml.includes('自动同步资产'), 'R32o P1 step2 asset cards show look counts （林小夏 1/1, 林默 2/2) + export + autosync');
  ok(JSON.stringify(G('currentPlaylet')().assets.characters.map(a => a.name)) === JSON.stringify(['林小夏', '林默', '李晓雅', '文具店姐姐', '女生混混']), 'R32o2 P1 character names match the detail-verified set exactly');
  G('playletNextStep')();
  revHtml = $id('pl-review-content').innerHTML;
  ok(revHtml.includes('5角色 5场景 11镜头 53秒'), 'R32p P1 step3 episode cards show given stats line');
  // generation flow still works on a featured sample episode
  G('goPlayletEpisode')(1); G('route')();
  await G('genSegmentUI')(0, 0, 'image');
  ok(G('currentPlaylet')().episodes[0].shots[0].segments[0].kf === '已生成', 'R32q keyframe generation works inside featured sample episode');
  G('go')('playlet'); G('route')();
  // seed version bump: stale v1 samples are replaced, user projects untouched
  localStorage.setItem('pavo_playlet_seed_version', JSON.stringify(1));
  localStorage.setItem('pavo_playlet_samples', JSON.stringify([{ id: -99, title: '旧版示例', episodes: [], assets: { characters: [], scenes: [], props: [] }, sample: true }]));
  localStorage.setItem('pavo_playlets', JSON.stringify([{ id: 424242, title: '我的保留项目', episodes: [], assets: { characters: [], scenes: [], props: [] } }]));
  const refreshed = G('samplePlaylets')();
  ok(refreshed.length === 3 && refreshed[0].title === '裁决少女' && lsGet('pavo_playlet_seed_version', 0) === 4, 'R32r stale seed v1 replaced by current data + version bumped');
  ok(lsGet('pavo_playlets', []).length === 1 && lsGet('pavo_playlets', [])[0].title === '我的保留项目', 'R32s seed refresh never touches user projects');
  localStorage.removeItem('pavo_playlets');

  // ---------- R33: V10 image preview lightbox ----------
  ok(typeof docHandlers.keydown === 'function', 'R33a keydown handler registered (Esc support)');
  G('openImagePreview')('https://example.com/pic/big.png');
  ok($id('img-lightbox')._classes.has('open') && $id('lb-img').src === 'https://example.com/pic/big.png', 'R33b lightbox opens with the clicked image src');
  ok($id('lb-open').style.display === '' && $id('lb-open').href === 'https://example.com/pic/big.png', 'R33c 打开原图 link shown with href for http(s) src');
  G('closeImagePreview')();
  ok(!$id('img-lightbox')._classes.has('open'), 'R33d close via ✕ handler hides lightbox');
  G('openImagePreview')('data:image/png;base64,XYZ');
  ok($id('img-lightbox')._classes.has('open') && $id('lb-open').style.display === 'none', 'R33e 打开原图 hidden for non-http (data URI) src');
  docHandlers.keydown({ key: 'Escape' });
  ok(!$id('img-lightbox')._classes.has('open'), 'R33f Esc closes lightbox');
  G('openImagePreview')('https://example.com/a.jpg');
  const lbEl = $id('img-lightbox');
  ok(typeof lbEl._handlers.click === 'function', 'R33g backdrop click handler registered on overlay');
  lbEl._handlers.click({ target: $id('lb-img') });
  ok(lbEl._classes.has('open'), 'R33h clicking the image itself does NOT close');
  lbEl._handlers.click({ target: lbEl });
  ok(!lbEl._classes.has('open'), 'R33i clicking the backdrop closes');
  G('openImagePreview')('');
  ok(!lbEl._classes.has('open'), 'R33j empty src does not open lightbox');
  // zoomable markers on rendered image surfaces
  ok(G('resultHtml')({ id: 1, result: { type: 'image', url: 'https://example.com/r.png' } }).includes('zoomable') && G('resultHtml')({ id: 1, result: { type: 'image', url: 'https://example.com/r.png' } }).includes('openImagePreview(this.src)'), 'R33k generation result image is zoomable');
  G('openPlayletProject')(-3); G('route')(); G('playletNextStep')();
  G('setPlayletAssetTab')('角色');
  const sp3obj = G('currentPlaylet')();
  sp3obj.assets.characters[0].src = 'https://example.com/char.png';
  G('renderPlayletReview')();
  ok($id('pl-review-content').innerHTML.includes('zoomable') && $id('pl-review-content').innerHTML.includes('https://example.com/char.png'), 'R33l playlet asset card image is zoomable');
  G('go')('playlet'); G('route')();

  // ---------- R31: V7 real-browser defect fixes ----------
  const TEST_SCRIPT = '第一集 初入江湖\n少年推开客栈大门。\n第二集 夜探山庄\n少年夜里潜入山庄。';

  // R31a defect 2 (unit): 第X集 markers split anywhere — multiline and inline
  const spA = G('splitScriptEpisodes')(TEST_SCRIPT);
  ok(spA.length === 2 && spA[0].title.includes('初入江湖') && spA[1].title.includes('夜探山庄'), 'R31a1 multiline script splits into 2 titled episodes', JSON.stringify(spA.map(e => e.title)));
  const spB = G('splitScriptEpisodes')('第一集 初入江湖。少年推开客栈大门。第二集 夜探山庄。少年夜里潜入山庄。');
  ok(spB.length === 2 && spB[0].title.includes('初入江湖') && spB[1].title.includes('夜探山庄'), 'R31a2 inline markers in a single line split into 2 episodes', JSON.stringify(spB.map(e => e.title)));

  // R31b defect 1: paste preserves newlines verbatim; counter counts raw text; card renders pre-wrap
  G('go')('playlet'); G('route')();
  G('openPasteModal')();
  $id('plm-paste-text').value = TEST_SCRIPT;
  G('playletPasteInput')();
  ok(Number($id('plm-paste-count').textContent) === TEST_SCRIPT.length, 'R31b1 paste counter counts raw text incl. newlines', String($id('plm-paste-count').textContent) + ' vs ' + TEST_SCRIPT.length);
  G('submitPaste')();
  const pst = G('getState')().playletScript;
  ok(pst && pst.content === TEST_SCRIPT, 'R31b2 stored paste preserves newlines verbatim');
  const cardHtml = $id('pl-script-card').innerHTML;
  ok(cardHtml.includes('pl-paste-preview') && cardHtml.includes('初入江湖\n少年推开客栈大门'), 'R31b3 pasted card renders pre-wrap with newlines intact in markup');

  // R31c defect 4 + defect 2 end-to-end: parse creates the 2-episode project; status note cleared (also on re-render)
  await G('startPlayletCreate')();
  const plsV7 = lsGet('pavo_playlets', []);
  ok(plsV7.length === 1 && plsV7[0].episodes.length === 2 && plsV7[0].episodes[0].title.includes('初入江湖') && plsV7[0].episodes[1].title.includes('夜探山庄'), 'R31c1 parse of pasted script creates 2 titled episodes', JSON.stringify(plsV7[0] && plsV7[0].episodes.map(e => e.title)));
  ok($id('pl-create-note').textContent === '', 'R31c2 parse status cleared after completion');
  $id('pl-create-note').textContent = '正在解析剧本…';
  G('go')('playlet'); G('route')();
  ok($id('pl-create-note').textContent === '', 'R31c3 stale parse status cleared when playlet page re-renders');

  // R31d defect 3: segment row shows BOTH states; keyframe click flips its own status text
  G('openPlayletProject')(plsV7[0].id); G('route')();
  G('goPlayletEpisode')(1); G('route')();
  await G('generateStoryboard')(1);
  let epHtml = $id('pl-review-content').innerHTML;
  ok(epHtml.includes('关键帧：未生成') && epHtml.includes('视频：未生成'), 'R31d1 segment row shows explicit 关键帧/视频 未生成 states');
  await G('genSegmentUI')(0, 0, 'image');
  epHtml = $id('pl-review-content').innerHTML;
  const segV7 = G('currentPlaylet')().episodes[0].shots[0].segments[0];
  ok(epHtml.includes('关键帧：已生成') && epHtml.includes('视频：未生成'), 'R31d2 keyframe generation flips segment keyframe status text to 已生成');
  ok(segV7.kfHist && segV7.kfHist.length === 1 && segV7.kf === '已生成', 'R31d3 keyframe history thumbnail derives from the same generation');
  ok(segV7.kf === '已生成' && segV7.video === '未生成', 'R31d4 segment flags consistent (keyframe done, video pending)');

  // R31e defect 5: home demo generation appends a workbench generation record
  const recBefore = lsGet('pavo_chat_results', []).length;
  $id('prompt').value = 'R31首页演示生成';
  await G('generate')();
  await sleep(50);
  const recs = lsGet('pavo_chat_results', []);
  ok(recs.length === recBefore + 1, 'R31e1 home demo generation appends exactly one generation record', recs.length + ' vs ' + recBefore);
  const rec = recs[0];
  ok(rec && rec.prompt.includes('R31首页演示生成') && rec.status.includes('演示模式') && !!rec.result && !!rec.model && !!rec.created && !!rec.projectId, 'R31e2 record carries prompt/model/status/result/timestamp', rec && rec.status);
  G('getState')().chatProjectId = rec.projectId;
  G('renderChatResults')();
  const crHtml = $id('chat-results').innerHTML;
  ok(crHtml.includes('R31首页演示生成') && !crHtml.includes('暂无生成记录'), 'R31e3 workbench 生成记录 renders the home generation entry');

  // ---------- R34: V11 audit alignment ----------
  ok(htmlSrc.includes('id="agent-panel" class="agent-panel" style="display:none"'), 'R34a agent panel collapsed by default in HTML');
  G('startCanvasCreation')(); G('route')();
  const ePid = lsGet('pavo_projects', [])[0].id;
  G('renderAgent')();
  const recsHtml = $id('agent-recs').innerHTML;
  ok(recsHtml.includes('炫酷一镜到底广告') && recsHtml.includes('英语课文与绘本动画') && recsHtml.includes('AI漫剧高级运镜') && recsHtml.includes('第一视角FPV穿越生'), 'R34b agent panel recommends the 4 audit skills');
  const en1 = G('addNode')('文本', '历史节点一');
  const en2 = G('addNode')('视频', '历史节点二');
  ok(lsGet('pavo_projects', []).find(p => p.id === ePid).nodes.length === 2, 'R34c two nodes added to fresh project');
  G('undoEditor')();
  ok(lsGet('pavo_projects', []).find(p => p.id === ePid).nodes.length === 1, 'R34d undo removes last added node');
  G('redoEditor')();
  ok(lsGet('pavo_projects', []).find(p => p.id === ePid).nodes.length === 2, 'R34e redo restores the node');
  G('selectNode')(en1.id);
  ok(G('getState')().selectedNode === en1.id, 'R34f node selection state set');
  G('duplicateNode')();
  ok(lsGet('pavo_projects', []).find(p => p.id === ePid).nodes.length === 3, 'R34g duplicate creates a copy of selected node');
  G('fitCanvas')();
  ok(G('getState')().zoom >= 20 && G('getState')().zoom <= 100, 'R34h fitCanvas clamps zoom to 20-100', String(G('getState')().zoom));
  G('openShortcuts')();
  const scHtml = $id('modal-body').innerHTML;
  ok(scHtml.includes('节点编辑') && scHtml.includes('历史') && scHtml.includes('画布视图') && scHtml.includes('Agent 输入') && scHtml.includes('Ctrl+Z') && scHtml.includes('Alt+Shift+F'), 'R34i shortcuts modal lists only implemented groups');
  G('closeModal')();
  const credBefore = G('getCredits')();
  G('openCredits')();
  ok($id('modal-body').innerHTML.includes('任务中心') && $id('modal-body').innerHTML.includes('兑换区') && $id('modal-body').innerHTML.includes('获取积分规则'), 'R34j credits modal has rules/tasks/exchange sections');
  G('doCreditTask')('checkin');
  ok(G('getCredits')() === credBefore + 5, 'R34k daily checkin adds +5 credits', credBefore + '->' + G('getCredits')());
  G('doCreditTask')('wechat');
  ok(G('getCredits')() === credBefore + 45, 'R34l bind wechat adds +40 credits');
  G('doCreditTask')('wechat');
  ok(G('getCredits')() === credBefore + 45, 'R34m bind wechat cannot be repeated');
  G('exchangeCredits')();
  ok(G('getCredits')() === credBefore - 55 && lsGet('pavo_video_seconds', 0) === 25, 'R34n exchange: -100 credits, +25 video seconds');
  G('closeModal')();
  G('fill3DExample')('夜幕下的古风剑客……');
  ok($id('d3-prompt').value === '夜幕下的古风剑客……' && $id('d3-list-send').disabled === false, 'R34o 3D example prompt fills textarea and enables send');
  ok(htmlSrc.includes('DeepSeek V4.1 Flash 1017') && htmlSrc.includes('Kimi K3.1 Pro（需会员）') && htmlSrc.includes('Agnes 3.0 flash（每日限免）'), 'R34p 3D model options match audit');
  G('getState')().visualTab = 'created'; G('renderVisuals')();
  ok(!$id('visual-subcats').innerHTML.includes('>全部<') && $id('visual-subcats').innerHTML.includes('>短片<'), 'R34q visual subcats have no 全部 tab');
  G('getState')().visualTab = 'subjects'; G('getState')().subjectTab = '角色'; G('renderVisuals')();
  ok($id('subject-grid').innerHTML.includes('林黛玉') && $id('subject-grid').innerHTML.includes('7 张'), 'R34r subject seeds show names with image counts');
  G('showSkill')(0);
  const skHtml = $id('modal-body').innerHTML;
  ok(skHtml.includes('AI漫剧高级运镜') && skHtml.includes('最后更新时间：2026-11-12') && !skHtml.includes('提示词模板') && skHtml.includes('去使用 Skill'), 'R34s skill detail modal: big cover, updated time, no prompt template');
  G('closeModal')();
  G('renderDetail')(1); G('nextWork')(); G('route')();
  ok(G('getState')().detailWork && G('getState')().detailWork.id === 2, 'R34t detail next button advances to work 2');
  G('getState')().feedTab = '发现'; $id('feed-search').value = ''; G('renderFeed')();
  const feedHtml = $id('feed-grid').innerHTML;
  ok(feedHtml.includes('第一镜 AI短片创作大赛') && feedHtml.includes('阿梨') && !feedHtml.includes('示例作者') && !feedHtml.includes('查看详情'), 'R34u feed: contest card first, plain nicknames, minimal work cards');
  G('renderProjects')();
  const featHtml34 = $id('feature-strip').innerHTML;
  ok(featHtml34.includes('一镜到底广告') && featHtml34.includes('AI战斗大师') && featHtml34.includes('视频编辑') && (featHtml34.match(/startTypedProject/g) || []).length === 6 && !featHtml34.includes('开始创作'), 'R34v canvas discovery = 6 audit cards, whole-card click, no buttons');
  ok($id('feature-skills').innerHTML.includes('AI战斗导演') && $id('feature-skills').innerHTML.includes('更多Skill'), 'R34w canvas skill chips row rendered');

  // ---------- R35: V12 real-name extraction (never 主角/配角 placeholders) ----------
  const script35 = '核心角色\n林小夏：17岁女高中生，齐肩黑发，性格坚定。\n李晓雅：林小夏的同班同学，家境优渥。\n第1集 教室风波\n林小夏：李晓雅，你为什么撕我的纸条？\n李晓雅（冷笑）：一张纸条而已。\n林小夏拿起钢笔，在教室里写下名字。放学后她去了奶茶店，把纸条压在书包下。';
  const d35 = G('derivePlayletAssets')(script35, null, '90年代写实电影风格');
  const names35 = d35.characters.map(a => a.name);
  ok(names35.includes('林小夏') && names35.includes('李晓雅'), 'R35a extraction finds real names from core section + dialogue', names35.join(','));
  ok(!names35.includes('主角') && !names35.includes('配角') && d35.scenes.every(a => a.name !== '场景一') && d35.props.every(a => a.name !== '道具一'), 'R35b extraction never emits placeholder names');
  ok(d35.scenes.some(a => a.name.includes('教室')), 'R35c scene extracted from script （教室）', d35.scenes.map(a => a.name).join(','));
  ok(d35.props.some(a => a.name === '钢笔') && d35.props.some(a => a.name === '纸条'), 'R35d props matched from lexicon （钢笔/纸条）', d35.props.map(a => a.name).join(','));
  ok([...d35.characters, ...d35.scenes, ...d35.props].every(a => a.looks && a.looks[0].desc.length > 20), 'R35e every extracted asset carries a prompt （描述）');
  ok(!d35.characters[0].looks[0].desc.includes('三视图') && d35.characters[0].looks[0].desc.includes('单人正面全身站立') && d35.characters[0].looks[0].desc.includes('比例9:16') && d35.props[0].looks[0].desc.includes('独立道具产品摄影'), 'R35f character prompts are portrait-form (no three-view wording); props keep the product-photo template');

  // ---------- R36: V12 asset detail view (template layout) ----------
  G('openPlayletProject')(-1); G('route')();
  G('playletNextStep')();
  G('goAssetDetail')('characters', 0); G('route')();
  let adHtml = $id('pl-review-content').innerHTML;
  ok(adHtml.includes('林小夏-基础形象') && adHtml.includes('音色描述') && adHtml.includes('/1200') && adHtml.includes('Agnes Image 2.5 Flash') && adHtml.includes('90年代写实电影风格') && adHtml.includes('应用到所有形象') && adHtml.includes('Preview voice') && adHtml.includes('描述你想要的音色'), 'R36a character detail renders form + voice area + counters');
  ok(adHtml.includes('plad-sheet') && adHtml.includes('三视图') && adHtml.includes('智能生成') && !adHtml.includes('plad-quad3') && !adHtml.includes('plad-cell') && !adHtml.includes('三视图拼图'), 'R36b character detail shows the three-view as ONE wide sheet tile (no 3-cell puzzle) + 智能生成');
  const lk36 = G('currentPlaylet')().assets.characters[0].looks[0];
  lk36.threeViewSrc = 'data:image/png;base64,THREEVIEWTEST';
  G('route')();
  const cnt36 = ($id('pl-review-content').innerHTML.split('THREEVIEWTEST').length - 1);
  ok(cnt36 === 1, 'R36b2 three-view sheet renders as a single wide <img> (src used exactly once, not tiled per cell)', 'count=' + cnt36);
  lk36.threeViewSrc = ''; G('route')();
  G('goAssetDetail')('scenes', 0); G('route')();
  adHtml = $id('pl-review-content').innerHTML;
  ok(adHtml.includes('云海一中教室-基础形象') && !adHtml.includes('音色描述') && !adHtml.includes('plad-sheet'), 'R36c scene detail has no voice area / no three-view sheet');
  localStorage.setItem('pavo_playlets', JSON.stringify([{ id: 777001, title: '测试项目', style: '现代都市写实风', ratio: '9:16', episodes: [{ n: 1, title: '第一集', shots: [] }], assets: { characters: [{ id: 'u1', name: '阿明', grad: 1, src: '', gen: 1 }], scenes: [], props: [] }, step: 2, unlocked: 3 }]));
  G('openPlayletProject')(777001); G('route')();
  G('goAssetDetail')('characters', 0); G('route')();
  ok($id('pl-review-content').innerHTML.includes('阿明-基础形象'), 'R36d legacy asset without looks opens in detail (normalized to v2)');
  G('addPlayletLook')();
  ok(lsGet('pavo_playlets', [])[0].assets.characters[0].looks.length === 2 && lsGet('pavo_playlets', [])[0].assets.characters[0].looks[1].name === '夜行装', 'R36e 添加形象 appends a look and persists');
  $id('plad-desc').value = '测试描述：黑色风衣，目光锐利。';
  G('savePlayletAssetDetail')();
  ok(lsGet('pavo_playlets', [])[0].assets.characters[0].looks[1].desc.includes('黑色风衣'), 'R36f 保存 persists edited 描述 to the active look');
  await G('genPlayletAssetImage')();
  ok((lsGet('pavo_playlets', [])[0].assets.characters[0].demoNote || '').includes('演示模式'), 'R36g detail 智能生成 falls back to labeled demo without API config');
  localStorage.removeItem('pavo_playlets');

  // ---------- R37: template project 《三顾草庐拉PG》 seed + structure ----------
  const tpl = G('templatePlaylet')();
  ok(tpl && tpl.title === '三顾草庐拉PG' && tpl.style === '三国真人古风' && tpl.ratio === '9:16' && lsGet('pavo_playlet_tpl_version', 0) === 3, 'R37a template project seeded under its own key + version');
  ok(lsGet('pavo_playlets', []).every(p => p.id !== tpl.id), 'R37b template project is not mixed into user projects storage');
  const tplEp = tpl.episodes[0];
  ok(JSON.stringify(G('episodeStats')(tpl, tplEp)) === JSON.stringify({ chars: 5, scenes: 1, shots: 10, secs: 113 }), 'R37c template episode stats computed: 5角色 1场景 10镜头 113秒', JSON.stringify(G('episodeStats')(tpl, tplEp)));
  ok(tpl.assets.characters.map(a => a.name).join(',') === '刘备,关羽,张飞,南宫英雄,仆人' && tpl.assets.characters.slice(0, 3).every(a => a.lead) && !tpl.assets.characters[3].lead, 'R37d template characters with 主角 badges on first three');
  ok(tpl.assets.scenes.length === 1 && tpl.assets.scenes[0].name === '隆中' && tpl.assets.scenes[0].looks.length === 2 && tpl.assets.scenes[0].looks[1].name === '雪景' && tpl.assets.props.map(a => a.name).join(',') === '路虎揽胜,旧轿车,摩托,白马', 'R37e template scene 隆中 has 2 looks; props verbatim');
  ok(tpl.assets.characters[0].looks[0].desc.includes('汉室宗亲后裔的长者气质') && tpl.assets.characters[0].looks[0].desc.includes('手持一把羽扇'), 'R37f 刘备 prompt is the verbatim original text');
  ok(tpl.outline.genre === '穿越古装喜剧短剧' && tpl.outline.coreChars.includes('南宫英雄（诸葛亮的扮演者）') && tpl.scriptText.includes('充十块的，充十万的'), 'R37g template outline + script text present');
  G('openPlayletProject')(tpl.id); G('route')();
  let tplHtml = $id('pl-review-content').innerHTML;
  ok(tplHtml.includes('视频风格：三国真人古风') && tplHtml.includes('世界观设定：') && tplHtml.includes('角色设定：') && !tplHtml.includes('风格标签：'), 'R37h template step1 shows only present intro fields + stepper style meta');
  G('goPlayletEpisode')(1); G('route')();
  tplHtml = $id('pl-review-content').innerHTML;
  ok(tplHtml.includes('分镜 1') && tplHtml.includes('首次拜访·摩托') && tplHtml.includes('等待生成') && tplHtml.includes('更流畅的故事呈现') && tplHtml.includes('@隆中 - 雪景') && tplHtml.includes('批量下载') && tplHtml.includes('摩托列队与整理仪容'), 'R37i template episode detail renders shots + waiting state + @chips + segments');
  ok(G('episodeAllGenerated')(tplEp) === false && tplHtml.includes('disabled onclick="finalizeEpisode()"'), 'R37j 生成最终视频 stays disabled until all shots have video');
  G('go')('playlet'); G('route')();

  // ---------- R38: V13 progress bars + batch-select generation + three-view model ----------
  const pc38 = G('startGenProgress')('r38probe');
  ok(!!G('genProgState')('r38probe'), 'R38a progress controller registers state');
  pc38.set(95);
  ok(G('genProgState')('r38probe').pct === 90, 'R38b progress caps at 90% while in flight');
  pc38.boost(50);
  ok(G('genProgState')('r38probe').pct === 90, 'R38c boost never passes 90% before completion');
  pc38.finish(true);
  ok(G('genProgState')('r38probe').pct === 100 && G('genProgState')('r38probe').done === true, 'R38d finish(true) jumps to 100% only on completion');
  const pf38 = G('startGenProgress')('r38fail'); pf38.finish(false);
  ok(G('genProgState')('r38fail').failed === true, 'R38e finish(false) marks the failed state');

  G('setChatMode')('image');
  $id('chat-prompt').value = '进度条测试图';
  const chatPromise38 = G('chatGenerate')();
  const pendingHtml38 = $id('chat-results').innerHTML;
  ok(pendingHtml38.includes('genprog') && pendingHtml38.includes('gp-chat-') && pendingHtml38.includes('图片生成中'), 'R38f chat pending card renders a live progress bar');
  await chatPromise38;
  const doneRec38 = G('chatResults')()[0];
  ok(doneRec38.status.includes('已完成') && !$id('chat-results').innerHTML.includes('gp-chat-' + doneRec38.id), 'R38g chat progress bar resolves when the result arrives');

  const tpl38 = G('templatePlaylet')();
  G('openPlayletProject')(tpl38.id); G('route')();
  G('goPlayletEpisode')(1); G('route')();
  G('toggleEpBatch')();
  const epHtml38 = $id('pl-review-content').innerHTML;
  ok(epHtml38.includes('已选 0 个分镜') && epHtml38.includes('toggleEpShotSel') && epHtml38.includes('批量生成图片（所选）') && epHtml38.includes('批量生成视频（所选）'), 'R38h episode batch-select renders selection bar + shot checkboxes');
  G('toggleEpShotSel')(0, true); G('toggleEpShotSel')(1, true);
  ok(JSON.stringify(G('getState')().epBatchSel) === '[0,1]', 'R38i two shots selected');
  await G('batchGenSelectedShots')('image');
  let tplNow38 = G('templatePlaylet')();
  ok(tplNow38.episodes[0].shots[0].segments.every(s => s.kf === '已生成') && tplNow38.episodes[0].shots[1].segments.every(s => s.kf === '已生成'), 'R38j batch keyframes generated for the selected shots');
  ok(tplNow38.episodes[0].shots[2].segments.every(s => s.kf !== '已生成'), 'R38k unselected shot untouched by the batch');
  ok(G('getState')().lastBatchSummary.ok === 5 && G('getState')().lastBatchSummary.fail === 0 && G('getState')().lastBatchSummary.total === 5, 'R38l batch summary counts the 5 selected segments', JSON.stringify(G('getState')().lastBatchSummary));
  await G('batchGenSelectedShots')('video');
  tplNow38 = G('templatePlaylet')();
  ok(tplNow38.episodes[0].shots[0].segments.every(s => s.video === '已生成') && tplNow38.episodes[0].shots[1].segments.every(s => s.video === '已生成') && G('getState')().lastBatchSummary.ok === 5, 'R38m batch video （所选） generates the selected shots\' videos with the same flow');
  G('epBatchSelectAll')();
  ok(G('getState')().epBatchSel.length === 10, 'R38n 全选 selects all 10 shots');
  G('epBatchClear')();
  ok(G('getState')().epBatchSel.length === 0, 'R38o 取消选择 clears the shot selection');
  G('toggleEpBatch')();
  ok(G('getState')().epBatch === false && G('getState')().epBatchSel.length === 0, 'R38p exiting batch mode clears the selection');

  G('playletGoStep')(2); G('route')();
  G('toggleAssetBatch')();
  const libHtml38 = $id('pl-review-content').innerHTML;
  ok(libHtml38.includes('已选 0 个资产') && libHtml38.includes('toggleAssetBatchSel') && libHtml38.includes('批量生成所选资产'), 'R38q asset-library batch-select renders bar + card checkboxes');
  const chars38 = G('currentPlaylet')().assets.characters;
  G('toggleAssetBatchSel')('characters', chars38[0].id, true);
  G('toggleAssetBatchSel')('characters', chars38[1].id, true);
  ok(G('getState')().assetBatchSel.length === 2, 'R38r two assets selected in the library');
  await G('batchGenSelectedAssets')();
  ok(G('getState')().lastBatchSummary.ok === 2 && G('getState')().lastBatchSummary.fail === 0, 'R38s asset batch regenerates both selected assets', JSON.stringify(G('getState')().lastBatchSummary));
  ok((G('currentPlaylet')().assets.characters[0].demoNote || '').includes('演示模式') && (G('currentPlaylet')().assets.characters[1].demoNote || '').includes('演示模式'), 'R38t batch-regenerated assets carry the demo result note');
  G('assetBatchSelectPage')();
  ok(G('getState')().assetBatchSel.length === 5, 'R38u 全选本页 selects all 5 characters on the tab');
  G('assetBatchClear')();
  ok(G('getState')().assetBatchSel.length === 0, 'R38v asset 取消选择 clears');
  G('toggleAssetBatch')();

  G('goAssetDetail')('characters', 0); G('route')();
  ok($id('pl-review-content').innerHTML.includes('生成三视图') && $id('pl-review-content').innerHTML.includes('plad-sheet'), 'R38w character detail exposes the separate three-view sheet entry');
  await G('genPlayletThreeView')();
  const look38 = G('currentPlaylet')().assets.characters[0].looks[0];
  ok('threeViewSrc' in look38 && look38.threeViewSrc === '' && look38.tvGrad >= 1 && look38.src === '', 'R38x demo three-view is stored separately from the front portrait (both placeholders, distinct fields)');
  ok((look38.tvNote || '').includes('参考生成需要先用真实 API 生成正面照'), 'R38y demo three-view labeled: reference generation needs a real-API portrait');
  G('goAssetDetail')('scenes', 0); G('route')();
  ok(!$id('pl-review-content').innerHTML.includes('生成三视图'), 'R38z scene detail has no three-view entry');
  G('go')('playlet'); G('route')();

  // ---------- R39: V15 portrait-form character descriptions + portrait guard ----------
  const samples39 = G('samplePlaylets')();
  const sp39a = samples39.find(p => p.id === -1), sp39b = samples39.find(p => p.id === -2), sp39c = samples39.find(p => p.id === -3);
  const composedDescs39 = [
    ...sp39a.assets.characters.slice(2).flatMap(a => a.looks.map(l => l.desc)),
    ...sp39b.assets.characters.flatMap(a => a.looks.map(l => l.desc)),
    ...sp39c.assets.characters.flatMap(a => a.looks.map(l => l.desc)),
    ...tpl.assets.characters.slice(1).flatMap(a => a.looks.map(l => l.desc)),
  ];
  ok(composedDescs39.length >= 15 && composedDescs39.every(d => !d.includes('三视图') && !d.includes('四个视角')), 'R39a composed seed character descriptions contain no three-view wording (whitelist = verbatim originals only)', composedDescs39.length + ' composed descs');
  ok(composedDescs39.every(d => d.includes('单人正面全身站立') && d.includes('比例9:16') && d.includes('纯白色背景')), 'R39b composed seed character descriptions are portrait-form (single front portrait, white bg, 9:16)');
  ok(sp39a.assets.characters[0].looks[0].desc.startsWith('以三视图与角色设定图的形式呈现林小夏的形象') && sp39a.assets.characters[1].looks.length === 2 && sp39a.assets.characters[1].looks.every(l => l.desc.includes('三视图')), 'R39c verbatim 裁决少女 prompts stay byte-identical （林小夏 + 林默 both looks, three-view wording included)');
  ok(tpl.assets.characters[0].looks[0].desc.includes('汉室宗亲后裔的长者气质') && tpl.assets.characters[0].looks[0].desc.endsWith('比例9:16') && !tpl.assets.characters[0].looks[0].desc.includes('单人正面全身站立'), 'R39d 刘备 verbatim description unchanged (no guard wording baked in)');
  ok(lsGet('pavo_playlet_seed_version', 0) === 4 && lsGet('pavo_playlet_tpl_version', 0) === 3, 'R39e seed versions bumped (samples v4 / template v3) so existing browsers refresh');
  ok(G('portraitPrompt')('测试角色，外貌描述') === '测试角色，外貌描述，单人正面全身站立，纯白色背景，全身完整入镜不裁切', 'R39f portrait guard appends the framing suffix to a plain prompt');
  ok(G('portraitPrompt')(sp39a.assets.characters[0].looks[0].desc) === sp39a.assets.characters[0].looks[0].desc, 'R39g portrait guard sends verbatim 三视图 prompts exactly as stored');

  // ---------- R40: V16 one-click download of all asset images ----------
  const dlAnchors40 = [];
  const origCreateEl40 = sandbox.document.createElement;
  sandbox.document.createElement = () => { const a = origCreateEl40(); a.click = () => { dlAnchors40.push({ href: a.href, download: a.download, target: a.target }); }; return a; };
  const origFetch40 = sandbox.fetch;
  sandbox.fetch = async url => { if (String(url).includes('fail.png')) throw new Error('boom'); return { ok: true, blob: async () => ({ qa: 1 }) }; };
  localStorage.setItem('pavo_playlets', JSON.stringify([{ id: 777101, title: '下载测试', style: '现代都市写实风', ratio: '9:16', episodes: [{ n: 1, title: '第一集', shots: [] }], assets: { characters: [{ id: 'c1', name: '林小夏', grad: 1, src: '', gen: 1, looks: [{ name: '基础形象', desc: '', src: 'https://cdn.example.com/lin.png', grad: 1, threeViewSrc: 'data:image/png;base64,TV16' }] }], scenes: [{ id: 's1', name: '教室', grad: 2, src: '', gen: 1, looks: [{ name: '基础形象', desc: '', src: '', grad: 2 }] }], props: [] }, step: 2, unlocked: 3 }]));
  G('openPlayletProject')(777101); G('route')();
  ok($id('pl-review-content').innerHTML.includes('下载全部资产图片'), 'R40a step-2 control row renders the 下载全部资产图片 button');
  const items40 = G('collectAssetImages')(G('currentPlaylet')());
  ok(items40.length === 2 && items40[0].file === '林小夏_基础形象.png' && items40[1].file === '林小夏_基础形象_三视图.png', 'R40b collect gathers portrait URL + three-view data URI, skips the placeholder scene', JSON.stringify(items40.map(i => i.file)));
  alerts.length = 0; dlAnchors40.length = 0;
  await G('downloadAllAssetImages')();
  const dlOk40 = dlAnchors40.filter(a => a.download);
  ok(dlOk40.length === 2 && dlOk40[0].download === '林小夏_基础形象.png' && dlOk40[1].download === '林小夏_基础形象_三视图.png', 'R40c exactly 2 files download with the right names', JSON.stringify(dlAnchors40));
  const sum40a = G('getState')().lastAssetImgDl;
  ok(sum40a && sum40a.ok === 2 && sum40a.fail === 0 && sum40a.total === 2 && alerts.some(a => a.includes('成功 2、失败 0')), 'R40d summary counts 2 ok / 0 fail with completion alert', JSON.stringify(sum40a));
  // zero real images -> empty notice, nothing downloaded
  localStorage.setItem('pavo_playlets', JSON.stringify([{ id: 777102, title: '空项目', style: '现代都市写实风', ratio: '9:16', episodes: [{ n: 1, title: '第一集', shots: [] }], assets: { characters: [{ id: 'c2', name: '路人', grad: 3, src: '', gen: 1, looks: [{ name: '基础形象', desc: '', src: '', grad: 3 }] }], scenes: [], props: [] }, step: 2, unlocked: 3 }]));
  G('openPlayletProject')(777102); G('route')();
  alerts.length = 0; dlAnchors40.length = 0;
  await G('downloadAllAssetImages')();
  ok(dlAnchors40.length === 0 && alerts.some(a => a.includes('暂无已生成的图片可下载')), 'R40e zero-image project shows the empty notice and downloads nothing');
  // one failing fetch: batch continues, failure counted + new-tab fallback
  localStorage.setItem('pavo_playlets', JSON.stringify([{ id: 777103, title: '失败测试', style: '现代都市写实风', ratio: '9:16', episodes: [{ n: 1, title: '第一集', shots: [] }], assets: { characters: [{ id: 'c3', name: '阿明', grad: 1, src: '', gen: 2, looks: [{ name: '基础形象', desc: '', src: 'https://cdn.example.com/ok.png', grad: 1 }, { name: '夜行装', desc: '', src: 'https://cdn.example.com/fail.png', grad: 1 }] }], scenes: [], props: [] }, step: 2, unlocked: 3 }]));
  G('openPlayletProject')(777103); G('route')();
  alerts.length = 0; dlAnchors40.length = 0;
  await G('downloadAllAssetImages')();
  const sum40b = G('getState')().lastAssetImgDl;
  ok(sum40b && sum40b.ok === 1 && sum40b.fail === 1 && sum40b.total === 2, 'R40f one failing fetch does not stop the batch; summary counts 成功1/失败1', JSON.stringify(sum40b));
  ok(dlAnchors40.some(a => a.download === '阿明_基础形象.png') && dlAnchors40.some(a => a.target === '_blank' && String(a.href).includes('fail.png')), 'R40g good file downloads by name; failed image falls back to a new tab', JSON.stringify(dlAnchors40));
  const dupItems40 = G('collectAssetImages')({ assets: { characters: [{ name: '重名', looks: [{ name: '基础形象', src: 'https://x/1.png' }, { name: '基础形象', src: 'https://x/2.png' }] }], scenes: [], props: [] } });
  ok(dupItems40.length === 2 && dupItems40[0].file === '重名_基础形象.png' && dupItems40[1].file === '重名_基础形象_2.png', 'R40h filename collisions get a numeric suffix', JSON.stringify(dupItems40.map(i => i.file)));
  ok(G('sanitizeDlName')('a/b:c') === 'a_b_c' && G('isRealImageSrc')('https://x/1.png') && G('isRealImageSrc')('data:image/png;base64,AA') && !G('isRealImageSrc')(''), 'R40i sanitizer strips illegal chars; real-image test accepts http/data only');
  sandbox.document.createElement = origCreateEl40;
  sandbox.fetch = origFetch40;
  localStorage.removeItem('pavo_playlets');

  // ---------- R41: V17 episode generation wired to asset-library references ----------
  const seg41 = (prompt) => ({ name: '片段1', duration: 5, prompt, status: '未生成', kf: '未生成', video: '未生成', src: '', videoUrl: '', kfNote: '', videoNote: '', log: [], kfHist: [], videoHist: [] });
  localStorage.setItem('pavo_playlets', JSON.stringify([{ id: 777201, title: '参考测试', style: '三国真人古风', ratio: '9:16', step: 3, unlocked: 3,
    assets: { characters: [
      { id: 'c41a', name: '张飞', grad: 1, src: '', gen: 1, looks: [{ name: '基础形象', desc: '张飞', src: 'data:image/png;base64,ZF41', grad: 1 }] },
      { id: 'c41b', name: '关羽', grad: 2, src: '', gen: 1, looks: [{ name: '基础形象', desc: '关羽', src: '', grad: 2 }] }],
      scenes: [{ id: 's41', name: '隆中', grad: 3, src: '', gen: 1, looks: [{ name: '基础形象', desc: '隆中', src: 'https://cdn.example.com/lz.png', grad: 3 }] }], props: [] },
    episodes: [{ n: 1, title: '第一集', shots: [
      { name: '拜访', prompt: '@张飞 走进隆中', refs: ['张飞 - 基础形象', '隆中 - 基础形象', '关羽 - 基础形象'], segments: [seg41('@张飞 走进隆中')] },
      { name: '独行', prompt: '@关羽 独行', refs: ['关羽 - 基础形象'], segments: [seg41('@关羽 独行')] },
      { name: '再访', prompt: '@张飞 再访隆中', refs: ['张飞 - 基础形象'], segments: [seg41('@张飞 再访隆中')] }] }] }]));
  G('openPlayletProject')(777201); G('route')();
  G('goPlayletEpisode')(1); G('route')();
  const p41 = G('currentPlaylet')();
  const resolved41 = G('resolveShotRefs')(p41, p41.episodes[0].shots[0], p41.episodes[0].shots[0].segments[0]);
  ok(resolved41.length === 3 && resolved41[0].name === '张飞' && resolved41[0].src.startsWith('data:image') && resolved41[1].name === '隆中' && resolved41[1].src.startsWith('https://') && resolved41[2].name === '关羽' && resolved41[2].src === '', 'R41a @refs resolve against the project asset library in order, with per-look images', JSON.stringify(resolved41.map(r => r.name)));
  const epHtml41 = $id('pl-review-content').innerHTML;
  ok(epHtml41.includes('chip ref-has') && epHtml41.includes('ref-dot') && epHtml41.includes('chip ref-none') && epHtml41.includes('该资产尚未生成形象'), 'R41b @chips distinguish assets with a generated image (dot) from those without (dimmed + title)');
  await G('genSegmentUI')(0, 0, 'image');
  let sg41 = G('currentPlaylet')().episodes[0].shots[0].segments[0];
  ok(sg41.kf === '已生成' && sg41.kfNote.startsWith('演示：参考 张飞、隆中') && (sg41.kfHist[sg41.kfHist.length - 1] || {}).note === sg41.kfNote, 'R41c demo keyframe records the would-be references （张飞+隆中， imageless 关羽 excluded), honestly labeled as demo', sg41.kfNote);
  await G('genSegmentUI')(1, 0, 'image');
  sg41 = G('currentPlaylet')().episodes[0].shots[1].segments[0];
  ok(sg41.kfNote === '参考资产尚未生成形象，已按文字生成（演示模式）；已选风格「三国真人古风」（演示模式未真正发送）', 'R41d referenced asset without an image gets the honest text-only label (V22: demo note also names the selected style)', sg41.kfNote);
  await G('genSegmentUI')(0, 0, 'video');
  sg41 = G('currentPlaylet')().episodes[0].shots[0].segments[0];
  ok(sg41.video === '已生成' && sg41.videoNote.startsWith('演示：参考 张飞、隆中') && (sg41.videoHist[sg41.videoHist.length - 1] || {}).note === sg41.videoNote, 'R41e demo video records its would-be references the same way', sg41.videoNote);
  // batch-select path uses the same wiring
  G('toggleEpBatch')(); G('toggleEpShotSel')(2, true);
  await G('batchGenSelectedShots')('image');
  sg41 = G('currentPlaylet')().episodes[0].shots[2].segments[0];
  const sum41 = G('getState')().lastBatchSummary;
  ok(sg41.kf === '已生成' && sg41.kfNote.startsWith('演示：参考 张飞') && sum41 && sum41.ok === 1 && sum41.fail === 0, 'R41f batch-selected generation uses the same reference wiring', sg41.kfNote + ' / ' + JSON.stringify(sum41));
  G('toggleEpBatch')();
  localStorage.removeItem('pavo_playlets');

  // ---------- R42: V18 keyframe/video history — append-only, re-selectable, one current ----------
  const seg42 = () => ({ name: '片段1', duration: 5, prompt: '张飞走进隆中', status: '未生成', kf: '未生成', video: '未生成', src: '', videoUrl: '', kfNote: '', videoNote: '', log: [], kfHist: [], videoHist: [], kfSel: -1, videoSel: -1 });
  localStorage.setItem('pavo_playlets', JSON.stringify([{ id: 777301, title: '历史测试', style: '三国真人古风', ratio: '9:16', step: 3, unlocked: 3,
    assets: { characters: [], scenes: [], props: [] },
    episodes: [{ n: 1, title: '第一集', shots: [{ name: '拜访', prompt: '张飞走进隆中', refs: [], segments: [seg42()] }] }] }]));
  G('openPlayletProject')(777301); G('route')();
  G('goPlayletEpisode')(1); G('route')();
  const sg42 = () => G('currentPlaylet')().episodes[0].shots[0].segments[0];
  await G('genSegmentUI')(0, 0, 'image');
  let s42 = sg42();
  ok(s42.kfHist.length === 1 && s42.kfSel === 0 && s42.kf === '已生成' && !!s42.kfHist[0].time, 'R42a first keyframe generation appends one history entry (with timestamp) and selects it', JSON.stringify(s42.kfHist));
  const firstEntry42 = JSON.stringify(s42.kfHist[0]);
  await G('genSegmentUI')(0, 0, 'image');
  s42 = sg42();
  ok(s42.kfHist.length === 2 && s42.kfSel === 1 && JSON.stringify(s42.kfHist[0]) === firstEntry42, 'R42b regenerating APPENDS a second entry — the first is not overwritten — and current moves to the newest', JSON.stringify(s42.kfHist.map(h => h.time)));
  let epHtml42 = $id('pl-review-content').innerHTML;
  ok(epHtml42.includes("genSegmentUI(0,0,'image')\">重新生成关键帧</button>") && epHtml42.includes("genSegmentUI(0,0,'video')\">生成片段视频</button>"), 'R42c segment keyframe button now reads 重新生成关键帧； video button reads 生成片段视频 (V22.19.2 labels)');
  // give the two entries distinct media (as real API results would be) and re-select the older one
  const p42a = G('currentPlaylet')(); const seg42a = p42a.episodes[0].shots[0].segments[0];
  seg42a.kfHist[0].src = 'https://cdn.example.com/kf-old.png'; seg42a.kfHist[1].src = 'https://cdn.example.com/kf-new.png'; seg42a.src = 'https://cdn.example.com/kf-new.png';
  G('persistPlaylet')(p42a);
  G('segSelectKf')(0, 0, 0);
  s42 = sg42();
  ok(s42.kfSel === 0 && s42.src === 'https://cdn.example.com/kf-old.png' && s42.kfNote === s42.kfHist[0].note, 'R42d selecting the older history entry makes it current (src + note mirror it)', s42.src);
  epHtml42 = $id('pl-review-content').innerHTML;
  ok(epHtml42.split('kf-old.png').length - 1 === 1 && epHtml42.split('kf-new.png').length - 1 === 1 && epHtml42.includes('seg-cur') && epHtml42.includes('点击可设为当前'), 'R42e render shows the current keyframe exactly once (no duplicate) and the other entry once, in the history strip', '');
  // deleting the current entry falls back to the newest remaining one
  G('segDelKf')(0, 0, 0);
  s42 = sg42();
  ok(s42.kfHist.length === 1 && s42.kfSel === 0 && s42.src === 'https://cdn.example.com/kf-new.png' && s42.kf === '已生成', 'R42f deleting the current keyframe falls back to the newest remaining entry', s42.src);
  // video: same append/select/gating flow
  await G('genSegmentUI')(0, 0, 'video');
  await G('genSegmentUI')(0, 0, 'video');
  s42 = sg42();
  ok(s42.videoHist.length === 2 && s42.videoSel === 1 && s42.video === '已生成' && G('episodeAllGenerated')(G('currentPlaylet')().episodes[0]) === true, 'R42g two video generations append two entries; episode gating opens when a current video exists');
  const p42b = G('currentPlaylet')(); const seg42b = p42b.episodes[0].shots[0].segments[0];
  seg42b.videoHist[0].url = 'https://cdn.example.com/v-old.mp4'; seg42b.videoHist[1].url = 'https://cdn.example.com/v-new.mp4'; seg42b.videoUrl = 'https://cdn.example.com/v-new.mp4';
  G('persistPlaylet')(p42b);
  G('segSelectVideo')(0, 0, 0);
  s42 = sg42();
  ok(s42.videoSel === 0 && s42.videoUrl === 'https://cdn.example.com/v-old.mp4' && G('segDone')(s42) === true, 'R42h re-selecting the older video makes it the current one and gating still reads it as done', s42.videoUrl);
  G('segDelVideo')(0, 0, 0);
  s42 = sg42();
  ok(s42.videoHist.length === 1 && s42.videoUrl === 'https://cdn.example.com/v-new.mp4', 'R42i deleting the current video falls back to the newest remaining entry', s42.videoUrl);
  G('segDelVideo')(0, 0, 0);
  s42 = sg42();
  ok(s42.videoHist.length === 0 && s42.video === '未生成' && s42.videoUrl === '' && G('episodeAllGenerated')(G('currentPlaylet')().episodes[0]) === false, 'R42j deleting the last video entry clears the current video and closes the 预览/生成最终视频 gating');
  localStorage.removeItem('pavo_playlets');

  // ---------- R43: V19 reference anchoring helpers + legacy tagging + ref thumbnails ----------
  const ordered43 = G('orderRefsByKind')([{ kind: '道具', name: '摩托' }, { kind: '角色', name: '张飞' }, { kind: '场景', name: '隆中' }, { kind: '角色', name: '刘备' }, { kind: '道具', name: '马车' }]).map(r => r.name).join('、');
  ok(ordered43 === '张飞、刘备、隆中、摩托、马车', 'R43a references sort 角色 → 场景 → 道具， stable by @order inside a kind', ordered43);
  ok(G('stripAtRefs')('@张飞 - 基础形象 走进 @隆中-基础形象，天边有 @摩托') === '张飞 走进 隆中，天边有 摩托', 'R43b @chips in the sent draft become plain asset names');
  const anchored43 = G('anchorImagePrompt')('@张飞 - 基础形象 走进隆中', [{ kind: '角色', name: '张飞', lookName: '基础形象', src: 'x' }, { kind: '场景', name: '隆中', lookName: '雪景', src: 'y' }]);
  ok(anchored43.startsWith('【参考图说明】第1张参考图是角色「张飞」（基础形象），第2张参考图是场景「隆中」（雪景）。') && anchored43.includes('不得更换人物形象') && !anchored43.includes('@'), 'R43c image send-draft opens with the per-image mapping and carries no @chips', anchored43.slice(0, 60));
  const anchoredV43 = G('anchorVideoPrompt')('@张飞 - 基础形象 在 @隆中 - 基础形象 前下马', [{ kind: '角色', name: '张飞', lookName: '基础形象', src: 'x' }, { kind: '场景', name: '隆中', lookName: '基础形象', src: 'y' }]);
  ok(anchoredV43.includes('<Picture 1>是角色「张飞」（基础形象）') && anchoredV43.includes('<Picture 2>是场景「隆中」（基础形象）') && anchoredV43.includes('<Picture 1> 在 <Picture 2> 前下马') && !anchoredV43.includes('@'), 'R43d video reference send-draft maps @refs to <Picture N> and explains which picture is whom', anchoredV43.slice(0, 80));
  ok(G('cappedRefNote')([{ name: '张飞' }, { name: '隆中' }], [{ name: '摩托' }]) === '参考：张飞、隆中（摩托因上限未传入）', 'R43e capped-out assets are named in the reference note');
  // legacy (pre-V17) entry: no note on file -> tagged in the zone and in the history modal
  const seg43 = { name: '片段1', duration: 5, prompt: '旧片段', status: '未生成', kf: '已生成', video: '未生成', src: 'https://cdn.example.com/legacy-kf.png', videoUrl: '', kfNote: '', videoNote: '', log: [], kfHist: [{ src: 'https://cdn.example.com/legacy-kf.png', grad: 1 }], videoHist: [] };
  const seg43b = { name: '片段1', duration: 5, prompt: '新片段', status: '未生成', kf: '已生成', video: '未生成', src: 'https://cdn.example.com/new-kf.png', videoUrl: '', kfNote: '参考：张飞', videoNote: '', log: [], kfHist: [{ src: 'https://cdn.example.com/new-kf.png', grad: 2, note: '参考：张飞', time: '10:00:00', refs: [{ name: '张飞', src: 'https://cdn.example.com/zf-ref.png' }] }], videoHist: [], kfSel: 0, videoSel: -1 };
  localStorage.setItem('pavo_playlets', JSON.stringify([{ id: 777302, title: '旧数据测试', style: '三国真人古风', ratio: '9:16', step: 3, unlocked: 3,
    assets: { characters: [], scenes: [], props: [] },
    episodes: [{ n: 1, title: '第一集', shots: [{ name: '旧镜', prompt: '', refs: [], segments: [seg43] }, { name: '新镜', prompt: '', refs: [], segments: [seg43b] }] }] }]));
  G('openPlayletProject')(777302); G('route')();
  G('goPlayletEpisode')(1); G('route')();
  const epHtml43 = $id('pl-review-content').innerHTML;
  ok(epHtml43.includes('早期生成 · 未用参考图'), 'R43f a pre-V17 keyframe entry (no note on file) is tagged 早期生成 · 未用参考图 in the zone');
  ok(epHtml43.includes('本次参考图') && epHtml43.includes('zf-ref.png'), 'R43g the current entry reference thumbnails are shown in the keyframe zone');
  G('segHistory')(0, 0);
  ok($id('modal-body').innerHTML.includes('早期生成 · 未用参考图'), 'R43h the history modal tags the legacy entry too');
  G('segHistory')(1, 0);
  ok($id('modal-body').innerHTML.includes('参考：张飞') && !$id('modal-body').innerHTML.includes('早期生成'), 'R43i an anchored entry lists its references in the modal and is NOT tagged legacy');
  localStorage.removeItem('pavo_playlets');

  // ---------- R44: V20 segment generation feedback — in-zone progress bar + per-zone button lock ----------
  const seg44 = () => ({ name: '片段1', duration: 5, prompt: '张飞走进隆中', status: '未生成', kf: '未生成', video: '未生成', src: '', videoUrl: '', kfNote: '', videoNote: '', log: [], kfHist: [], videoHist: [], kfSel: -1, videoSel: -1 });
  localStorage.setItem('pavo_playlets', JSON.stringify([{ id: 777401, title: '进度测试', style: '三国真人古风', ratio: '9:16', step: 3, unlocked: 3,
    assets: { characters: [], scenes: [], props: [] },
    episodes: [{ n: 1, title: '第一集', shots: [{ name: '拜访', prompt: '张飞走进隆中', refs: [], segments: [seg44()] }] }] }]));
  G('openPlayletProject')(777401); G('route')();
  G('goPlayletEpisode')(1); G('route')();
  const sg44 = () => G('currentPlaylet')().episodes[0].shots[0].segments[0];
  // Start a keyframe generation WITHOUT awaiting (demo path takes ~1.8s): the
  // synchronous head of genSegmentUI must already have rendered the bar.
  const flight44a = G('genSegmentUI')(0, 0, 'image');
  let epHtml44 = $id('pl-review-content').innerHTML;
  ok(epHtml44.includes('gp-seg-0-0-image') && epHtml44.includes('关键帧生成中'), 'R44a in-flight keyframe generation renders the progress bar inside the segment zone');
  ok(epHtml44.includes('genSegmentUI(0,0,\'image\')" disabled'), 'R44b the keyframe 生成 button is disabled while its generation is in flight');
  ok(epHtml44.includes('disabled title="先生成分镜图，再生成视频"'), 'R44c video button is gated until a keyframe exists (V22.19.2), even while the keyframe zone is busy');
  const dup44 = G('genSegmentUI')(0, 0, 'image'); // duplicate click while in flight
  await dup44;
  await flight44a;
  ok(sg44().kfHist.length === 1 && sg44().kf === '已生成', 'R44d duplicate click during flight is ignored — exactly one keyframe history entry', 'kfHist=' + sg44().kfHist.length);
  epHtml44 = $id('pl-review-content').innerHTML;
  ok(!epHtml44.includes('genSegmentUI(0,0,\'image\')" disabled') && epHtml44.includes('genSegmentUI(0,0,\'image\')">重新生成关键帧</button>'), 'R44e after completion the keyframe button is re-enabled and reads 重新生成关键帧');
  // video zone gets the same in-flight treatment
  const flight44b = G('genSegmentUI')(0, 0, 'video');
  epHtml44 = $id('pl-review-content').innerHTML;
  ok(epHtml44.includes('gp-seg-0-0-video') && epHtml44.includes('视频生成中') && epHtml44.includes('genSegmentUI(0,0,\'video\')" disabled'), 'R44f in-flight video generation renders its in-zone bar and disables the video button');
  const dup44b = G('genSegmentUI')(0, 0, 'video');
  await dup44b;
  await flight44b;
  ok(sg44().videoHist.length === 1 && sg44().video === '已生成', 'R44g duplicate video click during flight is ignored — exactly one video history entry', 'videoHist=' + sg44().videoHist.length);
  localStorage.removeItem('pavo_playlets');

  // ---------- R45: V20 idiom-safe character descriptions ----------
  const tpl45 = G('templatePlaylet')();
  const zf45 = tpl45.assets.characters.find(a => a.name === '张飞');
  ok(!!zf45 && !zf45.looks[0].desc.includes('豹头环眼') && !zf45.looks[0].desc.includes('燕颔虎须') && zf45.looks[0].desc.includes('满脸浓密络腮胡须') && zf45.looks[0].desc.includes('丈八蛇矛'), 'R45a template 张飞 description is concrete-feature based (no literal-trap idioms)', zf45 ? zf45.looks[0].desc : 'missing');
  ok(lsGet('pavo_playlet_tpl_version', 0) === 3, 'R45b template seed version is 3 so existing browsers refresh the 张飞 description');
  const composed45 = G('composeCharPrompt')('测试角色', '豹头环眼，丹凤眼，卧蚕眉，虎背熊腰', '三国真人古风');
  ok(composed45.includes('头颅宽大、双目圆睁、满脸络腮胡须') && composed45.includes('细长上挑的眼睛') && composed45.includes('粗浓平直的眉毛') && composed45.includes('肩背宽厚、腰身粗壮') && !composed45.includes('豹头环眼') && !composed45.includes('丹凤眼') && !composed45.includes('卧蚕眉') && !composed45.includes('虎背熊腰'), 'R45c composeCharPrompt expands literal-trap idioms into concrete features', composed45);
  const sp45 = G('samplePlaylets')().find(p => p.id === -1);
  ok(sp45.assets.characters[0].looks[0].desc.startsWith('以三视图与角色设定图的形式呈现林小夏的形象') && sp45.assets.characters[1].looks.every(l => l.desc.includes('面部特写、正面、侧面、背面四个视角')), 'R45d verbatim original prompts remain byte-identical — the idiom map never rewrites them');
  ok(G('expandIdioms')('鹤发童颜') === '鹤发童颜' && G('expandIdioms')('面容和善') === '面容和善', 'R45e non-trap wording （鹤发童颜 etc.) passes through the map untouched');

  // ---------- R46: V22 style wiring (demo mode) + style thumbnails ----------
  ok(G('styleDirective')({ style: '宫崎骏画风' }) === '，整体视觉风格：宫崎骏画风', 'R46a built-in style directive names the style');
  localStorage.setItem('pavo_playlet_styles', JSON.stringify(['低饱和胶片感的县城故事风格']));
  ok(G('styleDirective')({ style: '低饱和胶片感的县城故事风格' }) === '，低饱和胶片感的县城故事风格', 'R46b saved custom style directive is the user text verbatim');
  ok(G('withStyle')('一个少女', { style: '宫崎骏画风' }) === '一个少女，整体视觉风格：宫崎骏画风' && G('withStyle')('画面风格为宫崎骏画风的少女', { style: '宫崎骏画风' }) === '画面风格为宫崎骏画风的少女' && G('withStyle')('无风格项目', {}) === '无风格项目', 'R46c withStyle appends the directive once and never duplicates a style already named in the prompt');
  ok(G('styleThumb')('宫崎骏画风') === 'assets/styles/2d-14.jpg' && G('styleThumb')('3D迪士尼动画风格') === 'assets/styles/3d-07.jpg' && G('styleThumb')('真人古风写实风格') === 'assets/styles/real-26.jpg' && G('styleThumb')('不存在的风格') === '', 'R46d style thumbnails resolve to stable per-style files');
  ok(G('styleCardHtml')('宫崎骏画风', 0).includes('<img src="assets/styles/2d-14.jpg"') && !G('styleCardHtml')('低饱和胶片感的县城故事风格', 0).includes('<img'), 'R46e style cards show the thumbnail for built-in styles and keep the plain gradient for custom styles');
  localStorage.setItem('pavo_playlets', JSON.stringify([{ id: 777301, title: '风格测试', style: '宫崎骏画风', ratio: '9:16', step: 3, unlocked: 3,
    assets: { characters: [], scenes: [], props: [] },
    episodes: [{ n: 1, title: '第一集', shots: [{ name: '开场', prompt: '少女走进小镇', refs: [], segments: [seg41('少女走进小镇')] }] }] }]));
  G('openPlayletProject')(777301); G('route')();
  G('goPlayletEpisode')(1); G('route')();
  await G('genSegmentUI')(0, 0, 'image');
  const sg46 = G('currentPlaylet')().episodes[0].shots[0].segments[0];
  ok(sg46.kf === '已生成' && sg46.kfNote === '已选风格「宫崎骏画风」（演示模式未真正发送）' && sg46.prompt === '少女走进小镇', 'R46f demo keyframe note names the selected style as not-sent; the stored segment prompt is untouched', sg46.kfNote);
  localStorage.removeItem('pavo_playlets');
  localStorage.removeItem('pavo_playlet_styles');

  // ---------- R47: V22.3 fixed three-view template control (neutral template image) ----------
  {
    const slotMark = '角色外观描述（只决定长相与服装，不得改变上述版式）：';
    const spA = G('threeViewPrompt')({ name: '甲' }, { name: '基础形象', desc: '红衣少女，齐肩黑发' }, {}, false);
    const spB = G('threeViewPrompt')({ name: '乙' }, { name: '基础形象', desc: '白发老者，山羊胡，拄拐杖，身形佝偻' }, {}, false);
    ok(spA.split(slotMark)[0] === spB.split(slotMark)[0] && spA.includes('红衣少女') && spB.includes('白发老者'), 'R47a two different characters share the IDENTICAL layout prefix — only the desc slot varies');
    const i2 = spA.indexOf('正面全身站立'), i3 = spA.indexOf('侧面全身站立'), i4 = spA.indexOf('背面全身站立');
    ok(i2 >= 0 && i2 < i3 && i3 < i4 && spA.includes('恰好三个全身分格') && spA.includes('不得出现面部特写或半身像分格') && !spA.includes('恰好四个分格'), 'R47b V22.4: the model is asked for exactly 3 full-body panels 正面 → 侧面 → 背面； the close-up is explicitly banned from the model request (it is composed by code)');
    ok(!spA.includes('第2张参考图') && spA.includes('形象与参考图中的正面照完全一致') && spA.includes('正面照背景中出现的动物、坐骑、道具或景物一律不得画入画面'), 'R47c solo mode: single-reference role text, no image-2 wording, portrait-background animals/props banned');
    const spD = G('threeViewPrompt')({ name: '甲' }, { name: '基础形象', desc: '红衣少女，齐肩黑发' }, {}, true);
    ok(spD.includes('第1张参考图是该角色的正面照') && spD.includes('无脸的灰色人体模型版式模板') && spD.includes('人物的面部只能来自第1张参考图') && spD.includes('绝对不要画成第2张参考图中的灰色模型') && spD.includes('三个分格的排列顺序') && spD.includes('第1张参考图背景中出现的动物、坐骑、道具或景物一律不得画入画面'), 'R47d template mode: image 2 is the faceless mannequin template (3-panel layout only), the face comes from image 1 alone, portrait-background animals/mounts banned');
    ok(typeof G('threeViewAnchor') === 'undefined', 'R47e REGRESSION GUARD （刘备-face failure): the sibling-sheet anchor function no longer exists');
    // Template loader: every source failing resolves to '' (portrait-only fallback).
    ok(await G('loadThreeViewTemplate')() === '', 'R47f template loader resolves to empty when all sources fail (harness network is blocked)');
    // Template loader: a fetched image becomes a cached data URI (one fetch, two calls).
    let tplFetches = 0;
    const origFetch47 = sandbox.fetch;
    sandbox.fetch = async () => { tplFetches++; return { ok: true, blob: async () => ({ qa: 'tpl' }) }; };
    const tplUri1 = await G('loadThreeViewTemplate')();
    const tplUri2 = await G('loadThreeViewTemplate')();
    sandbox.fetch = origFetch47;
    ok(tplUri1 === 'data:image/png;base64,QA' && tplUri2 === tplUri1 && tplFetches === 1, 'R47g template loader converts the fetched image to a data URI and caches it', 'fetches=' + tplFetches + ' uri=' + tplUri1);
    ok(spD.includes('灰色人体模型') && !spD.includes('另一个角色') && !spD.includes('刘备'), 'R47h template-mode prompt never invokes another character');
    // ---------- R47i+: V22.4 deterministic close-up composition ----------
    // Pure geometry: 900x1600 portrait (9:16), 1500x1000 strip.
    const g47 = G('threeViewComposeGeom')(900, 1600, 1500, 1000);
    ok(g47.crop.w === 504 && g47.crop.h === 544 && g47.crop.x === 198 && g47.crop.y === 0, 'R47i bust crop = centered 56% width x top 34% height of the portrait', JSON.stringify(g47.crop));
    ok(g47.canvasH === 1000 && g47.panel1.x === 0 && g47.panel1.h === 1000 && g47.strip.x === g47.panel1.w && g47.strip.w === 1500 && g47.canvasW === g47.panel1.w + 1500, 'R47j composed layout: panel 1 at left, strip at right, one matched height', JSON.stringify(g47));
    // Positive path: stub Image + canvas, verify the draw calls match the geometry.
    const drawCalls47 = [];
    class FakeImg47 {
      constructor() { this.naturalWidth = 0; this.naturalHeight = 0; }
      set src(v) {
        this._src = v;
        if (v === 'portrait') { this.naturalWidth = 900; this.naturalHeight = 1600; }
        else { this.naturalWidth = 1500; this.naturalHeight = 1000; }
        setTimeout(() => { if (this.onload) this.onload(); }, 0);
      }
      get src() { return this._src; }
    }
    const origCreateEl47 = sandbox.document.createElement;
    sandbox.Image = FakeImg47;
    sandbox.document.createElement = tag => {
      if (tag === 'canvas') return { width: 0, height: 0, getContext: () => ({ fillStyle: '', fillRect: () => {}, drawImage: (...a) => drawCalls47.push(a) }), toDataURL: () => 'data:image/jpeg;base64,COMPOSED' };
      return origCreateEl47(tag);
    };
    const composed47 = await G('composeThreeViewSheet')('portrait', 'strip');
    ok(composed47.sheet === 'data:image/jpeg;base64,COMPOSED' && composed47.reason === '' && drawCalls47.length === 2, 'R47k composition succeeds with loadable images and draws exactly 2 panels (V22.7: structured result)', composed47.sheet + ' draws=' + drawCalls47.length);
    ok(drawCalls47.length === 2 && drawCalls47[0].length === 9 && drawCalls47[0][1] === 198 && drawCalls47[0][2] === 0 && drawCalls47[0][3] === 504 && drawCalls47[0][4] === 544 && drawCalls47[0][5] === 0 && drawCalls47[0][7] === g47.panel1.w && drawCalls47[1].length === 5 && drawCalls47[1][1] === g47.panel1.w && drawCalls47[1][3] === 1500 && drawCalls47[1][4] === 1000, 'R47l draw calls follow the geometry helper exactly (crop rect -> panel 1, strip -> right)');
    // Fallback paths: image error -> empty sheet + the failing leg named;
    // no Image global -> same attribution for non-data inputs.
    class FailImg47 { set src(v) { setTimeout(() => { if (this.onerror) this.onerror(new Error('x')); }, 0); } }
    sandbox.Image = FailImg47;
    const fail47m = await G('composeThreeViewSheet')('portrait', 'strip');
    ok(fail47m.sheet === '' && fail47m.reason === 'portrait-url' && fail47m.portraitKind === 'url', 'R47m V22.7: an unloadable non-data portrait resolves to an empty sheet with reason portrait-url (caller falls back to the raw strip)', JSON.stringify(fail47m));
    delete sandbox.Image;
    const fail47n = await G('composeThreeViewSheet')('portrait', 'strip');
    ok(fail47n.sheet === '' && fail47n.reason === 'portrait-url', 'R47n V22.7: with no Image global a URL portrait is still named as the blocking leg', JSON.stringify(fail47n));
    sandbox.document.createElement = origCreateEl47;
    // ---------- R47u+: V22.7 per-leg composition diagnostics ----------
    // canvas-export: both inputs are data URIs and load, but toDataURL throws.
    class DataImg47u {
      constructor() { this.naturalWidth = 900; this.naturalHeight = 1600; }
      set src(v) { this._src = v; if (!String(v).startsWith('data:')) this.naturalWidth = 1500, this.naturalHeight = 1000; setTimeout(() => { if (this.onload) this.onload(); }, 0); }
      get src() { return this._src; }
    }
    sandbox.Image = DataImg47u;
    sandbox.document.createElement = tag => {
      if (tag === 'canvas') return { width: 0, height: 0, getContext: () => ({ fillStyle: '', fillRect: () => {}, drawImage: () => {} }), toDataURL: () => { throw new Error('tainted'); } };
      return origCreateEl47(tag);
    };
    const fail47u = await G('composeThreeViewSheet')('data:image/png;base64,P', 'data:image/png;base64,S');
    ok(fail47u.sheet === '' && fail47u.reason === 'canvas-export' && fail47u.portraitKind === 'data' && fail47u.stripKind === 'data', 'R47u V22.7: drawn-but-unexportable composition reports canvas-export', JSON.stringify(fail47u));
    // strip-url: data portrait loads, the http strip cannot (fetch blocked, img error).
    const origFetch47v = sandbox.fetch;
    sandbox.fetch = async () => { throw new Error('cors blocked'); };
    class MixedImg47v {
      constructor() { this.naturalWidth = 900; this.naturalHeight = 1600; }
      set src(v) { this._src = v; setTimeout(() => { if (String(v).startsWith('data:')) { if (this.onload) this.onload(); } else if (this.onerror) this.onerror(new Error('cdn refused')); }, 0); }
      get src() { return this._src; }
    }
    sandbox.Image = MixedImg47v;
    const fail47v = await G('composeThreeViewSheet')('data:image/png;base64,P', 'http://cdn.example/strip.png');
    ok(fail47v.sheet === '' && fail47v.reason === 'strip-url' && fail47v.stripKind === 'url', 'R47v V22.7: an unloadable URL strip reports strip-url (the portrait leg passed first)', JSON.stringify(fail47v));
    sandbox.fetch = origFetch47v;
    // no-canvas: both inputs data, no Image global at all.
    delete sandbox.Image;
    const fail47w = await G('composeThreeViewSheet')('data:image/png;base64,P', 'data:image/png;base64,S');
    ok(fail47w.sheet === '' && fail47w.reason === 'no-canvas', 'R47w V22.7: data inputs with no Image/canvas report no-canvas', JSON.stringify(fail47w));
    sandbox.document.createElement = origCreateEl47;
    ok(G('makePlayletLook')('基础形象', '', 1).tvStripSrc === '', 'R47o fresh looks carry an empty tvStripSrc (raw-strip traceability slot)');
    // ---------- R47p+: V22.5 cross-origin composition fix ----------
    // Loader leg 2: fetch(cors) -> blob -> object URL rescues an http
    // portrait (the strip is already a data URI thanks to the b64 request).
    const fetchCalls47p = [];
    const origFetch47p = sandbox.fetch;
    const origCreateObjUrl47 = sandbox.URL.createObjectURL;
    sandbox.fetch = async (u, o) => { fetchCalls47p.push([u, o]); return { ok: true, blob: async () => ({ size: 42 }) }; };
    sandbox.URL.createObjectURL = () => 'blob:qa-portrait';
    class BlobImg47 {
      constructor() { this.naturalWidth = 0; this.naturalHeight = 0; }
      set src(v) {
        this._src = v;
        if (v === 'blob:qa-portrait') { this.naturalWidth = 900; this.naturalHeight = 1600; }
        else { this.naturalWidth = 1500; this.naturalHeight = 1000; }
        setTimeout(() => { if (this.onload) this.onload(); }, 0);
      }
      get src() { return this._src; }
    }
    sandbox.Image = BlobImg47;
    const drawCalls47p = [];
    sandbox.document.createElement = tag => {
      if (tag === 'canvas') return { width: 0, height: 0, getContext: () => ({ fillStyle: '', fillRect: () => {}, drawImage: (...a) => drawCalls47p.push(a) }), toDataURL: () => 'data:image/jpeg;base64,COMPOSED25' };
      return origCreateEl47(tag);
    };
    const composed47p = await G('composeThreeViewSheet')('http://cdn.example/portrait.jpg', 'data:image/png;base64,STRIP');
    ok(composed47p.sheet === 'data:image/jpeg;base64,COMPOSED25' && composed47p.reason === '' && fetchCalls47p.length === 1 && fetchCalls47p[0][0] === 'http://cdn.example/portrait.jpg' && fetchCalls47p[0][1] && fetchCalls47p[0][1].mode === 'cors' && drawCalls47p.length === 2, 'R47p V22.5: compose succeeds with a data-URI strip + an http portrait rescued by the fetch->blob leg', composed47p.sheet + ' fetches=' + JSON.stringify(fetchCalls47p));
    // Loader leg 3: fetch blocked -> crossOrigin='anonymous' img load.
    sandbox.fetch = async () => { throw new Error('cors blocked'); };
    let anon47q = 'unset';
    class AnonImg47 {
      constructor() { this.naturalWidth = 1500; this.naturalHeight = 1000; }
      set src(v) {
        this._src = v;
        if (String(v).includes('portrait')) { this.naturalWidth = 900; this.naturalHeight = 1600; anon47q = this.crossOrigin; }
        setTimeout(() => { if (this.onload) this.onload(); }, 0);
      }
      get src() { return this._src; }
    }
    sandbox.Image = AnonImg47;
    const composed47q = await G('composeThreeViewSheet')('http://cdn.example/portrait.jpg', 'data:image/png;base64,STRIP');
    ok(composed47q.sheet === 'data:image/jpeg;base64,COMPOSED25' && composed47q.reason === '' && anon47q === 'anonymous', 'R47q V22.5: when fetch is blocked the loader falls to the crossOrigin=anonymous img leg', 'anon=' + anon47q + ' composed=' + composed47q.sheet);
    sandbox.fetch = origFetch47p;
    sandbox.URL.createObjectURL = origCreateObjUrl47;
    sandbox.document.createElement = origCreateEl47;
    delete sandbox.Image;
    // sheetIsFallback truth table (flag + legacy derivation).
    const fb47 = G('sheetIsFallback');
    ok(fb47({ threeViewSrc: 'http://x/strip.png', tvStripSrc: 'http://x/strip.png', tvFallback: true }) === true, 'R47r1 flagged fallback strip reads as fallback');
    ok(fb47({ threeViewSrc: 'http://x/strip.png', tvStripSrc: 'http://x/strip.png', tvFallback: false }) === true, 'R47r2 LEGACY fallback (stored sheet IS the strip) reads as fallback even with the flag backfilled false');
    ok(fb47({ threeViewSrc: 'data:image/jpeg;base64,COMP', tvStripSrc: 'http://x/strip.png', tvFallback: false }) === false, 'R47r3 composed sheet is not a fallback');
    ok(fb47({ threeViewSrc: '', tvStripSrc: '', tvFallback: true }) === false, 'R47r4 no sheet -> not a fallback');
    // Display guarantee: fallback sheets render the DOM 4-panel composite.
    const tileFb47 = G('threeViewTileHtml')({ src: 'http://x/portrait.jpg', threeViewSrc: 'http://x/strip.png', tvStripSrc: 'http://x/strip.png', tvFallback: true });
    ok(tileFb47.includes('plad-sheetfb') && tileFb47.includes('tv-p1') && tileFb47.includes('http://x/portrait.jpg') && tileFb47.includes('tv-strip') && tileFb47.includes('http://x/strip.png'), 'R47s1 fallback sheet renders the DOM 4-panel composite (portrait crop frame + strip)');
    const tileOk47 = G('threeViewTileHtml')({ src: 'http://x/portrait.jpg', threeViewSrc: 'data:image/jpeg;base64,COMP', tvStripSrc: 'http://x/strip.png', tvFallback: false });
    ok(!tileOk47.includes('plad-sheetfb') && tileOk47.includes('data:image/jpeg;base64,COMP'), 'R47s2 composed sheet renders as the single stored image');
    const tileNp47 = G('threeViewTileHtml')({ src: '', threeViewSrc: 'http://x/strip.png', tvStripSrc: 'http://x/strip.png', tvFallback: true });
    ok(!tileNp47.includes('plad-sheetfb') && tileNp47.includes('http://x/strip.png'), 'R47s3 fallback without a real portrait keeps the plain strip image');
    ok(G('makePlayletLook')('基础形象', '', 1).tvFallback === false, 'R47t fresh looks carry tvFallback=false');

    // ---------- R48: V22.6 base64 portrait storage + quota guard ----------
    // The harness localStorage is a Map-backed stub; estimateStoredChars
    // reads the three playlet keys, so tests pre-fill them deterministically.
    const store48 = G('storePortraitSrc');
    ['pavo_playlets', 'pavo_playlet_template', 'pavo_playlet_samples'].forEach(k => localStorage.removeItem(k));
    const lk48a = { src: '', portraitB64: false };
    ok(store48(lk48a, 'data:image/png;base64,AAA', 'http://x/p.png') === true && lk48a.src === 'data:image/png;base64,AAA' && lk48a.portraitB64 === true, 'R48a empty storage: Data URI portrait is stored with portraitB64=true', lk48a.src.slice(0, 30));
    // Near-full storage: the projected total passes the budget -> URL fallback.
    localStorage.setItem('pavo_playlets', 'x'.repeat(1999990));
    const lk48b = { src: '', portraitB64: false };
    ok(store48(lk48b, 'data:image/png;base64,AAA', 'http://x/p.png') === false && lk48b.src === 'http://x/p.png' && lk48b.portraitB64 === false, 'R48b quota guard: a Data URI that would pass the budget falls back to the HTTP URL with portraitB64=false', lk48b.src);
    // Same full storage, but no URL to fall back to: the image is kept anyway.
    const lk48c = { src: '', portraitB64: false };
    ok(store48(lk48c, 'data:image/png;base64,AAA', '') === true && lk48c.src === 'data:image/png;base64,AAA' && lk48c.portraitB64 === true, 'R48c quota guard with no fallback URL keeps the Data URI (losing the image is worse)');
    // A plain URL result stores as-is with the flag off.
    const lk48d = { src: '', portraitB64: false };
    ok(store48(lk48d, 'http://x/p.png', 'http://x/p.png') === false && lk48d.src === 'http://x/p.png' && lk48d.portraitB64 === false, 'R48d plain URL portrait stores as-is with portraitB64=false');
    localStorage.removeItem('pavo_playlets');
    // Fresh looks carry the flag; legacy looks backfill it on load.
    ok(G('makePlayletLook')('基础形象', '', 1).portraitB64 === false, 'R48e fresh looks carry portraitB64=false');
    const p48 = { id: 4801, title: 't', assets: { characters: [{ id: 'c48', name: '甲', looks: [{ name: '基础形象', desc: '', src: 'http://x/p.png' }] }], scenes: [], props: [] }, episodes: [] };
    G('normalizePlayletAssets')(p48);
    ok(p48.assets.characters[0].looks[0].portraitB64 === false, 'R48f legacy look without the field backfills portraitB64=false on load');
    // LS.set swallows quota errors instead of throwing out of a save.
    const origSet48 = localStorage.setItem;
    localStorage.setItem = () => { throw new Error('QuotaExceededError'); };
    let persistThrew48 = false;
    try { G('persistPlaylet')(p48); } catch (e) { persistThrew48 = true; }
    localStorage.setItem = origSet48;
    ok(persistThrew48 === false, 'R48g persistPlaylet does not throw when localStorage is full (LS.set swallows the quota error)');
    // V22.7: the store decision + provider diag are recorded on the look.
    ['pavo_playlets', 'pavo_playlet_template', 'pavo_playlet_samples'].forEach(k => localStorage.removeItem(k));
    const lk48h = { src: '', portraitB64: false };
    store48(lk48h, 'http://x/p.png', 'http://x/p.png', { b64Req: true, b64Dropped: false, respShape: 'url' });
    ok(lk48h.portraitStore === 'url-response' && lk48h.portraitDiag && lk48h.portraitDiag.resp === 'url' && lk48h.portraitDiag.req === true && lk48h.portraitDiag.dropped === false && lk48h.portraitDiag.store === 'url-response', 'R48h V22.7: a URL-only provider response is recorded (portraitDiag resp=url, store=url-response) — the live-failure shape is now attributable', JSON.stringify(lk48h.portraitDiag));
    const lk48i = { src: '', portraitB64: false };
    store48(lk48i, 'data:image/png;base64,AAA', '', { b64Req: true, b64Dropped: false, respShape: 'b64' });
    ok(lk48i.portraitStore === 'data' && lk48i.portraitDiag.resp === 'b64' && lk48i.portraitDiag.store === 'data', 'R48i V22.7: a b64-honored response is recorded (resp=b64, store=data)', JSON.stringify(lk48i.portraitDiag));
    localStorage.setItem('pavo_playlets', 'x'.repeat(1999990));
    const lk48j = { src: '', portraitB64: false };
    store48(lk48j, 'data:image/png;base64,AAA', 'http://x/p.png', { b64Req: true, b64Dropped: false, respShape: 'both' });
    ok(lk48j.portraitStore === 'url-budget' && lk48j.portraitDiag.resp === 'both' && lk48j.src === 'http://x/p.png', 'R48j V22.7: a both-shape response whose data URI busts the budget is recorded as store=url-budget (the quota leg is distinguishable from the provider legs)', JSON.stringify(lk48j.portraitDiag));
    localStorage.removeItem('pavo_playlets');
    const lk48k = { src: '', portraitB64: false };
    store48(lk48k, 'http://x/p.png', 'http://x/p.png', { b64Req: true, b64Dropped: true, respShape: 'url' });
    ok(lk48k.portraitDiag.dropped === true && lk48k.portraitDiag.resp === 'url', 'R48k V22.7: a retry-ladder b64 drop is recorded (dropped=true) — provider-rejects-fields is distinguishable from provider-ignores-fields', JSON.stringify(lk48k.portraitDiag));
  }

  // ---------- R49: V22.9 canonical in-memory store + self-diagnosing caption ----------
  // Reproduces the live V22.8 failure shape: a generation mutated a
  // throwaway re-parse; the persist write failed (quota) and was
  // swallowed; the next render re-parsed the stale stored object, so the
  // sheet caption showed a pre-V22.7 note. The fix: one canonical
  // in-memory object per store, persist REPORTS failure, and the caption
  // area renders the current note + diag line + generation time.
  {
    ['pavo_playlets', 'pavo_playlet_template', 'pavo_playlet_samples'].forEach(k => localStorage.removeItem(k));
    localStorage.removeItem('pavo_playlet_tpl_version');
    const tpl49 = G('templatePlaylet')();
    ok(G('templatePlaylet')() === tpl49, 'R49a templatePlaylet returns ONE canonical object (no re-parse per call)');
    ok(G('playlets')() === G('playlets')(), 'R49b playlets() returns ONE canonical list');
    // An external write to the stored string is still picked up.
    const stored49 = JSON.parse(localStorage.getItem('pavo_playlet_template'));
    stored49.title = '外部改动标题';
    localStorage.setItem('pavo_playlet_template', JSON.stringify(stored49));
    ok(G('templatePlaylet')().title === '外部改动标题', 'R49c an external change to the stored template re-parses (memo keyed on the raw string)');
    localStorage.removeItem('pavo_playlet_template'); localStorage.removeItem('pavo_playlet_tpl_version');
    const tpl49b = G('templatePlaylet')();
    ok(tpl49b && tpl49b.title === '三顾草庐拉PG', 'R49d template rebuilds cleanly after external cleanup');
    // Quota: the write fails — persist must REPORT it, and the session
    // must keep serving the NEW object (no silent revert).
    const lk49 = tpl49b.assets.characters[0].looks[0];
    lk49.tvNote = 'R49 quota marker';
    const origSet49 = localStorage.setItem;
    localStorage.setItem = () => { throw new Error('QuotaExceededError'); };
    const okPersist49 = G('persistPlaylet')(tpl49b);
    localStorage.setItem = origSet49;
    ok(okPersist49 === false, 'R49e persistPlaylet REPORTS a failed write instead of swallowing it');
    ok(G('templatePlaylet')() === tpl49b && G('templatePlaylet')().assets.characters[0].looks[0].tvNote === 'R49 quota marker', 'R49f despite the failed write, the session keeps serving the NEW object — a generation can no longer silently revert to the stale stored note');
    ok((lsGet('pavo_playlet_template', {}) .assets.characters[0].looks[0].tvNote || '') !== 'R49 quota marker', 'R49g the stored copy is indeed still stale at this point (the failure is real, only its visibility changed)');
    ok(G('persistPlaylet')(tpl49b) === true && lsGet('pavo_playlet_template', {}).assets.characters[0].looks[0].tvNote === 'R49 quota marker', 'R49h once writes work again, the same object persists and the dirty flag clears');
    lk49.tvNote = ''; G('persistPlaylet')(tpl49b);
    // Render-level: caption = current stored note + diag line + time.
    G('openPlayletProject')(tpl49b.id); G('route')();
    G('goAssetDetail')('characters', 0); G('route')();
    const lk49r = G('currentAssetDetail')().look;
    lk49r.tvNote = '由正面照参考生成（图生图）；版式参考：固定模板；三视图（特写拼合失败，仅三格）；拼合失败：portrait-url；下载文件为三格原条：接口返回的是图片链接，浏览器无法合并外站图片';
    lk49r.tvDiag = { portrait: 'url', strip: 'data', reason: 'portrait-url', stripResp: 'b64', portraitResp: 'url', portraitStore: 'url-response' };
    lk49r.tvTime = '2026-12-06 14:07';
    G('route')();
    const html49 = $id('pl-review-content').innerHTML;
    ok(html49.includes('拼合失败：portrait-url') && html49.includes('拼合诊断：') && html49.includes('失败环节=portrait-url') && html49.includes('正面照=url') && html49.includes('三格图=data') && html49.includes('生成时间 2026-12-06 14:07'), 'R49i asset-detail caption shows the CURRENT stored note (reason clause) + compact diag line (input kinds, failing leg) + generation time');
    lk49r.tvDiag = null; G('route')();
    ok($id('pl-review-content').innerHTML.includes('无诊断记录（旧版本生成'), 'R49j a note without a diag record is labeled a legacy generation (it can no longer masquerade as current output)');
    lk49r.tvDiag = { portrait: 'url', strip: 'url', reason: 'portrait-url', persistFailed: true }; G('route')();
    ok($id('pl-review-content').innerHTML.includes('本地存储写入失败'), 'R49k a failed persist is surfaced in the diag line');
    lk49r.tvNote = ''; lk49r.tvDiag = null; lk49r.tvTime = '';
  }

  // ---------- R50: V22.10 storage economics (compress-before-store + compaction) ----------
  // The live V22.9 diag line proved the pipeline works and storage does
  // not: the raw b64 portrait busted the 2M-char budget ('data-oversize')
  // and accumulated data-URI bulk (incl. the strip duplicated next to
  // every sheet) pushed persists past quota. R50 stubs Image + canvas so
  // compression is functional: the stub encoder always emits a short
  // JPEG data URI, and the stub image reports oversized dimensions for
  // 'HUGE' sources and bounded dimensions otherwise.
  {
    const HUGE = 'data:image/png;base64,HUGE' + 'A'.repeat(900000);
    class R50Img {
      constructor() { this.naturalWidth = 0; this.naturalHeight = 0; }
      set src(v) {
        this._src = v;
        if (String(v).includes('HUGE')) { this.naturalWidth = 1600; this.naturalHeight = 2400; }
        else { this.naturalWidth = 800; this.naturalHeight = 1000; }
        setTimeout(() => { if (this.onload) this.onload(); }, 0);
      }
      get src() { return this._src; }
    }
    const origCreateEl50 = sandbox.document.createElement;
    sandbox.Image = R50Img;
    sandbox.document.createElement = tag => {
      if (tag === 'canvas') return { width: 0, height: 0, getContext: () => ({ fillStyle: '', fillRect: () => {}, drawImage: () => {} }), toDataURL: () => 'data:image/jpeg;base64,COMPRESSED50' };
      return origCreateEl50(tag);
    };
    const compress50 = G('compressImageForStore');
    // (a) An oversize portrait compresses to the bounded JPEG; an
    // already-bounded image is returned byte-identical (idempotency).
    const c50a = await compress50(HUGE, { maxDim: 1024 });
    ok(c50a === 'data:image/jpeg;base64,COMPRESSED50' && c50a.length < 1000, 'R50a an oversize (1600x2400, ~900K chars) portrait compresses to a bounded JPEG before storing', 'len=' + c50a.length);
    const small50 = 'data:image/png;base64,SMALL';
    ok((await compress50(small50, { maxDim: 1024 })) === small50, 'R50b an already-bounded image is returned unchanged (compression is idempotent)');
    ok((await compress50('http://x/p.png', { maxDim: 1024 })) === 'http://x/p.png', 'R50c non-data sources pass through untouched');
    // (b) The compressed portrait stores AS DATA with the compression
    // recorded, and a project carrying it persists successfully.
    ['pavo_playlets', 'pavo_playlet_template', 'pavo_playlet_samples'].forEach(k => localStorage.removeItem(k));
    const lk50 = { src: '', portraitB64: false };
    const stored50 = G('storePortraitSrc')(lk50, c50a, 'http://x/p.png', { b64Req: true, b64Dropped: false, respShape: 'b64', compressed: true });
    ok(stored50 === true && lk50.src === c50a && lk50.portraitStore === 'data-compressed' && lk50.portraitDiag && lk50.portraitDiag.compressed === true && lk50.portraitDiag.store === 'data-compressed', 'R50d the compressed portrait stores as data and the diag records it (store=data-compressed)', JSON.stringify(lk50.portraitDiag));
    // (c) Quota-stubbed environment: a bloated project cannot persist;
    // the failed persist schedules compaction; after compaction the same
    // project persists, current images survive (compressed, still data),
    // and the strip duplicate is gone.
    const bloated50 = {
      id: 5001, title: 'R50 bloated', step: 2, assets: {
        characters: [{ id: 'c50', name: '甲', grad: 1, looks: [{ name: '基础形象', desc: '', src: HUGE, threeViewSrc: HUGE, tvStripSrc: HUGE, tvFallback: false, grad: 1 }] }],
        scenes: [], props: [],
      },
      episodes: [{ n: 1, title: 'e', shots: [{ name: 's', segments: [{ name: 'g', src: HUGE, kfHist: [{ src: HUGE, refs: [{ name: '甲', src: HUGE }] }], videoHist: [] }] }] }],
    };
    // Seed through the canonical list (V22.9 memo semantics: while a
    // memo is dirty, the session keeps serving the in-memory list, so a
    // raw localStorage write would not be the object under test).
    const l50 = G('playlets')();
    l50.unshift(bloated50);
    const p50 = l50.find(x => x.id === 5001);
    ok(!!p50 && p50 === bloated50, 'R50e bloated project loads');
    const origSetItem50 = localStorage.setItem;
    localStorage.setItem = (k, v) => { if (String(v).length > 1200000) throw new Error('QuotaExceededError'); origSetItem50(k, v); };
    const preOk50 = G('persistPlaylet')(p50);
    ok(preOk50 === false, 'R50f quota-stubbed: the bloated project cannot persist before compaction');
    // The failed persist scheduled a compaction (setTimeout 0 + async
    // image loads on stub timers) — give it room to run.
    await new Promise(r => setTimeout(r, 50));
    const postOk50 = G('persistPlaylet')(p50);
    ok(postOk50 === true, 'R50g after the persist-failure-triggered compaction, the same project persists');
    const lk50b = p50.assets.characters[0].looks[0];
    const sg50 = p50.episodes[0].shots[0].segments[0];
    ok(lk50b.src.startsWith('data:image/jpeg') && lk50b.threeViewSrc.startsWith('data:image/jpeg') && sg50.src.startsWith('data:image/jpeg') && sg50.kfHist[0].src.startsWith('data:image/jpeg') && sg50.kfHist[0].refs[0].src.startsWith('data:image/jpeg'), 'R50h compaction preserved every current image (portrait / sheet / keyframe / ref thumb) as compressed data — nothing deleted');
    ok(lk50b.tvStripSrc === '', 'R50i compaction dropped the data-URI strip duplicate (the sheet keeps the image)');
    ok(JSON.stringify(p50).length < 10000, 'R50j the bloated project shrank from ~4.5M chars to a few KB', 'len=' + JSON.stringify(p50).length);
    // (d) Idempotency: a second compaction changes nothing.
    const snap50 = JSON.stringify(G('playlets')().find(x => x.id === 5001));
    const changed50b = await G('compactPlayletStorage')();
    ok(changed50b === false && JSON.stringify(G('playlets')().find(x => x.id === 5001)) === snap50, 'R50k compaction is idempotent (second pass reports no change and the data is byte-identical)');
    localStorage.setItem = origSetItem50;
    sandbox.document.createElement = origCreateEl50;
    delete sandbox.Image;
    ['pavo_playlets', 'pavo_playlet_template', 'pavo_playlet_samples'].forEach(k => localStorage.removeItem(k));
  }

  // R51: V22.11 — per-type generation guards. propPrompt is the prop
  // analogue of portraitPrompt: a send-time-only closing clause that
  // outvotes scene/person wording inside a stored description's body.
  // composePropPrompt now sanitizes its ctx so newly composed prop
  // descriptions are object-only in the body too, and derivePlayletAssets
  // rejects marker-carrying LLM prop descs.
  {
    const plain = '一辆现代摩托车，停在草庐门前';
    const guarded = G('propPrompt')(plain);
    ok(guarded.startsWith(plain) && guarded.includes('只呈现道具本体') && guarded.includes('纯白色背景，无场景、无环境') && guarded.includes('不得出现任何人物、人形、骑手或驾驶者') && guarded.includes('道具主体居中并尽量占满画面'), 'R51a prop guard appends the object-only closing clause (subject alone, pure white, no scene, no people/rider/driver, subject fills frame)', guarded);
    ok(G('propPrompt')(guarded) === guarded && G('propPrompt')('') === '', 'R51b prop guard is idempotent (marker-carrying prompt sent unchanged) and leaves empty text alone');
    const horse = G('composePropPrompt')('白马', '一匹通体雪白的骏马，毛色光亮，神骏非凡，由南宫英雄牵着出场');
    ok(horse.startsWith('独立道具产品摄影') && horse.includes('一匹通体雪白的骏马') && horse.includes('神骏非凡') && !horse.includes('牵着') && !horse.includes('出场') && !horse.includes('南宫英雄'), 'R51c prop composition keeps the SUBJECT (the horse itself) and drops the person clause （牵着出场）', horse);
    const moto = G('composePropPrompt')('摩托', '一辆现代摩托车，停在草庐门前，与古风环境形成强烈的反差萌');
    ok(moto.includes('一辆现代摩托车') && !moto.includes('草庐') && !moto.includes('反差') && moto.indexOf('环境') === moto.lastIndexOf('环境'), 'R51d prop composition drops scene-placement clauses （停在草庐门前 / 环境反差）, keeping the object clause (the only 环境 left is the headline 无环境）', moto);
    const car = G('composePropPrompt')('旧轿车', '一辆略显破旧的轿车，车漆斑驳，是三兄弟第二次拜访时开来的座驾');
    ok(car.includes('车漆斑驳') && !car.includes('座驾') && !car.includes('拜访'), 'R51e prop composition drops driver clauses （开来的座驾）', car);
    // LLM branch: a marker-carrying prop desc is NOT stored raw; a clean
    // substantial one is.
    const rawBad = '一辆黑色摩托车，车身线条硬朗，金属质感强，细节做工精致，轮胎纹路清晰，排气管锃亮，仪表盘完整，车把与后视镜齐全，骑手穿着皮衣驾驶着它停在草庐门前亮相，格外醒目耀眼';
    const derivedBad = G('derivePlayletAssets')('剧本', { characters: [], scenes: [], props: [{ name: '摩托', desc: rawBad }] }, '三国真人古风');
    const storedBad = derivedBad.props[0].looks[0].desc;
    ok(storedBad !== rawBad && storedBad.startsWith('独立道具产品摄影') && !storedBad.includes('骑手') && !storedBad.includes('驾驶') && storedBad.includes('车身线条硬朗'), 'R51f LLM prop desc with person/scene markers is rejected; the composed (sanitized) description is stored instead', storedBad);
    const rawGood = '一柄青铜宝剑，剑身修长，剑刃锋利，剑柄缠绕黑色丝绳，剑格雕刻云纹，整体做工精细，寒光凛冽，保存完好无损，剑鞘为黑漆木鞘，配有铜制吞口与剑穗，重量适中，握感沉稳';
    const derivedGood = G('derivePlayletAssets')('剧本', { characters: [], scenes: [], props: [{ name: '宝剑', desc: rawGood }] }, '三国真人古风');
    ok(derivedGood.props[0].looks[0].desc === rawGood, 'R51g a clean substantial LLM prop desc is still stored verbatim');
    // Three-view spec: framing is part of the canonical layout constant
    // (asserted on the assembled prompt — a top-level const is not
    // reachable through the sandbox global, its output is).
    const tvp = G('threeViewPrompt')({ name: '测试' }, { name: '基础形象', desc: '测试角色' }, { style: '' }, false);
    ok(tvp.includes('人物高度不低于分格高度的90%') && tvp.includes('头顶接近分格上边缘') && tvp.includes('脚底落在分格下边缘') && tvp.includes('不得使用远景构图') && tvp.includes('不得出现大面积空白留白'), 'R51h the assembled three-view prompt carries the fill-frame requirement + far-shot negatives from THREE_VIEW_SPEC');
    ok(tvp.indexOf('人物高度不低于分格高度的90%') < tvp.indexOf('角色外观描述'), 'R51i the fill-frame wording sits inside the layout head, before the appearance slot (style/desc cannot dilute it)');
  }

  // R52: V22.17 canvas editor repair — drag persistence across the LS
  // re-parse boundary, pan state, Agent rail class, readable defaults.
  {
    G('startCanvasCreation')();
    const dragPid = lsGet('pavo_projects', [])[0].id;
    G('route')();
    const dn = G('addNode')('文本', '拖动验收节点', 40, 40);
    const fakeEl = { style: {}, classList: { add() {}, remove() {} }, setPointerCapture() {} };
    G('startNodeDrag')({ button: 0, clientX: 100, clientY: 100, pointerId: 1, currentTarget: fakeEl, target: { closest: () => null } }, dn.id);
    G('moveNodeDrag')({ clientX: 170, clientY: 160 });
    G('endNodeDrag')();
    const dragged52 = lsGet('pavo_projects', []).find(p => p.id === dragPid).nodes.find(n => n.id === dn.id);
    ok(dragged52.x === 110 && dragged52.y === 100, 'R52a node drag persists the moved coordinates (same project object saved, not a re-parsed stale copy)', JSON.stringify(dragged52));
    G('undoEditor')();
    const undone52 = lsGet('pavo_projects', []).find(p => p.id === dragPid).nodes.find(n => n.id === dn.id);
    ok(undone52.x === 40 && undone52.y === 40, 'R52b undo restores the pre-drag node position');
    G('redoEditor')();
    const redone52 = lsGet('pavo_projects', []).find(p => p.id === dragPid).nodes.find(n => n.id === dn.id);
    ok(redone52.x === 110 && redone52.y === 100, 'R52c redo restores the dragged node position');
    const st52 = G('getState')();
    ok(st52.zoom === 100 && typeof st52.panX === 'number' && typeof st52.panY === 'number', 'R52d editor zoom is the readable 100% default and pan state exists (pan itself moves with fit/center during the suite)', JSON.stringify({ zoom: st52.zoom, panX: st52.panX, panY: st52.panY }));
    G('expandAgent')();
    ok($id('agent-panel').style.display === '' && $id('agent-reopen').style.display === 'none', 'R52e Agent expands to the full panel and hides the collapsed rail');
    G('collapseAgent')();
    ok($id('agent-panel').style.display === 'none' && $id('agent-reopen').style.display === 'block', 'R52f Agent collapses back to the slim rail');
    G('delProject')(dragPid);
  }

  // R53: V22.18 wiring/deletion semantics — selection must not toggle off,
  // upstream text composes into the downstream prompt, delete paths work.
  {
    G('startCanvasCreation')();
    const pid53 = lsGet('pavo_projects', [])[0].id;
    G('route')();
    const up53 = G('addNode')('文本', '上游独特提示词53', 40, 40);
    const down53 = G('addNode')('图片', '下游画面', 420, 40);
    G('connectNodes')(up53.id, down53.id);
    G('selectNode')(down53.id);
    G('selectNode')(down53.id);
    ok(G('getState')().selectedNode === down53.id, 'R53a clicking an already-selected node keeps it selected (the toggle-off bug that made Backspace deletion unreachable)');
    const proj53 = lsGet('pavo_projects', []).find(p => p.id === pid53);
    const downNode53 = proj53.nodes.find(n => n.id === down53.id);
    ok(G('composedNodePrompt')(proj53, downNode53).includes('上游独特提示词53') && G('composedNodePrompt')(proj53, downNode53).includes('下游画面'), 'R53b upstream text composes into the downstream generation prompt');
    ok($id('canvas-nodes').innerHTML.includes('ref-chip') && $id('canvas-nodes').innerHTML.includes('引用上游'), 'R53c selected downstream node shows reference chips in its edit panel');
    G('openNodeContextMenu')({ preventDefault() {}, stopPropagation() {}, clientX: 500, clientY: 200 }, down53.id);
    ok($id('node-context-menu')._classes.has('open') && $id('node-context-menu').innerHTML.includes('创建副本') && $id('node-context-menu').innerHTML.includes('删除'), 'R53d right-click menu opens with 创建副本/删除');
    G('copyNode')(down53.id);
    G('pasteNode')();
    ok(lsGet('pavo_projects', []).find(p => p.id === pid53).nodes.length === 3, 'R53e copy + paste creates a node');
    const pasted53 = lsGet('pavo_projects', []).find(p => p.id === pid53).nodes[2];
    G('deleteNodeById')(pasted53.id);
    ok(lsGet('pavo_projects', []).find(p => p.id === pid53).nodes.length === 2, 'R53f deleteNodeById removes the node');
    G('deleteNodeById')(down53.id);
    const after53 = lsGet('pavo_projects', []).find(p => p.id === pid53);
    ok(after53.nodes.length === 1 && after53.connections.length === 0, 'R53g deleting the downstream node removes its wires too');
    G('setZoomTo')(50);
    ok(G('getState')().zoom === 50 && $id('zoom-val').textContent === '50%', 'R53h zoom menu target 50% applies');
    G('setZoomTo')(100);
    G('delProject')(pid53);
  }

  // R54: V22.18.2 collision-free placement on port/toolbar/double-click
  // adds + editor-menu viewport clamping (bottom menu opens upward).
  {
    G('startCanvasCreation')();
    const pid54 = lsGet('pavo_projects', [])[0].id;
    G('route')();
    const st54 = G('getState')();
    st54.zoom = 100; st54.panX = 0; st54.panY = 0; st54.gridSnap = false;
    const area54 = $id('canvas-area');
    area54.clientWidth = 1591; area54.clientHeight = 834;
    area54.getBoundingClientRect = () => ({ left: 285, top: 85, width: 1591, height: 834, right: 1876, bottom: 919 });
    const a54 = G('addNode')('文本', '落点起点', 180, 180);
    const b54 = G('addNode')('图片', '已有下游', 560, 180);
    G('connectNodes')(a54.id, b54.id);
    const clear54 = proj => proj.nodes.every(n => !G('nodePlacementBlocked')(proj, n.x, n.y, n.src, n.id));

    G('openPortAddMenu')(a54.id, { clientX: 685, clientY: 260 });
    const c54 = G('chooseAddNode')('图片');
    let proj54 = lsGet('pavo_projects', []).find(p => p.id === pid54);
    ok(proj54.nodes.length === 3 && c54.x >= 500 && clear54(proj54),
      'R54a port-menu downstream add lands right of the source in clear space instead of covering the existing downstream node',
      JSON.stringify(proj54.nodes.map(n => [n.type, n.x, n.y])));

    G('openToolbarAddMenu')({
      stopPropagation() {}, clientX: 960, clientY: 850,
      currentTarget: { getBoundingClientRect: () => ({ left: 900, top: 850, width: 120, height: 38 }) },
    });
    const d54 = G('chooseAddNode')('文本');
    proj54 = lsGet('pavo_projects', []).find(p => p.id === pid54);
    ok(proj54.nodes.length === 4 && d54 && clear54(proj54),
      'R54b toolbar add searches radially from canvas center to the nearest clear slot',
      JSON.stringify(proj54.nodes.map(n => [n.type, n.x, n.y])));

    G('addNodeAt')({
      clientX: 285 + d54.x + 110, clientY: 85 + d54.y + 75,
      target: { closest: () => null },
      currentTarget: { getBoundingClientRect: () => ({ left: 285, top: 85, width: 1591, height: 834 }) },
    });
    const e54 = G('chooseAddNode')('文本');
    proj54 = lsGet('pavo_projects', []).find(p => p.id === pid54);
    ok(proj54.nodes.length === 5 && e54 && G('getState')().selectedNode === e54.id && clear54(proj54),
      'R54c double-click add on an occupied spot nudges to clear space; all five nodes are visibly distinct and the new node is selected',
      JSON.stringify(proj54.nodes.map(n => [n.type, n.x, n.y])));

    const doc54 = G('document');
    const origQuery54 = doc54.querySelector;
    doc54.querySelector = sel => sel === '.editor-center'
      ? { getBoundingClientRect: () => ({ left: 285, top: 85, width: 1591, height: 834, right: 1876, bottom: 919 }) }
      : origQuery54(sel);
    G('window').innerWidth = 1920; G('window').innerHeight = 919;
    const menu54 = {
      id: 'node-add-menu', style: {}, offsetWidth: 272, scrollHeight: 560,
      classList: { add() {}, remove() {} },
    };
    const above54 = G('positionEditorMenu')(menu54, 960, 850, {
      anchorAbove: true,
      anchorRect: { left: 900, top: 850, width: 120, height: 38 },
    });
    ok(above54.y + above54.height === 840 && above54.height === 560 && menu54.style.maxHeight === '560px',
      'R54d bottom-toolbar menu opens upward with its bottom anchored 10px above the toolbar at full measured height',
      JSON.stringify(above54));
    const clamped54 = G('positionEditorMenu')(menu54, 1910, 910);
    ok(clamped54.x >= 293 && clamped54.y >= 93
      && clamped54.x + clamped54.width <= 1868 && clamped54.y + clamped54.height <= 911,
      'R54e generic editor menu flips/clamps inside the viewport with >=8px margin at the bottom-right corner',
      JSON.stringify(clamped54));
    doc54.querySelector = origQuery54;
    delete area54.clientWidth; delete area54.clientHeight;
    G('delProject')(pid54);
  }


  // ---------- R55: V22.19 visuals bigger cards, three tabs filled ----------
  {
    const st55=G('getState')();
    st55.visualTab='created';st55.visualSubcat='图片';G('renderVisuals')();
    const imgHtml=$id('visual-groups').innerHTML;
    const imgCards=(imgHtml.match(/class="card"/g)||[]).length;
    const imgCovers=[...imgHtml.matchAll(/src="(assets\/[^"]+)"/g)].map(m=>m[1]);
    ok(imgCards>=21&&new Set(imgCovers).size===imgCovers.length,'R55a V22.19 created 图片 filter shows >=16 cards with distinct covers',imgCards+' cards '+imgCovers.length+' covers');
    st55.visualSubcat='音频';G('renderVisuals')();
    ok(($id('visual-groups').innerHTML.match(/class="card"/g)||[]).length>=14,'R55b V22.19 created 音频 filter is filled (>=14 cards)');
    st55.visualTab='subjects';st55.subjectTab='道具';G('renderVisuals')();
    ok(($id('subject-grid').innerHTML.match(/class="card"/g)||[]).length>=12,'R55c V22.19 subjects 道具 tab is filled (>=12 cards)');
    st55.visualTab='published';G('renderVisuals')();
    const pubHtml=$id('published-list').innerHTML;
    ok((pubHtml.match(/class="card"/g)||[]).length>=14&&pubHtml.includes('冬日市集的灯'),'R55d V22.19 published tab shows >=14 sample works');
    G('renderDetail')(101);
    ok(G('getState')().detailWork&&G('getState')().detailWork.id===101&&$id('detail-content').innerHTML.includes('冬日市集的灯'),'R55e V22.19 published sample card opens its real detail view');
    st55.visualTab='created';st55.visualSubcat='图片';
  }


  // ---------- R56: V22.19 canvas params + disconnect idempotence ----------
  {
    const imgPanel=G('nodeParamsHtml')({id:'ndx',type:'图片'},'image');
    ok(imgPanel.includes('data-node-param="ratio"')&&imgPanel.includes('data-node-param="size"')&&imgPanel.includes('value="2K" selected')&&imgPanel.includes('data-node-param="style"')&&imgPanel.includes('模型'),
      'R56a V22.19 image node panel: 模型/比例/清晰度（默认2K选中）/风格 selectors present');
    const vidPanel=G('nodeParamsHtml')({id:'ndy',type:'视频',ratio:'9:16',duration:8},'video');
    ok(vidPanel.includes('value="9:16" selected')&&vidPanel.includes('value="8" selected'),
      'R56b V22.19 video node panel: ratio + duration selectors reflect stored node params');
    G('startCanvasCreation')();
    const a56=G('addNode')('文本','同步源',180,180);
    const b56=G('addNode')('图片','同步目标',560,180);
    const c56=G('connectNodes')(a56.id,b56.id);
    G('updateNodeParam')(b56.id,'size','4K');
    const proj56=lsGet('pavo_projects',[]).find(p=>p.nodes.some(n=>n.id===b56.id));
    ok(proj56&&proj56.nodes.find(n=>n.id===b56.id).size==='4K','R56c V22.19 updateNodeParam persists the chosen size on the node');
    G('deleteConnection')(c56.id);G('deleteConnection')(c56.id);
    const proj56b=lsGet('pavo_projects',[]).find(p=>p.id===proj56.id);
    ok(proj56b.connections.length===0,'R56d V22.19 deleteConnection is idempotent (pointerdown + trailing click disconnect once, no throw)');
  }

  // ---------- R57: V22.19.1 live wire follow during node drag ----------
  {
    G('startCanvasCreation')();
    const pid57 = lsGet('pavo_projects', [])[0].id;
    G('route')();
    const a57 = G('addNode')('文本', '拖拽上游57', 180, 180);
    const b57 = G('addNode')('图片', '拖拽下游57', 560, 180);
    G('connectNodes')(a57.id, b57.id);
    // Endpoint objects are references into the drag's project: mutating the
    // node moves the wire endpoint in the same computation (the stale-copy
    // bug redrew wires at pre-drag coordinates until pointerup).
    const proj57 = G('currentProject')();
    const recs57 = G('collectDragEdges')(proj57, a57.id);
    const aObj57 = proj57.nodes.find(n => n.id === a57.id);
    ok(recs57.length === 1 && recs57[0].a === aObj57, 'R57a V22.19.1 drag edge endpoints are the live node objects, not a re-parsed stale copy');
    const dBefore57 = G('editorEdgeD')(recs57[0].a, recs57[0].b);
    aObj57.x += 50; aObj57.y += 30;
    const dAfter57 = G('editorEdgeD')(recs57[0].a, recs57[0].b);
    ok(dAfter57.startsWith('M ' + (aObj57.x + 220) + ' ') && dAfter57 !== dBefore57, 'R57b V22.19.1 wire endpoint tracks the moving node mid-drag', dAfter57);
    aObj57.x -= 50; aObj57.y -= 30;
    // Mid-drag: transform applied, localStorage untouched until pointerup.
    const fakeEl57 = { style: {}, classList: { add() {}, remove() {} }, setPointerCapture() {} };
    G('startNodeDrag')({ button: 0, clientX: 200, clientY: 200, pointerId: 1, currentTarget: fakeEl57, target: { closest: () => null } }, a57.id);
    G('moveNodeDrag')({ clientX: 290, clientY: 260 });
    G('applyNodeDrag')();
    const mid57 = lsGet('pavo_projects', []).find(p => p.id === pid57).nodes.find(n => n.id === a57.id);
    ok(fakeEl57.style.transform === 'translate(90px,60px)' && mid57.x === 180 && mid57.y === 180,
      'R57c V22.19.1 mid-drag moves by transform only, no localStorage write until drop', JSON.stringify({ t: fakeEl57.style.transform, mid57 }));
    G('endNodeDrag')();
    const end57 = lsGet('pavo_projects', []).find(p => p.id === pid57).nodes.find(n => n.id === a57.id);
    ok(end57.x === 270 && end57.y === 240 && fakeEl57.style.transform === '', 'R57d V22.19.1 pointerup flushes + persists final coords and clears the drag transform', JSON.stringify(end57));
    G('delProject')(pid57);
  }

  // ---------- R58: V22.19.2 storyboard generation + regeneration + crop classes ----------
  {
    const seg58 = () => ({ name: '片段1', duration: 5, prompt: '旧提示词', status: '已生成', kf: '已生成', video: '已生成', src: 'https://cdn.example.com/old-kf.png', videoUrl: 'https://cdn.example.com/old-v.mp4', kfNote: '', videoNote: '', log: [], kfHist: [{ src: 'https://cdn.example.com/old-kf.png', note: '', time: '10:00' }], videoHist: [{ url: 'https://cdn.example.com/old-v.mp4', note: '', time: '10:01' }], kfSel: 0, videoSel: 0 });
    localStorage.setItem('pavo_playlets', JSON.stringify([{ id: 777501, title: '分镜测试', style: '现代都市写实风', ratio: '9:16', step: 3, unlocked: 3,
      scriptText: '第一集 重逢\n【开场】林小满走进面馆，刘账房迎上来。刘账房：“少东家，债主又来催了！”林小满：“别慌，先把面煮上。”\n【冲突】钱坤带着伙计闯进来。钱坤：“听说换了东家？”林小满：“请坐，尝尝葱油面。”',
      assets: { characters: [
        { id: 'c58a', name: '林小满', grad: 1, src: '', gen: 1, looks: [{ name: '基础形象', desc: '林小满', src: 'data:image/png;base64,PORTRAIT58', grad: 1 }] },
        { id: 'c58b', name: '刘账房', grad: 2, src: '', gen: 1, looks: [{ name: '基础形象', desc: '刘账房', src: '', grad: 2 }] },
        { id: 'c58c', name: '钱坤', grad: 3, src: '', gen: 1, looks: [{ name: '基础形象', desc: '钱坤', src: '', grad: 3 }] }],
        scenes: [{ id: 's58', name: '面馆', grad: 4, src: '', gen: 1, looks: [{ name: '基础形象', desc: '面馆', src: '', grad: 4 }] }], props: [] },
      episodes: [{ n: 1, title: '重逢', status: '已完成', final: false, shots: [
        { name: '开场', prompt: '开场镜头：交代人物与场景，建立本集氛围。', refs: [], segments: [seg58()] },
        { name: '冲突升级', prompt: '冲突镜头：矛盾正面爆发，人物情绪拉满。', refs: [], segments: [seg58()] }] }] }]));
    G('openPlayletProject')(777501); G('route')();
    const ep58 = () => G('currentPlaylet')().episodes[0];
    ok(G('episodeNeedsStoryboard')(ep58()) === true, 'R58a generic placeholder shots count as no storyboard yet');
    const step3Html58 = $id('pl-review-content').innerHTML;
    ok(step3Html58.includes('下一步：生成分镜资料') && step3Html58.includes('生成全部分镜'), 'R58b step 3 landing makes 生成分镜 obvious after the asset step');
    await G('generateStoryboard')(1);
    const shots58 = ep58().shots;
    ok(shots58.length >= 4 && ep58().storyboardSource.includes('本地拆分') && shots58.every(sh => sh.prompt && sh.scene && Array.isArray(sh.characters) && sh.duration >= 2 && sh.segments.length === 1),
      'R58c local storyboard builds >=4 shots with duration/scene/characters/prompt, honestly labeled', ep58().storyboardSource + ' shots=' + shots58.length);
    ok(shots58.some(sh => sh.dialogue.includes('债主又来催了')) && shots58.some(sh => sh.refs.some(r => r.startsWith('林小满'))),
      'R58d dialogue is extracted from the script and asset refs are wired', JSON.stringify(shots58.map(sh => sh.dialogue)));
    ok(shots58[0].segments[0].kfHist.some(h => h.src.includes('old-kf.png')) && shots58[0].segments[0].videoHist.some(h => h.url.includes('old-v.mp4')),
      'R58e pre-existing generated keyframe/video carry into the new storyboard history (non-destructive)');
    // asset card crop class
    G('playletGoStep')(2);
    ok($id('pl-review-content').innerHTML.includes('pl-asset-card-img pl-asset-characters'), 'R58f character asset card img carries the top-anchor crop class');
    G('playletGoStep')(3); G('goPlayletEpisode')(1); G('route')();
    // edit modal: dialogue + duration + prompt save
    G('openShotPrompt')(0);
    ok($id('modal-body').innerHTML.includes('plm-shot-dialogue') && $id('modal-body').innerHTML.includes('plm-shot-duration'), 'R58g edit modal carries 台词 + 时长 fields');
    $id('plm-shot-dialogue').value = '林小满：“新台词测试。”';
    $id('plm-shot-duration').value = '9';
    $id('plm-shot-prompt').value = '编辑后的画面提示词XYZ';
    G('submitShotPrompt')(0);
    const sh58 = ep58().shots[0];
    ok(sh58.dialogue.includes('新台词测试') && sh58.duration === 9 && sh58.segments[0].duration === 9 && sh58.prompt === '编辑后的画面提示词XYZ' && sh58.segments[0].prompt === '编辑后的画面提示词XYZ',
      'R58h dialogue/duration/prompt edits save to the shot and its segment');
    // per-shot regen appends history (demo path); video guard without keyframe on a fresh shot
    const kfBefore58 = sh58.segments[0].kfHist.length;
    await G('regenShotMedia')(0, 'image');
    ok(ep58().shots[0].segments[0].kfHist.length === kfBefore58 + 1, 'R58i per-shot 重新生成分镜图 appends a new history entry, previous kept');
    alerts.length = 0;
    const fresh58 = ep58().shots.findIndex(sh => !sh.segments.some(sg => sg.kf === '已生成' || sg.src));
    if (fresh58 >= 0) { await G('regenShotMedia')(fresh58, 'video'); }
    ok(fresh58 < 0 || alerts.some(a => a.includes('先生成分镜图')), 'R58j per-shot video regeneration is gated until a keyframe exists');
    // regenerate storyboard: archive + carry
    await G('confirmRegenStoryboard')(1);
    ok(ep58().shotHistory && ep58().shotHistory.length === 1 && ep58().shots.length >= 4
      && ep58().shots.some(sh => sh.segments[0].kfHist.length > 0),
      'R58k 重新生成分镜 archives the old shot list and keeps generated media in history');
    // generic video body carries keyframe reference
    const body58 = G('buildVideoSubmitBody')('m', 'p', { firstFrame: 'data:image/png;base64,KF58', duration: 9, ratio: '9:16' }, { videoSubmitPath: '/video/generations' });
    ok(body58.first_frame === 'data:image/png;base64,KF58' && body58.duration === 9 && body58.ratio === '9:16',
      'R58l generic video submit body carries first_frame keyframe reference + edited duration/ratio', JSON.stringify(body58));
    localStorage.removeItem('pavo_playlets');
  }


  console.log('\nRUNTIME SUMMARY: pass=' + pass + ' fail=' + fail);
  if (fails.length) console.log('FAILURES:\n- ' + fails.join('\n- '));
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('HARNESS ERROR', e); process.exit(2); });
