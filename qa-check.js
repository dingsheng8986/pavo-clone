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
const dynamicOk = [/^prog-/, /^status-/, /^play-btn$/, /^player-bar$/, /^player-time$/, /^mock-player$/, /^player-label$/,
  /^wm-remove$/, /^redeem-(code|msg|btn)$/, /^pricing-note$/, /^credits-note$/, /^subj-(name|type|tag)$/, /^exp-type$/,
  /^chat-param-(video|image)$/, /^ctab-(video|image)$/, /^chat-omni$/, /^canvas-edges$/, /^plm-/, /^plad-/];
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
// S6b: chat workbench model lists (V11 audit capture 2026-12-03): video 13 / image 18 / drama-image 10, entries {n,badge,desc}
{
  const segV = js.slice(js.indexOf('const CHAT_VIDEO_MODELS=['), js.indexOf('];', js.indexOf('const CHAT_VIDEO_MODELS=[')));
  const nV = (segV.match(/\{n:'/g) || []).length;
  ok(nV === 13, 'S6b CHAT_VIDEO_MODELS has 13 entries', 'got ' + nV);
  for (const name of ['Agnes Video 2.5 Flash','Agnes Video 2.5','Seedance 2.5 Flash','Seedance 2.5','Wan 3.0','Wan 3.0 Prime','MiniMax H3','Seedance 2.0','Seedance 2.0 Fast','Seedance 2.0 Mini','HappyHorse 1.1','HappyHorse 1.0','Kling 4.0'])
    ok(segV.includes(name), 'S6b chat video model present: ' + name);
  ok(!segV.includes('Sora') && !segV.includes('Agnes Video 2.5 Pro') && !segV.includes('Agnes Video 1.0'), 'S6b superseded video models removed');
  ok(segV.includes("{n:'Agnes Video 2.5 Flash',badge:'免费'"), 'S6b default video model badge 免费');
  const segI = js.slice(js.indexOf('const CHAT_IMAGE_MODELS=['), js.indexOf('];', js.indexOf('const CHAT_IMAGE_MODELS=[')));
  const nI = (segI.match(/\{n:'/g) || []).length;
  ok(nI === 18, 'S6b CHAT_IMAGE_MODELS has 18 entries', 'got ' + nI);
  for (const name of ['Agnes Image 2.5 Flash','全能图片G2.5','G2.5 Pro','G2','Seedream 5.0 Pro','Seedream 5.0 Flash','Qwen 3 Pro','Qwen 3','Seedream Lite','Seedream 4.5','General 2','General Lite','General Pro','影像美学 V8.2','影像美学 N7','全能图片G2.6','G2.6 Pro','Seedream 5.5'])
    ok(segI.includes(name), 'S6b chat image model present: ' + name);
  ok(!segI.includes('全能图片模型G2.6') && !segI.includes('Qwen Image 3'), 'S6b superseded image model names removed');
  ok(segI.includes("{n:'Agnes Image 2.5 Flash',badge:'免费'"), 'S6b default image model badge 免费');
  const segD = js.slice(js.indexOf('const CHAT_DRAMA_IMAGE_MODELS=['), js.indexOf('];', js.indexOf('const CHAT_DRAMA_IMAGE_MODELS=[')));
  const nD = (segD.match(/\{n:'/g) || []).length;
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
ok(!js.includes('按API计费') && !html.includes('id="chat-credit"'), 'S8f chat credit badge removed (V11)');

// S9: key HTML structures for rebuilt views
for (const s of ['id="chat-mode-sel"','id="chat-params-pill"','id="canvas-nodes"','双击画布自由生成节点','角色四视图','参考生视频','音色克隆','id="agent-panel"','id="agent-reopen"','id="view-visuals"','创作资产','主体资产','已发布','id="d3-prompt"','id="d3-add-menu"','导入GLB','id="d3-keyframes"','1204']) {
  ok((html + js).includes(s), 'S9 structure/text present: ' + s);
}
ok(html.includes('id="home-refmode"') && html.includes('全能参考') && html.includes('参考图') && html.includes('参考视频'), 'S9b home 全能参考 selector present');
ok(html.includes('id="skill-new-menu"') && html.includes('创建空白Skill') && html.includes('导入Skill文件/文件夹'), 'S9c new-skill dropdown present (V11 3 items)');

// S10: final hardening — async video polling, canvas connections, 3D renderer, mock server
ok(js.includes('pollVideoResult'), 'S10a video async polling implemented (pollVideoResult)');
ok(js.includes('VIDEO_STATUS_PATH_DEFAULT') && js.includes("'/video/generations/{id}'"), 'S10b video status path default template present');
ok(html.includes('name="statusPath"'), 'S10c video API group has statusPath field in HTML');
ok(js.includes('statusPath'), 'S10d statusPath wired through config save/load');
ok(js.includes('VIDEO_SUBMIT_PATH_DEFAULT') && js.includes("'/video/generations'"), 'S10d2 video submit path defaults to /video/generations');
ok(html.includes('name="videoSubmitPath"'), 'S10d3 video API group has videoSubmitPath field in HTML');
ok(js.includes('videoSubmitPath'), 'S10d4 videoSubmitPath wired through config save/load');
ok(js.includes('function buildVideoSubmitBody') && js.includes('function buildVideoSubmitUrl'), 'S10d5 configurable video submit body/url builders defined');
ok(js.includes('function buildVideoStatusUrl') && js.includes("split('{model}')"), 'S10d6 video status URL supports {model} substitution');
ok(js.includes('function isHttpUrl') && js.includes('isHttpUrl(url)'), 'S10d7 video status template supports full http(s) URLs');
ok(html.includes('{model}') && html.includes('完整 http(s) URL'), 'S10d8 config hints document {model} and full-URL status templates');
ok(js.includes('function extractVideoId') && js.includes('video_id'), 'S10d9 video task id extraction accepts video_id');
ok(js.includes('function videoResponseError') && js.includes('video_queue_full') === false, 'S10d10 provider error messages surfaced generically (no vendor error code hardcoded)');
ok(js.includes("fetch(base+'/models'"), 'S10d11 test-connection remains a light GET /models check (no video submit)');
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
  for (const fn of ['setPlayletTab','playletFileChosen','playletDrop','handlePlayletFile','playletScriptFromText','playletScriptFromFile','openPasteModal','playletPasteInput','submitPaste','removePlayletScript','renderPlayletScriptArea','openStyleLibrary','setStyleTab','renderStyleLibrary','saveCustomStyle','pickStyle','pickStyleByIdx','playletAiInput','playletEpSel','playletEpisodeCount','startPlayletCreate','startPlayletCreateAI','buildPlayletProject','parsePlayletWithLLM','splitScriptEpisodes','samplePlaylets','currentPlaylet','persistPlaylet','setPlayletListTab','renderPlaylet','renderPlayletGrid','playletCardClick','openPlayletProject','openRenamePlaylet','submitPlayletRename','deletePlaylet','togglePlayletManage','togglePlayletCheck','playletSelectAll','playletDeleteSelected','renderPlayletReview','playletGoStep','playletNextStep','playletPrevToAssets','togglePlayletEpisodes','openShotModal','reparsePlaylet','exportPlayletScript','setPlayletAssetTab','setPlayletAutoSync','syncPlayletAssets','openAddAssetModal','addAssetByName','submitAddAsset','deletePlayletAsset','regenPlayletAsset','addPlayletEpisode','deletePlayletEpisode','goPlayletEpisode','selectPlayletShot','genSegmentUI','batchGenEpisode','segHistory','addSegment','deleteShot','openShotPrompt','submitShotPrompt','downloadStoryboard','previewEpisode','finalizeEpisode','episodeAllGenerated','goAssetDetail','backToAssetLibrary','currentAssetDetail','selectPlayletLook','addPlayletLook','savePlayletAssetDetail','genPlayletAssetImage','downloadPlayletAssetImage','exportAllAssets','templatePlaylet','buildTemplatePlaylet','playletPrevStep','derivePlayletAssets','segAddKeyframe','segAddVideo','previewSegImage','downloadSegAsset','playletAssetDetailHtml'])
    ok(defined.has(fn), 'S11k playlet handler defined: ' + fn);
  for (const s of ['裁决少女', '绿茶舍友的现形记', '小满面馆 - 5集短剧.docx'])
    ok(js.includes(s), 'S11l featured sample present: ' + s);
  ok(!js.includes('示例短剧·都市篇') && !js.includes('示例短剧·茶馆篇') && !js.includes('示例短剧·面馆篇'), 'S11l2 old placeholder sample titles removed');
  for (const s of ['1. 剧本大纲', '2. 资产库', '3. 分集视频', '剧本整理完成，可开始生成资产', '本页资产将应用于整个项目', '同步资产', '自动同步资产', '分集视频', '新剧集', '批量生成图片', '批量生成视频', '生成最终视频', 'Add segment'])
    ok(js.includes(s), 'S11m review step text present: ' + s);
  ok(js.includes("ASSET_KINDS=['角色','场景','道具']") && js.includes('列表</button>'), 'S11m2 asset tabs render 角色列表/场景列表/道具列表 from ASSET_KINDS');
  ok(js.includes("LS.get('pavo_playlets'") && js.includes("LS.set('pavo_playlets'"), 'S11n playlet projects persist under pavo_playlets');
  ok(js.includes("LS.get('pavo_playlet_styles'"), 'S11o custom styles persist under pavo_playlet_styles');
}

// S12: V10 — featured data aligned to original site + seed versioning + image lightbox
{
  ok(js.includes('const PLAYLET_SEED_VERSION=4'), 'S12a playlet seed version bumped to 4');
  ok(js.includes("LS.get('pavo_playlet_samples'") && js.includes("LS.set('pavo_playlet_samples'") && js.includes("LS.get('pavo_playlet_seed_version'") && js.includes("LS.set('pavo_playlet_seed_version'"), 'S12b featured samples stored under pavo_playlet_samples with version key');
  ok(js.includes('function buildSamplePlaylets') && js.includes('function sampleProject1') && js.includes('function sampleProject2') && js.includes('function sampleProject3'), 'S12c sample builders defined');
  // verbatim featured data spot checks (incl. quirks)
  for (const s of ['林小夏', '李晓雅', '林默', '文具店姐姐', '女生混混', '学校论坛', '复仇的代价', '裁决，才刚刚开始', '共${eps.length}集，共${p.totalShots}个镜头', 'totalShots:11'])
    ok(js.includes(s), 'S12d P1 裁决少女 data present: ' + s);
  ok(js.includes("'战斗装束'") && js.includes("name:'女生混混'") && js.includes("name:'云海一中教室'") && js.includes("name:'折起来的纸条'"), 'S12d2 P1 detail-verified asset set （林默战斗装束/女生混混/教室/纸条）');
  for (const s of ['林小萌', '苏晴', '张老师', '联谊会现场', '绿茶的现形', '暗流涌动'])
    ok(js.includes(s), 'S12e P2 绿茶舍友的现形记 data present: ' + s);
  for (const s of ['赵衙役', '林家面馆', '阳春面', '油泼面', '美食节上的对决', '开局一碗阳春面'])
    ok(js.includes(s), 'S12f P3 小满面馆 data present: ' + s);
  ok(js.includes("chars=['林小满','刘账房','赵衙役'"), 'S12f2 P3 asset list uses 赵衙役 (not 赵绅) verbatim');
  for (const s of ['2026-11-30 11:24', '2026-11-29 17:30', '2026-11-28 10:58'])
    ok(js.includes(s), 'S12g featured card date present: ' + s);
  for (const s of ['剧集名：', '语气：', '旁白：', '字幕：', '主题：', '创作视角：', '背景设定：', '世界观设定：', '角色设定：', '风格标签：'])
    ok(js.includes(s), 'S12h step1 intro field rendered: ' + s);
  ok(js.includes('if(ep.stats)return{chars:ep.stats.chars'), 'S12i episode stats override honoured by episodeStats');
  ok(html.includes('id="pl-featured-head"') && html.includes('精选优质项目，可一键查看剧本与视频效果'), 'S12j featured header subtitle present');
  for (const t of ['霸总', '悬疑', '穿越', '甜宠']) ok(html.includes('<span class="badge">' + t + '</span>'), 'S12k featured recommended style tag present: ' + t);
  // lightbox
  ok(html.includes('id="img-lightbox"') && html.includes('id="lb-img"') && html.includes('id="lb-open"') && html.includes('打开原图'), 'S12l lightbox overlay markup present in HTML');
  ok(js.includes('function openImagePreview') && js.includes('function closeImagePreview'), 'S12m lightbox open/close functions defined');
  ok(js.includes("document.addEventListener('keydown'") && js.includes("'Escape'"), 'S12n Esc key closes lightbox');
  ok(js.includes("e.target===lb") && js.includes("closeImagePreview()"), 'S12o backdrop click closes lightbox');
  ok((js.match(/class="[^"]*zoomable/g) || []).length >= 5, 'S12p zoomable markers on result/visual/asset/segment/node images', 'got ' + (js.match(/class="[^"]*zoomable/g) || []).length);
  ok(js.includes('onclick="openImagePreview(this.src)"'), 'S12q zoomable images call openImagePreview(this.src)');
  const css = fs.readFileSync(path.join(dir, 'style.css'), 'utf8');
  ok(css.includes('.lightbox') && css.includes('.zoomable{cursor:zoom-in') && css.includes('.lb-close'), 'S12r lightbox styles present in style.css');
}

// S13: V11 audit alignment (models/home/skills/canvas/visuals/3D/detail/credits/settings)
{
  for (const s of ['Seedance2.5 flash 模型正式上线', '全能图片 G2.6 重磅上线']) ok(js.includes(s) || html.includes(s), 'S13a promo message present (V22.16: decoration emoji stripped in the chrome icon sweep): ' + s);
  ok(js.includes('function closePromo') && js.includes('function startPromoLoop'), 'S13b promo rotation + close defined');
  ok(!html.includes('contest-banner'), 'S13c standalone contest banner removed from home');
  ok(js.includes('function contestFeedCard') && js.includes("go('contest')"), 'S13d contest is first Pavo.Show card');
  ok(js.includes('function toggleFeedSearch') && html.includes('id="feed-search-btn"'), 'S13e feed search is expandable magnifier');
  ok(js.includes("LS.get('pavo_popup_seen')") && js.includes("LS.set('pavo_popup_seen',1)"), 'S13f activity popup shows once ever (localStorage)');
  ok(!js.includes('示例作者'), 'S13g work authors are plain nicknames');
  // skills
  for (const s of ['AI漫剧高级运镜', 'AI数字人', 'AI漫剧', '英语课文与绘本动画', '第一视角FPV穿越生', 'AI战斗导演', '韦斯·安德森风格短片', '原创潮玩角色设计', '选角导演与角色设定'])
    ok(js.includes(s), 'S13h first-screen skill present: ' + s);
  ok((js.match(/updated:'2026-11-12'/g) || []).length >= 11, 'S13i verified skills carry updated 2026-11-12', 'got ' + (js.match(/updated:'2026-11-12'/g) || []).length);
  ok(js.includes('fav-star') && js.includes('最后更新时间'), 'S13j skill card fav-star + detail updated time');
  ok(!js.includes('提示词模板：'), 'S13k skill detail prompt-template block removed');
  ok(html.includes('输入你的创作想法……') && html.includes('id="skills-agent-name"') && html.includes('id="skills-model-name"') && html.includes('id="skills-skill-name"'), 'S13l skills bottom bar full toolbar');
  ok(js.includes('function openSkillBarPicker') && js.includes('function pickSkillBar'), 'S13m skills bar pickers defined');
  // canvas list
  for (const s of ['一镜到底广告', '3D预演台', 'AI战斗大师', '可视化教学', '视频编辑'])
    ok(js.includes(s), 'S13n canvas discovery card present: ' + s);
  ok(js.includes('FEATURE_SKILL_CHIPS') && js.includes('function useSkillByName'), 'S13o canvas skill chips row');
  ok(js.includes('function toggleProjectMenu'), 'S13p project card overflow menu');
  // editor
  ok(js.includes('function undoEditor') && js.includes('function redoEditor') && js.includes('function duplicateNode') && js.includes('function fitCanvas') && js.includes('function selectNode'), 'S13q editor history/selection functions defined');
  ok(js.includes('function snapEditor'), 'S13r editor snapshot helper defined');
  ok(html.includes('id="agent-panel" class="agent-panel" style="display:none"'), 'S13s agent panel collapsed by default');
  ok(html.includes('开始你的创作，或使用'), 'S13t agent panel hint text matches original');
  ok(!html.includes('id="editor-title-input"') && !html.includes('id="node-text"') && html.includes('id="editor-project-title"') && html.includes('id="editor-node-list"'), 'S13u editor left column is a working panel (V22.17: project rename input + clickable node list replace the old simplified/decorative column; the dead editor-title-input/node-text fields stay absent)');
  for (const s of ['节点编辑', '历史', '画布视图', 'Agent 输入']) ok(js.includes(s), 'S13v shortcuts group present: ' + s);
  // visuals
  ok(js.includes("const VISUAL_SUBCATS=['图片','视频','音频','短片','3D']"), 'S13w visual subcats without 全部');
  ok(!html.includes('id="visual-search"'), 'S13x visuals search box removed');
  for (const s of ['林黛玉', '孙悟空', '江南小镇', '青花瓷瓶']) ok(js.includes(s), 'S13y subject seed present: ' + s);
  ok(!html.includes('新建主体'), 'S13z visuals new-subject button removed');
  // 3D list
  for (const s of ['DeepSeek V4.1 Flash 1017', 'Kimi K3.1 Pro（需会员）', 'Agnes 3.0 flash（每日限免）']) ok(html.includes(s), 'S13aa 3D model option present: ' + s);
  for (const s of ['夜幕下的古风剑客……', '一间温馨的咖啡馆……', '月光洒在湖面上……']) ok(html.includes(s), 'S13ab 3D example prompt present: ' + s);
  ok(js.includes('function fill3DExample') && js.includes('function seed3DIfNeeded') && js.includes('function createNew3DProject'), 'S13ac 3D list helpers defined');
  ok(js.includes('未命名 3D 项目') && js.includes('2026-12-03 14:05') && js.includes('2026-11-30 14:46') && js.includes('2026-11-22 14:14'), 'S13ad 3D seed projects with audit dates');
  // detail
  ok(js.includes('function nextWork') && js.includes('含AI生成内容') && js.includes('更新时间：') && js.includes('← 返回首页'), 'S13ae detail fullscreen player elements');
  // credits
  for (const s of ['获取积分规则', '任务中心', '兑换区', '签到', '邀请好友', '绑定微信', '绑定手机', '购买套餐', '25 秒视频时长'])
    ok(js.includes(s), 'S13af credits supermarket section present: ' + s);
  ok(js.includes('function doCreditTask') && js.includes('function exchangeCredits') && js.includes('pavo_credit_tasks'), 'S13ag credits tasks are local simulations');
  // settings menu
  const sm = html.slice(html.indexOf('id="settings-menu"'), html.indexOf('</div>', html.indexOf('id="settings-menu"')));
  ok(sm.includes('服务条款') && sm.includes('隐私政策') && sm.includes('第三方信息共享清单') && !sm.includes('API 配置'), 'S13ah settings menu is exactly 3 legal links');
  // chat placeholders
  ok(js.includes('输入想法或剧本，上传参考，和Pavo一起创作') && js.includes('上传参考素材、输入文字，请描述你想生成的图片'), 'S13ai chat mode placeholders match original');
  ok(!html.includes('<h3>生成记录</h3>'), 'S13aj chat results heading removed');
}

// S14: V12 — asset detail view, generation prompts, three-view, real-name extraction, template project
{
  for (const s of ['音色描述', '添加形象', '智能生成', '应用到所有形象', 'Preview voice', '描述你想要的音色，例如：中年男声，沉稳有力，带有磁性', '导出全部资产', '下载剧本', 'asset/', 'plad-sheet'])
    ok(js.includes(s), 'S14a V12 asset detail text present: ' + s);
  ok(js.includes('以三视图与角色设定图的形式呈现林小夏的形象') && js.includes('学生求助电话——932258') && js.includes('以三视图与角色设定图的形式呈现林默战斗装束的形象'), 'S14b verbatim featured prompts present （林小夏/纸条/林默战斗装束）');
  ok(!js.includes("mk('主角'") && !js.includes("'配角'") && js.includes('function derivePlayletAssets') && js.includes('PROP_LEXICON') && js.includes('SPEAKER_STOP'), 'S14c extraction system present, no placeholder-name derivation');
  for (const s of ['三顾草庐拉PG', '汉室宗亲后裔的长者气质', '南宫英雄', '路虎揽胜', 'TPL_PLAYLET_ID', 'pavo_playlet_template', '首次拜访·摩托', '风雪中的道理'])
    ok(js.includes(s), 'S14d template project data present: ' + s);
  ok(js.includes('根据以下分镜生成视频') && js.includes('等待生成') && js.includes('更流畅的故事呈现') && js.includes('(关键帧展示片段内容。可选择用作参考，或跳过生成)') && js.includes('批量下载'), 'S14e episode detail template structure present');
  const cssSrc = fs.readFileSync(path.join(dir, 'style.css'), 'utf8');
  ok(cssSrc.includes('.plad-layout') && cssSrc.includes('.plad-sheet') && cssSrc.includes('.pl-shot-badge'), 'S14f V12 styles present');
}

// S15: V13 — generation progress bars, batch-select generation, three-view model
{
  for (const s of ['function startGenProgress','function genProgHtml','function genProgState','function runPool','function clearBatchState','function toggleAssetBatch','function toggleAssetBatchSel','function assetBatchSelectPage','function assetBatchClear','function batchGenSelectedAssets','function toggleEpBatch','function toggleEpShotSel','function epBatchSelectAll','function epBatchClear','function batchGenSelectedShots','function runEpisodeBatch','function genPlayletThreeView','function downloadPlayletThreeView','function threeViewPrompt','function imgSizeTier','function isRefImage'])
    ok(js.includes(s), 'S15a V13 function defined: ' + s);
  for (const s of ['批量选择','批量生成所选资产','批量生成图片（所选）','批量生成视频（所选）','全选本页','退出批量选择','生成三视图','threeViewSrc','由正面照参考生成（图生图）','已自动降级为纯文生图','参考生成需要先用真实 API 生成正面照'])
    ok(js.includes(s), 'S15b V13 text present: ' + s);
  const cssSrc = fs.readFileSync(path.join(dir, 'style.css'), 'utf8');
  ok(cssSrc.includes('.genprog') && cssSrc.includes('.genprog-track') && cssSrc.includes('.pl-batchbar') && cssSrc.includes('.pl-batchcheck'), 'S15c V13 styles present (progress + batch)');
  ok(js.includes("genProgHtml('epbatch'") && js.includes("genProgHtml('assetbatch'") && js.includes("genProgHtml('plad3v'") && js.includes("genProgHtml('chat-'"), 'S15d overall / three-view / chat progress bars wired');
  ok(js.includes('b.image=refList.slice()') && js.includes('opts.refImages') && js.includes("size:imgSizeTier(opts.size)") && js.includes('IMG_RATIOS'), 'S15e image requests follow the official contract (image: string[] from refImages/refImage, size tier, ratio)');
}

// S16: V14 — three-view is ONE wide character sheet (not a 3-cell puzzle);
// V22.4: the model draws a 3-panel full-body strip, the close-up is composed.
{
  for (const s of ['角色设定三视图：一张横版图片', '恰好三个全身分格', '正面全身站立', '侧面全身站立', '背面全身站立', '全身完整入镜不裁切', '形象与参考图中的正面照完全一致'])
    ok(js.includes(s), 'S16a sheet prompt marker present: ' + s);
  ok(js.includes("sheetOpts('16:9')") && js.includes("sheetOpts('3:2')"), 'S16b three-view strip requests 16:9 with a 3:2 fallback retry');
  ok(!js.includes('plad-quad3') && !js.includes('plad-cell') && !js.includes('三视图拼图'), 'S16c no 3-cell puzzle markup remains in app.js');
  const cssSrc = fs.readFileSync(path.join(dir, 'style.css'), 'utf8');
  ok(cssSrc.includes('.plad-sheet') && cssSrc.includes('.plad-sheetph') && !cssSrc.includes('.plad-quad3') && !cssSrc.includes('.plad-cell'), 'S16d sheet styles present, puzzle styles removed');
  ok(js.includes("setPladView('sheet')") && js.includes('plad-tile plad-sheet'), 'S16e detail page renders the three-view as a single wide tile');
}

// S17: V15 — character BASE descriptions are portrait-form; three-view wording lives
// only in the verbatim originals (whitelist) and the dedicated sheet prompt
{
  ok(js.includes('背景为纯白色背景，无阴影，单人正面全身站立，全身完整入镜，比例9:16'), 'S17a composer template is portrait-form (plain single front portrait)');
  ok(!js.includes("以三视图与角色设定图的形式呈现'+name") && !js.includes("呈现'+name+'的形象"), 'S17b old three-view composer template removed (concatenated composer form; verbatim full-string originals stay)');
  ok(js.includes('function portraitPrompt') && js.includes('，单人正面全身站立，纯白色背景，全身完整入镜不裁切') && js.includes("t.includes('三视图')"), 'S17c portrait framing guard present (suffix on sent prompt only; verbatim sent as-is)');
  ok(js.includes('portraitPrompt(styledText)') && js.includes('portraitPrompt(styledPrompt)') && js.includes('portraitPrompt(withStyle('), 'S17d guard wired into detail 智能生成 / card 再次生成 / three-view portrait chain (V22: via the styled prompt)');
  ok(js.includes('const PLAYLET_SEED_VERSION=4') && js.includes('const TPL_SEED_VERSION=3'), 'S17e seed versions bumped (samples v4, template v3)');
  ok(js.includes('禁止三视图/多视角表述'), 'S17f LLM extraction prompt instructs portrait-form character descriptions');
}

// S18: V16 — one-click download of every REAL asset image in the project
{
  ok(js.includes('function downloadAllAssetImages') && js.includes('function collectAssetImages') && js.includes('function isRealImageSrc') && js.includes('function sanitizeDlName'), 'S18a V16 download functions defined (collect / real-image test / sanitize)');
  ok(js.includes('onclick="downloadAllAssetImages()"') && js.includes('下载全部资产图片'), 'S18b step-2 control row carries the 下载全部资产图片 button next to 导出全部资产');
  ok(js.includes('暂无已生成的图片可下载'), 'S18c zero-image project shows the empty notice');
  ok(js.includes("'_'+sanitizeDlName(l.name)+'.png'") && js.includes("'_三视图.png'"), 'S18d filename pattern {资产名}_{形象名}.png + {资产名}_{形象名}_三视图.png');
  ok(js.includes('正在下载 ') && js.includes('state.lastAssetImgDl') && js.includes("a.target='_blank'"), 'S18e live progress label, summary state, and new-tab fallback wired');
}

// S19: V17 — episode generation is wired to the project's asset-library images
{
  ok(js.includes('function resolveShotRefs') && js.includes('function parseRefLabel') && js.includes('function findPlayletAsset'), 'S19a V17 ref resolver defined (refs -> project asset library looks)');
  ok(js.includes('opts.refImages=use.map(x=>x.src)'), 'S19b keyframe generation passes referenced asset images as refImages');
  ok(js.includes("opts.firstFrame=sg.src") && js.includes("note='首帧：本片段关键帧'"), 'S19c video uses the segment keyframe as first_frame when it is a public URL');
  ok(js.includes('opts.images=httpRefs.map(x=>x.src)'), 'S19d video falls back to reference mode with http asset images');
  ok(js.includes('本地图片无法作视频参考，已按文字生成'), 'S19e data-URI-only references honestly fall back to text mode with a label');
  ok(js.includes('参考资产尚未生成形象，已按文字生成'), 'S19f un-generated referenced assets produce the honest text-only label');
  ok(js.includes('sg.kfNote=note') && js.includes('sg.videoNote=note') && js.includes('sg.kfHist.push(kfEntry)') && js.includes('sg.videoHist.push(vEntry)') && js.includes('note,time:new Date().toLocaleTimeString()'), 'S19g reference notes recorded on the segment + history entries (V18: append-only entries carry note + timestamp)');
  ok(js.includes("genSegmentCore(p,ep,sh,sg,kind,ctrl)") && js.includes("genSegmentCore(p,ep,t.sh,t.sg,kind,ctrl)"), 'S19h single + batch segment generation share the wired core (project passed in)');
  ok(js.includes('ref-has') && js.includes('ref-none') && js.includes('该资产尚未生成形象，生成时将按文字处理'), 'S19i @chips visually distinguish assets with/without generated images');
}

// S20: V18 — one current keyframe/video + append-only history with re-selection
{
  ok(js.includes('function normalizeSegMedia') && js.includes('sg.kfSel') && js.includes('sg.videoSel'), 'S20a V18 selection model defined (kfSel/videoSel + legacy normalization)');
  ok(js.includes('function segSelectKf') && js.includes('function segSelectVideo') && js.includes('function segDelKf') && js.includes('function segDelVideo'), 'S20b history entries can be re-selected as current and deleted explicitly (image + video)');
  ok(js.includes("sg.kf==='已生成'?'重新生成关键帧':'生成关键帧'") && js.includes("sg.video==='已生成'?'重新生成片段视频':'生成片段视频'"), 'S20c segment buttons switch to 重新生成关键帧/片段视频 once a result exists (V22.19.2 labels, distinct from per-shot buttons)');
  ok(js.includes('hi===sg.kfSel') && js.includes('hi===sg.videoSel'), 'S20d history strip excludes the current entry (no more duplicated newest image)');
  ok(js.includes('seg-cur') && js.includes('点击可设为当前') && js.includes('segSelectKf(${si},${gi},${hi})') && js.includes('segSelectVideo(${si},${gi},${hi})'), 'S20e current slot is marked and history thumbs are click-to-select');
  ok(js.includes('sg.kfSel=sg.kfHist.length-1') && js.includes('sg.videoSel=sg.videoHist.length-1'), 'S20f every generation appends and selects the newest entry (never overwrites)');
}

// S21: V19 — reference anchoring for episode generation
{
  ok(js.includes('function anchorImagePrompt') && js.includes('function anchorVideoPrompt') && js.includes('【参考图说明】') && js.includes('不得更换人物形象'), 'S21a sent prompts open with a 【参考图说明】 mapping paragraph + consistency instruction');
  ok(js.includes('function orderRefsByKind') && js.includes("'角色':0") && js.includes("'场景':1") && js.includes("'道具':2"), 'S21b references are ordered 角色 → 场景 → 道具 before sending');
  ok(js.includes('function stripAtRefs') && js.includes('sendPrompt=anchorImagePrompt(styledPrompt,use)') && js.includes('sendPrompt=anchorVideoPrompt(styledPrompt,httpRefs)'), 'S21c @chips are stripped to plain names (images) / mapped to <Picture N> (video reference mode) in the SENT draft only (V22: draft is the styled prompt)');
  ok(js.includes('function cappedRefNote') && js.includes('因上限未传入'), 'S21d assets squeezed out by the 5-image cap are named in the note');
  ok(js.includes('const kfRefs=[]') && js.includes('kfRefs.push({name:x.name,src:await compressImageForStore(x.src,{maxDim:256,budget:IMG_STORE_THUMB_BUDGET_CHARS})})') && js.includes('refs:kfRefs') && js.includes('function segRefsRowHtml') && js.includes('本次参考图'), 'S21e history entries keep the references actually sent and the zone renders their thumbnails (V22.10: recorded reference images are stored as bounded thumbnails)');
  ok(js.includes('function isLegacyEntry') && js.includes('早期生成 · 未用参考图'), 'S21f pre-V17 entries (no note on file) are tagged 早期生成 · 未用参考图');
}

// S22: V20 — segment in-flight feedback (bar in-zone + button lock) and idiom-safe character descriptions
{
  ok(js.includes('const segBusy=new Set()') && js.includes('if(segBusy.has(busyKey))return'), 'S22a single-segment generation has an in-flight guard — duplicate clicks return immediately');
  ok(js.includes("sg.status='正在生成';sg.genKind=kind;") && js.indexOf("sg.status='正在生成';sg.genKind=kind;") < js.indexOf("startGenProgress('seg-'+si+'-'+gi+'-'+kind)"), 'S22b genSegmentUI marks the segment busy BEFORE rendering/starting progress, so the in-zone bar exists when painted');
  ok(js.includes("sg.genKind==='image'?' disabled':''") && js.includes("sg.genKind==='video'?' disabled':''"), 'S22c the generating zone renders its 生成/重新生成 button disabled (image + video)');
  ok(js.includes('function expandIdioms') && js.includes("['豹头环眼','头颅宽大、双目圆睁、满脸络腮胡须']") && js.includes("['丹凤眼','细长上挑的眼睛']") && js.includes("['卧蚕眉','粗浓平直的眉毛']") && js.includes("['虎背熊腰','肩背宽厚、腰身粗壮']"), 'S22d idiom-expansion map covers the literal-trap idioms');
  ok(js.includes('stripTrail(expandIdioms(desc))'), 'S22e the map is applied inside composeCharPrompt (composed text only)');
  ok(!js.includes('性情急躁，豹头环眼') && js.includes('满脸浓密络腮胡须') && js.includes('const TPL_SEED_VERSION=3'), 'S22f template 张飞 seed rewritten in concrete features; template seed v3 refreshes browsers');
}

// S23: V22 — style-library thumbnails + style-driven generation wiring
{
  for (const s of ['function projectStyleText','function styleDirective','function withStyle','function demoStyleSuffix','function styleThumb'])
    ok(js.includes(s), 'S23a V22 function defined: ' + s);
  ok(js.includes('整体视觉风格：') && js.includes('customStyles().includes(s)'), 'S23b named styles append ，整体视觉风格：{name}; saved custom styles append their text verbatim');
  ok(js.includes('const styledPrompt=withStyle(prompt,p)') && js.includes('anchorImagePrompt(styledPrompt,use)') && js.includes('anchorVideoPrompt(styledPrompt,httpRefs)'), 'S23c keyframe + video send-drafts are built from the styled prompt');
  ok(js.includes('portraitPrompt(styledPrompt)') && js.includes('portraitPrompt(withStyle(') && js.includes('threeViewPrompt(a,look,p,dual)'), 'S23d asset regen, asset-detail generation and three-view all pass through withStyle (V22.3: sheet prompt signature carries the template flag)');
  ok(js.includes('assets/styles/') && js.includes('onerror="this.style.display=\'none\'"'), 'S23e style cards render a thumbnail image with the gradient as fallback');
  const cssSrc23 = fs.readFileSync(path.join(dir, 'style.css'), 'utf8');
  ok(cssSrc23.includes('.pl-style .cover img'), 'S23f style thumbnail img fills its cover tile');
}

// S24: V22.3 — fixed three-view template control (single spec constant +
// neutral mannequin template image; V22.2 sibling anchoring removed)
{
  ok(js.includes('const THREE_VIEW_SPEC={'), 'S24a the sheet layout lives in ONE canonical spec constant');
  ok(js.includes("panels:['正面全身站立','侧面全身站立','背面全身站立']"), 'S24b spec fixes the model-drawn panel order: 正面 → 侧面 → 背面 (3 panels; the close-up is composed, not drawn)');
  for (const s of ['恰好三个全身分格', '三个分格等高、脚底对齐在同一水平线上', '不得出现任何文字、标签或标注', '不得出现面部特写或半身像分格', '不得多于或少于三个分格', '不得出现动物、坐骑或场景景物'])
    ok(js.includes(s), 'S24c spec layout/negative marker present: ' + s);
  ok(js.includes('第2张参考图只是一个无脸的灰色人体模型版式模板') && js.includes('人物的面部只能来自第1张参考图') && js.includes('绝对不要画成第2张参考图中的灰色模型'), 'S24d dual-reference role assignment: image 2 is the faceless mannequin template, layout-only');
  ok(js.includes('只决定长相与服装，不得改变上述版式'), 'S24e the appearance description is confined to a single fenced slot');
  ok(js.includes('function loadThreeViewTemplate') && js.includes('版式参考：固定模板') && js.includes('未用版式模板'), 'S24f fixed-template loader + honest success/fallback history notes present');
  ok(js.includes('const sheetRefs=useTemplate?[refSrc,templateUri]:(hasPortrait?[refSrc]:[])') && js.includes('refImages:sheetRefs'), 'S24g sheet request sends image[] = [portrait, template] in that order (portrait-only fallback)');
  ok(!js.includes('依次排列同一角色的四个视角'), 'S24h the old free-form sheet sentence is gone (no second layout source)');
  ok(!js.includes('threeViewAnchor'), 'S24i REGRESSION GUARD （刘备-face failure): sibling-sheet anchoring is gone — no character sheet can be sent as another character\'s reference');
  ok(js.includes("sources=['assets/threeview-template.jpg','https://dingsheng8986.github.io/pavo-clone/assets/threeview-template.jpg']"), 'S24j template loads from the page-relative file first, the GitHub Pages copy second');
  ok(js.includes("{genOpts.ratio='9:16';genOpts.wantB64=true}") && js.includes("{ratio:'9:16',wantB64:true}"), 'S24k character base-portrait requests carry an explicit 9:16 ratio (V22.6: the ratio lines now share their character branches with wantB64)');
  const cssSrc24 = fs.readFileSync(path.join(dir, 'style.css'), 'utf8');
  ok(cssSrc24.includes('.plad-tile>img{width:100%;height:auto;max-height:560px;object-fit:contain'), 'S24l main portrait tile displays the FULL image (contain, capped height) instead of cover-cropping it');
  // V22.4: deterministic close-up composition
  ok(js.includes('function threeViewComposeGeom') && js.includes('function composeThreeViewSheet') && js.includes('function loadSheetImage'), 'S24m V22.4 composition helpers exist (pure geometry + canvas composer + image loader)');
  ok(js.includes('pw*0.56') && js.includes('ph*0.34'), 'S24n bust crop proportions are fixed in the geometry helper (centered 56% width, top 34% height)');
  ok(js.includes("look.tvStripSrc=isHttpUrl(r.url)?r.url:''") && js.includes('comp=await composeThreeViewSheet(refSrc,stripStored)') && js.includes('look.threeViewSrc=await compressImageForStore(composed,{maxDim:1280})') && js.includes('look.tvFallback=false') && js.includes('look.tvFallback=true'), 'S24o V22.10: the strip is compressed before composition/storage and tvStripSrc keeps it ONLY as an http(s) URL (no data-URI duplicate); the composed sheet is compressed before storing; outcome still recorded on tvFallback');
  ok(js.includes('三视图（特写拼合失败，仅三格）'), 'S24p composition-failure fallback note present (raw strip stored, honestly labeled)');
  ok(js.includes('正面照背景中出现的动物、坐骑、道具或景物一律不得画入画面') && js.includes('第1张参考图背景中出现的动物、坐骑、道具或景物一律不得画入画面'), 'S24q horse-class negative in BOTH role texts: portrait-background animals/mounts/props never enter the sheet');
  ok(!js.includes('恰好四个分格'), 'S24r the 4-panel model request is gone — the model is never asked for a close-up panel again');
}

// S25: V22.5 — three-view composition fixed for real cross-origin images
// (strip requests base64 on Agnes-shaped configs; loader chain for the
// portrait; tvFallback flag; DOM display guarantee for fallback sheets)
{
  ok(js.includes('function isAgnesImageCfg') && js.includes('!!opts.wantB64&&isAgnesImageCfg(c,model)') && js.includes('wantB64:true'), 'S25a base64 output is requested only for Agnes-shaped image configs, and the strip call opts in');
  ok(js.includes('b.return_base64=true') && js.includes("b.extra_body={response_format:'b64_json'}") && js.includes('(wantB64&&!b64Dropped&&b64Url)?b64Url'), 'S25b the Agnes b64 fields ride the request body and a returned b64_json wins over the CDN URL');
  ok(js.includes('function loadSheetImageOnce') && js.includes("fetch(src,{mode:'cors'})") && js.includes('URL.createObjectURL(blob)') && js.includes('loadSheetImageOnce(src,true)'), 'S25c composition loader chain: data/blob direct -> fetch(cors) blob -> crossOrigin anonymous img');
  ok(js.includes('tvFallback:false') && js.includes('if(l.tvFallback===undefined)l.tvFallback=false') && js.includes('function sheetIsFallback') && js.includes('look.threeViewSrc===look.tvStripSrc'), 'S25d fallback is tracked on the look (flag + legacy strip-equality derivation)');
  ok(js.includes('function threeViewTileHtml') && js.includes('tvSrc?threeViewTileHtml(look):') && js.includes('plad-sheetfb') && js.includes('tv-p1'), 'S25e asset-detail sheet tile routes through the display-guarantee renderer');
  const cssSrc25 = fs.readFileSync(path.join(dir, 'style.css'), 'utf8');
  ok(cssSrc25.includes('.plad-sheetfb') && cssSrc25.includes('.plad-sheetfb .tv-p1>img') && cssSrc25.includes('width:178.6%') && cssSrc25.includes('aspect-ratio:.926'), 'S25f composite CSS: portrait crop frame reproduces the composed bust crop (1/0.56 scale, panel aspect .926)');
}

// S26: V22.6 — character portraits stored as base64 so three-view sheets
// compose fully (the V22.5 gap: the strip was a Data URI but the portrait
// was still a no-CORS CDN URL, so composition still fell back at file level)
{
  ok(js.includes("genOpts.wantB64=true") && js.includes("{ratio:'9:16',wantB64:true}") && js.includes("genMedia('image',mainPrompt,{ratio:'9:16',wantB64:true})"), 'S26a all three character-portrait paths request base64 (asset-library regen, asset-detail 智能生成， three-view auto-chain)');
  ok(js.includes('httpUrl:d.url||') && js.includes("b64:!!r.b64,httpUrl:r.httpUrl||''"), 'S26b callReal returns the HTTP URL alongside the result and genMedia passes b64 + httpUrl through (quota fallback needs the URL)');
  ok(js.includes('function storePortraitSrc') && js.includes('PORTRAIT_STORE_BUDGET_CHARS=2000000') && js.includes('function portraitStoreFits') && js.includes("store='url-budget'"), 'S26c portrait store helper: budget-guarded, falls back to the HTTP URL with portraitB64=false when a Data URI does not fit (V22.7: the decision is recorded as portraitStore=url-budget)');
  ok(js.includes("catch(e){return false}") && js.includes('localStorage.setItem(k,JSON.stringify(v))'), 'S26d LS.set swallows quota errors (a generation never fails on storage)');
  ok(js.includes('portraitB64:false') && js.includes('if(l.portraitB64===undefined)l.portraitB64=false'), 'S26e fresh looks carry portraitB64=false; legacy looks backfill it on load');
  ok(js.includes("if(ASSET_KIND_KEY[kind]==='characters'){genOpts.ratio='9:16';genOpts.wantB64=true}") && js.includes("...(c.d.type==='characters'?{ratio:'9:16',wantB64:true}:{})"), 'S26f base64 portrait requests stay character-scoped (scenes/props keep the plain URL flow)');
}

// S27: V22.7 — three-view composition diagnostics (the live V22.6 failure
// was unattributable: provider response shape, retry-ladder b64 drop,
// portrait store decision and the failing composition leg are now all
// recorded, and the note names the leg)
{
  ok(js.includes("b.response_format='b64_json'") && js.includes('respShape') && js.includes('diag={b64Req:wantB64,b64Dropped,respShape'), 'S27a the b64 request also carries the OpenAI-standard top-level response_format, and callReal returns a diag {b64Req, b64Dropped, respShape}');
  ok(js.includes('diag:r.diag||null'), 'S27b genMedia passes the provider diag through to generation callers');
  ok(js.includes('function sheetSrcKind') && js.includes("return{sheet:out,reason:'',portraitKind,stripKind}") && js.includes("'portrait-url'") && js.includes("'strip-url'") && js.includes("'canvas-export'"), 'S27c composeThreeViewSheet returns a structured {sheet, reason, portraitKind, stripKind} with per-leg failure tokens');
  ok(js.includes('look.tvDiag={portrait:comp.portraitKind,strip:comp.stripKind,reason:failReason'), 'S27d the three-view generation records look.tvDiag (input kinds, failing leg, response shapes, store decision)');
  ok(js.includes('拼合失败：') && js.includes('function tvFailClause') && js.includes('接口返回的是图片链接，浏览器无法合并外站图片'), 'S27e the fallback note names the failing leg and, for provider-link legs, states plainly that the download is the 3-panel strip because the links cannot be merged in-browser');
  ok(js.includes("failReason==='portrait-url'&&look.portraitStore==='url-budget'") && js.includes("failReason='storage-quota'"), 'S27f a portrait that arrived as data but was stored as a URL by the storage budget is reported as storage-quota, not portrait-url');
  ok(js.includes('look.portraitDiag={req:') && js.includes("store='url-response'") && js.includes('portraitDiag:null,tvDiag:null'), 'S27g storePortraitSrc records look.portraitDiag {req, dropped, resp, store}; fresh looks carry null diag slots');
  ok(js.includes('storePortraitSrc(look,pUrl,r.httpUrl,Object.assign({},r.diag||{},{compressed:pUrl!==r.url}))') && js.includes('storePortraitSrc(look,pmUrl,rm.httpUrl,Object.assign({},rm.diag||{},{compressed:pmUrl!==rm.url}))'), 'S27h all portrait store call sites pass the generation diag (V22.10: extended with the compression flag; the stored value is the compressed portrait)');
}

// S28: V22.8 — the old-format note investigation (H1 vs H2) + build stamp.
// The fallback note must have exactly ONE emitter and it must always carry
// the reason clause; the API page must show the executing build.
{
  const noteLines = js.split('\n').filter(l => l.includes('特写拼合失败') && !l.trimStart().startsWith('//'));
  ok(noteLines.length === 1 && noteLines[0].includes("拼合失败：'+failReason+tvFailClause(failReason)"), 'S28a exactly ONE code line emits the three-view fallback note, and it unconditionally appends 拼合失败：<reason> + the honest clause — the old format (ending at 仅三格）) has no emitter', noteLines.join(' | '));
  const mBuild = js.match(/const APP_BUILD='(V\d+\.\d+(?:\.\d+)?)'/);
  ok(!!mBuild && js.includes("$('#build-stamp')") && js.includes("'版本 '+APP_BUILD"), 'S28b app.js carries an APP_BUILD constant and renderApi() stamps it into #build-stamp', mBuild && mBuild[1]);
  ok(html.includes('id="build-stamp"'), 'S28c the API配置 page contains the #build-stamp element (filled by renderApi from APP_BUILD)');
  const qaDoc = fs.readFileSync(path.join(dir, 'QA.md'), 'utf8');
  ok(!!mBuild && qaDoc.includes('## ' + mBuild[1] + ' '), 'S28d the APP_BUILD stamp matches the latest version documented in QA.md', mBuild && mBuild[1]);
}

// S29: V22.9 — the stale-caption root cause (a generation's writes lived
// on a throwaway localStorage re-parse and the only bridge to the next
// render, LS.set, failed silently on quota) + the self-diagnosing
// caption. The store is memoized, persist reports failure, and the
// caption area renders the stored note + a diag line + generation time.
{
  ok(js.includes('let _playletsMemo=null') && js.includes('let _tplMemo=null') && js.includes('function persistTemplatePlaylet'), 'S29a playlets() and templatePlaylet() are memoized against the raw stored string (one canonical in-memory object; renders and generations share it)');
  ok(js.includes('function persistPlaylet(p){if(!p)return true;if(p.seedTpl)return persistTemplatePlaylet(p);') && js.includes('return savePlaylets(l)'), 'S29b persistPlaylet RETURNS whether the write landed (seedTpl via persistTemplatePlaylet, user projects via savePlaylets)');
  ok(js.includes('const tvPersisted=persistPlaylet(p)') && js.includes('look.tvDiag.persistFailed=true'), 'S29c a failed three-view persist is flagged on look.tvDiag.persistFailed instead of silently reverting the caption');
  ok(js.includes('function tvDiagLineHtml') && js.includes('拼合诊断：') && js.includes('无诊断记录（旧版本生成') && js.includes('${tvDiagLineHtml(look)}'), 'S29d the caption area renders a compact diag line from look.tvDiag (and labels pre-diag notes as legacy generations); no renderer synthesizes a replacement caption');
  ok(js.includes("tvTime:''") && js.includes('look.tvTime=fmtDateTime(new Date())') && js.includes('生成时间 '), 'S29e looks carry tvTime; genPlayletThreeView stamps it on completion and the diag line shows it');
  const capLines = js.split('\n').filter(l => l.includes('look.tvNote') && l.includes('<span'));
  ok(capLines.length === 1 && capLines[0].includes('${esc(look.tvNote)}'), 'S29f the sheet caption is rendered from look.tvNote in exactly one place (verbatim, no recomposition)', capLines.join(' | '));
}

// S30: V22.10 — storage economics. The live V22.9 diag line proved the
// pipeline works but storage does not: the raw b64 portrait exceeded
// the 2M-char store budget ('data-oversize') and accumulated data-URI
// bulk (incl. the raw strip duplicated next to every composed sheet)
// pushed the store past quota so persists failed. The fix: compress
// before storing, drop data-URI strip duplicates, and compact stored
// data (on load when large, and whenever a persist fails).
{
  ok(js.includes('const IMG_STORE_BUDGET_CHARS=600000') && js.includes('const IMG_STORE_THUMB_BUDGET_CHARS=80000') && js.includes('async function compressImageForStore') && js.includes('function encodeCanvasJpeg'), 'S30a bounded image storage: per-image budget 600K chars (thumbs 80K) + a canvas JPEG re-encode helper');
  ok(js.includes('if(Math.max(w,h)<=maxDim&&src.length<=budget)return src') && js.includes('scale*=0.7'), 'S30b compression is a no-op for already-bounded images (idempotency anchor) and escalates (smaller + lower quality) while above budget');
  ok(js.includes("const dataStore=(diag&&diag.compressed)?'data-compressed':'data'") && js.includes("compressed:!!(diag&&diag.compressed)"), 'S30c the portrait store records compression honestly (store=data-compressed, portraitDiag.compressed)');
  ok(js.includes('await compressImageForStore(r.url,{maxDim:1024})') && js.includes('await compressImageForStore(rm.url,{maxDim:1024})') && js.includes('await compressImageForStore(r.url,{maxDim:1280})') && js.includes('const stripStored=await compressImageForStore(r.url,{maxDim:1280})') && js.includes("const kfSrc=await compressImageForStore(r.url||'',{maxDim:1280})"), 'S30d every playlet image store path compresses first: portraits 1024px, scenes/props/strips/sheets/keyframes 1280px');
  ok(js.includes('async function compactPlayletProject') && js.includes('async function compactPlayletStorage') && js.includes('function schedulePlayletCompaction') && js.includes('function maybeCompactPlayletStorage'), 'S30e compaction pass exists (per-project + whole-store + scheduler + load gate)');
  ok(js.includes('if(!ok)schedulePlayletCompaction()'), 'S30f a failed persist (playlets or template) schedules a compaction pass');
  ok(js.includes('maybeCompactPlayletStorage();') && js.includes('estimateStoredChars()>IMG_STORE_COMPACT_THRESHOLD_CHARS'), 'S30g load-time compaction runs from init when the stored playlet data is large');
  ok(js.includes("if(look.threeViewSrc){setF(look,'tvStripSrc','')}") && js.includes("setF(look,'threeViewSrc',cs)"), 'S30h compaction drops data-URI strip duplicates but MOVES a lone strip into the sheet slot (a current image is never deleted)');
}

// S31: V22.11 — per-type generation LOGIC. Three live defects, one class:
// the send-time prompt did not enforce the asset type's framing rules.
// (1) Three-view strips came back as FAR SHOTS (spec fixed panel order
// and content but never scale). (2) A 摩托车 prop image carried a scene
// background. (3) A 白马 prop image included a PERSON — stored prop
// descriptions carry scene/person clauses in their bodies that the
// composed object-only headline could not outvote, and props had no
// send-time guard at all (characters have portraitPrompt since V15).
{
  ok(js.includes('人物高度不低于分格高度的90%') && js.includes('头顶接近分格上边缘') && js.includes('脚底落在分格下边缘') && js.includes('不得使用远景构图') && js.includes('不得出现大面积空白留白'), 'S31a THREE_VIEW_SPEC fixes framing: figure fills >=90% of panel height, head at top edge, feet at bottom edge, far-shot / large-blank negatives');
  ok(js.includes('function propPrompt') && js.includes('只呈现道具本体') && js.includes('不得出现任何人物、人形、骑手或驾驶者') && js.includes('道具主体居中并尽量占满画面') && js.includes("t.includes('只呈现道具本体')"), 'S31b prop object-only guard exists (closing highest-priority clause; no people/rider/driver; subject centered and filling the frame; marker prevents double-append)');
  ok(js.includes("ASSET_KIND_KEY[kind]==='props'?propPrompt(styledPrompt)") && js.includes("c.d.type==='props'?propPrompt(styledText)"), 'S31c prop guard wired into BOTH send paths: regenAssetCore (library regen + batch) and genPlayletAssetImage (asset-detail 智能生成）');
  ok(js.includes('function sanitizePropCtx') && js.includes('const PROP_CTX_DROP=') && js.includes('道具本体描述（只写道具本身的材质、颜色、结构与细节；禁止出现人物、骑手、驾驶者，禁止场景与环境描写）') && js.includes("kind==='props'&&PROP_CTX_DROP.test(raw)"), 'S31d composition is object-only too: prop ctx clauses with person/scene markers are dropped, the LLM extraction prompt asks for object-only prop descs, and a marker-carrying LLM prop desc is rejected in favour of the composed one');
  ok(js.includes("composePropPrompt('白马','一匹通体雪白的骏马，毛色光亮，体态健美，神骏非凡')") && js.includes("composePropPrompt('摩托','一辆现代摩托车，车身线条流畅，黑色与金属银配色，质感硬朗')") && !js.includes('神骏非凡，由南宫英雄牵着出场') && !js.includes('停在草庐门前，与古风环境形成强烈的反差萌'), 'S31e template seed prop ctxs are object-only (the two live defects\' source text is gone; TPL_SEED_VERSION deliberately NOT bumped — stored user data is covered by the send-time guard instead)');
}

// S32: V22.12 — fidelity calibration against the measured original
// (screenshot measurements at 1534x911, +/-10-20px, plus a same-window form
// comparison). Values only: geometry/form, no functional changes. (The
// accent/nav-width/banner-geometry items flagged in this round were closed
// in V22.14 under the cloner discipline — see S34 and QA.md V22.14.)
{
  const css32 = fs.readFileSync(path.join(dir, 'style.css'), 'utf8');
  ok(css32.includes('nav.side{position:fixed;left:0;top:0;bottom:0;width:80px') && css32.includes('border-right:1px solid var(--border)') && css32.includes('main{flex:1;margin-left:80px'), 'S32a F1 left nav is a FLUSH full-height bar at the DOM-truth declared width 80px (V22.14 supersedes the V22.12 56px form fix: original ASIDE declares 80px, rendering 70px at <=1535px via the 0.875 zoom — the rendered width is pinned in S34b; was originally a floating rounded capsule, 64px wide at left:14px, vertically centered); main content offset follows the bar');
  ok(css32.includes('--fs-hero:30px') && css32.includes('h1.hero{font-size:var(--fs-hero);font-weight:500;letter-spacing:normal') && css32.includes('@media(max-width:1535px){h1.hero{font-size:26.25px}}'), 'S32b N1 home hero H1 matches the LOGGED-IN original rendered size (V22.13.1 supersedes the V22.13 logged-out DOM value): live pixel-width evidence in the user window (1534px) measured the original title at ~255px for 10 full-width chars (~25.5px effective) vs the clone at ~290px under the logged-out-derived 31.5px; declared 30px/500 with letter-spacing normal, rendering 26.25px at <=1535px viewport via the media query (30 x 0.875, mirroring the original app-wide 0.875 zoom structure; logged-out DOM truth 36px declared / 31.5px rendered is recorded in QA.md and stays superseded for the logged-in view; general h1 token --fs-2xl stays 27px)');
  ok(html.includes('id="home-controls"') && !html.includes('<div class="row between">\n      <label style="margin:0"><input type="file" id="ref-file"') && css32.includes('#view-home .promptbox{max-width:1000px}') && css32.includes('#home-controls{flex-wrap:nowrap}') && css32.includes('#free-params{flex-wrap:nowrap;gap:6px}') && css32.includes('#free-params button>span{display:inline-block;max-width:128px;overflow:hidden;text-overflow:ellipsis'), 'S32c F3 home composer has ONE control row that cannot wrap (V22.13: box widened to the measured ~1000px, #home-controls/#free-params are nowrap with compact buttons and ellipsis-shrinking model-name spans/selects; the old separate upload/send row is gone)');
  ok(!js.includes('BANNER3_ROTATE') && !js.includes('startBannerLoop') && html.includes('id="banner-3-title">品牌视觉识别设计<'), 'S32d F4 hero banner cards are fixed content: the third card title rotation loop is removed (promo bar carousel untouched)');
  ok(css32.includes('.chat-layout{display:grid;grid-template-columns:240px 1fr') && css32.includes('.chat-side{background:transparent;border:none'), 'S32e F2 chat sidebar is 240px and FLAT (transparent background, no border/radius/shadow — blended with the page, was a floating rounded panel at 260px)');
  ok(css32.includes('.cp-thumb{flex:0 0 32px;width:32px;height:32px') && css32.includes('.cp-title{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}') && js.includes('<img class="cp-thumb"') && js.includes('class="cp-title">'), 'S32f F2 chat project rows are flat list rows: 32px thumb + one-line truncated title, no card chrome, no second meta line');
  ok(html.includes('class="chat-link-row" onclick="openInfoModal(\'使用入门\')"') && css32.includes('.chat-link-row{display:flex;align-items:center;width:100%;text-align:left;background:transparent;border:none'), 'S32g F2 the sidebar bottom 使用入门/创作建议 entries are flat rows like the project rows (were bordered buttons)');
  ok(css32.includes('.editor-layout{height:100%;display:grid;grid-template-columns:205px minmax(0,1fr) 44px') && css32.includes('.editor-layout.agent-open{grid-template-columns:205px minmax(0,1fr) 435px'), 'S32h N2 canvas editor columns: left panel 205px; Agent is a slim 44px collapsed rail and 435px when expanded (V22.17 supersedes the permanent 435px third column that turned the collapsed Agent button into a giant green bar)');
  ok(css32.includes('.editor-bottombar{display:flex;gap:4px;justify-content:center;align-items:center;width:fit-content') && css32.includes('.editor-bottombar button{min-height:30px;height:30px'), 'S32i N2 canvas editor bottom toolbar is a compact centered pill with ~30px-tall buttons (all tools kept)');
  ok(css32.includes('#skill-grid{grid-template-columns:repeat(auto-fill,minmax(277px,1fr));gap:17.5px}') && !css32.includes('max-width:1162px'), 'S32j N3 skills grid auto-fills at the calibrated 277px card width, gap 17.5px (V22.16 user-ordered full-width tiling supersedes the V22.13 capped 1162px/4-column container: wider windows gain columns instead of side margins; recorded deviation — the original caps its container at 1328px declared)');
  ok(css32.includes('.pl-grid{grid-template-columns:repeat(auto-fill,minmax(306px,1fr));gap:14px}') && !css32.includes('max-width:1265px') && js.includes("'height:156px;position:relative','pl-epcard'"), 'S32k N4 playlet list is LANDSCAPE cards in a 4-fluid-column grid (V22.13 DOM verdict on the real /playlet/list: card 305.8px wide, cover 16:9 at 156px, gap 14px, container 1265px — supersedes the 288px fixed-column estimate; the portrait-poster claim is refuted; V22.16 auto-fill tiling supersedes the capped container, card min stays the calibrated 306px)');
  ok(css32.includes('#visual-groups .grid,#subject-grid,#published-list{grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px}') && css32.includes('aspect-ratio:4/3') && !css32.includes('minmax(102px,1fr)') && !js.includes('height:85px'), 'S32l N5 visuals asset grids are image-forward 220px-min cards with 4:3 covers (V22.19 user-ordered enlargement supersedes the dense 102x85 calibrated thumbs; recorded deviation)');
  ok(css32.includes('#view-chat .promptbox{padding:10px 16px}') && css32.includes('#chat-prompt{height:40px;min-height:40px}'), 'S32m N6 chat composer box tightened toward the measured ~130px (padding 10/16, textarea fixed height 40px, was min-height 70px rendering ~52px; measured box ~141px at 1440x900 incl. the demo-mode note line the original does not have)');
}

// S33: V22.13 — calibration round 2 (DOM-measured ground truth). The chat
// sidebar width itself needed no code change: DOM measurement of the clone
// shows exactly 240px at 1100/1280/1440/1534/1920 widths, with and without
// seeded projects (see QA.md V22.13) — the ~400px live eyeball could not be
// reproduced. The one real sidebar change is the new-work button's form.
{
  ok(html.includes('class="chat-link-row" onclick="newChatWork()"') && !html.includes('class="accent" style="width:100%;margin:10px 0" onclick="newChatWork()"'), 'S33a V22.13 the chat sidebar +新作品 entry is a FLAT text row (chat-link-row, transparent, same form as 使用入门/创作建议 and the original sidebar), not a full-width accent-filled button');
}

// S34: V22.14 — the three flagged items closed under the cloner discipline
// (match the original's MEASURED values, no eyeballing): accent, nav width,
// banner geometry. Accent ground truth: Playwright getComputedStyle on the
// logged-out app.pavo-ai.cn home — the composer SEND button's background is
// rgb(0,239,179) = #00EFB3 and its label is rgb(50,52,49) = #323431 (dark
// text on the green, mirrored by --on-accent). Nav/banner values come from
// the V22.13 DOM truth table (declared base + 0.875 rendered at <=1535px).
// Banner HEIGHT: V22.14.1's eyeball-derived 175/155 was reverted in
// V22.14.2 — the DOM value governs (see S34c).
{
  const css34 = fs.readFileSync(path.join(dir, 'style.css'), 'utf8');
  ok(css34.includes('--accent:#00EFB3') && css34.includes('--on-accent:#323431') && !css34.includes('#6D7CFF') && !css34.includes('109,124,255') && !js.includes('124,140,255') && !js.includes('#7C8CFF'), 'S34a V22.14 accent is the original MEASURED green #00EFB3 with its measured dark on-accent #323431; no indigo accent literal survives in style.css or app.js (tokens, rgba tints, focus ring, 3D selection strokes all moved; CSS-art cover gradients g1-g8 are artwork, untouched)');
  ok(css34.includes('@media(max-width:1535px){nav.side{width:70px}main{margin-left:70px}.popmenu{left:78px}'), 'S34b V22.14 nav rendered width at <=1535px is 70px (declared 80px x 0.875, V22.13 DOM truth); main offset and the popmenu anchor follow the bar');
  ok(css34.includes('.banners{display:grid;grid-template-columns:427fr 427fr 560fr;gap:16px') && css34.includes('.banner{height:240px;border-radius:24px') && css34.includes('.banners{gap:14px}.banner{height:210px;border-radius:21px}'), 'S34c V22.14 hero banner geometry matches the DOM truth in full: columns proportional to [427,427,560], radius 24px, gap 16px, HEIGHT 240px declared; rendered 21px / 14px / 210px at <=1535px (0.875 zoom). Height history: V22.14.1 set 175/155 back-derived from ONE screenshot eyeball of the logged-in original (~140px); the focused re-check measured the SAME element at ~189px — two eyeballs contradicting by ~50px prove the screenshot channel is noise for this element, while the DOM height is a precise Playwright getBoundingClientRect (240 declared / 210 rendered). V22.14.2 restores 240/210 and marks V22.14.1 superseded; the DOM value governs (covers stay CSS art, titles unchanged)');
  ok(css34.includes('.cover-badge{position:absolute;top:8px;left:8px;background:var(--accent);color:var(--on-accent)') && html.includes('background:var(--accent);color:var(--on-accent)') && !js.includes('background:var(--accent);color:#fff') && !html.includes('background:var(--accent);color:#fff'), 'S34d V22.14 every solid-accent chip/badge pairs the green with the dark on-accent text (playlet 示例/样板 cover-badge in style.css (V22.15 moved the inline badge style into the class), 上传我的剧本 chip in index.html) — white on #00EFB3 would be ~1.5:1 and illegible');
}

// S35: V22.15 — image completion + full function test. Every audited
// image-bearing surface now renders a real self-generated image (4 new key
// visuals in assets/covers/ + the existing 61-image style pool); no original
// media is copied. Dead controls found by the browser walkthrough are wired.
{
  const css35 = fs.readFileSync(path.join(dir, 'style.css'), 'utf8');
  const covers = ['banner-drama.webp','banner-canvas.webp','banner-brand.webp','contest.webp'];
  ok(covers.every(f=>fs.existsSync(path.join(dir,'assets','covers',f))) && js.includes("const KEY_COVERS=") && html.includes('assets/covers/banner-drama.webp') && html.includes('assets/covers/contest.webp'), 'S35a V22.15 four new self-generated key visuals exist under assets/covers/ (drama/canvas/brand banners + contest) and are wired into index.html + KEY_COVERS; no baked-in text, no original media');
  ok(js.includes('const COVER_POOL=') && js.includes('function poolCover(seed)') && js.includes('function distinctCovers(items,preferred,seed,reserved)') && js.includes('function coverHtml(') && js.includes('const SKILL_COVERS=') && js.includes('const WORK_COVERS=') && js.includes('const FEATURE_COVERS=') && js.includes('const SUBJECT_COVERS=') && js.includes('const VISUAL_COVERS=') && js.includes('const PLAYLET_COVERS='), 'S35b V22.15 cover system: 61-image pool + semantic per-surface maps (skills/works/features/subjects/visuals/playlets) + deterministic poolCover + V22.15.1 distinctCovers collision-free surface allocation');
  ok(js.includes('coverHtml(cover||skillCover(s)') && js.includes('coverHtml(cover||workCover(w)') && js.includes('contestFeedCard') && js.includes("coverImg(workCover(w),w.title,'player-img')") && js.includes('emptyStateHtml('), 'S35c V22.15 skill cards, work cards, contest feed card, detail player and empty states render real images (not CSS gradients)');
  ok(js.includes('function rotateAgentSkills()') && js.includes('state.agentRecOffset=(state.agentRecOffset+4)%12') && js.includes('agent-rec-card') && js.includes('coverImg(covers[i],nm,\'agent-rec-img\')'), 'S35d V22.15 Agent recommended skills are image cards and 换一批 really rotates through 12 recommendations in batches of 4');
  ok(js.includes('const r=new FileReader();r.onload=async()=>finish(await compressImageForStore(r.result,{maxDim:1600,budget:900000}))') && js.includes('asset-picker-thumb') && js.includes('distinctCovers(items,a=>a.cover||a.src') && js.includes('coverImg(covers[i],a.name'), 'S35e V22.15 canvas editor upload reads the image into the node (FileReader), asset picker shows thumbnails and carries the asset image into the node');
  ok(js.includes('function set3DGalleryTab(') && js.includes('function addGalleryToScene(') && js.includes('function addRoleToScene(') && html.includes('id="d3-gallery-panel"') && html.includes('id="d3-roles"'), 'S35f V22.15 3D editor gallery/3D-assets tabs and role tab are wired (thumbnail cards add objects/roles to the scene), no placeholder empty text');
  ok(js.includes('function previewPlayletVoice()') && js.includes('speechSynthesis') && !js.includes('Preview voice</button>')===false, 'S35g V22.15 playlet voice Preview is enabled and speaks via speechSynthesis (honest alert when unsupported)');
  ok(js.includes('function toggleEpListBatch()') && js.includes('function deleteSelectedEpisodes()') && js.includes('epListSelectAll()') && !js.includes('批量选择：原站同款入口，本版暂以逐集管理代替'), 'S35h V22.15 episode-list 批量选择 is real (toggle/select-all/delete-selected with confirm); the old disabled placeholder is gone');
  ok(js.includes("onclick=\"toggleFavWork(${w.id})\"") && js.includes("onclick=\"publishWork(${w.id})\"") && js.includes('onclick="copyPrompt()"') && js.includes("onclick=\"shareWork(${w.id})\""), 'S35i V22.15 detail page exposes favorite/publish/copy-prompt/share actions (found missing by the walkthrough; favorites empty-state already promised detail favorite)');
  ok(css35.includes('.cover-img,.banner-img,.player-img') && css35.includes('.empty-state{') && css35.includes('.agent-rec-grid{') && css35.includes('main{min-width:0}'), 'S35j V22.15 image-layer CSS: cover fill + shade legibility, empty-state/agent-card layouts, narrow-viewport main shrink (no clipped composer)');
}

// S36: V22.15.1 — duplicate sample covers. Evaluate the real cover maps +
// allocator from app.js (not a reimplementation) and assert uniqueness.
{
  const seg = js.slice(js.indexOf('const KEY_COVERS='), js.indexOf('function coverImg('));
  const api = new Function(seg + ';return {COVER_POOL,SKILL_COVERS,WORK_COVERS,FEATURE_COVERS,SUBJECT_COVERS,VISUAL_COVERS,PLAYLET_COVERS,distinctCovers};')();
  const uniq = a => new Set(a).size === a.length;
  const playlets = [...Object.keys(api.PLAYLET_COVERS), '香江风云', '重生九幽', '香江风云']
    .map((title, i) => ({ title, id: 1900000000001 + i }));
  const playletCovers = api.distinctCovers(playlets, p => api.PLAYLET_COVERS[p.title], p => 'playlet-' + p.title + '-' + p.id);
  ok(uniq(playletCovers), 'S36a V22.15.1 playlet surface covers are unique, including 香江风云 / 重生九幽 and a repeated preferred title (hash collision linear-probes to an unused pool image)', playletCovers.join(','));
  const stress = api.distinctCovers(Array.from({length: 61}, (_, i) => i), null, () => 'same-seed');
  const reserved = api.distinctCovers([{id:1},{id:2}], null, () => 'same-seed', [stress[0]]);
  const mapSets = [api.SKILL_COVERS, api.WORK_COVERS, api.FEATURE_COVERS, api.SUBJECT_COVERS, api.VISUAL_COVERS, api.PLAYLET_COVERS]
    .map(m => api.distinctCovers(Object.keys(m), k => m[k], k => 'seed-' + k));
  ok(api.COVER_POOL.length === 61 && uniq(stress) && !reserved.includes(stress[0]) && uniq(reserved) && mapSets.every(uniq)
    && js.includes('distinctCovers(samples,p=>PLAYLET_COVERS[p.title]')
    && js.includes('distinctCovers(list,p=>PLAYLET_COVERS[p.title]')
    && js.includes('distinctCovers(WORKS,x=>WORK_COVERS[x.id]')
    && js.includes('distinctCovers(list,s=>SKILL_COVERS[s.name]')
    && js.includes('distinctCovers(FEATURES,f=>FEATURE_COVERS[f.name]')
    && js.includes("distinctCovers(list,p=>(p.result&&p.result.type==='image'")
    && js.includes('distinctCovers(all,x=>SUBJECT_COVERS[x.name]'),
    'S36b V22.15.1 distinctCovers is wired into playlet/feed/skills/canvas/features/projects/subjects surfaces; 61 same-seed items still get 61 distinct covers and reserved covers are honoured');
}

// S37: V22.16 — SVG nav icon system + full-width tiling (user screenshot:
// makeshift emoji rail icons; content capped with dead side margins).
{
  const css37 = fs.readFileSync(path.join(dir, 'style.css'), 'utf8');
  const navBlock = html.slice(html.indexOf('<nav class="side">'), html.indexOf('</nav>'));
  const navSvg = (navBlock.match(/<svg class="ic"/g) || []).length;
  ok(navSvg >= 11 && html.includes('data-nav="home"') && html.includes('data-nav="3dbox"') && html.includes('class="api-btn"'),
    'S37a V22.16 left nav rail is a self-drawn inline SVG icon set (logo mark, home, skills, playlet, assets, canvas, 3D box, API plug, chat, settings, user fallback; 24x24 grid, 1.8 stroke, currentColor so the selected state inherits the accent); tooltips and handlers unchanged', 'nav svg count=' + navSvg);
  const emojiChrome = /[🏠🎬📽🗂🎞🧊💬⚙👤🔍🏆🎉🧠🖼🎥💎✨🔥💡📄🔒🗑✎★☆▶⏸●○⬆⬇↻☰✕]/u;
  ok(!emojiChrome.test(html) && !emojiChrome.test(js) && js.includes('const ICON_PATHS={') && js.includes('function icon(name,cls)'),
    'S37b V22.16 chrome emoji sweep complete: no emoji-as-icon remains in index.html/app.js (canvas/chat/editor toolbars, fav stars, player glyphs, status dots, headings all on the one SVG system; only typographic glyphs stay — ✦ credits mark, ✓ in text labels, ▾ carets, ←/＋/× in text)');
  ok(css37.includes('main{flex:1;margin-left:80px;padding:24px 28px}') && !css37.includes('max-width:1360px')
    && css37.includes('#skill-grid{grid-template-columns:repeat(auto-fill,minmax(277px,1fr));gap:17.5px}')
    && css37.includes('.pl-grid{grid-template-columns:repeat(auto-fill,minmax(306px,1fr));gap:14px}')
    && css37.includes('#view-chat .promptbox{max-width:1000px}') && !html.includes('style="max-width:820px">\n        <div id="chat-asset-chip">'),
    'S37c V22.16 full-width tiling: main cap 1360px removed (28px side padding), skills/playlet grids auto-fill at calibrated card widths 277px/306px, feed/visuals/canvas grids already auto-fill, chat composer widened to the calibrated 1000px; component geometry (banner ratios, nav 70px rendered, composer) untouched');
  ok(css37.includes('.ic{width:20px;height:20px') && css37.includes('nav.side button .ic{width:22px;height:22px')
    && css37.includes('nav.side button.active{background:var(--accent-soft);color:var(--accent-soft-text)'),
    'S37d V22.16 icon sizing for the 70px rail (22px glyphs in 44px targets) and selected state paints accent-soft bg + accent-soft-text, which the currentColor icons inherit');
}

// S38: V22.17 — canvas editor repair. The editor is a full-height workbench,
// not a 520px document card; nodes drag/persist; Agent collapses to a rail.
{
  const css38 = fs.readFileSync(path.join(dir, 'style.css'), 'utf8');
  ok(css38.includes('#view-editor.active{height:calc(100dvh - 85px);margin:0 -28px -24px}')
    && css38.includes('.editor-left{display:flex;flex-direction:column;min-height:0')
    && css38.includes('border-right:1px solid var(--border);border-radius:0')
    && css38.includes('.canvas-area{position:absolute;inset:0;height:auto;border:none;border-radius:0'),
    'S38a V22.17 editor fills the viewport below the topbar: flat full-height 205px left rail against the nav, canvas absolute-fills the remaining height/width (no 520px card, no dead area under the toolbar)');
  ok(css38.includes('.agent-reopen{width:44px;height:100%')
    && css38.includes('writing-mode:vertical-rl')
    && css38.includes('.agent-panel{height:100%;max-height:none;display:flex;flex-direction:column')
    && js.includes("classList.add('agent-open')") && js.includes("classList.remove('agent-open')")
    && !html.includes('id="agent-reopen" class="accent"'),
    'S38b V22.17 Agent collapsed state is a slim 44px vertical rail (never the giant full-width green bar); expanded panel is full-height 435px with a scrolling body and bottom input');
  ok(css38.includes('.node{width:220px;min-height:150px')
    && css38.includes('.node-text{display:-webkit-box')
    && css38.includes('font-size:13.5px;line-height:1.55')
    && js.includes('zoom:100,panX:0,panY:0')
    && html.includes('id="zoom-val" class="zoom-val-btn"') && html.includes('onclick="toggleZoomMenu(event)">100%'),
    'S38c V22.17/V22.18 nodes render readable at the 100% default zoom: 220px wide, 150px card, title above card, 13.5px clamped body text (was 180px at 60% = 108px rendered with crammed text); zoom percentage is a menu button');
  ok(js.includes('function startNodeDrag(e,id)') && js.includes('function moveNodeDrag(e)') && js.includes('function endNodeDrag()')
    && js.includes('nodeDrag={id,project:p,node:n') && js.includes('const p=nodeDrag.project;const n=nodeDrag.node')
    && js.includes('function startCanvasPan(e)') && js.includes('function centerNode(id)')
    && html.includes('onpointerdown="startCanvasPan(event)"'),
    'S38d V22.17 node drag + canvas pan are real pointer interactions; drag holds the SAME project object it mutates (LS.get re-parses per call — saving a freshly read project on pointerup silently reverted every drag)');
  ok(html.includes('id="editor-project-title"') && html.includes('id="editor-node-list"')
    && html.includes('id="editor-undo"') && html.includes('id="editor-redo"')
    && js.includes("scope==='connected'") && js.includes("scope==='unconnected'") && js.includes("scope==='image'")
    && css38.includes('.editor-bottombar{position:absolute;left:50%;bottom:18px')
    && css38.includes('.editor-bottomleft{position:absolute;left:16px;bottom:18px'),
    'S38e V22.17 left rail is a working panel (rename, wired type/state/search filters, clickable node list, stats, undo/redo) and both toolbars anchor inside the canvas bottom instead of floating in dead space');
}

// S39: V22.18 — canvas wiring/deletion matched to the original's real
// hand gestures (operated hands-on on app.pavo-ai.cn/canvas).
{
  const css39 = fs.readFileSync(path.join(dir, 'style.css'), 'utf8');
  ok(js.includes('function startWireDrag(e,id)') && js.includes('function moveWireDrag(e)') && js.includes('function endWireDrag(e)')
    && js.includes("live.setAttribute('class','edge live')") && js.includes('wireTargetAt(e,wireDrag.fromId)')
    && js.includes("targetEl.classList.add('wire-target')") && js.includes('end={x:target.x,y:target.y+(targetEl.offsetHeight||nodeHeight(target))/2}'),
    'S39a V22.18 press-drag wiring: live teal bezier follows cursor, target outline highlights, wire end snaps to left-edge midpoint, release on port or body connects');
  ok(css39.includes('.node .port{width:20px;height:20px') && css39.includes('background:var(--accent)')
    && css39.includes('.node:hover .port.out,.node.sel .port') && js.includes('class="port out"') && js.includes('>+</button>'),
    'S39b V22.18 ports are green circular "+" buttons (~20px) at edge midpoints; hover shows right port, selected shows both');
  ok(js.includes('function openPortAddMenu(fromId,e)') && js.includes("const PORT_ADD_TYPES=['文本','图片','视频','音频']")
    && js.includes('connectNodes(ctx.fromId,n.id') && js.includes('function addNodeAt(e)') && js.includes('openNodeAddMenu({x:Math.round(pt.x-110)'),
    'S39c V22.18 click right "+" opens add menu （文本/图片/视频/音频） and the chosen node is created already connected; double-click canvas opens the add menu at that point');
  ok(css39.includes('#canvas-edges path.edge{fill:none;stroke:#C7CEDD') && css39.includes('path.edge.sel,#canvas-edges path.edge.dragging{stroke:url(#wire-grad)')
    && js.includes('gradientUnits="userSpaceOnUse"')
    && js.includes('class="wire-disconnect"') && js.includes('function edgeMidpoint(a,b,aH,bH)'),
    'S39d V22.18/V22.18.1 wires are horizontal S-beziers, light gray at rest, teal gradient (userSpaceOnUse — objectBoundingBox collapses to zero height on a horizontal wire and the selected wire vanishes) when selected or while dragging its node; selected wire gets a midpoint disconnect button');
  ok(js.includes('function deleteNodeById(id)') && js.includes('function openNodeContextMenu(e,id)')
    && js.includes('创建副本') && js.includes('添加到工具箱') && js.includes('另存为资产')
    && css39.includes('.node:hover .node-del,.node.sel .node-del{opacity:1'),
    'S39e V22.18 node deletion: Backspace/Delete, right-click menu （创建副本/复制/粘贴/删除/添加到工具箱/另存为资产/下载）, plus a visible delete button on the selected node (deliberate user-favoring deviation — the user could not find deletion)');
  ok(js.includes('function nodeEditPanelHtml(p,n)') && js.includes('ref-chip-badge') && js.includes('ref-chip-preview')
    && js.includes('function composedNodePrompt(p,n)') && js.includes('const prompt=composedNodePrompt(p,n)')
    && js.includes("onclick=\"deleteConnection('${c.id}');event.stopPropagation()\""),
    'S39f V22.18 downstream edit panel below the selected node: reference chips with badge count, hover preview of upstream text, × disconnects; upstream text feeds the downstream generation prompt');
  ok(js.includes('function toggleZoomMenu(e)') && js.includes('适合屏幕') && js.includes('setZoomTo(50)')
    && js.includes('function canvasWheel(e)') && js.includes('e.ctrlKey||e.metaKey') && html.includes('onwheel="canvasWheel(event)"'),
    'S39g V22.18 zoom percentage opens a menu （放大/缩小/适合屏幕/100%/50%) and Ctrl+wheel zooms around the cursor');
  ok(js.includes('function nodeTitle(p,n)') && js.includes('class="node-title"') && js.includes('node-bigicon')
    && js.includes('const ADD_NODE_TYPES=') && js.includes('add-node-item'),
    'S39h V22.18 node form: title outside above the card (icon + type + number), big icon + shortcut entry inside; add-menu items carry icon+name+one-line description');
}

// S40: V22.18.2 — collision-free node placement + editor menus that never
// spill past the viewport (user: clicking "+" looked like it added nothing
// because the new node landed on top of an existing one; the bottom add
// menu's 上传/从资产添加 items were clipped by the viewport bottom).
{
  const css40 = fs.readFileSync(path.join(dir, 'style.css'), 'utf8');
  ok(js.includes('function findNodePlacement(p,preferred,opts={})')
    && js.includes('function nodePlacementBlocked(p,x,y,src,ignoreId)')
    && js.includes('const NODE_CARD_W=220,NODE_TITLE_H=27,NODE_PLACE_PAD=12')
    && js.includes("mode==='downstream'") && js.includes('source.x+320')
    && js.includes('function ensureNodeVisible(n)'),
    'S40a V22.18.2 placement resolver tests actual 220px card + title rects: downstream adds stay right of the source and nudge vertically, toolbar/default adds search radially from center, double-click adds nudge minimally from the point, and the new node is panned into the visible viewport');
  ok(js.includes("placementMode:'downstream',sourceId:ctx.fromId")
    && js.includes("placementMode:ctx.mode==='toolbar'?'radial':'point'")
    && js.includes("mode:'toolbar'") && js.includes("mode:'point'")
    && js.includes('findNodePlacement(p,{x:n.x+28,y:n.y+28}')
    && js.includes('findNodePlacement(p,{x:(c.x||40)+32,y:(c.y||40)+32}'),
    'S40b V22.18.2 every add path routes through the resolver: port menu, toolbar menu, double-click, upload, asset pick, duplicate and paste — none can land covering an existing node');
  ok(js.includes('function positionEditorMenu(el,clientX,clientY,opts={})')
    && js.includes('el.scrollHeight||el.offsetHeight||430')
    && js.includes('opts.anchorAbove&&opts.anchorRect')
    && js.includes('opts.anchorBottom') && js.includes('anchorBottom:toolbarRect.top')
    && js.includes('Math.max(8,rect.left+8)') && js.includes('Math.min(vw-8,rect.right-8)')
    && css40.includes('max-width:calc(100vw - 16px)') && css40.includes('overscroll-behavior:contain'),
    'S40c V22.18.2 editor menus measure their real height, bottom-toolbar/zoom menus anchor their bottom edge above the toolbar, port/double-click/right-click menus flip and clamp inside viewport ∩ editor-center with >=8px margin, and over-tall menus cap height with internal scroll');
}

// S41: V22.19 — visuals bigger cards + all three tabs filled (user screenshot:
// sample cards ~110px with per-character title wrapping, page mostly empty).
{
  const css41 = fs.readFileSync(path.join(dir, 'style.css'), 'utf8');
  const seed = js.slice(js.indexOf('const VISUAL_SEED='), js.indexOf('const VISUAL_SUBCATS'));
  const kindCount = k => (seed.match(new RegExp("kind:'" + k + "'", 'g')) || []).length;
  ok(kindCount('image') >= 21 && kindCount('video') >= 21 && kindCount('audio') >= 14 && kindCount('short') >= 14 && kindCount('3d') >= 14,
    'S41a V22.19 created-assets seed fills every category (image/video>=21 audio/short/3d>=14, date groups of 7 = full rows at 1920) so each filter shows a full grid, not 1-2 items');
  const subj = js.slice(js.indexOf('const SUBJECT_SEED='), js.indexOf('function allSubjects'));
  const typeCount = t => (subj.match(new RegExp("type:'" + t + "'", 'g')) || []).length;
  ok(typeCount('角色') >= 14 && typeCount('场景') >= 12 && typeCount('道具') >= 12,
    'S41b V22.19 subject seed fills all three subject types (角色>=14 场景>=12 道具>=12)');
  ok(js.includes('const PUBLISHED_SAMPLES=[') && (js.match(/\{id:11[0-9],title:/g) || []).length >= 5
    && js.includes('mine.concat(PUBLISHED_SAMPLES.filter') && js.includes('function publishedCard(w,cover,mine)')
    && js.includes('PUBLISHED_SAMPLES.find(x=>x.id===id)'),
    'S41c V22.19 published tab shows sample published works alongside the user\'s own published works (own first, deduped), and sample cards open a real detail view');
  ok(css41.includes('#visual-groups .card .body b,#subject-grid .card .body b,#published-list .card .body b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}')
    && css41.includes('.asset-video{width:100%;aspect-ratio:4/3'),
    'S41d V22.19 asset card title/meta are one-line ellipsis (no per-character wrapping) and video media matches the 4:3 cover');
}


// S42: V22.19 canvas follow-ups (hand-tested in the user's Chrome):
// disconnect midpoint button ignored mouse clicks, text-node typing did not
// sync the card until blur, image node panel had no ratio/size/style/model
// selectors, generated image displayed tiny + unclickable, default 1K blur.
{
  const css42 = fs.readFileSync(path.join(dir, 'style.css'), 'utf8');
  ok(js.includes('onpointerdown="deleteConnection(') && css42.includes('.wire-disconnect{position:absolute;transform:translate(-50%,-50%);width:30px')
    && js.includes("if(!(p.connections||[]).some(c=>c.id===id))return;"),
    'S42a V22.19 wire disconnect fires on pointerdown (mouse click was swallowed; only Enter worked), 30px target, deleteConnection idempotent for the trailing click');
  ok(js.includes('[data-node-id="') && js.includes('] .node-text')
    && js.includes('[data-node-row="') && js.includes('] .editor-node-row-text')
    && js.includes('data-node-row="${esc(n.id)}"'),
    'S42b V22.19 typing in a node prompt syncs card text + left list row on every input event without rebuilding the textarea');
  ok(js.includes('function nodeParamsHtml(n,cap)') && js.includes("const NODE_IMG_SIZES=['1K','2K','4K']")
    && js.includes("nodeParam(n,'size','2K')") && js.includes("nodeParam(n,'ratio','16:9')")
    && js.includes("nodeParam(n,'duration',5)") && js.includes('STYLE_LIB_FLAT.map')
    && js.includes("整体视觉风格：'+style"),
    'S42c V22.19 image/video node panel carries 模型/比例/清晰度（默认2K）/时长/风格 selectors and generation sends ratio+size tier+duration+style directive');
  ok(js.includes("compressImageForStore(result.url,{maxDim:1600,budget:900000})")
    && css42.includes('.node-card.has-media .node-img{width:100%;height:auto;max-height:320px')
    && css42.includes('pointer-events:auto;cursor:zoom-in')
    && js.includes("function nodeHeight(n){return n&&(n.src||n.resultUrl)?340:150}"),
    'S42d V22.19 generated media fills the card body full-width, click opens lightbox with the stored original, canvas image storage relaxed to <=1600px q0.85');
}

// S43: V22.19.1 smooth node drag, wires follow live. Root cause was
// updateConnectedEdges re-reading the project via currentProject() on every
// pointermove: LS.get re-parses localStorage per call, so wire endpoints
// came from the pre-drag saved copy (wire stayed put until pointerup) and
// the whole project JSON (base64 images) was re-parsed per move (jank).
{
  const css43 = fs.readFileSync(path.join(dir, 'style.css'), 'utf8');
  ok(js.includes('function collectDragEdges(p,nodeId)') && js.includes('function updateDragEdges(drag)')
    && js.includes('nodeDrag.edges=collectDragEdges(p,n.id)') && !js.includes('function updateConnectedEdges'),
    'S43a V22.19.1 drag wires resolve once against the SAME project object the drag mutates (no per-move currentProject() re-parse serving stale endpoints)');
  ok(js.includes('nodeDrag.pending={clientX:e.clientX,clientY:e.clientY}')
    && js.includes('requestAnimationFrame(()=>{if(nodeDrag){nodeDrag.raf=0;applyNodeDrag()}})')
    && js.includes('nodeDrag.el.style.transform=`translate(${n.x-nodeDrag.origX}px,${n.y-nodeDrag.origY}px)`')
    && js.includes('applyNodeDrag();\n  const p=nodeDrag.project'),
    'S43b V22.19.1 pointermove is rAF-throttled, node moves by transform only (no re-render/localStorage write mid-drag), pointerup flushes the last point synchronously before saving');
  ok(js.includes('class="node-img zoomable" draggable="false"')
    && css43.includes('.node.dragging{cursor:grabbing;will-change:transform')
    && css43.includes('.node-img{-webkit-user-drag:none')
    && css43.includes('.canvas-area{user-select:none'),
    'S43c V22.19.1 native image drag and text selection cannot fight the node-drag gesture');
  ok(js.includes('function domNodeHeight(id)') && js.includes('aH:domNodeHeight(a.id),bH:domNodeHeight(b.id)')
    && js.includes('editorEdgeD(a,b,heightById[a.id],heightById[b.id])')
    && js.includes('srcH:domNodeHeight(id)'),
    'S43d V22.19.1 wire endpoints glue to the rendered edge midpoint (measured node height), not the 340px placement reserve that put ends ~90px below the port on media nodes');
}

// S44: V22.19.2 storyboard flow + asset card head-crop fix. Fresh projects
// carried generic placeholder shots with no dialogue/scene/characters and no
// way to (re)build storyboard materials after the asset step; vertical
// full-body portraits were center-cropped in landscape cards (heads cut).
{
  const css44 = fs.readFileSync(path.join(dir, 'style.css'), 'utf8');
  const mock44 = fs.readFileSync(path.join(dir, 'mock-api.js'), 'utf8');
  ok(css44.includes('.pl-asset-characters{object-position:top center}')
    && css44.includes('.pl-asset-props{object-fit:contain')
    && css44.includes('.cover.subject-角色 .cover-img')
    && css44.includes('.seg-refthumb{object-position:top center}')
    && js.includes('pl-asset-card-img pl-asset-${key}'),
    'S44a V22.19.2 portrait surfaces anchor top (asset cards/subjects/visuals/episode poster/ref thumbs), props contain-fit whole');
  ok(js.includes('function episodeNeedsStoryboard(ep)') && js.includes('function isPlaceholderShot(sh)')
    && js.includes('async function generateStoryboard(epN)') && js.includes('function regenStoryboard(epN)')
    && js.includes('生成全部分镜') && js.includes('还没有分镜资料') && js.includes('下一步：生成分镜资料'),
    'S44b V22.19.2 episodes without a real storyboard (empty or generic placeholders) show 生成分镜 at step 3 + episode detail');
  ok(js.includes('async function llmStoryboardShots(p,ep)') && js.includes('function localStoryboardShots(p,ep)')
    && js.includes("source=isConfigured('llm')?'本地拆分（演示，Agent 未返回可用分镜）':'本地拆分（演示）'")
    && mock44.includes("prompt.includes('拆成分镜')"),
    'S44c V22.19.2 storyboard builds via Agent LLM structured JSON, deterministic local split fallback honestly labeled; mock serves the JSON fixture');
  ok(js.includes('ep.shotHistory.push') && js.includes('function carryShotMedia(oldShots,newShots)')
    && js.includes('旧分镜表会存档在本集历史中') && js.includes('保留到新分镜的历史记录里'),
    'S44d V22.19.2 重新生成分镜 is non-destructive: old shot list archived, generated keyframes/videos carry into new shots history');
  ok(js.includes("onclick=\"regenShotMedia(${si},'image')\">重新生成分镜图</button>")
    && js.includes("onclick=\"regenShotMedia(${si},'video')\">重新生成视频</button>")
    && js.includes('一键生成全部分镜图') && js.includes('先生成分镜图，再生成视频')
    && js.includes('async function runEpisodeBatch(kind,shotIdxs,force)'),
    'S44e V22.19.2 per-shot 重新生成分镜图/视频 (video gated on keyframe) + 一键生成全部分镜图 force-regenerates every shot');
  ok(js.includes('id="plm-shot-dialogue"') && js.includes('id="plm-shot-duration"')
    && js.includes('id="plm-shot-scene"') && js.includes('id="plm-shot-chars"')
    && js.includes("kind==='video'&&sh.dialogue?'。台词：'+sh.dialogue:''")
    && js.includes('duration:sg.duration||shotDuration(sh)||5'),
    'S44f V22.19.2 edit modal carries 台词/时长/场景/出场角色; edited dialogue + duration reach the video request');
  ok(js.includes("if(ff){b.first_frame=ff;b.image=ff}") && js.includes("else if(configured&&!agnesVideo&&sg.src){opts.firstFrame=sg.src"),
    'S44g V22.19.2 generic video submit body carries the keyframe as first_frame reference (Agnes path already did for http keyframes)');
}

console.log('\nSTATIC SUMMARY: pass=' + pass + ' fail=' + fail);
if (fails.length) { console.log('FAILURES:\n- ' + fails.join('\n- ')); }
process.exit(fail ? 1 : 0);
