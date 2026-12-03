// Pavo Clone - original implementation, no copied assets/code from original site
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const LS={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){localStorage.setItem(k,JSON.stringify(v))}};
const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');

// ---------- Models: home panel lists (verified) ----------
const MODELS={
llm:["DeepSeek V4.1 Flash","Kimi K3.1 Pro","Agnes 3.0 flash"],
video:["Sora 2 Pro","Sora 2","Kling 2.6","Veo 3.1","Veo 3.1 Fast","Wan 2.6","Seedance 1.5 Pro","Hailuo 2.3","Hailuo MiniMax","Pika 2.2","Runway Aleph","Runway Gen-4 Turbo","Luma Ray 3","Pixverse V5","Kling O1"],
image:["Nano Banana Pro","Nano Banana","GPT Image 1.5","Seedream 4.5","Flux 2 Pro","Flux 2 Flex","Flux Kontext Pro","Qwen Image","Qwen Image Edit 2511","Ideogram V3","Ideogram V3 Turbo","Recraft V3","ByteDance Seedream 4.0","Midjourney V7","Imagen 4","Imagen 4 Ultra","GPT 4o Image"]
};
// ---------- Chat workbench models (latest logged-in capture; distinct from home panel) ----------
// Video-generation mode list (13) — also used as drama mode's second (video) selector; identical per latest capture.
const CHAT_VIDEO_MODELS=['Agnes Video 2.5 Flash','Agnes Video 2.5 Pro','Agnes Video 2.5','Agnes Video 2.0 Pro','Agnes Video 2.0','Agnes Video 1.5 Pro','Agnes Video 1.5','Agnes Video 1.0 Pro','Agnes Video 1.0','Sora 2 Pro','Sora 2','Kling 2.5 Turbo Pro','Kling 2.6'];
const CHAT_MODELS=CHAT_VIDEO_MODELS.map(n=>({n,cap:'video'}));
// Image-generation mode list (18), default Agnes Image 2.5 Flash.
const CHAT_IMAGE_MODELS=['Agnes Image 2.5 Flash','Agnes Image G2.5','Agnes Image G2.5 Pro','Agnes Image G2','Seedream 5.0 Pro','Seedream 5.0 Flash','Qwen Image 3 Pro','Qwen Image 3','Seedream 5.0 Lite','Seedream 4.5','General image 2','General image 2 Lite','General image Pro','影像美学 V8.2','N7','全能图片模型G2.6','全能图片模型G2.6 Pro','Seedream 5.5'];
// Drama mode first (image) selector list (10), default Agnes Image 2.5 Flash.
const CHAT_DRAMA_IMAGE_MODELS=['Agnes Image 2.5 Flash','Agnes Image G2.5','Agnes Image G2.5 Pro','Agnes Image G2','Seedream 5.0 Pro','Seedream 5.0 Flash','Seedream 5.0 Lite','Seedream 4.5','全能图片G2.6','Qwen Image 3 Pro'];
let state={mode:'free',model:'DeepSeek V4.1 Flash',cap:'llm',skill:null,ratio:'Auto',duration:5,autoMatch:true,refMode:'全能参考',feedTab:'发现',skillCat:'全部',skillTab:'featured',detailWork:null,chatMode:'video',chatModel:'Agnes Video 2.5 Flash',chatModel2:'Agnes Video 2.5 Flash',chatOmniMode:'全能模式',chatAsset:null,chatProjectId:null,assetTab:'all',editing3dId:null,agentRecOffset:0,agentSessionId:null,skillFlow:null,visualTab:'created',visualSubcat:'全部',subjectTab:'角色',visualMulti:false,visualChecked:[],pricingCycle:'monthly',d3Playing:false,d3Time:0,d3Tab:'scene',zoom:60,gridSnap:false,snapOn:false,pendingPort:null,selectedConn:null,d3Tool:'选择',d3Angle:0,selected3d:null,playletTab:'upload',playletListTab:'mine',playletStyle:'',playletScript:null,playletManage:false,playletChecked:[],playletId:null,playletEpisode:null,playletSampleObj:null,playletStyleTab:'全部',playletExpanded:true,playletAssetTab:'角色',playletShot:0};
function capOf(name){if(MODELS.video.includes(name))return'video';if(MODELS.image.includes(name))return'image';return'llm'}
function getState(){return state}

// ---------- API Config ----------
const defaultCfg=()=>({enabled:false,baseUrl:'',apiKey:'',model:''});
const VIDEO_STATUS_PATH_DEFAULT='/video/generations/{id}';
function getCfg(){const cfg=LS.get('pavo_api_config',{llm:defaultCfg(),image:defaultCfg(),video:defaultCfg()});['llm','image','video'].forEach(k=>{cfg[k]=Object.assign(defaultCfg(),cfg[k]||{})});if(!cfg.video.statusPath)cfg.video.statusPath=VIDEO_STATUS_PATH_DEFAULT;return cfg}
function isConfigured(cap){const c=getCfg()[cap];return !!(c&&c.enabled&&c.baseUrl&&c.apiKey)}
function mask(k){return k?k.slice(0,4)+'****'+k.slice(-4):''}
function renderApi(){
const cfg=getCfg();
['llm','image','video'].forEach(cap=>{
const c=cfg[cap],el=$('#cfg-'+cap); if(!el)return;
el.querySelector('[name=enabled]').checked=!!c.enabled;
el.querySelector('[name=baseUrl]').value=c.baseUrl||'';
el.querySelector('[name=apiKey]').value=c.apiKey||'';
el.querySelector('[name=model]').value=c.model||'';
el.querySelector('.masked').textContent=c.apiKey?('已保存 Key：'+mask(c.apiKey)):'未保存 Key';
if(cap==='video'){const sp=el.querySelector('[name=statusPath]');if(sp)sp.value=c.statusPath||VIDEO_STATUS_PATH_DEFAULT}
el.querySelector('.status').textContent=isConfigured(cap)?'● 已启用，将调用真实 API':'○ 未启用/未填全，生成走演示模式';
});
}
function saveApi(){
const cfg={};
['llm','image','video'].forEach(cap=>{const el=$('#cfg-'+cap);cfg[cap]={enabled:el.querySelector('[name=enabled]').checked,baseUrl:el.querySelector('[name=baseUrl]').value.trim().replace(/\/$/,''),apiKey:el.querySelector('[name=apiKey]').value.trim(),model:el.querySelector('[name=model]').value.trim()};if(cap==='video'){const sp=el.querySelector('[name=statusPath]');cfg[cap].statusPath=(sp&&sp.value.trim())||VIDEO_STATUS_PATH_DEFAULT}});
LS.set('pavo_api_config',cfg); renderApi(); alert('API 配置已保存到本机浏览器 localStorage，不会发送到任何第三方（只会发往你填写的 Base URL）');
}
async function testApi(cap){
const el=$('#cfg-'+cap),out=el.querySelector('.test-result');
const base=el.querySelector('[name=baseUrl]').value.trim().replace(/\/$/,''),key=el.querySelector('[name=apiKey]').value.trim();
if(!base||!key){out.textContent='测试失败：请先填 Base URL 和 API Key';return}
out.textContent='测试中…（尝试 GET '+base+'/models）';
try{const r=await fetch(base+'/models',{headers:{Authorization:'Bearer '+key}});out.textContent=r.ok?('连接成功：HTTP '+r.status):('服务器有响应但状态异常：HTTP '+r.status+'（Key/权限/路径请检查）')}
catch(e){out.textContent='连接失败：'+e.message+' — 常见原因是厂商不允许浏览器直连(CORS)，需用支持跨域的厂商或自建代理，详见 README'}
}
function extractVideoUrl(j){if(!j||typeof j!=='object')return'';return j.url||j.video_url||j.result?.url||(Array.isArray(j.data)?(j.data[0]?.url||''):j.data?.url)||''}
function extractVideoStatus(j){if(!j||typeof j!=='object')return'';return String(j.status||j.data?.status||j.state||'').toLowerCase()}
async function pollVideoResult(base,headers,cfg,taskId,opts={}){
const tpl=(cfg.statusPath||VIDEO_STATUS_PATH_DEFAULT).replace('{id}',encodeURIComponent(taskId));
const path=tpl.startsWith('/')?tpl:('/'+tpl);
const interval=opts.pollIntervalMs??2000,timeout=opts.pollTimeoutMs??120000,deadline=Date.now()+timeout;
while(true){
  const r=await fetch(base+path,{headers});if(!r.ok)throw new Error('视频状态查询 HTTP '+r.status);
  const j=await r.json();const url=extractVideoUrl(j),st=extractVideoStatus(j);
  if(url&&(!st||['succeeded','success','completed','complete','done','finished'].includes(st)))return url;
  if(['failed','error','cancelled','canceled'].includes(st))throw new Error('视频任务失败（状态 '+st+'）');
  if(Date.now()+interval>deadline)throw new Error('视频任务轮询超时（'+Math.round(timeout/1000)+'s）');
  await new Promise(res=>setTimeout(res,interval));
}
}
async function callReal(cap,prompt,opts={}){
const c=getCfg()[cap],base=c.baseUrl.replace(/\/$/,''),model=c.model||opts.model||state.model,headers={Authorization:'Bearer '+c.apiKey,'Content-Type':'application/json'};
if(cap==='llm'){const r=await fetch(base+'/chat/completions',{method:'POST',headers,body:JSON.stringify({model,messages:[{role:'user',content:prompt}]})});if(!r.ok)throw new Error('HTTP '+r.status);const j=await r.json();return{type:'text',text:j.choices?.[0]?.message?.content||JSON.stringify(j)}}
if(cap==='image'){const r=await fetch(base+'/images/generations',{method:'POST',headers,body:JSON.stringify({model,prompt,n:1,size:opts.size||'1024x1024'})});if(!r.ok)throw new Error('HTTP '+r.status);const j=await r.json();const d=j.data?.[0]||{};return{type:'image',url:d.url||(d.b64_json?('data:image/png;base64,'+d.b64_json):'')}}
const r=await fetch(base+'/video/generations',{method:'POST',headers,body:JSON.stringify({model,prompt,ratio:opts.ratio||state.ratio,duration:opts.duration||state.duration})});if(!r.ok)throw new Error('HTTP '+r.status);const j=await r.json();
const directUrl=extractVideoUrl(j);
if(directUrl)return{type:'video',url:directUrl,raw:j};
const taskId=j.id||j.task_id||j.data?.id||j.data?.task_id||j.taskId;
if(taskId){const url=await pollVideoResult(base,headers,c,taskId,opts);return{type:'video',url,raw:j,taskId}}
return{type:'video',url:'',raw:j}
}
async function runGeneration(cap,prompt,opts={}){
if(isConfigured(cap)){
  const result=await callReal(cap,prompt,opts);
  if(cap==='video'&&!result.url)throw new Error('视频接口未返回可播放地址');
  if(cap==='image'&&!result.url)throw new Error('图像接口未返回图片');
  return{result,real:true};
}
await new Promise(r=>setTimeout(r,1800));
return{result:{type:cap==='image'?'image-demo':cap==='video'?'video-demo':'text',text:cap==='llm'?('围绕“'+prompt+'”的示例文本结果。配置 Agent API 后这里会显示真实模型回复。'):''},real:false};
}

