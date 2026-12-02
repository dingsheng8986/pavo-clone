// Pavo Clone QA — static checks (node stdlib only)
// Usage: node qa-check.js
const fs = require('fs');
const path = require('path');
const dir = __dirname;
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const js = fs.readFileSync(path.join(dir, 'app.js'), 'utf8');
let pass = 0, fail = 0; const fails = [];
function ok(cond, label, extra = '') {
  if (cond) { pass++; console.log('PASS  ' + label); }
  else { fail++; fails.push(label + (extra ? ' :: ' + extra : '')); console.log('FAIL  ' + label + (extra ? ' :: ' + extra : '')); }
}

// S1: views in HTML
const viewIds = [...html.matchAll(/<section id="view-([\w-]+)"/g)].map(m => m[1]);
console.log('Views found:', viewIds.join(', '));
ok(viewIds.length >= 16, 'S1a at least 16 views', 'got ' + viewIds.length);
for (const v of viewIds) ok(js.includes("'" + v + "'") || js.includes('view-' + v), 'S1 view referenced in app.js: ' + v);
for (const v of ['home','skills','canvas','chat','editor','visuals','3dbox','3deditor','detail','favorites','login','terms','privacy','thirdparty','contest','api'])
  ok(viewIds.includes(v), 'S1b required view present: ' + v);

// S2: hash routes handled in route()
const expectedHeads = ['skills','canvas','chat','editor','visuals','assets','3dbox','3d-editor','detail','favorites','login','terms','privacy','third-party','contest','api'];
for (const h of expectedHeads) ok(js.includes("head==='" + h + "'"), 'S2 route handled: #/' + h);
ok(js.includes("h==='')") || js.includes('showView(\'home\')'), 'S2 route handled: #/ (home)');
ok(js.includes("location.hash='#/visuals'"), 'S2b #/assets redirects to #/visuals');