// ---------- Router (hash) ----------
const CRUMBS={home:'首页 /',skills:'首页 / Skill 广场',playlet:'首页 / 短剧','playlet-review':'首页 / 短剧 / 项目',canvas:'首页 / 画布 · 我的项目',chat:'首页 / 画布 / 创作工作台',editor:'首页 / 画布 / 画布编辑器',visuals:'首页 / 创作资产', '3dbox':'首页 / 3D-BOX', '3deditor':'首页 / 3D-BOX / 编辑器',detail:'首页 / Pavo.Show / 作品详情',favorites:'首页 / 我的收藏',login:'首页 / 登录',terms:'设置 / 服务条款',privacy:'设置 / 隐私政策',thirdparty:'设置 / 第三方信息共享',contest:'首页 / 第一镜 AI短片创作大赛',api:'设置 / API 配置'};
const HASHMAP={home:'#/',skills:'#/skills',playlet:'#/playlet',canvas:'#/canvas',chat:'#/chat',editor:'#/editor',visuals:'#/visuals',assets:'#/visuals','3dbox':'#/3dbox','3deditor':'#/3dbox',detail:'#/',favorites:'#/favorites',login:'#/login',terms:'#/terms',privacy:'#/privacy',thirdparty:'#/third-party',contest:'#/contest',api:'#/api'};
function go(view,arg){
  if(view==='playlet-review'){location.hash='#/playlet/review/'+arg;return}
  if(view==='editor'){location.hash='#/editor'+(arg?'/'+arg:'');return}
  if(view==='3deditor'){location.hash='#/3d-editor'+(arg?'/'+arg:'');return}
  if(view==='detail'){location.hash='#/detail/'+arg;return}
  location.hash=HASHMAP[view]||'#/';
}
function showView(view){
  $$('.view').forEach(v=>v.classList.remove('active'));
  $('#view-'+view)?.classList.add('active');
  const navKey={'3deditor':'3dbox',editor:'canvas',detail:'home',chat:'canvas',favorites:'home',contest:'home',terms:'home',privacy:'home',thirdparty:'home',visuals:'visuals','playlet-review':'playlet'}[view]||view;
  $$('nav.side button[data-nav]').forEach(b=>b.classList.toggle('active',b.dataset.nav===navKey));
  $('#crumb').textContent=CRUMBS[view]||'首页 /';
  document.title='Pavo Clone — '+(CRUMBS[view]||'').replace('首页 / ','')||'Pavo Clone';
  window.scrollTo(0,0);
  if(view==='skills')renderSkills();
  if(view==='playlet')renderPlaylet();
  if(view==='playlet-review')renderPlayletReview();
  if(view==='canvas')renderProjects();
  if(view==='chat'){renderChatProjects();syncChatModel();renderChatResults();updateChatNote()}
  if(view==='3dbox')render3D();
  if(view==='visuals')renderVisuals();
  if(view==='favorites')renderFavorites();
  if(view==='api')renderApi();
  if(view==='contest')renderContest();
  if(view==='home')renderFeed();
  if(view==='login')startLoginCarousel();
}
function route(){
  const h=(location.hash||'#/').replace(/^#\/?/,'');
  const parts=h.split('/').filter(Boolean);
  const head=parts[0]||'';
  if(h==='' )return showView('home');
  if(head==='skills')return showView('skills');
  if(head==='playlet'){
    if(parts[1]==='review'&&parts[2]!==undefined){
      state.playletId=isNaN(+parts[2])?parts[2]:+parts[2];
      state.playletEpisode=(parts[3]==='episode'&&parts[4]!==undefined)?+parts[4]:null;
      if(state.playletEpisode)state.playletShot=0;
      return showView('playlet-review');
    }
    return showView('playlet');
  }
  if(head==='canvas')return showView('canvas');
  if(head==='chat')return showView('chat');
  if(head==='editor'){editingId=parts[1]?+parts[1]:editingId;showView('editor');renderEditor();renderAgent();return}
  if(head==='visuals')return showView('visuals');
  if(head==='assets'){location.hash='#/visuals';return showView('visuals')}
  if(head==='3dbox')return showView('3dbox');
  if(head==='3d-editor'){state.editing3dId=parts[1]?+parts[1]:state.editing3dId;showView('3deditor');render3DEditor();return}
  if(head==='detail'){showView('detail');renderDetail(+parts[1]);return}
  if(head==='favorites')return showView('favorites');
  if(head==='login')return showView('login');
  if(head==='terms')return showView('terms');
  if(head==='privacy')return showView('privacy');
  if(head==='third-party')return showView('thirdparty');
  if(head==='contest')return showView('contest');
  if(head==='api')return showView('api');
  showView('home');
}
window.addEventListener('hashchange',route);

// ---------- Menus / popups ----------
function hideMenus(){$$('.popmenu').forEach(m=>m.classList.remove('open'))}
function toggleSettings(e){e.stopPropagation();$('#user-menu').classList.remove('open');$('#settings-menu').classList.toggle('open')}
document.addEventListener('click',e=>{if(!e.target.closest('.popmenu')&&!e.target.closest('nav.side')&&!e.target.closest('span'))hideMenus()});
function showWechat(){$('#wechat-popup').classList.add('open')}
function closeModal(){$('#modal').classList.remove('open')}
function openModal(html){$('#modal-body').innerHTML=html;$('#modal').classList.add('open')}
function closeActivity(){$('#activity-popup').classList.remove('open');sessionStorage.setItem('pavo_popup_seen','1')}
function shareText(t){if(navigator.clipboard)navigator.clipboard.writeText(t+' — 来自 Pavo Clone（本地）');alert('已复制分享文本')}

// ---------- User / credits / top bar (logged-in) ----------
function getUser(){return LS.get('pavo_user',null)}
function getCredits(){let c=LS.get('pavo_credits',null);if(c===null){c=getUser()?100:0;if(getUser())LS.set('pavo_credits',100)}return c}
function getUserId(){let id=LS.get('pavo_user_id',null);if(!id){id='uid-'+Math.random().toString(16).slice(2,10)+Date.now().toString(36);LS.set('pavo_user_id',id)}return id}
function maskPhone(p){return /^\d{11}$/.test(String(p||''))?(String(p).slice(0,3)+'****'+String(p).slice(7)):String(p||'')}
function renderUser(){
  const u=getUser(),btn=$('#nav-user'),top=$('#top-user');if(!btn||!top)return;
  if(u){btn.textContent='🙂';btn.title='我的：'+u.nickname;top.innerHTML=`<button onclick="openCredits()">积分超市</button> <button class="chip" onclick="openPricing()">✦ ${getCredits()} 升级</button> <button onclick="onUserBtn()">🙂 ${esc(u.nickname)} ▾</button>`}
  else{btn.textContent='👤';btn.title='登录';top.innerHTML=`<button onclick="go('login')">登录</button>`}
  $$('.credits-val').forEach(el=>el.textContent=getCredits());
}
function renderAvatarMenu(){
  const u=getUser();if(!u)return;
  $('#user-menu-body').innerHTML=`<b style="padding:6px 10px;display:block">${esc(u.nickname)} · ✦${getCredits()}</b>
  <button class="accent" style="margin:4px 6px;width:calc(100% - 12px)" onclick="openPricing();hideMenus()">升级套餐</button>
  <button onclick="openAccountModal();hideMenus()">账号</button>
  <button onclick="openWatermarkModal();hideMenus()">AI生成水印设置</button>
  <button onclick="openRedeemModal();hideMenus()">权益兑换</button>
  <button style="color:#F26D6D" onclick="logout();hideMenus()">退出登录</button>`;
}
function onUserBtn(){const u=getUser();if(!u){go('login');return}$('#settings-menu').classList.remove('open');renderAvatarMenu();$('#user-menu').classList.toggle('open')}
function logout(){localStorage.removeItem('pavo_user');renderUser();alert('已退出登录（本地）');go('home')}
function copyUserId(){if(navigator.clipboard)navigator.clipboard.writeText(getUserId());alert('用户ID已复制')}
function deleteAccount(){if(!confirm('确定删除账号？将清除本机用户、积分与对话数据（本地演示，不影响任何服务器）。'))return;['pavo_user','pavo_user_id','pavo_credits','pavo_agent_sessions'].forEach(k=>localStorage.removeItem(k));closeModal();renderUser();alert('账号已删除（本地）');go('home')}
function openAccountModal(){const u=getUser();if(!u)return alert('请先登录');
  openModal(`<h3>账户信息</h3><p>用户名：${esc(u.nickname)}</p><p>手机号：${esc(maskPhone(u.phone))}</p><p>微信号：<span class="badge">绑定</span></p><p>用户ID：<span class="kv">${esc(getUserId())}</span></p><div class="row"><button onclick="copyUserId()">复制用户ID</button><button style="color:#F26D6D" onclick="deleteAccount()">删除账号</button><button onclick="closeModal()">关闭</button></div>`)}
function openWatermarkModal(){const w=LS.get('pavo_watermark',{remove:true});
  openModal(`<h3>AI生成水印设置</h3><p class="muted">开启后，生成内容将去除水印（本地设置，保存到本机）。</p><label><input type="checkbox" id="wm-remove" ${w.remove?'checked':''} style="width:auto"> 去除水印</label><div class="row" style="margin-top:12px"><button class="primary" onclick="saveWatermark()">保存设置</button><button onclick="closeModal()">取消</button></div>`)}
function saveWatermark(){LS.set('pavo_watermark',{remove:!!$('#wm-remove').checked});closeModal();alert('水印设置已保存（本地）')}
function openRedeemModal(){
  openModal(`<h3>权益兑换</h3><label>兑换码</label><input id="redeem-code" placeholder="请输入兑换码" oninput="document.querySelector('#redeem-btn').disabled=!this.value.trim()"><p id="redeem-msg" class="muted"></p><div class="row" style="margin-top:12px"><button onclick="closeModal()">稍后填写</button><button id="redeem-btn" class="primary" disabled onclick="tryRedeem()">领取积分</button></div>`)}
function tryRedeem(){const code=$('#redeem-code').value.trim();if(!code)return;$('#redeem-msg').textContent='本地演示：已记录兑换码「'+code+'」，未发放真实积分。'}

// ---------- Pricing / credits ----------
// Latest logged-in capture (top-right 升级 entry, monthly): 4 paid tiers only, no free tier in popup.
// NOTE: an earlier same-day capture via the avatar menu showed different prices (¥89/199/699/999) —
// original prices appear entry/promo-dependent. The clone presents ONLY this latest list (see QA.md discrepancy note).
const PLAN_TAIL=['HappyHorse模型4折','剧情短片Harness限时免费','去除品牌水印 商用无忧','无限制使用高级创意特效','智能分镜与剧本解析'];
const PLANS=[
{name:'标准会员',monthly:49,orig:69,feats:['1500积分/月','+600秒 Flash加速包','HappyHorse最多并行3个任务','Seedance2.0模型1个并行',...PLAN_TAIL,'会员模型最多可并行3个任务']},
{name:'进阶会员',monthly:129,orig:169,feats:['4000积分/月','+1500秒 Flash加速包','HappyHorse最多并行5个任务','Seedance2.0模型2个并行',...PLAN_TAIL,'会员模型最多可并行5个任务']},
{name:'专业会员',monthly:369,orig:469,feats:['15000积分/月','+3000秒 Flash加速包','HappyHorse最多并行7个任务','Seedance2.0模型3个并行',...PLAN_TAIL,'会员模型最多可并行7个任务']},
{name:'豪华会员',monthly:599,orig:769,feats:['28000积分/月','+5000秒 Flash加速包','HappyHorse最多并行10个任务','Seedance2.0模型4个并行',...PLAN_TAIL,'会员模型最多可并行10个任务']}];
const PACKS=[{n:100,price:9.9,unit:'¥9.9/100积分'},{n:500,price:49,unit:'¥9.8/100积分'},{n:1000,price:99,unit:'¥9.9/100积分'},{n:5000,price:419,unit:'¥8.38/100积分'}];
function openPricing(){state.pricingCycle='monthly';renderPricing()}
function setPricingCycle(c){state.pricingCycle='monthly';renderPricing()}
function renderPricing(){
  openModal(`<h3>升级套餐</h3><p class="muted">当前为免费套餐。以下为最新实测的月付价格；年付价格本次未重新核实，故不展示（原站价格疑似随入口/活动变化，详见 QA 说明）。</p>
  <div class="grid" id="pricing-grid">${PLANS.map(p=>`<div class="card"><div class="body"><b>${p.name}</b><div style="font-size:22px;margin:6px 0">¥${p.monthly}<small class="muted">/月</small> <small class="muted" style="text-decoration:line-through">原价 ¥${p.orig}</small></div>${p.feats.map(f=>`<div class="muted">· ${f}</div>`).join('')}<button class="primary" style="margin-top:10px" onclick="upgradePlan('${p.name}')">立即升级</button></div></div>`).join('')}</div>
  <p id="pricing-note" class="muted"></p>
  <div class="row"><button onclick="openCredits()">查看积分价格</button><button onclick="closeModal()">关闭</button></div>`);
}
function pricingInfo(what){const el=$('#pricing-note');if(el)el.textContent=what+'：最新一次实测中弹窗内未发现该入口，详细规则请以原站为准。'}
function upgradePlan(name){const el=$('#pricing-note');if(el)el.textContent='本地复刻版无支付功能，未发起购买，套餐仍为 Free。「'+name+'」套餐未生效。'}
function openCredits(){
  openModal(`<h3>积分超市</h3><p>当前积分：<b class="credits-val">${getCredits()}</b></p><div class="grid">${PACKS.map(p=>`<div class="card"><div class="body"><b>${p.n} 积分</b><div style="font-size:20px;margin:6px 0">¥${p.price}</div><div class="muted">${p.unit}</div><button class="primary" style="margin-top:10px" onclick="buyPack(${p.n})">购买</button></div></div>`).join('')}</div><p id="credits-note" class="muted">积分可通过购买积分包或开通会员套餐获得（本地复刻版说明）。</p><div class="row"><button onclick="closeModal()">关闭</button></div>`);
}
function buyPack(n){const el=$('#credits-note');if(el)el.textContent='本地复刻版无支付功能，未发起购买，'+n+' 积分包未生效，积分余额不变。'}

// ---------- Contest ----------
function renderContest(){const s=LS.get('pavo_contest',null);$('#contest-state').textContent=s?('已报名（本地记录）：'+s.time):'尚未报名';$('#contest-btn').textContent=s?'已报名 ✓':'立即报名'}
function signupContest(){LS.set('pavo_contest',{time:new Date().toLocaleString()});renderContest();alert('报名成功（本地演示记录）。正式参赛请以原站规则为准。')}
function bannerGo(tab){setFeedTab(tab);document.querySelector('#feed-grid')?.scrollIntoView({behavior:'smooth'})}

// ---------- Skills ----------
const SKILL_CATS=['全部','商业广告','专业影视','动漫游戏','短剧漫剧','自媒体创作','特效玩法','音乐MV','教育培训'];
const PRESET_SKILLS=[
{name:'智能分镜',cat:'专业影视',fav:980,use:126000,desc:'输入剧情自动拆解分镜脚本与镜头语言。',tpl:'为这段剧情生成智能分镜：{prompt}'},
{name:'漫剧运镜',cat:'短剧漫剧',fav:860,use:98400,desc:'漫剧专用运镜组合，推拉摇移一键编排。',tpl:'用漫剧运镜拍摄：{prompt}'},
{name:'角色一致性',cat:'动漫游戏',fav:920,use:87300,desc:'多镜头保持同一角色形象一致。',tpl:'保持角色一致性生成：{prompt}'},
{name:'生物机制可视化教学',cat:'教育培训',fav:17,use:29,desc:'一句话生成指定学科、任意主题的 3D 风格科学可视化教学视频，包含完整旁白与字幕。',tpl:'用3D可视化方式讲解：{prompt}，带旁白和字幕'},
{name:'炫酷一镜到底广告',cat:'商业广告',fav:42,use:88,desc:'一镜到底运镜的品牌广告片，穿屏转场，高燃节奏。',tpl:'一镜到底广告片：{prompt}'},
{name:'一镜到底 12 种相机运镜',cat:'专业影视',fav:17,use:33,desc:'12种经典相机运镜在一镜到底中依次呈现。',tpl:'用一镜到底+多运镜拍摄：{prompt}'},
{name:'AI动漫风',cat:'动漫游戏',fav:24,use:57,desc:'将画面转成AI动漫风格短片。',tpl:'动漫风格短片：{prompt}'},
{name:'高转化时尚模特图',cat:'商业广告',fav:31,use:64,desc:'电商时尚模特展示图，高转化构图。',tpl:'时尚模特商业图：{prompt}'},
{name:'AI宠物拟人',cat:'特效玩法',fav:19,use:41,desc:'宠物拟人化趣味短视频。',tpl:'宠物拟人化：{prompt}'},
{name:'AI写真',cat:'自媒体创作',fav:28,use:73,desc:'个人写真风格图像生成。',tpl:'写真风格：{prompt}'},
{name:'换装试衣',cat:'商业广告',fav:22,use:49,desc:'上传人物图，虚拟换装试衣。',tpl:'虚拟换装试衣：{prompt}'},
{name:'短剧分镜生成',cat:'短剧漫剧',fav:36,use:91,desc:'输入剧情梗概，生成短剧分镜脚本与画面。',tpl:'短剧分镜，剧情：{prompt}'},
{name:'音乐MV生成',cat:'音乐MV',fav:15,use:27,desc:'根据歌词/曲风生成MV画面。',tpl:'音乐MV画面，风格：{prompt}'},
{name:'英文地理可视化教学',cat:'教育培训',fav:11,use:19,desc:'英文旁白的地理可视化教学视频。',tpl:'English geography visualization: {prompt}'},
{name:'高燃穿屏创意广告',cat:'特效玩法',fav:26,use:52,desc:'主体穿屏而出的创意广告特效。',tpl:'穿屏特效广告：{prompt}'},
{name:'产品白底图精修',cat:'商业广告',fav:44,use:120,desc:'产品图精修成电商白底图。',tpl:'产品白底精修：{prompt}'},
{name:'品牌故事短片',cat:'商业广告',fav:38,use:96,desc:'品牌故事叙事短片生成。',tpl:'品牌故事短片：{prompt}'},
{name:'口播数字人',cat:'自媒体创作',fav:57,use:210,desc:'文案生成数字人口播视频。',tpl:'数字人口播，文案：{prompt}'},
{name:'直播切片混剪',cat:'自媒体创作',fav:33,use:140,desc:'直播录像自动切片混剪成短视频。',tpl:'直播切片混剪：{prompt}'},
{name:'探店短视频',cat:'自媒体创作',fav:29,use:118,desc:'探店打卡风格短视频。',tpl:'探店短视频：{prompt}'},
{name:'二次元角色立绘',cat:'动漫游戏',fav:61,use:260,desc:'二次元角色立绘与设定图。',tpl:'二次元角色立绘：{prompt}'},
{name:'游戏CG预告',cat:'动漫游戏',fav:48,use:175,desc:'游戏CG风格预告片。',tpl:'游戏CG预告：{prompt}'},
{name:'像素风小游戏画面',cat:'动漫游戏',fav:21,use:66,desc:'像素风游戏画面生成。',tpl:'像素风画面：{prompt}'},
{name:'国风仙侠短片',cat:'短剧漫剧',fav:73,use:320,desc:'国风仙侠题材短剧片段。',tpl:'国风仙侠短片：{prompt}'},
{name:'霸总短剧片段',cat:'短剧漫剧',fav:66,use:410,desc:'都市短剧高能片段生成。',tpl:'都市短剧片段：{prompt}'},
{name:'悬疑反转短剧',cat:'短剧漫剧',fav:54,use:230,desc:'带反转的悬疑短剧片段。',tpl:'悬疑反转短剧：{prompt}'},
{name:'绘本故事视频',cat:'教育培训',fav:39,use:150,desc:'儿童绘本故事转动态视频。',tpl:'绘本故事视频：{prompt}'},
{name:'数学公式可视化',cat:'教育培训',fav:18,use:44,desc:'数学公式动态可视化讲解。',tpl:'公式可视化讲解：{prompt}'},
{name:'历史事件重现',cat:'教育培训',fav:27,use:83,desc:'历史事件场景重现短片。',tpl:'历史事件重现：{prompt}'},
{name:'企业培训课件视频',cat:'教育培训',fav:16,use:38,desc:'培训课件转讲解视频。',tpl:'培训课件视频：{prompt}'},
{name:'电影级调色',cat:'专业影视',fav:47,use:160,desc:'为画面套用电影级调色风格。',tpl:'电影级调色：{prompt}'},
{name:'老照片修复上色',cat:'专业影视',fav:52,use:190,desc:'老照片修复并上色成短片。',tpl:'老照片修复上色：{prompt}'},
{name:'航拍延时大片',cat:'专业影视',fav:35,use:110,desc:'航拍延时摄影风格大片。',tpl:'航拍延时：{prompt}'},
{name:'慢动作特写',cat:'专业影视',fav:24,use:77,desc:'慢动作特写镜头生成。',tpl:'慢动作特写：{prompt}'},
{name:'粒子特效转场',cat:'特效玩法',fav:31,use:99,desc:'粒子消散/汇聚特效转场。',tpl:'粒子特效转场：{prompt}'},
{name:'变身特效',cat:'特效玩法',fav:43,use:180,desc:'人物变身特效短视频。',tpl:'变身特效：{prompt}'},
{name:'时空穿越转场',cat:'特效玩法',fav:37,use:130,desc:'时空穿越感转场镜头。',tpl:'时空穿越转场：{prompt}'},
{name:'水墨风转场',cat:'特效玩法',fav:22,use:58,desc:'水墨晕染风格转场。',tpl:'水墨风转场：{prompt}'},
{name:'歌词排版MV',cat:'音乐MV',fav:28,use:92,desc:'歌词动态排版MV。',tpl:'歌词排版MV：{prompt}'},
{name:'乐队现场风MV',cat:'音乐MV',fav:19,use:47,desc:'乐队现场演出氛围MV。',tpl:'乐队现场MV：{prompt}'},
{name:'国风音乐MV',cat:'音乐MV',fav:34,use:105,desc:'国风音乐MV画面。',tpl:'国风MV：{prompt}'},
{name:'美食特写广告',cat:'商业广告',fav:49,use:220,desc:'美食特写广告镜头。',tpl:'美食特写广告：{prompt}'},
{name:'汽车大片运镜',cat:'商业广告',fav:41,use:135,desc:'汽车广告大片运镜。',tpl:'汽车大片：{prompt}'},
{name:'房产漫游视频',cat:'商业广告',fav:26,use:71,desc:'房产室内漫游视频。',tpl:'房产漫游：{prompt}'},
{name:'vlog片头生成',cat:'自媒体创作',fav:23,use:64,desc:'个人vlog片头动画。',tpl:'vlog片头：{prompt}'},
{name:'知识卡点视频',cat:'自媒体创作',fav:30,use:88,desc:'知识类卡点短视频。',tpl:'知识卡点视频：{prompt}'},
{name:'动漫MMD风',cat:'动漫游戏',fav:36,use:122,desc:'MMD风格动漫视频。',tpl:'MMD风视频：{prompt}'},
{name:'武侠打斗片段',cat:'短剧漫剧',fav:58,use:280,desc:'武侠打斗短剧片段。',tpl:'武侠打斗：{prompt}'},
{name:'科幻机甲预告',cat:'动漫游戏',fav:45,use:168,desc:'科幻机甲预告片。',tpl:'机甲预告：{prompt}'},
{name:'化学实验可视化',cat:'教育培训',fav:14,use:31,desc:'化学实验过程可视化视频。',tpl:'化学实验可视化：{prompt}'}
];
function fmtUse(n){return n>=10000?((n/10000).toFixed(1).replace(/\.0$/,'')+'万次使用'):(n+'次使用')}
function allSkills(){return PRESET_SKILLS.concat(LS.get('pavo_custom_skills',[]))}
function skillIdx(name){return allSkills().findIndex(x=>x.name===name)}
function toggleFavSkillIdx(i){const s=allSkills()[i];if(s)toggleFavSkill(s.name)}
function shareSkillIdx(i){const s=allSkills()[i];if(s)shareText(s.name)}
function customSkills(){return LS.get('pavo_custom_skills',[])}
function favSkills(){return LS.get('pavo_fav_skills',[])}
function isFavSkill(name){return favSkills().includes(name)}
function toggleFavSkill(name){let f=favSkills();f=f.includes(name)?f.filter(x=>x!==name):f.concat(name);LS.set('pavo_fav_skills',f);renderSkills();renderFavorites()}
function setSkillTab(t){state.skillTab=t;$$('#skill-tabs button').forEach(b=>b.classList.toggle('active',b.dataset.stab===t));renderSkills()}
function setSkillCat(c){state.skillCat=c;renderSkills()}
function skillCard(s,i){
  const fav=isFavSkill(s.name),idx=skillIdx(s.name);
  return `<div class="card"><div class="cover g${(i%8)+1}"></div><div class="body"><b>${esc(s.name)}</b><div class="muted">${esc(s.cat)} · ❤ ${s.fav+(fav?1:0)} · ${fmtUse(s.use)}</div><div class="row" style="margin-top:8px"><button onclick="showSkill(${idx})">查看</button><button onclick="toggleFavSkillIdx(${idx})">${fav?'❤ 已收藏':'🤍 收藏'}</button><button class="accent" onclick="useSkill(${idx})">去使用</button></div></div></div>`;
}
function renderSkills(){
  const catsEl=$('#skill-cats');if(!catsEl)return;
  catsEl.innerHTML=SKILL_CATS.map(c=>`<button class="${state.skillCat===c?'primary':''}" onclick="setSkillCat('${c}')">${c}</button>`).join('');
  const q=($('#skill-search').value||'').toLowerCase();
  let list=allSkills();
  if(state.skillTab==='fav')list=list.filter(s=>isFavSkill(s.name));
  if(state.skillTab==='mine')list=customSkills();
  list=list.filter(s=>(state.skillCat==='全部'||s.cat===state.skillCat)&&s.name.toLowerCase().includes(q));
  $('#skill-grid').innerHTML=list.length?list.map((s,i)=>skillCard(s,i)).join(''):'<p class="muted">'+(state.skillTab==='fav'?'还没有收藏的 Skill，去精选里点收藏。':state.skillTab==='mine'?'还没有自建 Skill，用右上角「新建Skill ▾」创建或导入。':'暂无技能')+'</p>';
}
function showSkill(i){const s=allSkills()[i];if(!s)return;const fav=isFavSkill(s.name);
  openModal(`<h3>${esc(s.name)}</h3><div class="player g${(i%8)+1}" style="height:220px">▶ 示例预览（占位）</div><p>${esc(s.desc||'')}</p><p class="muted">分类：${esc(s.cat)} · ❤ ${s.fav} · ${fmtUse(s.use)}</p><p class="muted">提示词模板：${esc(s.tpl)}</p><div class="row"><button class="primary" onclick="useSkill(${i});closeModal()">去使用 Skill</button><button onclick="toggleFavSkillIdx(${i});showSkill(${i})">${fav?'❤ 已收藏':'🤍 收藏'}</button><button onclick="shareSkillIdx(${i})">分享</button><button onclick="closeModal()">关闭</button></div>`)}
function useSkill(i){const s=allSkills()[i];if(!s)return;state.skill=s;const chip=$('#skill-chip');chip.innerHTML=`<span class="chip">${esc(s.name)} ✕</span>`;chip.onclick=()=>{state.skill=null;chip.innerHTML=''};go('home')}
// 新建Skill ▾ dropdown
function toggleSkillNewMenu(e){e.stopPropagation();$('#skill-new-menu').classList.toggle('open')}
function parseSkillMd(text,filename){
  const lines=String(text||'').split(/\r?\n/);
  let name='',desc='';
  for(const ln of lines){const m=ln.match(/^#\s+(.+)/);if(m){name=m[1].trim();break}}
  if(!name)name=String(filename||'导入的Skill').replace(/\.md$/i,'').replace(/^SKILL$/i,'导入的Skill');
  for(const ln of lines){const t=ln.trim();if(t&&!t.startsWith('#')){desc=t;break}}
  const skill={name,cat:'自媒体创作',fav:0,use:0,desc:desc||'从 SKILL.md 导入（本地）',tpl:'{prompt}',custom:true};
  const list=customSkills();list.push(skill);LS.set('pavo_custom_skills',list);return skill;
}
function importSkillFile(e){const f=e.target.files&&e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{parseSkillMd(r.result,f.name);alert('Skill 已导入到「我的」');setSkillTab('mine')};r.readAsText(f)}
function importSkillFolder(e){const files=[...(e.target.files||[])];const f=files.find(x=>/SKILL\.md$/i.test(x.name))||files.find(x=>/\.md$/i.test(x.name));if(!f)return alert('文件夹里没有找到 SKILL.md');const r=new FileReader();r.onload=()=>{parseSkillMd(r.result,f.name);alert('Skill 已导入到「我的」');setSkillTab('mine')};r.readAsText(f)}
function updateSkillsSend(){const sb=$('#skills-send');if(sb)sb.disabled=!($('#skills-prompt').value||'').trim()}
function skillsPromptGo(){const v=$('#skills-prompt').value.trim();if(!v)return;go('home');const p=$('#prompt');if(p){p.value=v;updateSend()}alert('已带提示词回到首页输入框，可直接发送生成（或去工作台继续）')}
// Home skill drawer
function toggleSkillDrawer(){const d=$('#skill-drawer');d.classList.toggle('open');if(d.classList.contains('open'))renderSkillDrawer()}
function renderSkillDrawer(){
  const d=$('#skill-drawer');
  d.innerHTML='<h4>技能（点选插入到输入框）</h4><div class="row">'+SKILL_CATS.map(c=>`<button class="${state.skillCat===c?'sel':''}" onclick="state.skillCat='${c}';renderSkillDrawer()">${c}</button>`).join('')+'</div>'+allSkills().filter(s=>state.skillCat==='全部'||s.cat===state.skillCat).map(s=>`<button onclick="useSkill(${skillIdx(s.name)});toggleSkillDrawer()">${esc(s.name)}</button>`).join('');
}

// ---------- Works / Pavo.Show / Detail ----------
const WORKS=[
{id:1,title:'明天见',author:'示例作者A',time:'2026-11-30 19:52',tag:'短剧',cat:'画布',grad:1,dur:'02:19',prompt:'一个小土豆的温暖冒险故事',desc:'一个小土豆的温暖冒险，AI 动漫短剧示例作品。',tags:['AI动漫','短剧']},
{id:2,title:'读心术',author:'示例作者A',time:'2026-11-28 14:20',tag:'短剧',cat:'短剧',grad:2,dur:'01:45',prompt:'都市短剧：能听见心声的女孩',desc:'能听见心声的女孩在都市里遇见了沉默的他。',tags:['都市','短剧']},
{id:3,title:'山海奇缘',author:'示例作者B',time:'2026-11-27 09:10',tag:'短剧',cat:'短剧',grad:3,dur:'02:02',prompt:'东方幻想短剧预告',desc:'东方幻想世界的一段奇缘预告。',tags:['幻想','短剧']},
{id:4,title:'品牌概念片',author:'示例作者C',time:'2026-11-26 20:00',tag:'画布',cat:'画布',grad:4,dur:'00:45',prompt:'极简科技品牌概念广告',desc:'极简科技风品牌概念广告片。',tags:['广告','品牌']},
{id:5,title:'海边日记',author:'示例作者B',time:'2026-11-25 11:30',tag:'发现',cat:'发现',grad:5,dur:'01:12',prompt:'夏日海边治愈短片',desc:'夏日海边的治愈日记。',tags:['治愈']},
{id:6,title:'霓虹都市',author:'示例作者D',time:'2026-11-24 23:41',tag:'发现',cat:'发现',grad:6,dur:'00:58',prompt:'赛博朋克城市夜景',desc:'霓虹灯下的未来都市夜景。',tags:['赛博朋克']},
{id:7,title:'森林来信',author:'示例作者C',time:'2026-11-23 08:05',tag:'发现',cat:'发现',grad:7,dur:'01:30',prompt:'森林里的一封信',desc:'一封来自森林深处的信。',tags:['自然','治愈']},
{id:8,title:'一镜餐厅',author:'示例作者D',time:'2026-11-22 19:19',tag:'画布',cat:'画布',grad:8,dur:'01:05',prompt:'一镜到底美食广告',desc:'一镜到底的美食广告，运镜示例。',tags:['广告','一镜到底']},
{id:9,title:'星际漫游',author:'示例作者A',time:'2026-11-21 16:16',tag:'发现',cat:'发现',grad:2,dur:'02:30',prompt:'星际漫游科幻短片',desc:'一段星际漫游的科幻旅程。',tags:['科幻']},
{id:10,title:'古镇清晨',author:'示例作者B',time:'2026-11-20 07:07',tag:'发现',cat:'发现',grad:3,dur:'01:18',prompt:'古镇清晨纪实短片',desc:'清晨古镇的烟火气。',tags:['纪实']},
{id:11,title:'机甲觉醒',author:'示例作者D',time:'2026-11-19 21:21',tag:'短剧',cat:'短剧',grad:6,dur:'02:44',prompt:'机甲觉醒动漫短剧',desc:'少年与机甲的故事开篇。',tags:['动漫','机甲']},
{id:12,title:'花开有时',author:'示例作者C',time:'2026-11-18 10:10',tag:'画布',cat:'画布',grad:7,dur:'00:52',prompt:'花开延时摄影风格短片',desc:'花开有时的延时之美。',tags:['自然']},
{id:13,title:'城市跑者',author:'示例作者A',time:'2026-11-17 06:30',tag:'发现',cat:'发现',grad:4,dur:'01:01',prompt:'城市晨跑跟拍短片',desc:'跟着跑者穿过清晨的城市。',tags:['运动']},
{id:14,title:'深海来信',author:'示例作者B',time:'2026-11-16 22:22',tag:'短剧',cat:'短剧',grad:5,dur:'02:11',prompt:'深海主题悬疑短剧',desc:'来自深海的一封信，悬疑开篇。',tags:['悬疑','短剧']}
];
function favWorks(){return LS.get('pavo_fav_works',[])}
function isFavWork(id){return favWorks().includes(id)}
function toggleFavWork(id){let f=favWorks();f=f.includes(id)?f.filter(x=>x!==id):f.concat(id);LS.set('pavo_fav_works',f);renderFeed();if(state.detailWork&&state.detailWork.id===id)renderDetail(id);renderFavorites()}
function workCard(w){return `<div class="card"><div class="cover g${w.grad}"></div><div class="body"><b>${esc(w.title)}</b> <span class="badge">▶ 视频 ${w.dur}</span><div class="muted">${esc(w.author)}</div><div class="row" style="margin-top:8px"><button onclick="go('detail',${w.id})">查看详情</button><button onclick="toggleFavWork(${w.id})">${isFavWork(w.id)?'❤ 已收藏':'🤍 收藏'}</button></div></div></div>`}
function renderFeed(){
  const grid=$('#feed-grid');if(!grid)return;
  const q=($('#feed-search')?.value||'').toLowerCase();
  const list=WORKS.filter(w=>(state.feedTab==='发现'||w.cat===state.feedTab||w.tag===state.feedTab)&&(w.title.toLowerCase().includes(q)||w.author.toLowerCase().includes(q)));
  grid.innerHTML=list.length?list.map(workCard).join(''):'<p class="muted">没有匹配的作品，换个关键词试试。</p>';
}
function setFeedTab(t){state.feedTab=t;$$('#feed-tabs button').forEach(b=>b.classList.toggle('active',b.textContent===t));renderFeed()}
let playerTimer=null,playerPct=0,playing=false;
function renderDetail(id){
  const w=WORKS.find(x=>x.id===id)||WORKS[0];state.detailWork=w;playerPct=0;playing=false;clearInterval(playerTimer);
  const related=WORKS.filter(x=>x.author===w.author&&x.id!==w.id).concat(WORKS.filter(x=>x.author!==w.author)).slice(0,12);
  const published=LS.get('pavo_published',[]).includes(w.id);
  $('#detail-content').innerHTML=`
  <button onclick="go('home')">← 返回 Pavo.Show</button>
  <h2>${esc(w.title)}</h2>
  <p class="muted">作者：${esc(w.author)} · 发布时间：${w.time} · 示例作品（占位封面，非原站素材）</p>
  <div class="player g${w.grad}" id="mock-player">▶</div>
  <div class="progress" style="margin-top:8px;cursor:pointer" onclick="seekPlayer(event)"><i id="player-bar" style="width:0%"></i></div>
  <div class="row between"><span class="muted" id="player-time">00:00 / ${w.dur}</span><span>${w.tags.map(t=>`<span class="badge">${esc(t)}</span>`).join(' ')}</span></div>
  <p style="margin-top:12px">${esc(w.desc)}</p>
  <p class="muted">提示词：${esc(w.prompt)}</p>
  <div class="row"><button class="primary" id="play-btn" onclick="togglePlay()">播放</button><button onclick="viewWorkCanvas()">查看画布</button><button onclick="copyPrompt()">复制提示词</button><button onclick="toggleFavWork(${w.id})">${isFavWork(w.id)?'❤ 已收藏':'🤍 收藏'}</button><button onclick="shareWork(${w.id})">分享</button><button class="accent" onclick="publishWork(${w.id})">${published?'已发布 ✓':'发布'}</button></div>
  <h3 style="margin-top:22px">相关作品</h3>
  <div class="filmstrip">${related.map(r=>`<div class="film" onclick="go('detail',${r.id})"><div class="cover g${r.grad}" style="height:80px"></div><div style="padding:6px"><b style="font-size:13px">${esc(r.title)}</b><div class="muted">${esc(r.author)}</div></div></div>`).join('')}</div>`;
}
function publishWork(id){const l=LS.get('pavo_published',[]);if(!l.includes(id)){l.push(id);LS.set('pavo_published',l)}alert('已发布（本地），可在创作资产 → 已发布 查看');renderDetail(id)}
function togglePlay(){
  playing=!playing;const btn=$('#play-btn'),pl=$('#mock-player');
  if(btn)btn.textContent=playing?'暂停':'播放';if(pl)pl.textContent=playing?'⏸ 播放中（演示播放器）':'▶';
  clearInterval(playerTimer);
  if(playing){playerTimer=setInterval(()=>{playerPct=Math.min(100,playerPct+1);const bar=$('#player-bar');if(bar)bar.style.width=playerPct+'%';const t=$('#player-time');if(t&&state.detailWork){const total=state.detailWork.dur.split(':').reduce((a,b)=>a*60+ +b,0);const cur=Math.round(total*playerPct/100);t.textContent=String(Math.floor(cur/60)).padStart(2,'0')+':'+String(cur%60).padStart(2,'0')+' / '+state.detailWork.dur}if(playerPct>=100)togglePlay()},300)}
}
function seekPlayer(e){const r=e.currentTarget.getBoundingClientRect();playerPct=Math.round((e.clientX-r.left)/r.width*100);const bar=$('#player-bar');if(bar)bar.style.width=playerPct+'%'}
function copyPrompt(){if(state.detailWork&&navigator.clipboard)navigator.clipboard.writeText(state.detailWork.prompt);alert('提示词已复制')}
function shareWork(id){const w=WORKS.find(x=>x.id===id);if(w)shareText(w.title)}
function viewWorkCanvas(){let p=LS.get('pavo_projects',[])[0];if(!p)p=createProjectObj((state.detailWork?state.detailWork.title:'作品')+' 画布');editingId=p.id;go('editor',p.id)}
function renderFavorites(){
  const fw=$('#fav-works'),fs=$('#fav-skills');if(!fw)return;
  const works=WORKS.filter(w=>isFavWork(w.id));
  fw.innerHTML=works.length?works.map(workCard).join(''):'<p class="muted">还没有收藏作品，在作品详情或首页卡片点收藏。</p>';
  const skills=allSkills().filter(s=>isFavSkill(s.name));
  fs.innerHTML=skills.length?skills.map((s,i)=>skillCard(s,i)).join(''):'<p class="muted">还没有收藏的 Skill。</p>';
}

// ---------- Home generation ----------
function renderModels(){
  const labels={llm:'智能体 / Agent',video:'视频模型',image:'图像模型'};
  $('#model-panel').innerHTML=Object.entries(labels).map(([cap,label])=>`<h4>${label}</h4>`+MODELS[cap].map(m=>`<button class="${state.model===m?'sel':''}" onclick="pickModel('${m}')">${m}</button>`).join('')).join('');
  const sel=$('#p-3d-model');if(sel)sel.innerHTML=MODELS.llm.map(m=>`<option ${state.model===m?'selected':''}>${m}</option>`).join('');
}
function openModelPanel(cap){const p=$('#model-panel');p.classList.add('open');renderModels();if(cap==='llm')p.scrollIntoView({block:'nearest'})}
function pickModel(m){state.model=m;state.cap=capOf(m);$('#current-model').textContent=m;if(capOf(m)==='llm')$('#current-agent').textContent=m;renderModels();updateSend()}
function updateSend(){const has=($('#prompt')?.value||'').trim().length>0;const sb=$('#send-btn');if(sb)sb.disabled=!has;const cap=state.mode==='3d'?'video':state.cap;const note=$('#mode-note');if(note)note.innerHTML=isConfigured(cap)?'真实模式：将调用你配置的 '+cap.toUpperCase()+' API':'<span class="badge demo-badge">演示模式：未配置API</span> 结果为占位演示，不会产生真实生成'}
function resultHtml(p){if(!p.result)return'';const r=p.result;if(r.type==='text')return`<p>${esc(r.text||'')}</p>`;if(r.type==='image'&&r.url)return`<img class="thumb" src="${r.url}">`;if(r.type==='video'&&r.url)return`<video class="thumb" controls src="${r.url}"></video>`;return`<div class="player g${(p.id%8)+1}" style="height:140px;font-size:28px">▶ 演示结果</div>`}
function updateProj(id,patch){const list=LS.get('pavo_projects',[]);const p=list.find(x=>x.id===id);if(p)Object.assign(p,patch);LS.set('pavo_projects',list);const bar=$('#prog-'+id);if(bar)bar.style.width=(patch.progress||100)+'%';const st=$('#status-'+id);if(st&&patch.status)st.textContent=patch.status;if(patch.status&&document.querySelector('#chat-projects'))renderChatProjects()}
async function generate(){
  let prompt=$('#prompt').value.trim(); if(!prompt)return;
  if(state.skill)prompt=state.skill.tpl.replace('{prompt}',prompt);
  const cap=state.mode==='3d'?'video':state.cap;
  const proj={id:Date.now(),title:prompt.slice(0,24)||'未命名项目',prompt,model:state.model,cap,mode:state.mode,ratio:state.ratio,duration:state.duration,refMode:state.refMode,created:new Date().toLocaleString(),status:'生成中',progress:0,result:null,nodes:[],type:state.mode==='3d'?'3D预演':'自由创作'};
  const projects=LS.get('pavo_projects',[]);projects.unshift(proj);LS.set('pavo_projects',projects);
  go('canvas');renderProjects();
  let pct=0;const timer=setInterval(()=>{pct=Math.min(pct+8,92);updateProj(proj.id,{progress:pct})},250);
  let finalStatus,finalResult,finalError;
  try{
    const {result,real}=await runGeneration(cap,prompt,{model:state.model});
    clearInterval(timer);finalStatus=real?'已完成（真实API）':'已完成（演示模式）';finalResult=result;
    updateProj(proj.id,{progress:100,status:finalStatus,result});
  }catch(e){clearInterval(timer);finalStatus='已完成（演示模式，真实调用失败）';finalResult={type:'video-demo',text:''};finalError=e.message;updateProj(proj.id,{progress:100,status:finalStatus,result:finalResult,error:finalError});alert('真实 API 调用失败：'+e.message+'\n已回退到演示模式完成流程。')}
  addGenerationRecord({id:proj.id,projectId:proj.id,cap,prompt,model:state.model,mode:state.mode,created:proj.created,status:finalStatus,result:finalResult,error:finalError});
  renderProjects();
  if(document.querySelector('#chat-projects'))renderChatProjects();
}
function setMode(m){state.mode=m;$('#tab-free').classList.toggle('active',m==='free');$('#tab-3d').classList.toggle('active',m==='3d');$('#free-params').style.display=m==='free'?'flex':'none';$('#d3-params').style.display=m==='3d'?'block':'none';updateSend()}

// ---------- Canvas view / Projects ----------
const FEATURES=[
{n:'01',name:'AI 数字人',desc:'生成可说话的数字人形象'},{n:'02',name:'AI 数字人直播',desc:'数字人直播间搭建'},{n:'03',name:'AI 数字人短视频',desc:'数字人口播短视频'},{n:'04',name:'IP 形象对话',desc:'让你的 IP 形象开口对话'},{n:'05',name:'AI 绘本',desc:'图文绘本自动生成'},{n:'06',name:'AI 绘本短视频',desc:'绘本转动态短视频'}];
function renderFeatures(){const el=$('#feature-strip');if(!el)return;el.innerHTML=FEATURES.map((f,i)=>`<div class="card"><div class="cover g${(i%8)+1}" style="height:90px"></div><div class="body"><span class="badge">${f.n}</span> <b>${f.name}</b><div class="muted">${f.desc}</div><button class="primary" style="margin-top:8px" onclick="startTypedProject('${f.name}')">开始创作</button></div></div>`).join('')}
function startTypedProject(type){const p=createProjectObj(type+' 项目',type);state.chatProjectId=p.id;go('chat');renderChatProjects();const cp=$('#chat-prompt');if(cp)cp.value='用「'+type+'」创作：';alert('已新建「'+type+'」项目，并打开创作工作台')}
function startCanvasCreation(){const p=createProjectObj('未命名项目','画布项目');editingId=p.id;go('editor',p.id)}
function createProjectObj(title,type){const p={id:Date.now()+Math.floor(Math.random()*999),title:title||'新的视频项目',prompt:'',model:state.model,cap:'video',created:new Date().toLocaleString(),status:'草稿',progress:0,result:null,nodes:[],type:type||'视频项目'};const l=LS.get('pavo_projects',[]);l.unshift(p);LS.set('pavo_projects',l);return p}
function createProject(gotoChat){const list=LS.get('pavo_projects',[]);const p=createProjectObj('新的视频项目 '+(list.length+1));renderProjects();if(gotoChat){state.chatProjectId=p.id;go('chat')}}
function renderProjects(){
  renderFeatures();
  const el=$('#project-list');if(!el)return;
  const list=LS.get('pavo_projects',[]);
  el.innerHTML=list.length?list.map(p=>`<div class="card"><div class="cover g${(p.id%8)+1}"></div><div class="body"><b>${esc(p.title)}</b><div class="muted">${esc(p.type||'')} · ${esc(p.model||'')} · ${esc(p.created||'')}</div><div id="status-${p.id}" class="muted">${esc(p.status||'')}</div><div class="progress"><i id="prog-${p.id}" style="width:${p.progress||0}%"></i></div>${resultHtml(p)}${p.error?`<div class="muted">错误：${esc(p.error)}</div>`:''}<div class="row" style="margin-top:8px"><button onclick="openChatFor(${p.id})">打开工作台</button><button onclick="go('editor',${p.id})">打开画布</button><button onclick="delProject(${p.id})">删除</button></div></div></div>`).join(''):'<p class="muted">暂无项目，点上方「开始创作」或选一个玩法开始。</p>';
}
function delProject(id){LS.set('pavo_projects',LS.get('pavo_projects',[]).filter(p=>p.id!==id));renderProjects()}
function openChatFor(id){state.chatProjectId=id;go('chat')}

// ---------- Chat workspace (real structure) ----------
function chatCap(){return state.chatMode==='image'?'image':'video'}
function renderChatModelOptions(){
  const sel=$('#chat-model');if(!sel)return;
  let names,fallback;
  if(state.chatMode==='image'){names=CHAT_IMAGE_MODELS;fallback='Agnes Image 2.5 Flash'}
  else if(state.chatMode==='story'){names=CHAT_DRAMA_IMAGE_MODELS;fallback='Agnes Image 2.5 Flash'}
  else{names=CHAT_VIDEO_MODELS;fallback='Agnes Video 2.5 Flash'}
  if(!names.includes(state.chatModel))state.chatModel=fallback;
  sel.innerHTML=names.map(m=>`<option ${state.chatModel===m?'selected':''}>${m}</option>`).join('');
  const sel2=$('#chat-model2');if(sel2){if(!CHAT_VIDEO_MODELS.includes(state.chatModel2))state.chatModel2='Agnes Video 2.5 Flash';sel2.innerHTML=CHAT_VIDEO_MODELS.map(m=>`<option ${state.chatModel2===m?'selected':''}>${m}</option>`).join('')}
}
const CHAT_RATIOS={video:['Auto','9:16','3:4','1:1','4:3','16:9','21:9'],image:['Auto','9:16','2:3','3:4','1:1','4:3','3:2','16:9','21:9']};
function renderChatParamOptions(){
  const ratio=$('#chat-ratio');if(ratio){const opts=CHAT_RATIOS[state.chatMode]||CHAT_RATIOS.video;const cur=opts.includes(ratio.value)?ratio.value:'Auto';ratio.innerHTML=opts.map(o=>`<option ${o===cur?'selected':''}>${o}</option>`).join('');ratio.value=cur}
  const size=$('#chat-size');if(size){const opts=state.chatMode==='image'?['1K','2K','4K']:['720P'];const cur=opts.includes(size.value)?size.value:opts[0];size.innerHTML=opts.map(o=>`<option ${o===cur?'selected':''}>${o}</option>`).join('');size.value=cur}
}
function applyChatModeUI(){
  const m=state.chatMode;
  const omni=$('#chat-omni-wrap'),params=$('#chat-params-wrap'),m2=$('#chat-model2-wrap'),dur=$('#chat-dur-row');
  if(omni)omni.style.display=(m==='video')?'':'none';
  if(params)params.style.display=(m==='story')?'none':'';
  if(m2)m2.style.display=(m==='story')?'':'none';
  if(dur)dur.style.display=(m==='video')?'':'none';
  const assetW=$('#chat-asset-wrap');if(assetW)assetW.style.display=(m==='story')?'none':'';
  const credit=$('#chat-credit');if(credit)credit.style.display=(m==='story')?'none':'';
  const prompt=$('#chat-prompt');if(prompt)prompt.placeholder=(m==='image')?'描述你想要的图片，尽情发挥想象吧～':'你只管发出指令或上传参考，Pavo来搞定一切';
  const sel=$('#chat-mode-sel');if(sel)sel.value=m;
  renderChatParamOptions();
  renderChatModelOptions();updateParamsPill();updateChatNote();updateChatSend();
}
function syncChatModel(){applyChatModeUI()}
function setChatMode(m){state.chatMode=m;applyChatModeUI()}
function updateParamsPill(){
  const pill=$('#chat-params-pill');if(!pill)return;
  const ratio=$('#chat-ratio')?.value||'Auto';
  if(state.chatMode==='image')pill.textContent=ratio+'·'+($('#chat-size')?.value||'1K')+' ▾';
  else if(state.chatMode==='video')pill.textContent=ratio+'·'+($('#chat-duration')?.value||'4')+'s·720p ▾';
  const credit=$('#chat-credit');if(credit)credit.textContent=isConfigured(chatCap())?'按API计费':'✦ 0';
}
function toggleChatParams(e){e.stopPropagation();$('#chat-params-pop').classList.toggle('open')}
function updateChatNote(){const el=$('#chat-mode-note');if(el)el.innerHTML=isConfigured(chatCap())?'真实模式：将调用你配置的 API':'<span class="badge demo-badge">演示模式：未配置API</span>';updateParamsPill()}
function updateChatSend(){const sb=$('#chat-send');if(sb)sb.disabled=!($('#chat-prompt')?.value||'').trim()}
function openInfoModal(kind){
  const txt=kind==='使用入门'?'使用入门：1）在输入框描述你想生成的内容；2）选模式（剧情短片/图片生成/视频生成）与模型；3）按需调参数；4）点发送，结果会出现在下方记录里，可保存到项目。（本地通用说明）':'创作建议：描述尽量具体——主体、场景、镜头运动、光线与时长分开写；先用短提示词试一版，再逐步加细节；参考图能显著提高一致性。（本地通用建议）';
  openModal(`<h3>${kind}</h3><p>${txt}</p><button onclick="closeModal()">知道了</button>`);
}
function renderChatProjects(){
  const el=$('#chat-projects');if(!el)return;
  const list=LS.get('pavo_projects',[]);
  el.innerHTML=list.length?list.map(p=>`<button class="chat-proj ${state.chatProjectId===p.id?'active':''}" onclick="state.chatProjectId=${p.id};renderChatProjects();renderChatResults()">${esc(p.title)}<small>${esc(p.created||'')} · ${esc(p.status||'')}</small></button>`).join(''):'<p class="muted">暂无项目</p>';
}
function newChatWork(){const p=createProjectObj('新作品 '+(LS.get('pavo_projects',[]).length+1));state.chatProjectId=p.id;renderChatProjects();renderChatResults();const cp=$('#chat-prompt');if(cp)cp.focus()}
function chatResults(){return LS.get('pavo_chat_results',[])}
function addGenerationRecord(rec){const all=chatResults();all.unshift(rec);LS.set('pavo_chat_results',all);if(document.querySelector('#chat-results'))renderChatResults();if(document.querySelector('#chat-projects'))renderChatProjects()}
async function chatGenerate(){
  const prompt=$('#chat-prompt').value.trim();if(!prompt)return alert('先输入提示词');
  const cap=chatCap();
  const opts={ratio:$('#chat-ratio')?.value||'Auto',duration:+($('#chat-duration')?.value||4),size:$('#chat-size')?.value||'',model:state.chatModel,mode:state.chatMode,omni:state.chatOmniMode,asset:state.chatAsset};
  const rec={id:Date.now(),projectId:state.chatProjectId,cap,prompt,model:state.chatMode==='story'?(state.chatModel+' + '+state.chatModel2):state.chatModel,created:new Date().toLocaleString(),status:'生成中',result:null,opts};
  const all=chatResults();all.unshift(rec);LS.set('pavo_chat_results',all);renderChatResults();
  try{
    const {result,real}=await runGeneration(cap,prompt,opts);
    Object.assign(rec,{status:real?'已完成（真实API）':'已完成（演示模式）',result});
  }catch(e){Object.assign(rec,{status:'已完成（演示模式，真实调用失败）',result:{type:cap+'-demo',text:''},error:e.message});alert('真实 API 调用失败：'+e.message+'\n已回退演示模式。')}
  const all2=chatResults().map(r=>r.id===rec.id?rec:r);LS.set('pavo_chat_results',all2);renderChatResults();
}
function renderChatResults(){
  const el=$('#chat-results');if(!el)return;
  const list=chatResults().filter(r=>!state.chatProjectId||r.projectId===state.chatProjectId||!r.projectId);
  el.innerHTML=list.length?list.map(r=>`<div class="panel"><div class="row between"><b>${r.cap==='video'?'🎥 视频':r.cap==='llm'?'💬 文本':'🖼 图像'} · ${esc(r.model)}</b><span class="muted">${esc(r.created)} · ${esc(r.status)}</span></div><p>${esc(r.prompt)}</p>${r.result?resultHtml({id:r.id,result:r.result}):'<div class="progress"><i style="width:60%"></i></div>'}${r.error?`<div class="muted">错误：${esc(r.error)}</div>`:''}<div class="row" style="margin-top:8px"><button onclick="saveResultToProject(${r.id})">保存到项目</button><button onclick="downloadResult(${r.id})">下载占位</button><button onclick="copyResultPrompt(${r.id})">复制提示词</button></div></div>`).join(''):'<p class="muted">暂无生成记录，在上方输入提示词点发送。</p>';
}
function saveResultToProject(id){const r=chatResults().find(x=>x.id===id);if(!r)return;const list=LS.get('pavo_projects',[]);let p=list.find(x=>x.id===r.projectId);if(!p){p=createProjectObj(r.prompt.slice(0,24)||'生成项目');}p.result=r.result;p.status=r.status;p.prompt=r.prompt;LS.set('pavo_projects',LS.get('pavo_projects',[]).map(x=>x.id===p.id?p:x));alert('已保存到项目「'+p.title+'」，在画布页可查看')}
function downloadResult(id){const r=chatResults().find(x=>x.id===id);if(!r)return;if(r.result&&r.result.url){const a=document.createElement('a');a.href=r.result.url;a.download='pavo-result';a.target='_blank';a.click();return}const blob=new Blob(['Pavo Clone 演示结果占位\n提示词：'+r.prompt+'\n模型：'+r.model+'\n时间：'+r.created],{type:'text/plain'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='pavo-result-'+r.id+'.txt';a.click();URL.revokeObjectURL(a.href)}
function copyResultPrompt(id){const r=chatResults().find(x=>x.id===id);if(r&&navigator.clipboard)navigator.clipboard.writeText(r.prompt);alert('提示词已复制')}

// ---------- Canvas Editor + Agent panel ----------
let editingId=null;
function currentProject(){return LS.get('pavo_projects',[]).find(x=>x.id===editingId)}
function saveProject(p){LS.set('pavo_projects',LS.get('pavo_projects',[]).map(x=>x.id===p.id?p:x))}
function renameProject(v){const p=currentProject();if(!p)return;p.title=v||p.title;saveProject(p);renderEditor()}
function createProjectInEditor(){const p=createProjectObj('未命名项目','画布项目');editingId=p.id;go('editor',p.id);renderEditor();renderAgent()}
function toggleNodeSearch(){const s=$('#node-search');if(s)s.style.display=s.style.display==='none'?'':'none'}
function ensureNodeIds(p){p.nodes=p.nodes||[];p.connections=p.connections||[];let dirty=false;p.nodes.forEach((n,i)=>{if(!n.id){n.id='nd'+(p.id||0)+'-'+i+'-'+Math.random().toString(36).slice(2,7);dirty=true}});return dirty}
function nodeById(p,id){return (p.nodes||[]).find(n=>n.id===id)}
function renderEditor(){
  const p=currentProject();const ti=$('#editor-title-input');if(ti)ti.value=p?p.title:'';
  const area=$('#canvas-nodes');const empty=$('#canvas-empty'),quick=$('#quick-cards');
  const nodes=p?(p.nodes||[]):[];
  if(p)ensureNodeIds(p);
  if(empty)empty.style.display=nodes.length?'none':'block';
  if(quick)quick.style.display=nodes.length?'none':'flex';
  const typeF=$('#node-filter-type')?.value||'全部',q=($('#node-search')?.value||'').toLowerCase();
  const shown=nodes.filter(n=>(typeF==='全部'||n.type===typeF)&&(!q||(n.text||'').toLowerCase().includes(q)));
  if(area){
    const shownIds=new Set(shown.map(n=>n.id));
    const edges=(p?.connections||[]).filter(c=>shownIds.has(c.from)&&shownIds.has(c.to)).map(c=>{
      const a=nodeById(p,c.from),b=nodeById(p,c.to);
      const x1=a.x+180,y1=a.y+34,x2=b.x,y2=b.y+34,mx=(x1+x2)/2;
      const sel=state.selectedConn===c.id;
      return `<path d="M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}" class="edge${sel?' sel':''}" onclick="selectConnection('${c.id}');event.stopPropagation()"><title>连线：点击选中后可删除</title></path>`;
    }).join('');
    area.innerHTML=`<svg id="canvas-edges" width="2400" height="1400" style="position:absolute;left:0;top:0;overflow:visible;pointer-events:none">${edges}</svg>`+shown.map(n=>{const i=nodes.indexOf(n);const pending=state.pendingPort===n.id;return `<div class="node${pending?' linking':''}" style="left:${n.x}px;top:${n.y}px"><span class="port in" title="输入端口" onclick="portClick('${n.id}','in');event.stopPropagation()">●</span><b>${esc(n.type)}</b><br>${esc(n.text||'')}<br><button onclick="delNode(${i})">删</button><span class="port out" title="输出端口：先点这里，再点另一节点的输入端口连线" onclick="portClick('${n.id}','out');event.stopPropagation()">●</span></div>`}).join('');
    const svg=$('#canvas-edges');if(svg)svg.style.pointerEvents='none';
    $$('#canvas-edges path').forEach(pth=>pth.style.pointerEvents='stroke');
  }
  const ca=$('#conn-actions');
  if(ca){const nConn=(p?.connections||[]).length;ca.innerHTML=nConn?`<span class="muted">连线 ${nConn} 条${state.selectedConn?'（已选中 1 条）':''}</span> <button onclick="deleteSelectedConnection()" ${state.selectedConn?'':'disabled'}>删除连线</button> <button onclick="clearConnections()">清除连线</button>`:'<span class="muted">连线：点节点右侧 ● 输出端口，再点另一节点左侧 ● 输入端口</span>'}
  const listEl=$('#editor-node-list');
  if(listEl)listEl.innerHTML=nodes.length?shown.map(n=>`<div class="muted" style="padding:4px 0">· ${esc(n.type)}：${esc(n.text||'')}</div>`).join(''):'<p class="muted">暂无节点</p>';
  const zv=$('#zoom-val');if(zv)zv.textContent=state.zoom+'%';
  if(area)area.style.transform='scale('+(state.zoom/100)+')';
  renderMinimap();
}
function addNode(type,text,x,y){const p=currentProject();if(!p)return alert('先创建一个项目');ensureNodeIds(p);const n={id:'nd'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),type,text:text||$('#node-text')?.value||(type+' 节点'),x:x??(30+p.nodes.length*40),y:y??(30+p.nodes.length*30)};if(state.gridSnap){n.x=Math.round(n.x/20)*20;n.y=Math.round(n.y/20)*20}p.nodes.push(n);saveProject(p);renderEditor();return n}
function connectNodes(fromId,toId){const p=currentProject();if(!p||fromId===toId)return null;ensureNodeIds(p);if(!nodeById(p,fromId)||!nodeById(p,toId))return null;if(p.connections.some(c=>c.from===fromId&&c.to===toId))return p.connections.find(c=>c.from===fromId&&c.to===toId);const c={id:'cn'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),from:fromId,to:toId};p.connections.push(c);saveProject(p);renderEditor();return c}
function portClick(nodeId,kind){const p=currentProject();if(!p)return;
  if(kind==='out'){state.pendingPort=(state.pendingPort===nodeId)?null:nodeId;renderEditor();return}
  if(state.pendingPort&&state.pendingPort!==nodeId){connectNodes(state.pendingPort,nodeId);state.pendingPort=null;renderEditor()}
  else if(state.pendingPort===nodeId){state.pendingPort=null;renderEditor()}
}
function selectConnection(id){state.selectedConn=(state.selectedConn===id)?null:id;renderEditor()}
function deleteConnection(id){const p=currentProject();if(!p)return;p.connections=(p.connections||[]).filter(c=>c.id!==id);if(state.selectedConn===id)state.selectedConn=null;saveProject(p);renderEditor()}
function deleteSelectedConnection(){if(state.selectedConn)deleteConnection(state.selectedConn)}
function clearConnections(){const p=currentProject();if(!p)return;p.connections=[];state.selectedConn=null;state.pendingPort=null;saveProject(p);renderEditor()}
function addNodeAt(e){const rect=e.currentTarget?e.currentTarget.getBoundingClientRect():{left:0,top:0};const x=(e.offsetX??((e.clientX||0)-rect.left)),y=(e.offsetY??((e.clientY||0)-rect.top));addNode('文本','',Math.max(0,x-60),Math.max(0,y-20))}
function delNode(i){const p=currentProject();if(!p)return;const removed=p.nodes[i];p.nodes.splice(i,1);if(removed&&removed.id){p.connections=(p.connections||[]).filter(c=>c.from!==removed.id&&c.to!==removed.id)}saveProject(p);renderEditor()}
function quickCard(name){const map={'角色四视图':'图片','参考生视频':'视频','音色克隆':'音频'};addNode(map[name]||'文本',name)}
function toggleAddNodeMenu(e){e.stopPropagation();$('#add-node-menu').classList.toggle('open')}
function editorUpload(e){const f=e.target.files&&e.target.files[0];if(!f)return;addNode('图片',f.name)}
function tidyNodes(){const p=currentProject();if(!p)return;(p.nodes||[]).forEach((n,i)=>{n.x=30+(i%3)*220;n.y=30+Math.floor(i/3)*130});saveProject(p);renderEditor()}
function renderMinimap(){const m=$('#minimap');if(!m||m.style.display!=='block')return;const p=currentProject();if(!p){m.textContent='小地图';return}m.innerHTML=`小地图<br>${(p.nodes||[]).length} 节点 · ${(p.connections||[]).length} 连线`}
function toggleMinimap(){const m=$('#minimap');if(m)m.style.display=(m.style.display==='block')?'none':'block';renderMinimap()}
function setZoom(d){state.zoom=Math.max(20,Math.min(200,state.zoom+d));renderEditor()}
// Agent sessions
function agentSessions(){return LS.get('pavo_agent_sessions',[])}
function saveSessions(l){LS.set('pavo_agent_sessions',l)}
function currentSession(){
  let list=agentSessions();let s=list.find(x=>x.id===state.agentSessionId);
  if(!s){s={id:Date.now(),projectId:editingId,msgs:[]};list.unshift(s);saveSessions(list);state.agentSessionId=s.id}
  return s;
}
function updateSession(s){saveSessions(agentSessions().map(x=>x.id===s.id?s:x))}
function renderAgent(){
  const panel=$('#agent-panel');if(!panel)return;
  const s=currentSession();
  const recs=$('#agent-recs');if(recs){const all=allSkills();const rot=[];for(let i=0;i<3;i++)rot.push(all[(state.agentRecOffset+i)%all.length]);recs.innerHTML=rot.map(sk=>`<button style="margin:3px" onclick="agentUseSkill(${skillIdx(sk.name)})">${esc(sk.name)}</button>`).join('')}
  const msgs=$('#agent-msgs');if(msgs)msgs.innerHTML=s.msgs.map(m=>`<div class="amsg ${m.r}"><b>${m.r==='user'?'我':'Agent'}：</b>${esc(m.t)}</div>`).join('');
  const nb=$('#agent-new-btn');if(nb)nb.disabled=s.msgs.length===0;
  const sh=$('#agent-share-btn');if(sh)sh.disabled=s.msgs.length===0;
  renderAgentOptions();
}
function renderAgentOptions(){
  const el=$('#agent-skill-options');if(!el)return;const f=state.skillFlow;
  if(!f){el.innerHTML='';return}
  if(!f.submitted){
    el.innerHTML=`<div class="panel" style="margin:8px 0"><p><b>你想做什么？</b></p>${['从零聊出一个 Skill','更新我的 Skill','自测我的 Skill'].map((t,i)=>`<button class="${f.choice===i+1?'primary':''}" style="display:block;width:100%;text-align:left;margin:4px 0" onclick="chooseSkillOption(${i+1})">${i+1}. ${t}</button>`).join('')}<div class="row" style="margin-top:8px"><button onclick="ignoreSkillFlow()">忽略</button><button class="accent" onclick="submitSkillOption()">提交</button></div></div>`;
  }else if(f.readySave){
    el.innerHTML=`<div class="panel" style="margin:8px 0"><p class="muted">这段对话可以保存为你的 Skill。</p><button class="accent" onclick="saveSkillFromAgent()">保存为我的Skill</button> <button onclick="ignoreSkillFlow()">忽略</button></div>`;
  }else el.innerHTML='';
}
function rotateAgentSkills(){state.agentRecOffset=(state.agentRecOffset+3)%allSkills().length;renderAgent()}
function agentUseSkill(i){const s=allSkills()[i];if(!s)return;const inp=$('#agent-input');if(inp)inp.value='/'+s.name+' '}
function cycleAgentModel(){const list=MODELS.llm;const cur=$('#agent-model-name')?.textContent||list[0];const nxt=list[(list.indexOf(cur)+1)%list.length];if($('#agent-model-name'))$('#agent-model-name').textContent=nxt;state.model=nxt}
function openAgentSkillPicker(){openModal('<h3>选择技能</h3>'+allSkills().slice(0,20).map(s=>`<button style="margin:3px" onclick="agentUseSkill(${skillIdx(s.name)});closeModal()">${esc(s.name)}</button>`).join('')+'<div style="margin-top:10px"><button onclick="closeModal()">关闭</button></div>')}
function openAgentSettings(){openModal('<h3>Agent 设置</h3><p class="muted">模型与技能在下方工具栏切换；水印设置在头像菜单中。本面板为本地等价实现。</p><button onclick="closeModal()">关闭</button>')}
function openAgentHistory(){const list=agentSessions();openModal('<h3>历史对话</h3>'+(list.length?list.map(s=>`<button style="display:block;width:100%;text-align:left;margin:4px 0" onclick="loadAgentSession(${s.id})">对话 ${new Date(s.id).toLocaleString()} · ${s.msgs.length} 条消息</button>`).join(''):'<p class="muted">暂无历史对话</p>')+'<button onclick="closeModal()">关闭</button>')}
function loadAgentSession(id){state.agentSessionId=id;closeModal();renderAgent()}
function newAgentSession(){const s={id:Date.now(),projectId:editingId,msgs:[]};const l=agentSessions();l.unshift(s);saveSessions(l);state.agentSessionId=s.id;state.skillFlow=null;renderAgent()}
function shareAgent(){const s=currentSession();if(navigator.clipboard)navigator.clipboard.writeText('Agent 对话（本地复刻）共 '+s.msgs.length+' 条消息');alert('已复制分享信息（本地占位链接）')}
function collapseAgent(){$('#agent-panel').style.display='none';$('#agent-reopen').style.display='block'}
function expandAgent(){$('#agent-panel').style.display='';$('#agent-reopen').style.display='none'}
async function agentSend(){
  const inp=$('#agent-input');const text=(inp?.value||'').trim();if(!text)return;
  const s=currentSession();s.msgs.push({r:'user',t:text});if(inp)inp.value='';updateSession(s);renderAgent();
  if(state.skillFlow&&state.skillFlow.submitted){
    s.msgs.push({r:'agent',t:'收到。我按「'+text.slice(0,30)+'」先整理成 Skill 草稿（本地演示回复）。你可以继续补充，或直接保存为你的 Skill。'});
    if(state.skillFlow.choice===1)state.skillFlow.readySave=true;
    updateSession(s);renderAgent();return;
  }
  if(isConfigured('llm')){
    try{const r=await callReal('llm',text,{});s.msgs.push({r:'agent',t:r.text||''});updateSession(s);renderAgent();return}
    catch(e){s.msgs.push({r:'agent',t:'（真实 API 调用失败，已回退演示回复：'+e.message+'）'});updateSession(s);renderAgent();return}
  }
  s.msgs.push({r:'agent',t:'（演示回复：未配置 Agent API）收到你的想法。你可以用 / 调用 Skill、用 @ 引用资产，或点「新建Skill」让我陪你从零聊出一个 Skill。'});updateSession(s);renderAgent();
}
// Create-Skill agent flow (from Skills 新建Skill ▾)
function startSkillAgentFlow(){
  hideMenus();
  const p=createProjectObj('Skill 创作画布','画布项目');editingId=p.id;
  const s={id:Date.now(),projectId:p.id,msgs:[{r:'agent',t:'你想做什么？'}]};const l=agentSessions();l.unshift(s);saveSessions(l);state.agentSessionId=s.id;
  state.skillFlow={choice:null,submitted:false,readySave:false};
  go('editor',p.id);renderEditor();renderAgent();
}
function chooseSkillOption(n){if(state.skillFlow)state.skillFlow.choice=n;renderAgentOptions()}
function submitSkillOption(){
  const f=state.skillFlow;if(!f)return;if(!f.choice)return alert('先选一个选项');
  f.submitted=true;const s=currentSession();
  const replies={1:'好，我们从零聊一个 Skill。请在下方输入：你想做的 Skill 是什么、给谁用、输入什么得到什么。',2:'更新模式（本地演示）：把你想更新的 Skill 名称和想改的地方发给我。',3:'自测模式（本地演示）：描述要自测的 Skill，我会陪你走一遍测试对话。'};
  s.msgs.push({r:'agent',t:replies[f.choice]});updateSession(s);renderAgent();
}
function ignoreSkillFlow(){state.skillFlow=null;renderAgentOptions()}
function saveSkillFromAgent(){
  const s=currentSession();const lastUser=[...s.msgs].reverse().find(m=>m.r==='user');
  const name=(lastUser?lastUser.t.slice(0,20):'')||('我的新 Skill');
  const list=customSkills();list.push({name,cat:'自媒体创作',fav:0,use:0,desc:'通过 Agent 对话创建（本地）',tpl:'{prompt}',custom:true});LS.set('pavo_custom_skills',list);
  if(state.skillFlow)state.skillFlow.readySave=false;
  alert('已保存到 Skill 广场「我的」：'+name);renderAgentOptions();
}
function openShortcuts(){openModal('<h3>快捷键</h3><p>· Alt+Shift+F：整理画布</p><p>· 双击画布：新建文本节点</p><p>· 输入 @：引用资产；输入 /：调用技能（本地通用说明）</p><button onclick="closeModal()">关闭</button>')}

// ---------- Assets picker ----------
function openAssetPicker(target){
  const items=allVisualItems();
  openModal('<h3>选择资产（@资产）</h3>'+(items.length?items.map(a=>`<button style="display:block;width:100%;text-align:left;margin:4px 0" onclick="pickAsset('${esc(a.name)}','${target}')">${esc(a.name)} <span class="muted">${esc(a.kind)}</span></button>`).join(''):'<p class="muted">暂无资产，先去创作资产上传或生成。</p>')+'<button onclick="closeModal()">取消</button>');
}
function pickAsset(name,target){
  closeModal();
  if(target==='chat'){state.chatAsset=name;const chip=$('#chat-asset-chip');if(chip)chip.innerHTML=`<span class="chip">@${esc(name)} ✕</span>`;alert('已引用资产 @'+name)}
  else{addNode('图片','@'+name)}
}

// ---------- Visuals /assets -> /visuals ----------
const VISUAL_SEED=[
{id:'vs1',kind:'image',name:'海报示例图',date:'2026-12-02',size:'2.3 MB',dur:'',src:''},
{id:'vs2',kind:'video',name:'城市夜景片段',date:'2026-12-02',size:'18 MB',dur:'0:05',src:''},
{id:'vs3',kind:'audio',name:'旁白示例音',date:'2026-12-02',size:'1.1 MB',dur:'0:30',src:''},
{id:'vs4',kind:'short',name:'短剧第1集',date:'2026-12-01',size:'42 MB',dur:'2:19',src:''},
{id:'vs5',kind:'3d',name:'预演场景A',date:'2026-12-01',size:'6.8 MB',dur:'',src:''},
{id:'vs6',kind:'image',name:'角色设定图',date:'2026-12-01',size:'3.0 MB',dur:'',src:''},
{id:'vs7',kind:'video',name:'海边延时',date:'2026-11-30',size:'25 MB',dur:'0:12',src:''}];
const VISUAL_SUBCATS=['全部','图片','视频','音频','短片','3D'];
const KIND_LABEL={image:'图片',video:'视频',audio:'音频',short:'短片','3d':'3D'};
function allVisualItems(){
  const hidden=LS.get('pavo_assets_hidden',[]);
  const uploads=LS.get('pavo_assets',[]).map(a=>({id:a.id,kind:'image',name:a.name,date:'本地上传',size:'—',dur:'',src:a.src,source:'上传'}));
  const extra=LS.get('pavo_visual_extra',[]);
  const gen=[];
  LS.get('pavo_projects',[]).forEach(p=>{if(p.result&&(p.result.type==='image'||p.result.type==='video')&&p.result.url)gen.push({id:'gen-p'+p.id,kind:p.result.type,name:p.title,date:'生成',size:'—',dur:'',src:p.result.url,source:'生成结果'})});
  chatResults().forEach(r=>{if(r.result&&r.result.url)gen.push({id:'gen-c'+r.id,kind:r.cap,name:r.prompt.slice(0,20),date:'生成',size:'—',dur:'',src:r.result.url,source:'生成结果'})});
  return VISUAL_SEED.concat(extra,uploads,gen).filter(a=>!hidden.includes(a.id));
}
// compat for older code paths
function allAssets(){return allVisualItems()}
function setVisualTab(t){state.visualTab=t;$$('#visual-tabs button').forEach(b=>b.classList.toggle('active',b.dataset.vtab===t));renderVisuals()}
function setAssetTab(t){state.visualSubcat=t==='all'?'全部':(t==='image'?'图片':'视频');go('visuals');renderVisuals()}
function renderVisuals(){
  const vc=$('#visual-created'),vs=$('#visual-subjects'),vp=$('#visual-published');if(!vc)return;
  vc.style.display=state.visualTab==='created'?'':'none';
  vs.style.display=state.visualTab==='subjects'?'':'none';
  vp.style.display=state.visualTab==='published'?'':'none';
  if(state.visualTab==='subjects')return renderSubjects();
  if(state.visualTab==='published')return renderPublished();
  $('#visual-subcats').innerHTML=VISUAL_SUBCATS.map(c=>`<button class="${state.visualSubcat===c?'primary':''}" onclick="state.visualSubcat='${c}';renderVisuals()">${c}</button>`).join('');
  const q=($('#visual-search')?.value||'').toLowerCase();
  let list=allVisualItems().filter(a=>(state.visualSubcat==='全部'||KIND_LABEL[a.kind]===state.visualSubcat)&&a.name.toLowerCase().includes(q));
  const groups={};list.forEach(a=>{(groups[a.date]=groups[a.date]||[]).push(a)});
  const bd=$('#batch-delete-btn');if(bd)bd.style.display=state.visualMulti?'':'none';
  $('#visual-groups').innerHTML=list.length?Object.keys(groups).sort().reverse().map(d=>`<h4>${esc(d)}</h4><div class="grid">${groups[d].map(a=>visualCard(a)).join('')}</div>`).join(''):'<p class="muted">暂无资产。点上方「上传」，或生成内容后会自动汇入。</p>';
}
function visualCard(a){
  const checked=state.visualChecked.includes(a.id);
  return `<div class="card">${a.src?(a.kind==='image'?`<img src="${a.src}" style="width:100%;height:150px;object-fit:cover">`:`<video src="${a.src}" controls style="width:100%;height:150px;object-fit:cover"></video>`):`<div class="cover g${(String(a.id).length%8)+1}"></div>`}<div class="body"><b>${esc(a.name)}</b><div class="muted">${KIND_LABEL[a.kind]||a.kind} · ${esc(a.size||'—')}${a.dur?' · '+esc(a.dur):''}</div>${state.visualMulti?`<label style="margin:6px 0"><input type="checkbox" ${checked?'checked':''} style="width:auto" onchange="toggleAssetCheck('${a.id}',this.checked)"> 选中</label>`:''}<div class="row" style="margin-top:8px"><button onclick="downloadAsset('${a.id}')">下载</button><button onclick="sendAssetToCanvas('${a.id}')">发送到画布</button><button onclick="assetMore('${a.id}')">更多</button></div></div></div>`;
}
function toggleAssetCheck(id,on){state.visualChecked=on?state.visualChecked.concat(id):state.visualChecked.filter(x=>x!==id)}
function toggleBatchMenu(e){e.stopPropagation();$('#batch-menu').classList.toggle('open')}
function toggleMultiMode(){state.visualMulti=!state.visualMulti;if(!state.visualMulti)state.visualChecked=[];renderVisuals()}
function batchDeleteAssets(){state.visualChecked.forEach(id=>delAsset(id,true));state.visualChecked=[];state.visualMulti=false;renderVisuals();alert('已批量删除（本地）')}
function delAsset(id,silent){
  if(String(id).startsWith('up')){LS.set('pavo_assets',LS.get('pavo_assets',[]).filter(a=>a.id!==id))}
  else if(String(id).startsWith('exp')){LS.set('pavo_visual_extra',LS.get('pavo_visual_extra',[]).filter(a=>a.id!==id))}
  else{const h=LS.get('pavo_assets_hidden',[]);if(!h.includes(id))h.push(id);LS.set('pavo_assets_hidden',h)}
  if(!silent)renderVisuals();
}
function assetMore(id){openModal('<h3>更多操作</h3><p class="muted">该资产的更多操作（本地）。</p><button style="color:#F26D6D" onclick="delAsset(\''+id+'\');closeModal();renderVisuals()">删除</button> <button onclick="closeModal()">取消</button>')}
function downloadAsset(id){const a=allVisualItems().find(x=>x.id===id);if(!a)return;if(a.src){const l=document.createElement('a');l.href=a.src;l.download=a.name;l.target='_blank';l.click();return}const blob=new Blob(['Pavo Clone 资产占位\n名称：'+a.name],{type:'text/plain'});const l=document.createElement('a');l.href=URL.createObjectURL(blob);l.download=a.name+'.txt';l.click();URL.revokeObjectURL(l.href)}
function sendAssetToCanvas(id){const a=allVisualItems().find(x=>x.id===id);let p=currentProject()||LS.get('pavo_projects',[])[0];if(!p)p=createProjectObj('未命名项目','画布项目');editingId=p.id;go('editor',p.id);addNode(a&&(a.kind==='video'||a.kind==='short')?'视频':'图片',a?a.name:'资产')}
function visualUpload(e){const f=e.target.files&&e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const assets=LS.get('pavo_assets',[]);assets.unshift({id:'up'+Date.now(),kind:'image',name:f.name,src:r.result,source:'上传'});LS.set('pavo_assets',assets);renderVisuals()};r.readAsDataURL(f)}
// Subjects
const SUBJECT_SEED=[{name:'小土豆',type:'角色',tag:'角色-动漫'},{name:'都市女孩',type:'角色',tag:'角色-写实'},{name:'海边小镇',type:'场景',tag:'角色-3D'},{name:'旧木桌',type:'道具',tag:'角色-漫剧'}];
function allSubjects(){return SUBJECT_SEED.concat(LS.get('pavo_subjects',[]))}
function setSubjectTab(t){state.subjectTab=t;$$('#subject-tabs button').forEach(b=>b.classList.toggle('active',b.dataset.sutab===t));renderSubjects()}
function renderSubjects(){const el=$('#subject-grid');if(!el)return;const list=allSubjects().filter(s=>s.type===state.subjectTab);el.innerHTML=list.length?list.map((s,i)=>`<div class="card"><div class="cover g${(i%8)+1}"></div><div class="body"><b>${esc(s.name)}</b><div class="muted">${esc(s.type)} · <span class="badge">${esc(s.tag)}</span></div></div></div>`).join(''):'<p class="muted">暂无该类主体，点「新建主体」添加。</p>'}
function openSubjectModal(){openModal(`<h3>新建主体</h3><label>名称</label><input id="subj-name"><label>类型</label><select id="subj-type"><option>角色</option><option>场景</option><option>道具</option></select><label>标签</label><select id="subj-tag"><option>角色-动漫</option><option>角色-漫剧</option><option>角色-3D</option><option>角色-写实</option></select><div class="row" style="margin-top:12px"><button class="primary" onclick="saveSubject()">保存</button><button onclick="closeModal()">取消</button></div>`)}
function saveSubject(){const n=$('#subj-name').value.trim();if(!n)return alert('请填名称');const type=$('#subj-type').value||'角色',tag=$('#subj-tag').value||'角色-动漫';const l=LS.get('pavo_subjects',[]);l.push({name:n,type,tag});LS.set('pavo_subjects',l);closeModal();state.subjectTab=type;$$('#subject-tabs button').forEach(b=>b.classList.toggle('active',b.dataset.sutab===type));renderSubjects();alert('主体已保存（本地）')}
function renderPublished(){const el=$('#published-list');if(!el)return;const ids=LS.get('pavo_published',[]);const works=WORKS.filter(w=>ids.includes(w.id));el.innerHTML=works.length?works.map(workCard).join(''):'<p class="muted">暂无已发布作品。在作品详情页点「发布」后会显示在这里。</p>'}
// compat alias
function renderAssets(){renderVisuals()}

// ---------- 3D-BOX list + editor ----------
function update3DSend(){const sb=$('#d3-list-send');if(sb)sb.disabled=!($('#d3-prompt')?.value||'').trim()}
function new3DItem(name,prompt){return{id:Date.now()+Math.floor(Math.random()*999),name:name||'未命名3D项目',prompt:prompt||'',model:$('#d3-model')?.value||'Agnes Video 2.5 Flash',ratio:$('#d3-list-ratio')?.value||'16:9',duration:$('#d3-list-duration')?.value||'自动',objects:[],lights:[],cameras:[],keyframes:[],settings:{bg:'#0D1017',ground:'#1A2130',fog:false,grid:true,axis:true,rotate:false},shots:[{scene:'默认场景',camera:'全景固定机位',role:'主角',desc:'开场镜头，交代环境'}]}}
function create3DFromPrompt(){const prompt=$('#d3-prompt').value.trim();if(!prompt)return;const item=new3DItem(prompt.slice(0,24),prompt);const l=LS.get('pavo_3d',[]);l.unshift(item);LS.set('pavo_3d',l);render3D();go('3deditor',item.id)}
function create3D(){const item=new3DItem('未命名3D项目','');const l=LS.get('pavo_3d',[]);l.unshift(item);LS.set('pavo_3d',l);render3D();go('3deditor',item.id);return item}
function createNew3DProject(){const item=new3DItem('未命名3D项目','');const l=LS.get('pavo_3d',[]);l.unshift(item);LS.set('pavo_3d',l);state.editing3dId=item.id;go('3deditor',item.id);render3DEditor()}
function render3D(){const el=$('#d3-list');if(!el)return;const list=LS.get('pavo_3d',[]);el.innerHTML=list.length?list.map(d=>`<div class="card"><div class="cover g${(d.id%8)+1}"></div><div class="body"><b>${esc(d.name)}</b><div class="muted">比例 ${esc(d.ratio)} · 时长 ${esc(d.duration)} · ${(d.objects||[]).length} 个物体</div><div class="row" style="margin-top:8px"><button class="primary" onclick="go('3deditor',${d.id})">打开编辑器</button><button onclick="del3D(${d.id})">删除</button></div></div></div>`).join(''):'<p class="muted">暂无3D-BOX项目…在上方输入 3D 预演描述并发送，创建第一个。</p>'}
function del3D(id){LS.set('pavo_3d',LS.get('pavo_3d',[]).filter(x=>x.id!==id));render3D()}
function current3D(){return LS.get('pavo_3d',[]).find(x=>x.id===state.editing3dId)}
function save3DItem(item){LS.set('pavo_3d',LS.get('pavo_3d',[]).map(x=>x.id===item.id?item:x))}
function toggle3DMenu(e){e.stopPropagation();$('#d3-menu').classList.toggle('open')}
function toggle3DAddMenu(e){e.stopPropagation();$('#d3-add-menu').classList.toggle('open')}
function toggleSnap(el){state.snapOn=!state.snapOn;if(el)el.classList.toggle('active',state.snapOn)}
function set3DTab(t){state.d3Tab=t;$$('#d3-tabs button').forEach(b=>b.classList.toggle('active',b.dataset.dtab===t));['scene','camera','role'].forEach(k=>{const el=$('#d3-tab-'+k);if(el)el.style.display=k===t?'':'none'})}
function render3DEditor(){
  const d=current3D();const title=$('#d3e-title');if(!title)return;
  if(!d){title.textContent='3D 项目（先在列表新建/选择一条）';return}
  title.textContent=d.name;
  renderUser();
  const stage=$('#d3-stage');if(stage)stage.style.background=d.settings?.bg||'#0D1017';
  ensure3DTransforms(d.objects);ensure3DTransforms(d.lights,1.5);ensure3DTransforms(d.cameras,2);
  const tree=$('#d3-tree');if(tree){const items=[...(d.objects||[]).map(o=>({sec:'objects',o})),...(d.lights||[]).map(o=>({sec:'lights',o})),...(d.cameras||[]).map(o=>({sec:'cameras',o}))];tree.innerHTML=items.length?items.map(({sec,o})=>`<div class="row between" style="padding:3px 0;${state.selected3d&&state.selected3d.sec===sec&&state.selected3d.id===o.id?'background:rgba(124,140,255,.16);border-radius:6px':''}"><span style="cursor:pointer" onclick="selectSceneObj('${sec}',${o.id})">${sec==='objects'?'🧊':sec==='lights'?'💡':'🎥'} ${esc(o.label)}</span><button onclick="delSceneObj('${sec}',${o.id})">删</button></div>`).join(''):'<p class="muted">场景为空</p>'}
  const lights=$('#d3-lights');if(lights)lights.innerHTML=(d.lights||[]).length?d.lights.map(o=>`<div class="muted">💡 ${esc(o.label)}</div>`).join(''):'<p class="muted">暂无光源</p>';
  const cams=$('#d3-cameras');if(cams)cams.innerHTML=(d.cameras||[]).length?d.cameras.map(o=>`<div class="muted">🎥 ${esc(o.label)}</div>`).join(''):'<p class="muted">暂无机位</p>';
  if(d.settings){const bg=$('#d3-bg'),gr=$('#d3-ground');if(bg)bg.value=d.settings.bg||'#0D1017';if(gr)gr.value=d.settings.ground||'#1A2130';const fog=$('#d3-fog'),grid=$('#d3-grid'),axis=$('#d3-axis'),rot=$('#d3-rotate');if(fog)fog.checked=!!d.settings.fog;if(grid)grid.checked=!!d.settings.grid;if(axis)axis.checked=!!d.settings.axis;if(rot)rot.checked=!!d.settings.rotate}
  renderKeyframes();update3DTimeLabel();render3DScene();
}
function selectSceneObj(sec,id){state.selected3d={sec,id};render3DEditor()}
function selected3DObj(){const d=current3D();if(!d||!state.selected3d)return null;return (d[state.selected3d.sec]||[]).find(o=>o.id===state.selected3d.id)||null}
function set3DTool(tool,el){state.d3Tool=tool;$$('.d3-tools button[data-tool]').forEach(b=>b.classList.toggle('active',b.dataset.tool===tool))}
function d3CanvasDrag(dx,dy){const d=current3D();if(!d||!state.selected3d)return false;const o=(d[state.selected3d.sec]||[]).find(x=>x.id===state.selected3d.id);if(!o)return false;ensure3DTransforms([o]);
  if(state.d3Tool==='移动'){o.pos.x+=dx*0.01;o.pos.z+=dy*0.01}
  else if(state.d3Tool==='旋转'){o.rot=(o.rot||0)+dx*0.01}
  else if(state.d3Tool==='缩放'){o.scale=Math.max(0.2,Math.min(4,(o.scale||1)*(1+dx*0.005)))}
  else return false;
  save3DItem(d);render3DScene();return true}
// --- Hand-rolled canvas 3D renderer (no external libs) ---
function project3D(x,y,z,W,H){
  const ca=Math.cos(state.d3Angle),sa=Math.sin(state.d3Angle);
  const rx=x*ca-z*sa,rz=x*sa+z*ca,ry=y;
  const camZ=7,f=320,depth=rz+camZ,s=Math.max(0.05,f/Math.max(1,depth));
  return{x:W/2+rx*s,y:H*0.62-ry*s,depth,s};
}
function compute3DScene(W=900,H=430){
  const d=current3D();if(!d)return[];
  ensure3DTransforms(d.objects);ensure3DTransforms(d.lights,1.5);ensure3DTransforms(d.cameras,2);
  const fog=!!d.settings?.fog;
  const items=[];
  const push=(sec,o)=>{const p=project3D(o.pos.x,o.pos.y,o.pos.z,W,H);const fade=fog?Math.max(0.15,Math.min(1,1.6-p.depth/7)):1;items.push({sec,id:o.id,kind:o.kind,label:o.label,sx:p.x,sy:p.y,depth:p.depth,scalePx:44*(o.scale||1)*p.s/320*2.2,alpha:fade,selected:!!(state.selected3d&&state.selected3d.sec===sec&&state.selected3d.id===o.id),rot:o.rot||0,scale:o.scale||1,pos:{...o.pos}})};
  (d.objects||[]).forEach(o=>push('objects',o));(d.lights||[]).forEach(o=>push('lights',o));(d.cameras||[]).forEach(o=>push('cameras',o));
  return items.sort((a,b)=>b.depth-a.depth);
}
function draw3DFace(ctx,pts,fill,alpha){if(pts.length<3)return;ctx.globalAlpha=alpha;ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i].x,pts[i].y);ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle='rgba(124,140,255,.75)';ctx.stroke();ctx.globalAlpha=1}
function render3DScene(){
  const d=current3D();const cv=$('#d3-canvas');const items=d?compute3DScene(cv?.width||900,cv?.height||430):[];
  state.lastScene3D=items;
  const objs=$('#d3-objects');if(objs)objs.innerHTML=items.map(it=>`<div class="d3-obj" style="left:${Math.round(it.sx-32)}px;top:${Math.round(it.sy-52)}px;opacity:${it.alpha.toFixed(2)}">${esc(it.label)}</div>`).join('');
  if(!cv||typeof cv.getContext!=='function')return;
  const ctx=cv.getContext('2d');if(!ctx)return;const W=cv.width,H=cv.height,s=d.settings||{};
  ctx.clearRect(0,0,W,H);ctx.fillStyle=s.bg||'#0D1017';ctx.fillRect(0,0,W,H);
  // ground plane
  const gcol=s.ground||'#1A2130';const corners=[[-4,0,-4],[4,0,-4],[4,0,4],[-4,0,4]].map(c=>project3D(c[0],c[1],c[2],W,H));
  draw3DFace(ctx,corners,gcol,0.9);
  if(s.grid){ctx.strokeStyle='rgba(153,163,184,.30)';for(let i=-4;i<=4;i++){const a=project3D(i,0,-4,W,H),b=project3D(i,0,4,W,H);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();const c2=project3D(-4,0,i,W,H),e2=project3D(4,0,i,W,H);ctx.beginPath();ctx.moveTo(c2.x,c2.y);ctx.lineTo(e2.x,e2.y);ctx.stroke()}}
  if(s.axis){const o=project3D(0,0,0,W,H);[['#F26D6D',[2.2,0,0]],['#3ECF8E',[0,2.2,0]],['#6EA8FF',[0,0,2.2]]].forEach(([col,v])=>{const e=project3D(v[0],v[1],v[2],W,H);ctx.strokeStyle=col;ctx.beginPath();ctx.moveTo(o.x,o.y);ctx.lineTo(e.x,e.y);ctx.stroke()})}
  for(const it of items){
    const cx=it.sx,cy=it.sy,r=Math.max(6,it.scalePx/2),sel=it.selected;
    ctx.globalAlpha=it.alpha;
    if(it.sec==='lights'){ctx.fillStyle='#F5D98A';ctx.beginPath();ctx.arc(cx,cy,6,0,7);ctx.fill();if(sel){ctx.strokeStyle='#7C8CFF';ctx.beginPath();ctx.arc(cx,cy,10,0,7);ctx.stroke()}}
    else if(it.sec==='cameras'){ctx.fillStyle='#A9C6F5';ctx.beginPath();ctx.moveTo(cx,cy-9);ctx.lineTo(cx+11,cy+8);ctx.lineTo(cx-11,cy+8);ctx.closePath();ctx.fill();if(sel){ctx.strokeStyle='#7C8CFF';ctx.stroke()}}
    else if(it.label.startsWith('球体')||it.kind==='球体'){const grd=ctx.createRadialGradient?ctx.createRadialGradient(cx-r*0.3,cy-r*0.3,r*0.1,cx,cy,r):null;ctx.fillStyle=grd||'#7FB2E5';if(grd){grd.addColorStop(0,'#C7D7FA');grd.addColorStop(1,'#3D5A99')}ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();if(sel){ctx.strokeStyle='#7C8CFF';ctx.lineWidth=2;ctx.stroke();ctx.lineWidth=1}}
    else if(it.label.startsWith('棱锥')||it.kind==='棱锥'){const d2=current3D();const o=(d2.objects||[]).find(x=>x.id===it.id);const sc=(o?.scale||1);const base=[[-0.6,0,-0.6],[0.6,0,-0.6],[0.6,0,0.6],[-0.6,0,0.6]].map(c=>{const wx=(o?.pos.x||0)+c[0]*sc,wz=(o?.pos.z||0)+c[2]*sc;return project3D(wx,0,wz,W,H)});const apex=project3D(o?.pos.x||0,(o?.pos.y||0)+1.1*sc,o?.pos.z||0,W,H);draw3DFace(ctx,[base[0],base[1],apex],'#5B4BC4',it.alpha);draw3DFace(ctx,[base[1],base[2],apex],'#7A5AE0',it.alpha);draw3DFace(ctx,[base[2],base[3],apex],'#4A3A9E',it.alpha);draw3DFace(ctx,[base[3],base[0],apex],'#8B76E8',it.alpha)}
    else{ // box / glb: projected cube
      const d2=current3D();const o=(d2?.objects||[]).find(x=>x.id===it.id);const sc=(o?.scale||1)*0.55,px=o?.pos.x||0,py=o?.pos.y||0,pz=o?.pos.z||0,rot=o?.rot||0,cr=Math.cos(rot),sr=Math.sin(rot);
      const verts=[];for(const [vx,vy,vz] of [[-1,0,-1],[1,0,-1],[1,0,1],[-1,0,1],[-1,1.1,-1],[1,1.1,-1],[1,1.1,1],[-1,1.1,1]]){const lx=vx*sc,lz=vz*sc;verts.push(project3D(px+lx*cr-lz*sr,py+vy*sc,pz+lx*sr+lz*cr,W,H))}
      draw3DFace(ctx,[verts[4],verts[5],verts[6],verts[7]],'#3E4C63',it.alpha);draw3DFace(ctx,[verts[1],verts[2],verts[6],verts[5]],'#2F4A73',it.alpha);draw3DFace(ctx,[verts[0],verts[1],verts[5],verts[4]],'#1F7A6D',it.alpha);
      if(sel){ctx.strokeStyle='#7C8CFF';ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,r+6,0,7);ctx.stroke();ctx.lineWidth=1}
    }
    ctx.globalAlpha=1;ctx.fillStyle='rgba(237,240,247,.88)';ctx.font='11px sans-serif';ctx.fillText(it.label,cx-18,cy-r-8);
  }
}
let d3RafStarted=false;
function d3Loop(){if(typeof requestAnimationFrame==='function')requestAnimationFrame(d3Loop);const view=$('#view-3deditor');if(!view||!view.classList.contains('active'))return;const d=current3D();if(d&&d.settings?.rotate){state.d3Angle+=0.006;render3DScene()}}
function start3DLoop(){if(d3RafStarted)return;d3RafStarted=true;if(typeof requestAnimationFrame==='function')requestAnimationFrame(d3Loop)}
function delSceneObj(sec,id){const d=current3D();if(!d)return;d[sec]=(d[sec]||[]).filter(o=>o.id!==id);if(state.selected3d&&state.selected3d.sec===sec&&state.selected3d.id===id)state.selected3d=null;save3DItem(d);render3DEditor()}
function ensure3DTransforms(list,spread=1.6){(list||[]).forEach((o,i)=>{if(!o.pos)o.pos={x:(i-(list.length-1)/2)*spread,y:o.kind==='light'||o.kind==='太阳光'?2.2:0.6,z:(i%2?1.2:-0.6)};if(o.rot===undefined)o.rot=0;if(!o.scale)o.scale=1})}
function addToScene(kind){const d=current3D();if(!d)return alert('先新建一个 3D 项目');d.objects=d.objects||[];const n=d.objects.length;d.objects.push({id:Date.now()+n,kind,label:kind+(n+1),x:40+n*36,y:40+n*24,pos:{x:(n-1)*1.8,y:0.6,z:n%2?1:-0.5},rot:0,scale:1});save3DItem(d);render3DEditor()}
function addLight(type){const d=current3D();if(!d)return alert('先新建一个 3D 项目');d.lights=d.lights||[];d.lights.push({id:Date.now()+d.lights.length,kind:'light',label:type+(d.lights.length+1),pos:{x:(d.lights.length-1)*1.5,y:2.4,z:0},rot:0,scale:1});save3DItem(d);render3DEditor()}
function addCamera(){const d=current3D();if(!d)return alert('先新建一个 3D 项目');d.cameras=d.cameras||[];d.cameras.push({id:Date.now()+d.cameras.length,kind:'camera',label:'机位'+(d.cameras.length+1),pos:{x:0,y:1.6,z:4.5},rot:0,scale:1});save3DItem(d);render3DEditor()}
function importGLB(e){const f=e.target.files&&e.target.files[0];if(!f)return;const d=current3D();if(!d)return;d.objects=d.objects||[];d.objects.push({id:Date.now(),kind:'glb',label:f.name,x:60,y:60,pos:{x:0,y:0.6,z:0},rot:0,scale:1});save3DItem(d);render3DEditor()}
function save3DSettings(){const d=current3D();if(!d)return;d.settings={bg:$('#d3-bg')?.value||'#0D1017',ground:$('#d3-ground')?.value||'#1A2130',fog:!!$('#d3-fog')?.checked,grid:!!$('#d3-grid')?.checked,axis:!!$('#d3-axis')?.checked,rotate:!!$('#d3-rotate')?.checked};save3DItem(d);render3DEditor()}
function save3DEditor(){const d=current3D();if(!d)return;save3DSettings();const st=$('#d3e-status');if(st)st.textContent='已保存（本地） '+new Date().toLocaleTimeString()}
function deleteCurrent3D(){const d=current3D();if(!d)return;if(!confirm('删除当前3D项目？'))return;LS.set('pavo_3d',LS.get('pavo_3d',[]).filter(x=>x.id!==d.id));go('3dbox')}
function openCurrentCanvas(){let p=currentProject()||LS.get('pavo_projects',[])[0];if(!p)p=createProjectObj('未命名项目','画布项目');editingId=p.id;go('editor',p.id)}
function d3DurationSec(){const d=current3D();if(!d)return 10;const n=parseInt(String(d.duration));return isNaN(n)?10:n}
function fmtT(s){return String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0')}
function update3DTimeLabel(){const el=$('#d3-time');if(el)el.textContent=fmtT(state.d3Time)+' / '+fmtT(d3DurationSec());const note=$('#d3-play-note');if(note)note.textContent=state.d3Time===0?'从 0.00 秒开始播放':('当前 '+state.d3Time.toFixed(2)+' 秒')}
function advance3DTime(dt){state.d3Time=Math.min(d3DurationSec(),state.d3Time+dt);const d=current3D();if(d&&(d.settings?.rotate||(d.keyframes||[]).length)){state.d3Angle+=dt*0.3;if(state.selected3d){const sel=(d[state.selected3d.sec]||[]).find(x=>x.id===state.selected3d.id);if(sel&&state.selected3d.sec==='objects'){sel.rot=(sel.rot||0)+dt*0.15;save3DItem(d)}}}if(state.d3Time>=d3DurationSec()){state.d3Playing=false;const b=$('#d3-play-btn');if(b)b.textContent='▶ 播放'}update3DTimeLabel();renderKeyframes();render3DScene()}
let d3Timer=null;
function toggle3DPlay(){state.d3Playing=!state.d3Playing;const b=$('#d3-play-btn'),t=$('#d3-play-top');if(b)b.textContent=state.d3Playing?'⏸ 暂停':'▶ 播放';if(t)t.textContent=state.d3Playing?'暂停':'播放';clearInterval(d3Timer);if(state.d3Playing){d3Timer=setInterval(()=>advance3DTime(0.5),500)}}
function addKeyframe(){const d=current3D();if(!d)return alert('先新建一个 3D 项目');d.keyframes=d.keyframes||[];d.keyframes.push(state.d3Time);save3DItem(d);renderKeyframes()}
function renderKeyframes(){const el=$('#d3-keyframes');if(!el)return;const d=current3D();const dur=d3DurationSec()||1;el.innerHTML=((d&&d.keyframes)||[]).map(t=>`<span class="kf" style="left:${Math.min(98,t/dur*100)}%"></span>`).join('')}
function open3DExport(){const d=current3D();if(!d)return alert('先新建一个 3D 项目');const has=(d.objects||[]).length>0;
  openModal(`<h3>导出</h3><label>类型 <select id="exp-type"><option>视频</option><option>图片</option><option>3D资产</option></select></label><label>画质 <select><option>高清</option></select></label><label>格式 <select><option>MP4</option></select></label><p class="muted">分辨率 1204×854</p>${has?'':'<p class="muted">先在场景中添加至少一个物体后可导出。</p>'}<div class="row"><button class="primary" ${has?'':'disabled'} onclick="exportToAssets()">导入资产库</button><button class="accent" ${has?'':'disabled'} onclick="exportToCanvas()">发送到画布</button><button onclick="closeModal()">取消</button></div>`)}
function exportToAssets(){const d=current3D();if(!d)return;const l=LS.get('pavo_visual_extra',[]);l.unshift({id:'exp'+Date.now(),kind:'video',name:d.name+' 导出',date:'2026-12-02',size:'—',dur:'0:05',src:''});LS.set('pavo_visual_extra',l);closeModal();alert('已导入资产库（本地）')}
function exportToCanvas(){const d=current3D();if(!d)return;closeModal();openCurrentCanvas();addNode('视频','3D 导出：'+d.name)}
// legacy shot helpers (kept for compatibility; new editor uses objects)
function addShot(){const d=current3D();if(!d)return;d.shots=d.shots||[];d.shots.push({scene:'场景',camera:'机位',role:'角色',desc:'分镜'});save3DItem(d)}
function delShot(i){const d=current3D();if(!d)return;d.shots.splice(i,1);save3DItem(d)}
async function gen3DPreview(){
  const d=current3D();if(!d)return alert('先新建一个 3D-BOX');
  const prompt='3D预演：'+d.name;
  try{
    const {result,real}=await runGeneration('video',prompt,{ratio:d.ratio,duration:5});
    const p=createProjectObj('3D预演：'+d.name,'3D预演');p.result=result;p.status=real?'已完成（真实API）':'已完成（演示模式）';p.progress=100;p.prompt=prompt;LS.set('pavo_projects',LS.get('pavo_projects',[]).map(x=>x.id===p.id?p:x));
  }catch(e){const p=createProjectObj('3D预演：'+d.name,'3D预演');p.result={type:'video-demo',text:''};p.status='已完成（演示模式，真实调用失败）';p.progress=100;LS.set('pavo_projects',LS.get('pavo_projects',[]).map(x=>x.id===p.id?p:x))}
}


// ---------- Playlet 短剧 (/playlet + /playlet/review/:id) ----------
// Style library names are short functional UI labels captured from the original's style picker.
const STYLE_LIB={
'2D':['2D现代都市风','2D古风国漫风','黑白二维漫画动画风格','2D韩漫风','2D复古美漫风','2D水墨国风','2D赛璐璐动画风','赛博朋克数字插画风格','90年代日式动画风格','大友克洋风格','像素风','手冢治虫时代卡通插画风格','二次元动漫','宫崎骏画风','美国漫画动画插画风格','上美厂老动画风格','儿童简笔画风格','日式少女漫风格','松弛轮廓手绘风','国风二次元新国潮风格','黑白水墨风格','2D中国神话风','儿童蜡笔手绘插画风格','皮影戏插画风格'],
'3D':['3D写实CG仙侠风','3D写实CG古装风','黑暗奇幻风格','美国3A游戏概念艺术风格','3D次世代都市怪谈风','3D写实CG现代都市风','3D迪士尼动画风格','水果人风格','3D游戏渲染风格','粘土动画风格','定格动画黏土风格'],
'真人':['末世真人写实风','古风仙侠写实风','年代剧真人写实风','古装真人写实风','港风电影写实风','韩剧都市写实风','现代都市写实风','美式经济上行风格','美式复古影视风格','黑白胶片摄影风格','90年代写实电影风格','美式复古好莱坞','蓝橙色调影视风格','荒诞高调白色色调电影风格','悬疑电影风格','昆汀胶片电影','美式复古未来主义','俄罗斯忧郁电影','是枝裕和日式纪实','韩国冷淡风电影风格','复古战争电影风格','恐怖电影风格','宫斗权谋冷峻风格','荒野电影风格','60年代复古科幻','真人古风写实风格']};
const PLAYLET_MAX=100000;
const SHOT_NAMES=['开场','冲突升级','关键转折','人物抉择','悬念收尾'];
const SHOT_PROMPTS=['开场镜头：交代人物与场景，建立本集氛围。','冲突镜头：矛盾正面爆发，人物情绪拉满。','转折镜头：关键事件出现，剧情方向改变。','抉择镜头：人物作出选择，推动故事前进。','收尾镜头：留下悬念，勾住下一集。'];
const EP_TITLE_IDEAS=['初遇','交锋','暗涌','转折','抉择','反击','真相','收官'];
function playlets(){return LS.get('pavo_playlets',[])}
function savePlaylets(l){LS.set('pavo_playlets',l)}
function customStyles(){return LS.get('pavo_playlet_styles',[])}
function fmtDateTime(d){const p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())}
function makeSeg(k){return{name:'片段'+k,duration:3+k*2,status:'未生成',kf:'未生成',video:'未生成',src:'',videoUrl:'',log:[]}}
function makeShot(i,refs){return{name:SHOT_NAMES[i%SHOT_NAMES.length],prompt:SHOT_PROMPTS[i%SHOT_PROMPTS.length],refs:(refs||[]).slice(),segments:[makeSeg(1),makeSeg(2)]}}
function makeEpisode(n,title,refs){const count=3+((n*7)%3);const shots=[];for(let i=0;i<count;i++)shots.push(makeShot(i,refs));return{n,title:title||('第'+n+'集'),status:'已完成',final:false,shots}}
function derivePlayletAssets(){let gi=0;const mk=(name,extra)=>Object.assign({id:'pa'+Date.now().toString(36)+(gi++)+Math.random().toString(36).slice(2,5),name,grad:(gi%8)+1,src:'',gen:1},extra||{});
  return{characters:[mk('主角',{badge:'主角'}),mk('配角')],scenes:[mk('场景一'),mk('场景二')],props:[mk('道具一')]}}