// S3: onclick handler functions are defined
const defined = new Set([...js.matchAll(/function\s+([A-Za-z_$][\w$]*)\s*\(/g)].map(m => m[1]));
const handlerRefs = new Set();
for (const src of [html, js]) {
  for (const m of src.matchAll(/onclick="\s*([A-Za-z_$][\w$]*)\s*\(/g)) {
    if (!['if', 'for', 'while', 'return'].includes(m[1])) handlerRefs.add(m[1]);
  }
  for (const m of src.matchAll(/onclick="[^"]*?;\s*([A-Za-z_$][\w$]*)\s*\(/g)) handlerRefs.add(m[1]);
}
const builtinOk = new Set(['document', 'localStorage', 'history', 'confirm', 'alert']);
for (const h of handlerRefs) { if (!builtinOk.has(h)) ok(defined.has(h), 'S3 onclick handler defined: ' + h); }
// new logged-in handlers must exist
for (const fn of ['openPricing','setPricingCycle','upgradePlan','openCredits','buyPack','openAccountModal','openWatermarkModal','saveWatermark','openRedeemModal','tryRedeem','copyUserId','deleteAccount','getCredits','maskPhone','setChatMode','toggleChatParams','updateParamsPill','openAssetPicker','pickAsset','openInfoModal','startCanvasCreation','renameProject','createProjectInEditor','toggleNodeSearch','addNodeAt','quickCard','toggleAddNodeMenu','editorUpload','tidyNodes','toggleMinimap','setZoom','newAgentSession','openAgentHistory','shareAgent','openAgentSettings','collapseAgent','expandAgent','rotateAgentSkills','cycleAgentModel','openAgentSkillPicker','agentSend','startSkillAgentFlow','chooseSkillOption','submitSkillOption','ignoreSkillFlow','saveSkillFromAgent','parseSkillMd','importSkillFile','importSkillFolder','toggleSkillNewMenu','updateSkillsSend','skillsPromptGo','publishWork','setVisualTab','renderVisuals','visualUpload','toggleBatchMenu','toggleMultiMode','batchDeleteAssets','toggleAssetCheck','downloadAsset','sendAssetToCanvas','assetMore','setSubjectTab','openSubjectModal','saveSubject','renderPublished','update3DSend','create3DFromPrompt','createNew3DProject','toggle3DMenu','toggle3DAddMenu','toggleSnap','set3DTab','addToScene','addLight','addCamera','importGLB','save3DSettings','deleteCurrent3D','openCurrentCanvas','toggle3DPlay','advance3DTime','addKeyframe','open3DExport','exportToAssets','exportToCanvas','delSceneObj','pricingInfo'])
  ok(defined.has(fn), 'S3b new handler defined: ' + fn);

// S4: localStorage key consistency — every LS.get key is written somewhere
const getKeys = new Set([...js.matchAll(/LS\.get\('([\w-]+)'/g)].map(m => m[1]));
const setKeys = new Set([...js.matchAll(/LS\.set\('([\w-]+)'/g)].map(m => m[1]));
for (const k of getKeys) ok(setKeys.has(k) || js.includes("localStorage.setItem('" + k + "'") || js.includes("removeItem('" + k + "'"), 'S4 LS key written somewhere: ' + k, 'gets=' + [...getKeys].join(','));
console.log('LS keys get:', [...getKeys].join(', '), '| set:', [...setKeys].join(', '));

// S5: static $('#id') references exist in HTML (dynamic/modal-generated whitelist)
const htmlIds = new Set([...html.matchAll(/ id="([\w-]+)"/g)].map(m => m[1]));
const dynamicOk = [/^prog-/, /^status-/, /^play-btn$/, /^player-bar$/, /^player-time$/, /^mock-player$/,
  /^wm-remove$/, /^redeem-(code|msg|btn)$/, /^pricing-note$/, /^credits-note$/, /^subj-(name|type|tag)$/, /^exp-type$/,
  /^chat-param-(video|image)$/, /^ctab-(video|image)$/, /^chat-omni$/, /^canvas-edges$/, /^plm-/];
const jsIds = new Set([...js.matchAll(/\$\('#([\w-]+)'\)/g)].map(m => m[1]));
for (const id of jsIds) {
  if (dynamicOk.some(r => r.test(id))) continue;
  ok(htmlIds.has(id), 'S5 element id exists in HTML: #' + id);
}

// S6: model lists complete (home panel counts from verified spec)
for (const [name, count] of [['llm', 3], ['video', 15], ['image', 17]]) {
  const m = js.match(new RegExp(name + ':\\[([^\\]]+)\\]'));
  const n = m ? m[1].split(',').length : 0;
  ok(n === count, 'S6 model list ' + name + ' has ' + count + ' entries', 'got ' + n);
}
// S6b: chat workbench model lists (latest capture): video 13 / image 18 / drama-image 10
{
  const segV = js.slice(js.indexOf('const CHAT_VIDEO_MODELS=['), js.indexOf('];', js.indexOf('const CHAT_VIDEO_MODELS=[')));
  const nV = (segV.match(/'/g) || []).length / 2;
  ok(nV === 13, 'S6b CHAT_VIDEO_MODELS has 13 entries', 'got ' + nV);
  for (const name of ['Agnes Video 2.5 Flash','Agnes Video 2.5 Pro','Agnes Video 2.5','Agnes Video 2.0 Pro','Agnes Video 2.0','Agnes Video 1.5 Pro','Agnes Video 1.5','Agnes Video 1.0 Pro','Agnes Video 1.0','Sora 2 Pro','Sora 2','Kling 2.5 Turbo Pro','Kling 2.6'])
    ok(segV.includes(name), 'S6b chat video model present: ' + name);
  ok(!segV.includes('Wan') && !segV.includes('Kling 2.1') && !segV.includes('Hailuo'), 'S6b superseded video models (Wan/Kling 2.1/Hailuo) removed');
  const segI = js.slice(js.indexOf('const CHAT_IMAGE_MODELS=['), js.indexOf('];', js.indexOf('const CHAT_IMAGE_MODELS=[')));
  const nI = (segI.match(/'/g) || []).length / 2;
  ok(nI === 18, 'S6b CHAT_IMAGE_MODELS has 18 entries', 'got ' + nI);
  for (const name of ['Agnes Image 2.5 Flash','Agnes Image G2.5 Pro','Seedream 5.0 Pro','Qwen Image 3 Pro','General image 2','影像美学 V8.2','全能图片模型G2.6 Pro','Seedream 5.5'])
    ok(segI.includes(name), 'S6b chat image model present: ' + name);
  const segD = js.slice(js.indexOf('const CHAT_DRAMA_IMAGE_MODELS=['), js.indexOf('];', js.indexOf('const CHAT_DRAMA_IMAGE_MODELS=[')));
  const nD = (segD.match(/'/g) || []).length / 2;
  ok(nD === 10, 'S6b CHAT_DRAMA_IMAGE_MODELS has 10 entries', 'got ' + nD);
  ok(segD.includes('全能图片G2.6'), 'S6b drama image model present: 全能图片G2.6');
}
// S6c: preset skills >= 48
{
  const seg = js.slice(js.indexOf('const PRESET_SKILLS=['), js.indexOf('];', js.indexOf('const PRESET_SKILLS=[')));
  const n = (seg.match(/\{name:'/g) || []).length;
  ok(n >= 48, 'S6c PRESET_SKILLS at least 48 entries', 'got ' + n);
  for (const name of ['智能分镜','漫剧运镜','角色一致性']) ok(seg.includes(name), 'S6c high-use skill present: ' + name);
}

// S7: API config panels present in HTML
for (const cap of ['llm', 'image', 'video']) ok(html.includes('id="cfg-' + cap + '"'), 'S7 API panel in HTML: cfg-' + cap);

// S8: pricing / credits facts present (LATEST capture: monthly ¥49/129/369/599, monthly-only)
for (const s of ['1500积分/月','4000积分/月','15000积分/月','28000积分/月','HappyHorse最多并行3个任务','Seedance2.0模型1个并行','去除品牌水印','智能分镜与剧本解析','剧情短片Harness限时免费'])
  ok(js.includes(s), 'S8 plan fact present: ' + s);
ok(js.includes('¥${p.monthly}') && js.includes('monthly:49') && js.includes('monthly:129') && js.includes('monthly:369') && js.includes('monthly:599'), 'S8a monthly prices 49/129/369/599 render with ¥ prefix');
ok(js.includes('orig:69') && js.includes('orig:169') && js.includes('orig:469') && js.includes('orig:769'), 'S8a2 original (struck-through) prices present');
ok(js.includes('立即升级'), 'S8a3 upgrade buttons say 立即升级');
ok(js.includes('年付价格本次未重新核实'), 'S8a4 yearly honestly marked as not re-verified / not shown');
ok(!js.includes('monthly:89') && !js.includes('monthly:999'), 'S8a5 superseded prices (89/999) no longer presented');
for (const s of ['9.9','¥9.8/100积分','¥8.38/100积分','419']) ok(js.includes(s), 'S8 credit pack fact present: ' + s);
ok(js.includes('积分超市'), 'S8b credits supermarket label present');
ok(js.includes('未发放真实积分'), 'S8c redeem is honest local demo');
ok(js.includes('无支付功能'), 'S8d upgrade/buy show no-payment notice');
ok(js.includes("disabled=!this.value.trim()"), 'S8e redeem button disabled when code empty');
ok(js.includes('按API计费'), 'S8f chat credit indicator switches when API configured');

// S9: key HTML structures for rebuilt views
for (const s of ['id="chat-mode-sel"','id="chat-params-pill"','id="chat-credit"','id="canvas-nodes"','双击画布自由生成节点','角色四视图','参考生视频','音色克隆','id="agent-panel"','id="agent-reopen"','id="view-visuals"','创作资产','主体资产','已发布','id="d3-prompt"','id="d3-add-menu"','导入GLB','id="d3-keyframes"','1204']) {
  ok((html + js).includes(s), 'S9 structure/text present: ' + s);
}
ok(html.includes('id="home-refmode"') && html.includes('全能参考') && html.includes('参考图') && html.includes('参考视频'), 'S9b home 全能参考 selector present');
ok(html.includes('id="skill-new-menu"') && html.includes('创建新的Skill'), 'S9c new-skill dropdown present');

// S10: final hardening — async video polling, canvas connections, 3D renderer, mock server
ok(js.includes('pollVideoResult'), 'S10a video async polling implemented (pollVideoResult)');
ok(js.includes('VIDEO_STATUS_PATH_DEFAULT') && js.includes("'/video/generations/{id}'"), 'S10b video status path default template present');
ok(html.includes('name="statusPath"'), 'S10c video API group has statusPath field in HTML');
ok(js.includes('statusPath'), 'S10d statusPath wired through config save/load');
ok(js.includes('function connectNodes') && js.includes('function portClick') && js.includes('function deleteConnection') && js.includes('function clearConnections'), 'S10e canvas connection functions defined');
ok(html.includes('id="conn-actions"'), 'S10f connection actions area in editor HTML');
ok(js.includes('p.connections'), 'S10g connections stored on project (persist)');
ok(html.includes('id="d3-canvas"'), 'S10h 3D editor has a real canvas element');
ok(js.includes('function project3D') && js.includes('function compute3DScene') && js.includes('function render3DScene'), 'S10i hand-rolled 3D renderer functions defined');
ok(js.includes('requestAnimationFrame'), 'S10j auto-rotate animation loop uses requestAnimationFrame');
ok(js.includes('function d3CanvasDrag') && js.includes('function set3DTool') && js.includes('function selectSceneObj'), 'S10k 3D tools/selection/drag functions defined');
ok(fs.existsSync(path.join(dir, 'mock-api.js')), 'S10l mock-api.js exists in project');
{
  const mock = fs.readFileSync(path.join(dir, 'mock-api.js'), 'utf8');
  for (const ep of ['/v1/models', '/v1/chat/completions', '/v1/images/generations', '/v1/video/generations', '/sample.mp4', 'Access-Control-Allow-Origin'])
    ok(mock.includes(ep), 'S10m mock server implements: ' + ep);
}
ok(fs.existsSync(path.join(dir, 'qa-api.js')), 'S10n qa-api.js exists in project');

// S11: playlet （短剧） module — nav, routes, views, style library, handlers, samples
{
  const navSkills = html.indexOf('data-nav="skills"'), navPlaylet = html.indexOf('data-nav="playlet"'), navVisuals = html.indexOf('data-nav="visuals"');
  ok(navPlaylet > 0, 'S11a left nav has playlet entry');
  ok(navSkills >= 0 && navSkills < navPlaylet && navPlaylet < navVisuals, 'S11b nav order: skills < playlet < visuals (original order)');
  ok(html.includes('id="view-playlet"') && html.includes('id="view-playlet-review"'), 'S11c playlet list + review views in HTML');
  ok(js.includes("head==='playlet'"), 'S11d route handled: #/playlet (+ /playlet/review/:id[/episode/:n])');
  ok(js.includes("playlet:'#/playlet'"), 'S11e HASHMAP maps playlet to #/playlet');
  for (const s of ['AI剧本创作', '用AI创作你的下一部爆款短剧', '上传我的剧本', 'AI生成剧本', '粘贴剧本', '支持txt/docx格式，剧本字数不超过10万字，可拖拽至此处上传', 'id="pl-dropzone"', 'id="pl-file"', 'accept=".txt,.docx"', 'id="pl-script-card"', 'id="pl-start-btn"', '开始制作', 'id="pl-ai-text"', '输入你的剧本创意、故事梗概或主题，例如：一个穿越到古代的现代青年，凭借现代知识在朝堂上翻云覆雨…', 'id="pl-episodes"', '05集', '自定义', 'id="pl-ep-custom"', 'id="pl-ai-start"', '开始创作', 'id="pl-project-grid"', '我的项目', '精选项目', 'id="pl-manage-btn"', 'id="pl-manage-bar"', '请选择要删除的项目'])
    ok(html.includes(s), 'S11f playlet create/list structure present: ' + s);
  // style library counts + spot names per category
  const segOf = key => { const i = js.indexOf("'" + key + "':["); return i < 0 ? '' : js.slice(i, js.indexOf(']', i)); };
  const countNames = seg => (seg.match(/'[^']+'/g) || []).length - 1; // minus the key itself
  ok(countNames(segOf('2D')) === 24, 'S11g style library 2D has 24 styles', 'got ' + countNames(segOf('2D')));
  ok(countNames(segOf('3D')) === 11, 'S11h style library 3D has 11 styles', 'got ' + countNames(segOf('3D')));
  ok(countNames(segOf('真人')) === 26, 'S11i style library 真人 has 26 styles', 'got ' + countNames(segOf('真人')));
  for (const n of ['宫崎骏画风', '皮影戏插画风格', '水果人风格', '定格动画黏土风格', '昆汀胶片电影', '是枝裕和日式纪实', '真人古风写实风格'])
    ok(js.includes(n), 'S11j style name present: ' + n);
  for (const fn of ['setPlayletTab','playletFileChosen','playletDrop','handlePlayletFile','playletScriptFromText','playletScriptFromFile','openPasteModal','playletPasteInput','submitPaste','removePlayletScript','renderPlayletScriptArea','openStyleLibrary','setStyleTab','renderStyleLibrary','saveCustomStyle','pickStyle','pickStyleByIdx','playletAiInput','playletEpSel','playletEpisodeCount','startPlayletCreate','startPlayletCreateAI','buildPlayletProject','parsePlayletWithLLM','splitScriptEpisodes','samplePlaylets','currentPlaylet','persistPlaylet','setPlayletListTab','renderPlaylet','renderPlayletGrid','playletCardClick','openPlayletProject','openRenamePlaylet','submitPlayletRename','deletePlaylet','togglePlayletManage','togglePlayletCheck','playletSelectAll','playletDeleteSelected','renderPlayletReview','playletGoStep','playletNextStep','playletPrevToAssets','togglePlayletEpisodes','openShotModal','reparsePlaylet','exportPlayletScript','setPlayletAssetTab','setPlayletAutoSync','syncPlayletAssets','openAddAssetModal','addAssetByName','submitAddAsset','deletePlayletAsset','regenPlayletAsset','addPlayletEpisode','deletePlayletEpisode','goPlayletEpisode','selectPlayletShot','genSegmentUI','batchGenEpisode','segHistory','addSegment','deleteShot','openShotPrompt','submitShotPrompt','downloadStoryboard','previewEpisode','finalizeEpisode','episodeAllGenerated'])
    ok(defined.has(fn), 'S11k playlet handler defined: ' + fn);
  for (const s of ['示例短剧·都市篇', '示例短剧·茶馆篇', '示例短剧·面馆篇'])
    ok(js.includes(s), 'S11l featured sample present: ' + s);
  for (const s of ['1. 剧本大纲', '2. 资产库', '3. 分集视频', '剧本整理完成，可开始生成资产', '本页资产将应用于整个项目', '同步资产', '自动同步', '分集视频', '新剧集', '批量生成图片', '批量生成视频', '生成最终视频', '添加片段'])
    ok(js.includes(s), 'S11m review step text present: ' + s);
  ok(js.includes("ASSET_KINDS=['角色','场景','道具']") && js.includes('列表</button>'), 'S11m2 asset tabs render 角色列表/场景列表/道具列表 from ASSET_KINDS');
  ok(js.includes("LS.get('pavo_playlets'") && js.includes("LS.set('pavo_playlets'"), 'S11n playlet projects persist under pavo_playlets');
  ok(js.includes("LS.get('pavo_playlet_styles'"), 'S11o custom styles persist under pavo_playlet_styles');
}

console.log('\nSTATIC SUMMARY: pass=' + pass + ' fail=' + fail);
if (fails.length) { console.log('FAILURES:\n- ' + fails.join('\n- ')); }
process.exit(fail ? 1 : 0);