function splitScriptEpisodes(text){
  // Split on 第X集 markers ANYWHERE in the text (line starts or inline in one line).
  const src=String(text||'');
  const re=/第[一二三四五六七八九十百零〇\d]+集/g;
  const marks=[];let m;
  while((m=re.exec(src))!==null)marks.push({start:m.index,end:re.lastIndex});
  if(!marks.length)return [];
  return marks.map((mk,i)=>{
    const body=src.slice(mk.end,i+1<marks.length?marks[i+1].start:src.length);
    const cleaned=body.replace(/^[\s：:、．.·—-]+/,'');
    const firstLine=cleaned.split(/\r?\n/).map(s=>s.trim()).find(Boolean)||'';
    let title='';
    if(firstLine&&firstLine.length<=24&&!/[。！？!?]/.test(firstLine))title=firstLine;
    else{const mm=cleaned.trim().match(/^[^。！？!?\n]{1,24}/);title=mm?mm[0].trim():firstLine.slice(0,24)}
    return{title:title.slice(0,24),text:body.trim()};
  });
}
function guessGenre(text){const t=String(text||'');if(/古代|穿越|朝堂|皇宫|江湖/.test(t))return'古装穿越';if(/总裁|霸总|豪门|契约/.test(t))return'都市情感';if(/仙|修仙|门派|灵气/.test(t))return'仙侠玄幻';if(/悬疑|凶手|谜|侦探/.test(t))return'悬疑推理';if(/末世|丧尸|废土/.test(t))return'末世求生';return'都市情感'}
function buildPlayletOutline(text,llmData){
  if(llmData&&(llmData.genre||llmData.summary))return{genre:llmData.genre||guessGenre(text),audience:llmData.audience||'18–35 岁短剧观众',summary:llmData.summary||''};
  const snippet=String(text||'').replace(/\s+/g,' ').trim().slice(0,90);
  return{genre:guessGenre(text),audience:'18–35 岁短剧观众',summary:(snippet?snippet+'。':'')+'主角在接连的冲突与转折中一步步成长，最终迎来反转与收束。（本地演示大纲：未配置 Agent API 时由本地规则生成）'};
}
function buildPlayletEpisodes(scriptText,count,refs,llmEps){
  if(Array.isArray(llmEps)&&llmEps.length)return llmEps.slice(0,100).map((e,i)=>makeEpisode(i+1,(e&&(e.title||e.name))||('第'+(i+1)+'集'),refs));
  const parsed=splitScriptEpisodes(scriptText);
  if(parsed.length)return parsed.slice(0,100).map((e,i)=>makeEpisode(i+1,e.title||('第'+(i+1)+'集'),refs));
  const n=Math.max(1,Math.min(200,count||1));
  return Array.from({length:n},(_,i)=>makeEpisode(i+1,EP_TITLE_IDEAS[i%EP_TITLE_IDEAS.length],refs));
}
async function parsePlayletWithLLM(text){
  if(!isConfigured('llm'))return null;
  try{
    const r=await callReal('llm','请根据下面的短剧剧本/创意，只输出 JSON（不要多余文字）：{"title":"剧名","genre":"故事类型","audience":"目标受众","summary":"剧情概要","episodes":[{"title":"分集标题"}]}\n内容：\n'+String(text||'').slice(0,4000),{});
    const m=String(r.text||'').match(/\{[\s\S]*\}/);if(!m)return null;
    const j=JSON.parse(m[0]);return (j&&typeof j==='object')?j:null;
  }catch(e){return null}
}
async function buildPlayletProject(opts){
  const sourceText=opts.scriptText||opts.ideaText||'';
  const llmData=await parsePlayletWithLLM(sourceText);
  if(opts.wantLLM&&isConfigured('llm')&&!llmData)alert('真实 API 解析未返回可用结果，已回退本地演示解析（项目照常创建）。');
  const assets=derivePlayletAssets();
  const refs=[assets.characters[0].name,assets.scenes[0].name];
  const episodes=buildPlayletEpisodes(opts.scriptText||'',opts.episodeCount||1,refs,llmData?llmData.episodes:null);
  const title=(llmData&&llmData.title)||opts.title||'未命名短剧';
  return{id:Date.now()+Math.floor(Math.random()*999),title:String(title).slice(0,40),style:opts.style||'',ratio:opts.ratio||'9:16',source:opts.source||'upload',scriptText:opts.scriptText||'',ideaText:opts.ideaText||'',outline:buildPlayletOutline(sourceText,llmData),episodes,assets,autoSync:true,step:1,unlocked:1,grad:1+Math.floor(Math.random()*8),created:fmtDateTime(new Date()),sample:false};
}
function clearPlayletNote(){const n=$('#pl-create-note');if(n)n.textContent=''}
function finishPlayletCreate(p){
  const l=playlets();l.unshift(p);savePlaylets(l);
  state.playletScript=null;state.playletSampleObj=null;state.playletEpisode=null;
  clearPlayletNote();
  location.hash='#/playlet/review/'+p.id;
}
// ----- create page: tabs / script intake -----
function setPlayletTab(t){state.playletTab=t;const up=$('#pl-upload-pane'),ai=$('#pl-ai-pane');if(up)up.style.display=t==='upload'?'':'none';if(ai)ai.style.display=t==='ai'?'':'none';const b1=$('#pl-tab-upload'),b2=$('#pl-tab-ai');if(b1)b1.classList.toggle('active',t==='upload');if(b2)b2.classList.toggle('active',t==='ai')}
function setPlayletScript(s){state.playletScript=s;renderPlayletScriptArea()}
function playletScriptFromText(name,text){const clean=String(text||'').slice(0,PLAYLET_MAX);setPlayletScript({kind:'file',name,title:String(name||'剧本').replace(/\.(txt|docx)$/i,''),content:clean})}
function playletScriptFromFile(name){setPlayletScript({kind:'file',name,title:String(name||'剧本').replace(/\.(txt|docx)$/i,''),content:''})}
function handlePlayletFile(f){if(!f)return;if(/\.txt$/i.test(f.name||'')){const r=new FileReader();r.onload=()=>playletScriptFromText(f.name,r.result);r.readAsText(f)}else playletScriptFromFile(f.name)}
function playletFileChosen(e){handlePlayletFile(e.target&&e.target.files&&e.target.files[0])}
function playletDrop(e){e.preventDefault();const dz=$('#pl-dropzone');if(dz)dz.classList.remove('over');handlePlayletFile(e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0])}
function removePlayletScript(){state.playletScript=null;renderPlayletScriptArea()}
function openPasteModal(){
  openModal(`<h3>粘贴剧本</h3><textarea id="plm-paste-text" placeholder="在这里粘贴剧本" style="min-height:180px" oninput="playletPasteInput()"></textarea><div class="row between"><span class="muted"><span id="plm-paste-count">0</span>/100000</span></div><div class="row" style="margin-top:12px"><button onclick="closeModal()">取消</button><button id="plm-paste-done" class="primary" disabled onclick="submitPaste()">完成</button></div>`);
}
function playletPasteInput(){const ta=$('#plm-paste-text');if(!ta)return;if(ta.value.length>PLAYLET_MAX)ta.value=ta.value.slice(0,PLAYLET_MAX);const c=$('#plm-paste-count');if(c)c.textContent=ta.value.length;const d=$('#plm-paste-done');if(d)d.disabled=!ta.value.trim()}
function submitPaste(){const ta=$('#plm-paste-text');const text=(ta?ta.value:'').slice(0,PLAYLET_MAX);if(!text.trim())return;const first=text.split(/\r?\n/).map(s=>s.trim()).find(Boolean)||'粘贴的剧本';setPlayletScript({kind:'paste',title:first.slice(0,24),content:text});closeModal()}
function renderPlayletScriptArea(){
  const dz=$('#pl-dropzone'),card=$('#pl-script-card'),btn=$('#pl-start-btn');if(!dz||!card)return;
  const s=state.playletScript;
  if(!s){dz.style.display='';card.style.display='none';card.innerHTML='';if(btn){btn.disabled=true;btn.textContent='开始制作'}return}
  dz.style.display='none';card.style.display='';
  const isPaste=s.kind==='paste';
  const preview=s.content?esc(s.content.slice(0,120)):'（docx 文件已接收：本地不解析正文，按文件名创建项目）';
  card.innerHTML=`<div class="panel" style="margin:0"><div class="row between"><b>📄 ${esc(s.title)}</b><button onclick="removePlayletScript()">✕ 移除</button></div><div class="muted">${isPaste?'已粘贴文本':('文件：'+esc(s.name||''))} · ${s.content?s.content.length+' 字':'正文未解析'}</div><p class="muted pl-paste-preview" style="margin:8px 0 0">${preview}</p></div>`;
  if(btn){btn.disabled=false;btn.textContent='剧本解析'}
}
function renderPlayletStyleBtns(){const label=state.playletStyle||'风格库 ▾';['pl-style-btn','pl-style-btn2'].forEach(id=>{const b=$('#'+id);if(b)b.textContent=label})}
// ----- style library modal -----
function openStyleLibrary(){state.playletStyleTab='全部';renderStyleLibrary()}
function setStyleTab(t){state.playletStyleTab=t;renderStyleLibrary()}
let stylePickList=[];
function styleCardHtml(name,i){return `<div class="pl-style" onclick="pickStyleByIdx(${i})"><div class="cover g${(i%8)+1}" style="height:64px;border-radius:10px"></div><div style="font-size:12px;margin-top:4px">${esc(name)}</div></div>`}
function pickStyleByIdx(i){const n=stylePickList[i];if(n!==undefined)pickStyle(n)}
function renderStyleLibrary(){
  const tab=state.playletStyleTab;
  let body='';
  if(tab==='自定义风格'){
    const mine=customStyles();stylePickList=mine.slice();
    body=`<label>自定义风格名称</label><textarea id="plm-style-text" placeholder="描述你的自定义风格，如：低饱和胶片感的县城故事风格" style="min-height:60px"></textarea><div class="row" style="margin:8px 0 14px"><button class="primary" onclick="saveCustomStyle()">保存</button></div>`+(mine.length?`<div class="pl-stylegrid">${mine.map((n,i)=>styleCardHtml(n,i)).join('')}</div>`:'<p class="muted">还没有自定义风格，在上方填写后点保存。</p>');
  }else{
    const names=tab==='全部'?STYLE_LIB['2D'].concat(STYLE_LIB['3D'],STYLE_LIB['真人']):(STYLE_LIB[tab]||[]);stylePickList=names.slice();
    body=`<div class="pl-stylegrid">${names.map((n,i)=>styleCardHtml(n,i)).join('')}</div>`;
  }
  openModal(`<h3>风格库 <button style="float:right" onclick="closeModal()">✕</button></h3><div class="tabs" style="justify-content:flex-start">${['全部','2D','3D','真人','自定义风格'].map(t=>`<button class="${tab===t?'active':''}" onclick="setStyleTab('${t}')">${t}</button>`).join('')}</div>${body}`);
}
function saveCustomStyle(){const ta=$('#plm-style-text');const v=(ta?ta.value:'').trim();if(!v)return alert('先填写自定义风格');const l=customStyles();if(!l.includes(v))l.push(v);LS.set('pavo_playlet_styles',l);renderStyleLibrary()}
function pickStyle(name){state.playletStyle=name;closeModal();renderPlayletStyleBtns()}
// ----- AI tab -----
function playletAiInput(){const ta=$('#pl-ai-text');if(!ta)return;if(ta.value.length>PLAYLET_MAX)ta.value=ta.value.slice(0,PLAYLET_MAX);const c=$('#pl-ai-count');if(c)c.textContent=ta.value.length;const b=$('#pl-ai-start');if(b)b.disabled=!ta.value.trim()}
function playletEpSel(){const sel=$('#pl-episodes'),inp=$('#pl-ep-custom');if(inp)inp.style.display=(sel&&sel.value==='custom')?'':'none'}
function playletEpisodeCount(){const sel=$('#pl-episodes');if(!sel)return 5;if(sel.value==='custom'){const v=parseInt($('#pl-ep-custom')?.value,10);return isNaN(v)?1:Math.max(1,Math.min(200,v))}const v=parseInt(sel.value,10);return isNaN(v)?5:v}
async function startPlayletCreate(){
  const s=state.playletScript;if(!s)return;
  const note=$('#pl-create-note');if(note)note.textContent='正在解析剧本…';
  try{
    const firstLine=(s.content||'').split(/\r?\n/).map(x=>x.trim()).find(Boolean);
    const p=await buildPlayletProject({source:'upload',scriptText:s.content||'',title:s.title||firstLine||'未命名短剧',style:state.playletStyle,ratio:$('#pl-ratio')?.value||'9:16',episodeCount:1,wantLLM:true});
    finishPlayletCreate(p);
  }catch(e){clearPlayletNote();alert('剧本解析失败：'+e.message)}
}
async function startPlayletCreateAI(){
  const idea=($('#pl-ai-text')?.value||'').trim();if(!idea)return;
  const note=$('#pl-create-note');if(note)note.textContent='正在生成剧本…';
  try{
    const p=await buildPlayletProject({source:'ai',ideaText:idea,scriptText:'',title:idea.slice(0,24),style:state.playletStyle,ratio:$('#pl-ratio2')?.value||'9:16',episodeCount:playletEpisodeCount(),wantLLM:true});
    finishPlayletCreate(p);
  }catch(e){clearPlayletNote();alert('剧本生成失败：'+e.message)}
}


// ----- project list (mine / featured samples) + manage mode -----
function samplePlayletData(id,title,epCount,grad){
  const assets=derivePlayletAssets();
  const refs=[assets.characters[0].name,assets.scenes[0].name];
  const episodes=Array.from({length:epCount},(_,i)=>makeEpisode(i+1,EP_TITLE_IDEAS[i%EP_TITLE_IDEAS.length],refs));
  return{id,title,style:'现代都市写实风',ratio:'9:16',source:'sample',scriptText:'',ideaText:'',outline:{genre:'都市情感',audience:'18–35 岁短剧观众',summary:'示例项目（本地占位数据）：主角在都市生活里接连遇上冲突与转折，最终迎来反转。'},episodes,assets,autoSync:true,step:1,unlocked:1,grad,created:'2026-12-01 10:00',sample:true};
}
function samplePlaylets(){return[samplePlayletData(-1,'示例短剧·都市篇',2,1),samplePlayletData(-2,'示例短剧·茶馆篇',5,3),samplePlayletData(-3,'示例短剧·面馆篇',5,5)]}
function currentPlaylet(){
  const id=state.playletId;if(id===null||id===undefined)return null;
  if(typeof id==='number'&&id<0){if(!state.playletSampleObj||state.playletSampleObj.id!==id)state.playletSampleObj=samplePlaylets().find(p=>p.id===id)||null;return state.playletSampleObj}
  return playlets().find(p=>p.id===id)||null;
}
function persistPlaylet(p){if(!p||p.sample)return;const l=playlets();const i=l.findIndex(x=>x.id===p.id);if(i>=0)l[i]=p;else l.unshift(p);savePlaylets(l)}
function setPlayletListTab(t){state.playletListTab=t;const b1=$('#pl-list-tab-mine'),b2=$('#pl-list-tab-featured');if(b1)b1.classList.toggle('active',t==='mine');if(b2)b2.classList.toggle('active',t==='featured');renderPlayletGrid()}
function renderPlaylet(){
  clearPlayletNote();
  setPlayletTab(state.playletTab);
  renderPlayletScriptArea();renderPlayletStyleBtns();playletAiInput();playletEpSel();
  const mb=$('#pl-manage-btn');if(mb)mb.textContent=state.playletManage?'完成':'管理';
  const b1=$('#pl-list-tab-mine'),b2=$('#pl-list-tab-featured');if(b1)b1.classList.toggle('active',state.playletListTab==='mine');if(b2)b2.classList.toggle('active',state.playletListTab==='featured');
  renderPlayletGrid();renderPlayletManageBar();
}
function playletCardHtml(p){
  const manage=state.playletManage&&state.playletListTab==='mine';
  const checked=state.playletChecked.includes(p.id);
  return `<div class="card"><div class="cover g${p.grad||1} pl-epcard" style="height:130px;position:relative" onclick="playletCardClick(${p.id})">${p.sample?'<span class="badge" style="position:absolute;top:8px;left:8px;background:linear-gradient(135deg,#7C8CFF,#4FD1C5);color:#0C0F1D">示例</span>':''}${manage?`<label class="pl-check"><input type="checkbox" ${checked?'checked':''} onclick="event.stopPropagation()" onchange="togglePlayletCheck(${p.id},this.checked)"></label>`:''}</div>
  <div class="body"><div class="row between"><b>${esc(p.title)}</b>${p.sample?'':`<span class="row" style="gap:2px"><button title="重命名" onclick="openRenamePlaylet(${p.id})">✎</button><span style="position:relative"><button onclick="event.stopPropagation();this.nextElementSibling.classList.toggle('open')">…</button><span class="popmenu inmenu"><button onclick="openRenamePlaylet(${p.id})">重命名</button><button style="color:#F26D6D" onclick="deletePlaylet(${p.id})">删除</button></span></span></span>`}</div>
  <div class="muted">${(p.episodes||[]).length}集 · ${esc(p.created||'')}</div></div></div>`;
}
function renderPlayletGrid(){
  const el=$('#pl-project-grid');if(!el)return;
  if(state.playletListTab==='featured'){el.innerHTML=samplePlaylets().map(playletCardHtml).join('');return}
  const list=playlets();
  el.innerHTML=list.length?list.map(playletCardHtml).join(''):'<p class="muted">暂无短剧项目。在上方上传剧本或输入创意，创建你的第一部短剧。</p>';
}
function playletCardClick(id){
  if(state.playletManage&&state.playletListTab==='mine'){togglePlayletCheck(id,!state.playletChecked.includes(id));return}
  openPlayletProject(id);
}
function openPlayletProject(id){state.playletEpisode=null;state.playletSampleObj=null;location.hash='#/playlet/review/'+id}
function openRenamePlaylet(id){const p=playlets().find(x=>x.id===id);if(!p)return;openModal(`<h3>重命名项目</h3><label>项目名称</label><input id="plm-rename-name" value="${esc(p.title)}"><div class="row" style="margin-top:12px"><button class="primary" onclick="submitPlayletRename(${id})">保存</button><button onclick="closeModal()">取消</button></div>`)}
function submitPlayletRename(id){const v=($('#plm-rename-name')?.value||'').trim();if(!v)return alert('名称不能为空');const l=playlets();const p=l.find(x=>x.id===id);if(p){p.title=v;savePlaylets(l)}closeModal();renderPlayletGrid()}
function deletePlaylet(id){if(!confirm('删除这个短剧项目？'))return;savePlaylets(playlets().filter(p=>p.id!==id));state.playletChecked=state.playletChecked.filter(x=>x!==id);renderPlayletGrid();renderPlayletManageBar()}
function togglePlayletManage(){state.playletManage=!state.playletManage;if(!state.playletManage)state.playletChecked=[];renderPlaylet()}
function togglePlayletCheck(id,on){state.playletChecked=on?Array.from(new Set(state.playletChecked.concat(id))):state.playletChecked.filter(x=>x!==id);renderPlayletGrid();renderPlayletManageBar()}
function playletSelectAll(){state.playletChecked=playlets().map(p=>p.id);renderPlayletGrid();renderPlayletManageBar()}
function renderPlayletManageBar(){const bar=$('#pl-manage-bar');if(bar)bar.style.display=(state.playletManage&&state.playletListTab==='mine')?'flex':'none';const d=$('#pl-del-btn');if(d)d.disabled=state.playletChecked.length===0}
function playletDeleteSelected(){if(!state.playletChecked.length)return;if(!confirm('删除选中的 '+state.playletChecked.length+' 个项目？'))return;savePlaylets(playlets().filter(p=>!state.playletChecked.includes(p.id)));state.playletChecked=[];renderPlayletGrid();renderPlayletManageBar()}


// ----- review page: 3 steps -----
function playletStepperHtml(p){
const cur=state.playletEpisode?3:(p.step||1),unlocked=p.unlocked||1;
const names=['1. 剧本大纲','2. 资产库','3. 分集视频'];
return `<div class="pl-stepper">${names.map((n,i)=>{const s=i+1;const cls=s===cur?'active':(s<=unlocked?'done':'locked');return `<div class="pl-step ${cls}" onclick="playletGoStep(${s})">${n}${s>unlocked?' 🔒':''}</div>`}).join('')}</div>`;
}
function playletGoStep(n){
const p=currentPlaylet();if(!p)return;
if(n>(p.unlocked||1))return;
p.step=n;persistPlaylet(p);
if(state.playletEpisode){state.playletEpisode=null;location.hash='#/playlet/review/'+p.id;return}
renderPlayletReview();
}
function playletNextStep(){
const p=currentPlaylet();if(!p)return;
const cur=p.step||1;if(cur>=3)return;
p.step=cur+1;p.unlocked=Math.max(p.unlocked||1,cur+1);persistPlaylet(p);renderPlayletReview();
}
function playletPrevToAssets(){
const p=currentPlaylet();if(!p)return;
p.step=2;p.unlocked=Math.max(p.unlocked||1,2);persistPlaylet(p);
state.playletEpisode=null;location.hash='#/playlet/review/'+p.id;
}
function renderPlayletReview(){
const el=$('#pl-review-content');if(!el)return;
const p=currentPlaylet();
if(!p){el.innerHTML=`<button onclick="go('playlet')">← 返回短剧</button><p class="muted" style="margin-top:14px">项目不存在或已删除。</p>`;return}
if(state.playletEpisode){el.innerHTML=playletStepperHtml(p)+playletEpisodeHtml(p,state.playletEpisode);return}
const step=p.step||1;
el.innerHTML=playletStepperHtml(p)+(step===1?playletStep1Html(p):step===2?playletStep2Html(p):playletStep3Html(p));
}
// ----- step 1: 剧本大纲 -----
function togglePlayletEpisodes(){state.playletExpanded=!state.playletExpanded;renderPlayletReview()}
function playletStep1Html(p){
const o=p.outline||{};
const eps=p.episodes||[];
const rows=eps.map((ep,i)=>`<div class="panel" style="margin:8px 0"><div class="row between"><b>第${ep.n}集 ${esc(ep.title)}</b><span class="badge tag-ok">已完成</span></div>${state.playletExpanded?`<div class="row" style="margin-top:8px">${(ep.shots||[]).map((sh,si)=>`<span class="panel" style="margin:0;padding:10px"><b>分镜${si+1}：${esc(sh.name)}</b><div class="muted">${esc((sh.prompt||'').slice(0,36))}…</div><button style="margin-top:6px" onclick="openShotModal(${i},${si})">查看</button></span>`).join('')}</div>`:''}</div>`).join('');
return `<button onclick="go('playlet')">← 返回短剧</button>
<h2 style="margin:12px 0 4px">${esc(p.title)}</h2>
<p class="muted">视频风格：${esc(p.style||'未选择')} / 视频比例：${esc(p.ratio||'9:16')}</p>
<div class="panel"><h3>简介</h3><p>剧集：${eps.length} 集</p><p>故事类型：${esc(o.genre||'')}</p><p>目标受众：${esc(o.audience||'')}</p><p>剧情概要：${esc(o.summary||'')}</p></div>
<div class="panel"><div class="row between"><h3 style="margin:0">剧本内容</h3><span class="row"><span style="position:relative"><button onclick="this.nextElementSibling.classList.toggle('open')">剧本操作 ▾</button><span class="popmenu inmenu"><button onclick="reparsePlaylet()">重新解析</button><button onclick="exportPlayletScript()">导出剧本</button></span></span><button onclick="togglePlayletEpisodes()">${state.playletExpanded?'收起分集':'展开分集'}</button></span></div>${rows||'<p class="muted">暂无分集</p>'}</div>
<div class="pl-bottombar"><span>剧本整理完成，可开始生成资产</span><button class="primary" onclick="playletNextStep()">下一步</button></div>`;
}
function openShotModal(ei,si){
const p=currentPlaylet();if(!p)return;const ep=(p.episodes||[])[ei];const sh=ep&&(ep.shots||[])[si];if(!sh)return;
openModal(`<h3>第${ep.n}集 · 分镜${si+1}：${esc(sh.name)}</h3><p>${esc(sh.prompt||'')}</p><p class="muted">片段：${(sh.segments||[]).map(s=>esc(s.name)+'（'+s.duration+'s）').join('、')}</p><p class="muted">引用资产：${(sh.refs||[]).map(esc).join('、')||'无'}</p><button onclick="closeModal()">关闭</button>`);
}
async function reparsePlaylet(){
const p=currentPlaylet();if(!p)return;hideMenus();
const text=p.scriptText||p.ideaText||p.title;
const llmData=await parsePlayletWithLLM(text);
p.outline=buildPlayletOutline(text,llmData);
if(llmData&&Array.isArray(llmData.episodes)&&llmData.episodes.length){const refs=[p.assets.characters[0]?.name||'主角',p.assets.scenes[0]?.name||'场景一'];p.episodes=buildPlayletEpisodes('',0,refs,llmData.episodes)}
persistPlaylet(p);renderPlayletReview();alert('剧本已重新解析（'+(llmData?'真实 API':'本地演示')+'）。');
}
function exportPlayletScript(){
const p=currentPlaylet();if(!p)return;hideMenus();
const o=p.outline||{};
const lines=['《'+p.title+'》','视频风格：'+(p.style||'未选择')+' / 视频比例：'+(p.ratio||'9:16'),'','','剧集：'+(p.episodes||[]).length+' 集','故事类型：'+(o.genre||''),'目标受众：'+(o.audience||''),'剧情概要：'+(o.summary||''),'',''];
(p.episodes||[]).forEach(ep=>{lines.push('第'+ep.n+'集 '+ep.title);(ep.shots||[]).forEach((sh,si)=>lines.push(' 分镜'+(si+1)+'：'+sh.name+' — '+sh.prompt))});
if(p.scriptText){lines.push('','',p.scriptText)}
const blob=new Blob([lines.join('\n')],{type:'text/plain'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=p.title+'-剧本.txt';a.click();URL.revokeObjectURL(a.href);
}
// ----- step 2: 资产库 -----
const ASSET_KIND_KEY={'角色':'characters','场景':'scenes','props':'props','道具':'props'};
const ASSET_KINDS=['角色','场景','道具'];
function playletAssetsOf(p,kind){const key=ASSET_KIND_KEY[kind];return (p.assets&&p.assets[key])||[]}
function setPlayletAssetTab(kind){state.playletAssetTab=kind;renderPlayletReview()}
function setPlayletAutoSync(on){const p=currentPlaylet();if(!p)return;p.autoSync=!!on;persistPlaylet(p)}
function syncPlayletAssets(){
const p=currentPlaylet();if(!p)return;
const d=derivePlayletAssets();let added=0;
ASSET_KINDS.forEach(kind=>{const key=ASSET_KIND_KEY[kind];p.assets[key]=p.assets[key]||[];if(!p.assets[key].length){p.assets[key]=d[key];added+=d[key].length}});
persistPlaylet(p);renderPlayletReview();
alert(added?('已同步资产：补齐 '+added+' 个资产（本地演示）。'):('资产已是最新，无需同步（本地演示）。'));
}
function playletStep2Html(p){
const kind=state.playletAssetTab,key=ASSET_KIND_KEY[kind];
const list=playletAssetsOf(p,kind);
const cards=list.map(a=>`<div class="card">${a.src?`<img src="${a.src}" style="width:100%;height:130px;object-fit:cover">`:`<div class="cover g${a.grad||1}" style="height:130px"></div>`}<div class="body"><div class="row between"><b>${esc(a.name)}</b><span style="position:relative"><button onclick="this.nextElementSibling.classList.toggle('open')">…</button><span class="popmenu inmenu"><button style="color:#F26D6D" onclick="deletePlayletAsset('${kind}','${a.id}')">删除</button></span></span></div>${a.badge?`<span class="badge" style="background:linear-gradient(135deg,#7C8CFF,#4FD1C5);color:#0C0F1D">${esc(a.badge)}</span>`:''}<div class="muted">已添加形象 ${a.gen||1}/1 · 基础形象</div>${a.demoNote?`<div class="muted">${esc(a.demoNote)}</div>`:''}<button style="margin-top:8px" onclick="regenPlayletAsset('${kind}','${a.id}')">再次生成</button></div></div>`).join('');
return `<button onclick="go('playlet')">← 返回短剧</button>
<h2 style="margin:12px 0 4px">${esc(p.title)} · 资产库</h2>
<div class="row"><button class="accent" onclick="syncPlayletAssets()">同步资产</button><label style="margin:0"><input type="checkbox" ${p.autoSync?'checked':''} style="width:auto" onchange="setPlayletAutoSync(this.checked)"> 自动同步</label></div>
<div class="tabs" style="justify-content:flex-start">${ASSET_KINDS.map(k=>`<button class="${kind===k?'active':''}" onclick="setPlayletAssetTab('${k}')">${k}列表</button>`).join('')}</div>
<div class="row"><button class="primary" onclick="openAddAssetModal()">新增${kind}</button><button onclick="openAddAssetModal()">+ 添加</button>${kind==='角色'?'<span class="muted">创建空白角色或从素材库添加</span>':''}</div>
<div class="grid" style="margin-top:12px">${cards||'<p class="muted">暂无'+kind+'，点上方按钮添加，或点「同步资产」按大纲补齐。</p>'}</div>
<div class="pl-bottombar"><span>本页资产将应用于整个项目</span><button class="primary" onclick="playletNextStep()">下一步</button></div>`;
}
function openAddAssetModal(){
const p=currentPlaylet();if(!p)return;const kind=state.playletAssetTab;
const subjects=kind==='角色'?allSubjects().filter(s=>s.type==='角色'):[];
openModal(`<h3>新增${kind}</h3><label>名称</label><input id="plm-asset-name" placeholder="输入${kind}名称"><div class="row" style="margin-top:12px"><button class="primary" onclick="submitAddAsset()">添加</button><button onclick="closeModal()">取消</button></div>${subjects.length?`<h4>从素材库添加</h4>${subjects.map(s=>`<button style="margin:3px" onclick="addAssetByName('${kind}','${esc(s.name)}')">${esc(s.name)}</button>`).join('')}`:''}`);
}
function addAssetByName(kind,name){
const p=currentPlaylet();if(!p)return;const key=ASSET_KIND_KEY[kind];p.assets[key]=p.assets[key]||[];
if(p.assets[key].some(a=>a.name===name)){closeModal();return}
p.assets[key].push({id:'pa'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),name,grad:1+Math.floor(Math.random()*8),src:'',gen:1});
persistPlaylet(p);closeModal();renderPlayletReview();
}
function submitAddAsset(){const v=($('#plm-asset-name')?.value||'').trim();if(!v)return alert('先填写名称');addAssetByName(state.playletAssetTab,v)}
function deletePlayletAsset(kind,id){const p=currentPlaylet();if(!p)return;const key=ASSET_KIND_KEY[kind];p.assets[key]=(p.assets[key]||[]).filter(a=>a.id!==id);persistPlaylet(p);renderPlayletReview()}
async function regenPlayletAsset(kind,id){
const p=currentPlaylet();if(!p)return;const key=ASSET_KIND_KEY[kind];const a=(p.assets[key]||[]).find(x=>x.id===id);if(!a)return;
const r=await genMedia('image',kind+'形象：'+a.name+'（'+(p.style||'短剧风格')+'）');
if(r.real&&r.url){a.src=r.url;a.demoNote=''}
else{a.grad=1+Math.floor(Math.random()*8);a.src='';a.demoNote='演示模式：未配置图像API，已用占位图刷新'}
persistPlaylet(p);renderPlayletReview();
}


// ----- step 3: 分集视频 + episode detail -----
async function genMedia(cap,prompt){
  if(isConfigured(cap)){const r=await callReal(cap,prompt,{});return{url:r.url||'',real:true}}
  await new Promise(r=>setTimeout(r,300));
  return{url:'',real:false};
}
function segDone(seg){return seg.video==='已生成'}
function shotStatus(sh){const segs=sh.segments||[];if(segs.some(s=>s.status==='正在生成'))return'正在生成';if(segs.length&&segs.every(segDone))return'已生成';return'未生成'}
function shotStatusTag(sh){const st=shotStatus(sh);const cls=st==='已生成'?'tag-ok':st==='正在生成'?'tag-run':'tag-none';return `<span class="badge ${cls}">${st}</span>`}
function episodeStats(p,ep){
  const secs=(ep.shots||[]).reduce((a,sh)=>a+(sh.segments||[]).reduce((x,s)=>x+(s.duration||0),0),0);
  const shots=(ep.shots||[]).length;
  return{chars:playletAssetsOf(p,'角色').length,scenes:playletAssetsOf(p,'场景').length,shots,secs};
}
function episodeStatusText(p,ep){
  if(ep.final)return'已完成';
  const sts=(ep.shots||[]).map(shotStatus);
  if(sts.length&&sts.every(s=>s==='已生成'))return'已生成';
  if(sts.some(s=>s!=='未生成'))return'制作中';
  return'未生成';
}
function playletStep3Html(p){
  const cards=(p.episodes||[]).map(ep=>{const st=episodeStats(p,ep);return `<div class="card"><div class="body"><div class="row between"><b class="pl-epcard" onclick="goPlayletEpisode(${ep.n})">第${ep.n}集 ${esc(ep.title)}</b><span style="position:relative"><button onclick="this.nextElementSibling.classList.toggle('open')">…</button><span class="popmenu inmenu"><button style="color:#F26D6D" onclick="deletePlayletEpisode(${ep.n})">删除剧集</button></span></span></div><div class="muted">${st.chars}角色 ${st.scenes}场景 ${st.shots}镜头 ${st.secs}秒 · ${episodeStatusText(p,ep)}</div><button style="margin-top:8px" onclick="goPlayletEpisode(${ep.n})">打开分集</button></div></div>`}).join('');
  return `<button onclick="go('playlet')">← 返回短剧</button>
  <h2 style="margin:12px 0 4px">${esc(p.title)} · 分集视频</h2>
  <div class="row"><b>${(p.episodes||[]).length}集</b><button class="accent" onclick="addPlayletEpisode()">新剧集</button><button disabled title="批量选择：原站同款入口，本版暂以逐集管理代替">批量选择</button></div>
  <div class="grid" style="margin-top:12px">${cards||'<p class="muted">暂无剧集，点「新剧集」添加。</p>'}</div>`;
}
function addPlayletEpisode(){
  const p=currentPlaylet();if(!p)return;const n=(p.episodes||[]).reduce((m,e)=>Math.max(m,e.n),0)+1;
  const refs=[p.assets.characters[0]?.name||'主角',p.assets.scenes[0]?.name||'场景一'];
  p.episodes.push(makeEpisode(n,EP_TITLE_IDEAS[(n-1)%EP_TITLE_IDEAS.length],refs));
  persistPlaylet(p);renderPlayletReview();
}
function deletePlayletEpisode(n){const p=currentPlaylet();if(!p)return;if(!confirm('删除第'+n+'集？'))return;p.episodes=(p.episodes||[]).filter(e=>e.n!==n);persistPlaylet(p);renderPlayletReview()}
function goPlayletEpisode(n){const p=currentPlaylet();if(!p)return;state.playletShot=0;location.hash='#/playlet/review/'+p.id+'/episode/'+n}
function currentEpisode(p){return (p.episodes||[]).find(e=>e.n===state.playletEpisode)||null}
function episodeAllGenerated(ep){return (ep.shots||[]).length>0&&(ep.shots||[]).every(sh=>(sh.segments||[]).length>0&&(sh.segments||[]).every(segDone))}
function selectPlayletShot(i){state.playletShot=i;renderPlayletReview()}
function playletEpisodeHtml(p,epN){
  const ep=currentEpisode(p);
  if(!ep)return `<button onclick="go('playlet')">← 返回短剧</button><p class="muted" style="margin-top:14px">这一集不存在或已删除。<button onclick="playletGoStep(3)">回分集视频</button></p>`;
  const st=episodeStats(p,ep);const allGen=episodeAllGenerated(ep);
  const thumbs=(ep.shots||[]).map((sh,si)=>`<button class="${state.playletShot===si?'sel':''}" onclick="selectPlayletShot(${si})">分镜${si+1} · ${esc(sh.name)}</button>`).join('');
  const shots=(ep.shots||[]).map((sh,si)=>{
    const segs=sh.segments||[];
    const kfN=segs.filter(s=>s.kf==='已生成').length,vidN=segs.filter(segDone).length;
    const dur=segs.reduce((a,s)=>a+(s.duration||0),0);
    const segRows=segs.map((sg,gi)=>`<div class="pl-seg">${sg.src?`<img class="seg-thumb" src="${sg.src}" style="object-fit:cover">`:`<span class="seg-thumb g${((si+gi)%8)+1}"></span>`}<b>${esc(sg.name)}</b><span class="muted">${sg.duration}s · 关键帧：${esc(sg.kf||'未生成')} · 视频：${esc(sg.video||'未生成')}</span><span class="row"><button onclick="genSegmentUI(${si},${gi},'image')">关键帧 生成</button><button onclick="genSegmentUI(${si},${gi},'video')">视频 生成</button><button onclick="segHistory(${si},${gi})">历史</button></span></div>`).join('');
    return `<div class="pl-shot ${state.playletShot===si?'sel':''}"><div class="row between"><b>分镜${si+1}：${esc(sh.name)}</b>${shotStatusTag(sh)}</div>
    <div class="muted">分镜时长 ${dur}s / 关键帧 ${kfN}/${segs.length} / 视频 ${vidN}/${segs.length}</div>
    <p style="margin:8px 0">分镜提示词：${esc(sh.prompt||'')} <button onclick="openShotPrompt(${si})">✎ 编辑</button></p>
    <div class="row">${(sh.refs||[]).map(r=>`<span class="chip">@${esc(r)}</span>`).join('')}</div>
    ${segRows}
    <div class="row" style="margin-top:8px"><button onclick="addSegment(${si})">+ 添加片段</button><button onclick="openShotPrompt(${si})">✎ 编辑</button><button style="color:#F26D6D" onclick="deleteShot(${si})">🗑 删除</button></div></div>`;
  }).join('');
  return `<div class="row"><button onclick="playletGoStep(3)">← 返回分集视频</button><h2 style="margin:0">第${ep.n}集 ${esc(ep.title)}</h2></div>
  <p class="muted">${st.chars}角色 ${st.scenes}场景 ${st.shots}镜头 ${st.secs}秒 · ${episodeStatusText(p,ep)}</p>
  <div class="row"><button onclick="playletPrevToAssets()">上一步</button><button onclick="batchGenEpisode('image')">批量生成图片</button><button onclick="batchGenEpisode('video')">批量生成视频</button><button onclick="downloadStoryboard()">下载</button><button ${allGen?'':'disabled'} onclick="previewEpisode()">预览</button><button class="primary" ${allGen?'':'disabled'} onclick="finalizeEpisode()">生成最终视频</button></div>
  ${allGen?'':'<p class="muted">提示：全部分段视频生成完成后，「预览」与「生成最终视频」才会启用。</p>'}
  <div class="ep-layout"><div class="ep-thumbs">${thumbs||'<p class="muted">暂无分镜</p>'}</div><div>${shots||'<p class="muted">暂无分镜</p>'}</div></div>`;
}
async function genSegmentCore(ep,sh,sg,kind){
  const cap=kind==='image'?'image':'video';
  sg.status='正在生成';sg.log.push(new Date().toLocaleTimeString()+' 开始生成'+(kind==='image'?'关键帧':'视频')+'（'+(isConfigured(cap)?'真实API':'演示模式')+'）');
  try{
    const r=await genMedia(cap,(sh.prompt||'')+' '+sg.name);
    if(kind==='image'){sg.kf='已生成';if(r.url)sg.src=r.url}
    else{sg.video='已生成';if(r.url)sg.videoUrl=r.url;sg.status='已生成'}
    if(kind==='image'&&sg.video!=='已生成')sg.status='未生成';
    sg.log.push(new Date().toLocaleTimeString()+' '+(kind==='image'?'关键帧':'视频')+'生成完成（'+(r.real?'真实API':'演示模式')+'）');
    return true;
  }catch(e){
    sg.status=sg.video==='已生成'?'已生成':'未生成';
    sg.log.push(new Date().toLocaleTimeString()+' 生成失败：'+e.message+'（已回退）');
    return false;
  }
}
async function genSegmentUI(si,gi,kind){
  const p=currentPlaylet();if(!p)return;const ep=currentEpisode(p);if(!ep)return;const sh=(ep.shots||[])[si];const sg=sh&&(sh.segments||[])[gi];if(!sg)return;
  persistPlaylet(p);renderPlayletReview();
  await genSegmentCore(ep,sh,sg,kind);
  persistPlaylet(p);renderPlayletReview();
}
async function batchGenEpisode(kind){
  const p=currentPlaylet();if(!p)return;const ep=currentEpisode(p);if(!ep)return;
  for(const sh of (ep.shots||[]))for(const sg of (sh.segments||[])){
    if(kind==='image'&&sg.kf==='已生成')continue;
    if(kind==='video'&&sg.video==='已生成')continue;
    await genSegmentCore(ep,sh,sg,kind);
  }
  persistPlaylet(p);renderPlayletReview();
  alert('批量生成'+(kind==='image'?'图片':'视频')+'完成（'+(isConfigured(kind==='image'?'image':'video')?'真实API':'演示模式')+'）。');
}
function segHistory(si,gi){
  const p=currentPlaylet();if(!p)return;const ep=currentEpisode(p);const sh=ep&&(ep.shots||[])[si];const sg=sh&&(sh.segments||[])[gi];if(!sg)return;
  openModal(`<h3>生成历史 · ${esc(sg.name)}</h3>${(sg.log||[]).length?sg.log.map(l=>`<p class="muted">${esc(l)}</p>`).join(''):'<p class="muted">暂无生成记录</p>'}<button onclick="closeModal()">关闭</button>`);
}
function addSegment(si){const p=currentPlaylet();if(!p)return;const ep=currentEpisode(p);const sh=ep&&(ep.shots||[])[si];if(!sh)return;sh.segments.push(makeSeg(sh.segments.length+1));persistPlaylet(p);renderPlayletReview()}
function deleteShot(si){const p=currentPlaylet();if(!p)return;const ep=currentEpisode(p);if(!ep)return;if(!confirm('删除分镜'+(si+1)+'？'))return;ep.shots.splice(si,1);if(state.playletShot>=ep.shots.length)state.playletShot=Math.max(0,ep.shots.length-1);persistPlaylet(p);renderPlayletReview()}
function openShotPrompt(si){const p=currentPlaylet();if(!p)return;const ep=currentEpisode(p);const sh=ep&&(ep.shots||[])[si];if(!sh)return;openModal(`<h3>编辑分镜提示词</h3><textarea id="plm-shot-prompt" style="min-height:100px">${esc(sh.prompt||'')}</textarea><div class="row" style="margin-top:12px"><button class="primary" onclick="submitShotPrompt(${si})">保存</button><button onclick="closeModal()">取消</button></div>`)}
function submitShotPrompt(si){const p=currentPlaylet();if(!p)return;const ep=currentEpisode(p);const sh=ep&&(ep.shots||[])[si];if(!sh)return;sh.prompt=($('#plm-shot-prompt')?.value||'');persistPlaylet(p);closeModal();renderPlayletReview()}
function downloadStoryboard(){
  const p=currentPlaylet();if(!p)return;const ep=currentEpisode(p);if(!ep)return;
  const lines=['《'+p.title+'》第'+ep.n+'集 '+ep.title+' — 分镜表','风格：'+(p.style||'未选择')+' / 比例：'+(p.ratio||'9:16'),''];
  (ep.shots||[]).forEach((sh,si)=>{lines.push('分镜'+(si+1)+'：'+sh.name);lines.push('  提示词：'+(sh.prompt||''));lines.push('  引用：'+(sh.refs||[]).join('、'));(sh.segments||[]).forEach(sg=>lines.push('  '+sg.name+' '+sg.duration+'s 关键帧：'+sg.kf+' 视频：'+sg.video))});
  const blob=new Blob([lines.join('\n')],{type:'text/plain'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=p.title+'-第'+ep.n+'集-分镜表.txt';a.click();URL.revokeObjectURL(a.href);
}
function previewEpisode(){
  const p=currentPlaylet();if(!p)return;const ep=currentEpisode(p);if(!ep)return;
  openModal(`<h3>预览 · 第${ep.n}集 ${esc(ep.title)}</h3>${(ep.shots||[]).map((sh,si)=>`<div class="panel" style="margin:8px 0"><b>分镜${si+1}：${esc(sh.name)}</b>${(sh.segments||[]).map((sg,gi)=>`<div class="player g${((si+gi)%8)+1}" style="height:110px;font-size:22px;margin-top:8px">${sg.videoUrl?'▶':'▶ 演示占位'} ${esc(sg.name)}</div>`).join('')}</div>`).join('')}<button onclick="closeModal()">关闭</button>`);
}
function finalizeEpisode(){
  const p=currentPlaylet();if(!p)return;const ep=currentEpisode(p);if(!ep)return;
  ep.final=true;ep.status='已完成';persistPlaylet(p);renderPlayletReview();
  alert(isConfigured('video')?'各片段已由视频 API 生成；本版不在云端合成成片，已在本地把本集标记为已完成（演示合成）。':'最终视频已生成（本地演示）：本集已标记为已完成。配置视频 API 后，片段会走真实生成。');
}

// ---------- Login ----------
const LOGIN_SLIDES=[
{t:'Make inspiration a story',s:'AI 视频与图像创作，快速生成，高效便捷'},
{t:'模板与热门风格',s:'海量视频与图像模板，即取即用，省时省力'},
{t:'一个应用，玩转无限创意',s:'从灵感输入到作品发布，一站式工作台全流程搞定'}];
let slideIdx=0,slideTimer=null,codeTimer=null;
function startLoginCarousel(){renderSlide();clearInterval(slideTimer);slideTimer=setInterval(()=>{slideIdx=(slideIdx+1)%LOGIN_SLIDES.length;renderSlide()},3000)}
function renderSlide(){const el=$('#login-slide');if(!el)return;const s=LOGIN_SLIDES[slideIdx];el.innerHTML=`<div style="font-size:28px;font-weight:800">${s.t}</div><div style="font-size:15px;font-weight:400;margin-top:10px">${s.s}</div>`;$('#login-dots').innerHTML=LOGIN_SLIDES.map((_,i)=>`<button class="${i===slideIdx?'primary':''}" style="padding:4px 10px" onclick="slideIdx=${i};renderSlide()">${i+1}</button>`).join('')}
function getCode(){
  const phone=$('#login-phone').value.trim();if(!/^1\d{10}$/.test(phone))return alert('请填正确的 11 位手机号（以 1 开头）');
  const btn=$('#code-btn');let n=60;btn.disabled=true;btn.textContent=n+'s 后重试';
  clearInterval(codeTimer);codeTimer=setInterval(()=>{n--;if(n<=0){clearInterval(codeTimer);btn.disabled=false;btn.textContent='获取验证码'}else btn.textContent=n+'s 后重试'},1000);
  alert('演示模式：验证码已“发送”（实际不发送短信），任意输入 4–6 位数字即可登录');
}
function finishLogin(phone,nickname){LS.set('pavo_user',{phone,nickname});if(LS.get('pavo_credits',null)===null)LS.set('pavo_credits',100);getUserId();renderUser()}
function doLogin(){
  if(!$('#login-agree').checked)return alert('请先勾选同意服务条款和隐私政策');
  const phone=$('#login-phone').value.trim(),code=$('#login-code').value.trim();
  if(!/^1\d{10}$/.test(phone))return alert('请填正确的 11 位手机号（以 1 开头）');
  if(!/^\d{4,6}$/.test(code))return alert('验证码需为 4–6 位数字（演示模式任意数字可）');
  finishLogin(phone,'用户'+phone.slice(-4));alert('登录成功（本地演示）');go('home');
}
function wechatLogin(){finishLogin('微信授权','微信用户');alert('微信登录成功（本地演示）');go('home')}

// ---------- Init ----------
document.addEventListener('DOMContentLoaded',()=>{
  renderModels();renderApi();renderUser();updateSend();
  $('#prompt').addEventListener('input',updateSend);
  const cp=$('#chat-prompt');if(cp)cp.addEventListener('input',updateChatSend);
  $('#ref-file').addEventListener('change',e=>{
    const f=e.target.files[0];if(!f)return;const r=new FileReader();
    r.onload=()=>{$('#ref-preview').innerHTML=`<img class="thumb" src="${r.result}"><div class="muted">参考图仅本地预览，并已存入素材库（本机）</div>`;
      const assets=LS.get('pavo_assets',[]);assets.unshift({id:'up'+Date.now(),kind:'image',name:f.name,src:r.result,source:'上传参考图'});LS.set('pavo_assets',assets)};
    r.readAsDataURL(f)});
  const crf=$('#chat-ref-file');if(crf)crf.addEventListener('change',e=>{const f=e.target.files[0];if(f){state.chatAsset=f.name;const chip=$('#chat-asset-chip');if(chip)chip.innerHTML=`<span class="chip">${esc(f.name)}（参考）</span>`}});
  if(!location.hash)location.hash='#/';
  route();
  start3DLoop();
  const d3cv=$('#d3-canvas');
  if(d3cv&&d3cv.addEventListener){let drag=null;d3cv.addEventListener('mousedown',e=>{drag={x:e.clientX,y:e.clientY}});d3cv.addEventListener('mousemove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag={x:e.clientX,y:e.clientY};if(d3CanvasDrag(dx,dy))render3DEditor()});d3cv.addEventListener('mouseup',()=>{drag=null});d3cv.addEventListener('click',e=>{const rect=d3cv.getBoundingClientRect?d3cv.getBoundingClientRect():{left:0,top:0};const mx=e.clientX-rect.left,my=e.clientY-rect.top;const items=state.lastScene3D||[];const hit=[...items].reverse().find(it=>Math.hypot(it.sx-mx,it.sy-my)<Math.max(18,it.scalePx/2));if(hit){selectSceneObj(hit.sec,hit.id)}})}
  if(!sessionStorage.getItem('pavo_popup_seen')){$('#activity-popup').classList.add('open')}
});
