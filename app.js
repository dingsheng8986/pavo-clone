// Pavo Clone - original implementation, no copied assets/code from original site
// Build stamp (V22.8, bumped every version): renderApi() shows it on the
// API配置 page so any live test can confirm which build the page is
// actually executing before generating (the V22.7 live test verified the
// SERVED file at ?v=<hash> yet the note proved the EXECUTING tab was a
// stale build — the stamp closes that gap: read it off the page itself).
const APP_BUILD='V22.19.2';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const LS={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};
const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');

// ---------- V22.16 icon system ----------
// One self-drawn inline SVG set for all chrome (nav rail in index.html uses
// the same paths inline): 24x24 grid, 1.8 stroke, round caps/joins,
// currentColor so selected/hover states inherit the accent from CSS.
// No emoji as UI icons; no copied icon assets.
const ICON_PATHS={
 logo:'<path d="M9.5 19.5v-15h4.4a4.4 4.4 0 0 1 0 8.8H9.5"/>',
 home:'<path d="M4 11.2 12 4l8 7.2"/><path d="M6.2 9.6V20h11.6V9.6"/><path d="M10 20v-5.2h4V20"/>',
 clapper:'<path d="M4 10.5h16.5v8A1.5 1.5 0 0 1 19 20H5.5A1.5 1.5 0 0 1 4 18.5z"/><path d="m4.6 10.5 1.3-5.2a1.5 1.5 0 0 1 1.8-1.1l13.2 3.1a1.5 1.5 0 0 1 1.1 1.8l-.4 1.4"/><path d="m9.3 4.9 2.3 3.9M14.2 6l2.3 3.9"/>',
 screen:'<rect x="3" y="5" width="18" height="13" rx="2.5"/><path d="M10.2 9.2v4.6l4-2.3z" fill="currentColor" stroke="none"/><path d="M9 21h6"/>',
 folder:'<path d="M3.5 7A1.5 1.5 0 0 1 5 5.5h4l2 2.5h8A1.5 1.5 0 0 1 20.5 9.5v8A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5z"/>',
 nodes:'<circle cx="6" cy="6" r="2.6"/><circle cx="18" cy="8" r="2.6"/><circle cx="9" cy="18" r="2.6"/><path d="M8.5 6.9 15.5 7.7M7.1 8.4l1 7M16.3 10.2l-5 5.5"/>',
 cube:'<path d="M12 3.2 20 7.6v8.8l-8 4.4-8-4.4V7.6z"/><path d="M4 7.6l8 4.4 8-4.4M12 12v8.8"/>',
 plug:'<path d="M9 3.5v4M15 3.5v4"/><path d="M6.5 7.5h11V11a5.5 5.5 0 0 1-11 0z"/><path d="M12 16.5v3.8"/>',
 chat:'<path d="M20 12.2a7.8 7.8 0 0 1-11.4 6.9L4 20l1-4.2A7.8 7.8 0 1 1 20 12.2z"/><circle cx="8.6" cy="12.2" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="12.2" r="1" fill="currentColor" stroke="none"/><circle cx="15.4" cy="12.2" r="1" fill="currentColor" stroke="none"/>',
 gear:'<circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.6M12 18.4V21M3 12h2.6M18.4 12H21M5.6 5.6l1.9 1.9M16.5 16.5l1.9 1.9M18.4 5.6l-1.9 1.9M7.5 16.5l-1.9 1.9"/>',
 user:'<circle cx="12" cy="8.2" r="3.6"/><path d="M5 20.2a7.4 7.4 0 0 1 14 0"/>',
 search:'<circle cx="11" cy="11" r="6.5"/><path d="m20.5 20.5-4.6-4.6"/>',
 menu:'<path d="M4.5 7h15M4.5 12h15M4.5 17h15"/>',
 star:'<path d="m12 4 2.3 4.9 5.3.7-3.9 3.7 1 5.3-4.7-2.6-4.7 2.6 1-5.3L4.4 9.6l5.3-.7z"/>',
 starFill:'<path d="m12 4 2.3 4.9 5.3.7-3.9 3.7 1 5.3-4.7-2.6-4.7 2.6 1-5.3L4.4 9.6l5.3-.7z" fill="currentColor"/>',
 trophy:'<path d="M7.5 4h9v5.2a4.5 4.5 0 0 1-9 0z"/><path d="M7.5 5.5H4.8a2.7 2.7 0 0 0 2.9 4.4M16.5 5.5h2.7a2.7 2.7 0 0 1-2.9 4.4"/><path d="M12 13.7V17M8.5 20.5h7M10 17h4l.7 3.5H9.3z"/>',
 spark:'<path d="M11 4l1.5 4.6L17 10l-4.5 1.4L11 16l-1.5-4.6L5 10l4.5-1.4z"/><path d="M18.5 14.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
 chip:'<rect x="7" y="7" width="10" height="10" rx="2"/><rect x="10.4" y="10.4" width="3.2" height="3.2" rx=".8"/><path d="M9.5 7V4M14.5 7V4M9.5 20v-3M14.5 20v-3M7 9.5H4M7 14.5H4M20 9.5h-3M20 14.5h-3"/>',
 image:'<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="m5 17.5 4.5-4.5 3 3 3.5-3.5 3 3"/>',
 video:'<rect x="3" y="6.5" width="12.5" height="11" rx="2.5"/><path d="m15.5 10.8 5-3v8.4l-5-3"/>',
 bulb:'<path d="M9.5 18h5M10.3 21h3.4"/><path d="M12 3.5a6 6 0 0 1 3.4 10.9c-.6.5-1 1-1.1 1.9h-4.6c-.1-.9-.5-1.4-1.1-1.9A6 6 0 0 1 12 3.5z"/>',
 doc:'<path d="M7 3.5h6.5L18 8v11.5A1.5 1.5 0 0 1 16.5 21h-9A1.5 1.5 0 0 1 6 19.5V5A1.5 1.5 0 0 1 7 3.5z"/><path d="M13.5 3.5V8H18M9.5 13h5M9.5 16.5h5"/>',
 lock:'<rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/><circle cx="12" cy="15.2" r="1.1" fill="currentColor" stroke="none"/>',
 pencil:'<path d="m14.8 5.2 4 4L9 19l-4.6 1.2L5.6 15.6z"/><path d="m12.8 7.2 4 4"/>',
 refresh:'<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20.2 3.8v4h-4"/>',
 download:'<path d="M12 4v10.5M7.8 10.8 12 15l4.2-4.2"/><path d="M4.5 19.5h15"/>',
 upload:'<path d="M12 14.5V4M7.8 8.2 12 4l4.2 4.2"/><path d="M4.5 19.5h15"/>',
 play:'<path d="M8.5 5.8v12.4L18 12z" fill="currentColor" stroke="none"/>',
 pause:'<path d="M8.5 5.5v13M15.5 5.5v13" stroke-width="2.6"/>',
 x:'<path d="m6 6 12 12M18 6 6 18"/>',
 trash:'<path d="M4.5 6.5h15M9.5 6V4.5A1.5 1.5 0 0 1 11 3h2a1.5 1.5 0 0 1 1.5 1.5V6M6.5 6.5l.8 12A2 2 0 0 0 9.3 20.3h5.4a2 2 0 0 0 2-1.8l.8-12M10 10.5v6M14 10.5v6"/>',
 arrowL:'<path d="M19.5 12h-14M11 6l-6 6 6 6"/>',
 music:'<path d="M9 18.5V6l10-2v11.5"/><circle cx="6.5" cy="18.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/>',
 copy:'<rect x="8" y="8" width="11" height="12" rx="2"/><path d="M16 8V6.5A1.5 1.5 0 0 0 14.5 5h-8A1.5 1.5 0 0 0 5 6.5v8A1.5 1.5 0 0 0 6.5 16H8"/>',
 unlink:'<path d="m9 15 6-6"/><path d="M11 6.5 13.5 4a3.5 3.5 0 0 1 5 5L16 11.5M13 17.5 10.5 20a3.5 3.5 0 0 1-5-5L8 12.5"/>'
};
function icon(name,cls){return `<svg class="ic${cls?' '+cls:''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[name]||''}</svg>`}

// ---------- V22.15 image completion ----------
// Every image-bearing surface now carries a real self-generated image.
// Four key visuals were generated for this round (assets/covers/*.webp);
// the remaining slots use the 61 self-generated style stills from V22.1 as
// a curated pool, assigned per item (distinct within each surface). No
// original-site media is copied or downloaded.
const KEY_COVERS={drama:'assets/covers/banner-drama.webp',canvas:'assets/covers/banner-canvas.webp',brand:'assets/covers/banner-brand.webp',contest:'assets/covers/contest.webp'};
const COVER_POOL=[].concat(
 Array.from({length:24},(_,i)=>'assets/styles/2d-'+String(i+1).padStart(2,'0')+'.jpg'),
 Array.from({length:11},(_,i)=>'assets/styles/3d-'+String(i+1).padStart(2,'0')+'.jpg'),
 Array.from({length:26},(_,i)=>'assets/styles/real-'+String(i+1).padStart(2,'0')+'.jpg'));
const SKILL_COVERS={
'AI漫剧高级运镜':'assets/styles/2d-20.jpg','AI数字人':'assets/styles/real-06.jpg','AI漫剧':'assets/styles/2d-13.jpg','炫酷一镜到底广告':'assets/styles/real-07.jpg','英语课文与绘本动画':'assets/styles/2d-23.jpg','第一视角FPV穿越生':'assets/styles/2d-10.jpg','AI战斗导演':'assets/styles/3d-09.jpg','高转化时尚模特图':'assets/styles/real-08.jpg','韦斯·安德森风格短片':'assets/styles/real-09.jpg','原创潮玩角色设计':'assets/styles/3d-08.jpg','选角导演与角色设定':'assets/styles/real-12.jpg','智能分镜':'assets/styles/2d-11.jpg','漫剧运镜':'assets/styles/2d-01.jpg','角色一致性':'assets/styles/2d-04.jpg','生物机制可视化教学':'assets/styles/2d-22.jpg','一镜到底 12 种相机运镜':'assets/styles/3d-06.jpg','AI动漫风':'assets/styles/2d-09.jpg','AI宠物拟人':'assets/styles/2d-06.jpg','AI写真':'assets/styles/real-05.jpg','换装试衣':'assets/styles/real-14.jpg','短剧分镜生成':'assets/styles/real-11.jpg','音乐MV生成':'assets/styles/2d-05.jpg','英文地理可视化教学':'assets/styles/2d-14.jpg','高燃穿屏创意广告':'assets/styles/2d-08.jpg','产品白底图精修':'assets/styles/3d-10.jpg','品牌故事短片':'assets/styles/real-03.jpg','口播数字人':'assets/styles/real-10.jpg','直播切片混剪':'assets/styles/real-16.jpg','探店短视频':'assets/styles/real-19.jpg','二次元角色立绘':'assets/styles/2d-18.jpg','游戏CG预告':'assets/styles/3d-04.jpg','国风仙侠短片':'assets/styles/3d-01.jpg','霸总短剧片段':'assets/styles/real-13.jpg','悬疑反转短剧':'assets/styles/real-15.jpg','绘本故事视频':'assets/styles/2d-12.jpg','历史事件重现':'assets/styles/real-21.jpg','电影级调色':'assets/styles/real-18.jpg','老照片修复上色':'assets/styles/real-23.jpg','航拍延时大片':'assets/styles/2d-07.jpg','变身特效':'assets/styles/2d-15.jpg','时空穿越转场':'assets/styles/3d-05.jpg','水墨风转场':'assets/styles/2d-21.jpg','国风音乐MV':'assets/styles/2d-02.jpg','美食特写广告':'assets/styles/2d-19.jpg','汽车大片运镜':'assets/styles/real-17.jpg','房产漫游视频':'assets/styles/real-20.jpg','知识卡点视频':'assets/styles/2d-17.jpg','动漫MMD风':'assets/styles/2d-03.jpg','武侠打斗片段':'assets/styles/real-02.jpg','科幻机甲预告':'assets/styles/real-25.jpg'};
const WORK_COVERS={1:'assets/styles/3d-07.jpg',2:'assets/styles/real-13.jpg',3:'assets/styles/2d-22.jpg',4:'assets/styles/real-14.jpg',5:'assets/styles/2d-09.jpg',6:'assets/styles/2d-08.jpg',7:'assets/styles/2d-21.jpg',8:'assets/styles/real-16.jpg',9:'assets/styles/real-25.jpg',10:'assets/styles/2d-11.jpg',11:'assets/styles/3d-04.jpg',12:'assets/styles/2d-13.jpg',13:'assets/styles/3d-06.jpg',14:'assets/styles/3d-05.jpg'};
const FEATURE_COVERS={'一镜到底广告':'assets/styles/real-07.jpg','3D预演台':'assets/styles/3d-10.jpg','AI战斗大师':'assets/styles/3d-09.jpg','可视化教学':'assets/styles/2d-23.jpg','选角导演与角色设定':'assets/styles/real-12.jpg','视频编辑':'assets/styles/3d-06.jpg'};
const SUBJECT_COVERS={'林黛玉':'assets/styles/2d-16.jpg','孙悟空':'assets/styles/2d-22.jpg','哪吒':'assets/styles/3d-07.jpg','白娘子':'assets/styles/3d-01.jpg','花木兰':'assets/styles/real-02.jpg','诸葛亮':'assets/styles/2d-24.jpg','李白':'assets/styles/real-26.jpg','嫦娥':'assets/styles/2d-02.jpg','江南小镇':'assets/styles/2d-11.jpg','竹林深处':'assets/styles/2d-21.jpg','古城街道':'assets/styles/3d-02.jpg','青花瓷瓶':'assets/styles/3d-10.jpg','苏轼':'assets/styles/2d-13.jpg','武松':'assets/styles/2d-20.jpg','貂蝉':'assets/styles/2d-18.jpg','岳飞':'assets/styles/3d-09.jpg','杨贵妃':'assets/styles/real-14.jpg','关羽':'assets/styles/2d-01.jpg','雪山之巅':'assets/styles/2d-07.jpg','海边渔村':'assets/styles/2d-14.jpg','老北京胡同':'assets/styles/real-19.jpg','敦煌石窟':'assets/styles/real-21.jpg','西湖断桥':'assets/styles/2d-12.jpg','长城烽火台':'assets/styles/real-20.jpg','徽州古村':'assets/styles/2d-23.jpg','大漠孤烟':'assets/styles/2d-15.jpg','樱花庭院':'assets/styles/2d-06.jpg','油纸伞':'assets/styles/2d-17.jpg','青铜鼎':'assets/styles/3d-08.jpg','玉簪':'assets/styles/real-05.jpg','折扇':'assets/styles/2d-03.jpg','长剑':'assets/styles/3d-04.jpg','古琴':'assets/styles/2d-05.jpg','红灯笼':'assets/styles/real-03.jpg','酒葫芦':'assets/styles/2d-19.jpg','狼毫毛笔':'assets/styles/2d-10.jpg','罗盘':'assets/styles/3d-06.jpg','绣花鞋':'assets/styles/real-06.jpg'};
const VISUAL_COVERS={vs1:'assets/styles/real-08.jpg',vs2:'assets/styles/2d-08.jpg',vs3:'assets/styles/2d-05.jpg',vs4:'assets/styles/real-13.jpg',vs5:'assets/styles/3d-11.jpg',vs6:'assets/styles/2d-18.jpg',vs7:'assets/styles/2d-14.jpg'};
const PLAYLET_COVERS={'裁决少女':'assets/styles/real-15.jpg','绿茶舍友的现形记':'assets/styles/real-11.jpg','小满面馆 - 5集短剧.docx':'assets/styles/real-19.jpg','三顾草庐拉PG':'assets/styles/2d-21.jpg'};
function poolCoverIndex(seed){const t=String(seed??'pavo');let h=2166136261;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return Math.abs(h)%COVER_POOL.length}
function poolCover(seed){return COVER_POOL[poolCoverIndex(seed)]}
// V22.15.1: cover assignment is collision-free within a visible surface.
// Preferred/semantic covers are kept when free; on a collision we linear-probe
// from the item's deterministic hash slot to the next unused pool image.
// Actual user media (non-pool URLs) is never replaced, but is reserved so a
// neighbouring fallback cover cannot reuse it. If a surface ever exceeds the
// 61-image pool, a fresh cycle starts while avoiding an immediate repeat.
function distinctCovers(items,preferred,seed,reserved){
  const keep=(reserved||[]).filter(Boolean);let used=new Set(keep),prev='';
  const probe=start=>{for(let step=0;step<COVER_POOL.length;step++){const cand=COVER_POOL[(start+step)%COVER_POOL.length];if(!used.has(cand))return cand}return ''};
  return items.map((item,i)=>{
    const want=preferred?preferred(item,i):'';
    if(want&&!used.has(want)){used.add(want);prev=want;return want}
    if(want&&!COVER_POOL.includes(want)){prev=want;return want}
    const start=poolCoverIndex(seed?seed(item,i):i);
    let cover=probe(start);
    if(!cover){used=new Set(keep);if(prev)used.add(prev);cover=probe(start)||COVER_POOL[start]}
    used.add(cover);prev=cover;return cover;
  });
}
function coverImg(src,alt='',cls='cover-img'){return src?`<img class="${cls}" src="${esc(src)}" alt="${esc(alt)}" loading="lazy" onerror="this.remove()">`:''}
function coverHtml(src,inner='',attrs='',style='',extraClass=''){return `<div class="cover has-cover ${extraClass}" style="${style}" ${attrs}>${coverImg(src)}<span class="cover-shade"></span>${inner}</div>`}
function skillCover(s){return (s&&SKILL_COVERS[s.name])||poolCover('skill-'+((s&&s.name)||''))}
function workCover(w){return WORK_COVERS[w&&w.id]||poolCover('work-'+((w&&w.title)||''))}
function emptyStateHtml(src,title,desc){return `<div class="empty-state">${coverImg(src,title,'empty-img')}<div><b>${esc(title)}</b><p class="muted">${esc(desc)}</p></div></div>`}

// ---------- Models: home panel lists (verified) ----------
const MODELS={
llm:["DeepSeek V4.1 Flash","Kimi K3.1 Pro","Agnes 3.0 flash"],
video:["Sora 2 Pro","Sora 2","Kling 2.6","Veo 3.1","Veo 3.1 Fast","Wan 2.6","Seedance 1.5 Pro","Hailuo 2.3","Hailuo MiniMax","Pika 2.2","Runway Aleph","Runway Gen-4 Turbo","Luma Ray 3","Pixverse V5","Kling O1"],
image:["Nano Banana Pro","Nano Banana","GPT Image 1.5","Seedream 4.5","Flux 2 Pro","Flux 2 Flex","Flux Kontext Pro","Qwen Image","Qwen Image Edit 2511","Ideogram V3","Ideogram V3 Turbo","Recraft V3","ByteDance Seedream 4.0","Midjourney V7","Imagen 4","Imagen 4 Ultra","GPT 4o Image"]
};
// ---------- Chat workbench models (V11: lists re-captured from the original 2026-12-03 audit) ----------
// Entries carry {n:name, badge, desc}; badge/desc are only filled where the audit gave evidence
// (the two defaults are marked 免费）, everything else is intentionally left blank rather than invented.
// Video-generation mode list (13) — also used as drama mode's second (video) selector.
const CHAT_VIDEO_MODELS=[{n:'Agnes Video 2.5 Flash',badge:'免费',desc:''},{n:'Agnes Video 2.5',badge:'',desc:''},{n:'Seedance 2.5 Flash',badge:'',desc:''},{n:'Seedance 2.5',badge:'',desc:''},{n:'Wan 3.0',badge:'',desc:''},{n:'Wan 3.0 Prime',badge:'',desc:''},{n:'MiniMax H3',badge:'',desc:''},{n:'Seedance 2.0',badge:'',desc:''},{n:'Seedance 2.0 Fast',badge:'',desc:''},{n:'Seedance 2.0 Mini',badge:'',desc:''},{n:'HappyHorse 1.1',badge:'',desc:''},{n:'HappyHorse 1.0',badge:'',desc:''},{n:'Kling 4.0',badge:'',desc:''}];
const CHAT_MODELS=CHAT_VIDEO_MODELS.map(o=>({n:o.n,cap:'video'}));
// Image-generation mode list (18), default Agnes Image 2.5 Flash （免费）.
const CHAT_IMAGE_MODELS=[{n:'Agnes Image 2.5 Flash',badge:'免费',desc:''},{n:'全能图片G2.5',badge:'',desc:''},{n:'G2.5 Pro',badge:'',desc:''},{n:'G2',badge:'',desc:''},{n:'Seedream 5.0 Pro',badge:'',desc:''},{n:'Seedream 5.0 Flash',badge:'',desc:''},{n:'Qwen 3 Pro',badge:'',desc:''},{n:'Qwen 3',badge:'',desc:''},{n:'Seedream Lite',badge:'',desc:''},{n:'Seedream 4.5',badge:'',desc:''},{n:'General 2',badge:'',desc:''},{n:'General Lite',badge:'',desc:''},{n:'General Pro',badge:'',desc:''},{n:'影像美学 V8.2',badge:'',desc:''},{n:'影像美学 N7',badge:'',desc:''},{n:'全能图片G2.6',badge:'',desc:''},{n:'G2.6 Pro',badge:'',desc:''},{n:'Seedream 5.5',badge:'',desc:''}];
// Drama mode first (image) selector list (10), default Agnes Image 2.5 Flash.
const CHAT_DRAMA_IMAGE_MODELS=[{n:'Agnes Image 2.5 Flash',badge:'免费',desc:''},{n:'Agnes Image G2.5',badge:'',desc:''},{n:'Agnes Image G2.5 Pro',badge:'',desc:''},{n:'Agnes Image G2',badge:'',desc:''},{n:'Seedream 5.0 Pro',badge:'',desc:''},{n:'Seedream 5.0 Flash',badge:'',desc:''},{n:'Seedream 5.0 Lite',badge:'',desc:''},{n:'Seedream 4.5',badge:'',desc:''},{n:'全能图片G2.6',badge:'',desc:''},{n:'Qwen Image 3 Pro',badge:'',desc:''}];
function modelNames(list){return list.map(o=>typeof o==='string'?o:o.n)}
function modelBadge(list,name){const o=list.find(x=>(typeof x==='string'?x:x.n)===name);return (o&&typeof o==='object'&&o.badge)||''}
let state={mode:'free',model:'DeepSeek V4.1 Flash',cap:'llm',skill:null,ratio:'Auto',duration:5,autoMatch:true,refMode:'全能参考',feedTab:'发现',skillCat:'全部',skillTab:'featured',detailWork:null,chatMode:'video',chatModel:'Agnes Video 2.5 Flash',chatModel2:'Agnes Video 2.5 Flash',chatOmniMode:'全能模式',chatAsset:null,chatProjectId:null,assetTab:'all',editing3dId:null,agentRecOffset:0,agentSessionId:null,skillFlow:null,visualTab:'created',visualSubcat:'图片',subjectTab:'角色',selectedNode:null,skillsBarAgent:'DeepSeek V4.1 Flash',skillsBarModel:'DeepSeek V4.1 Flash',skillsBarSkill:null,visualMulti:false,visualChecked:[],pricingCycle:'monthly',d3Playing:false,d3Time:0,d3Tab:'scene',zoom:100,panX:0,panY:0,gridSnap:false,snapOn:false,pendingPort:null,selectedConn:null,d3Tool:'选择',d3Angle:0,selected3d:null,playletTab:'upload',playletListTab:'mine',playletStyle:'',playletScript:null,playletManage:false,playletChecked:[],playletId:null,playletEpisode:null,playletSampleObj:null,playletStyleTab:'全部',playletExpanded:true,playletAssetTab:'角色',playletShot:0,playletAssetDetail:null,playletAssetLook:0,pladView:'main',assetBatch:false,assetBatchSel:[],assetBatchBusy:false,epListBatch:false,epListSel:[],epBatch:false,epBatchSel:[],epBatchBusy:false,pladBusy:false,pladTvBusy:false,lastBatchSummary:null};
function capOf(name){if(MODELS.video.includes(name))return'video';if(MODELS.image.includes(name))return'image';return'llm'}
function getState(){return state}

// ---------- API Config ----------
const defaultCfg=()=>({enabled:false,baseUrl:'',apiKey:'',model:''});
const VIDEO_SUBMIT_PATH_DEFAULT='/video/generations';
const VIDEO_STATUS_PATH_DEFAULT='/video/generations/{id}';
function getCfg(){const cfg=LS.get('pavo_api_config',{llm:defaultCfg(),image:defaultCfg(),video:defaultCfg()});['llm','image','video'].forEach(k=>{cfg[k]=Object.assign(defaultCfg(),cfg[k]||{})});if(!cfg.video.videoSubmitPath)cfg.video.videoSubmitPath=VIDEO_SUBMIT_PATH_DEFAULT;if(!cfg.video.statusPath)cfg.video.statusPath=VIDEO_STATUS_PATH_DEFAULT;return cfg}
function isConfigured(cap){const c=getCfg()[cap];return !!(c&&c.enabled&&c.baseUrl&&c.apiKey)}
function mask(k){return k?k.slice(0,4)+'****'+k.slice(-4):''}
function renderApi(){
const bs=$('#build-stamp');if(bs)bs.textContent='版本 '+APP_BUILD;
const cfg=getCfg();
['llm','image','video'].forEach(cap=>{
const c=cfg[cap],el=$('#cfg-'+cap); if(!el)return;
el.querySelector('[name=enabled]').checked=!!c.enabled;
el.querySelector('[name=baseUrl]').value=c.baseUrl||'';
el.querySelector('[name=apiKey]').value=c.apiKey||'';
el.querySelector('[name=model]').value=c.model||'';
el.querySelector('.masked').textContent=c.apiKey?('已保存 Key：'+mask(c.apiKey)):'未保存 Key';
if(cap==='video'){const submit=el.querySelector('[name=videoSubmitPath]');if(submit)submit.value=c.videoSubmitPath||VIDEO_SUBMIT_PATH_DEFAULT;const sp=el.querySelector('[name=statusPath]');if(sp)sp.value=c.statusPath||VIDEO_STATUS_PATH_DEFAULT}
const st=el.querySelector('.status');st.textContent=isConfigured(cap)?'已启用，将调用真实 API':'未启用/未填全，生成走演示模式';st.innerHTML=(isConfigured(cap)?'<span class="dot"></span>':'<span class="dot off"></span>')+st.textContent;
});
}
function saveApi(){
const cfg={};
['llm','image','video'].forEach(cap=>{const el=$('#cfg-'+cap);cfg[cap]={enabled:el.querySelector('[name=enabled]').checked,baseUrl:el.querySelector('[name=baseUrl]').value.trim().replace(/\/$/,''),apiKey:el.querySelector('[name=apiKey]').value.trim(),model:el.querySelector('[name=model]').value.trim()};if(cap==='video'){const submit=el.querySelector('[name=videoSubmitPath]');cfg[cap].videoSubmitPath=(submit&&submit.value.trim())||VIDEO_SUBMIT_PATH_DEFAULT;const sp=el.querySelector('[name=statusPath]');cfg[cap].statusPath=(sp&&sp.value.trim())||VIDEO_STATUS_PATH_DEFAULT}});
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
function isHttpUrl(v){return typeof v==='string'&&/^https?:\/\//i.test(v.trim())}
function httpUrlsFrom(v){if(Array.isArray(v))return v.flatMap(httpUrlsFrom);return isHttpUrl(v)?[v.trim()]:[]}
function firstHttpUrl(...vals){for(const v of vals){const urls=httpUrlsFrom(v);if(urls.length)return urls[0]}return''}
function videoResponseError(j){
  if(!j||typeof j!=='object')return'';
  if(j.error){if(typeof j.error==='string')return j.error;return j.error.message||j.error.msg||j.error.code||'视频接口返回错误'}
  const code=j.code??j.error_code;
  if(typeof code==='string'&&code&&!['success','ok','succeeded','completed'].includes(code.toLowerCase()))return j.message||j.msg||('视频接口返回错误：'+code);
  if(typeof code==='number'&&code>=400)return j.message||j.msg||('视频接口返回错误：'+code);
  if(j.data===null&&typeof code==='string'&&(j.message||j.msg))return j.message||j.msg;
  return'';
}
function extractVideoUrl(j){
  if(!j||typeof j!=='object')return'';
  const fromObj=o=>{if(!o||typeof o!=='object')return'';return o.url||o.video_url||o.videoUrl||''};
  const fromAny=v=>{if(typeof v==='string')return isHttpUrl(v)?v:'';if(Array.isArray(v))return v.map(fromAny).find(Boolean)||'';if(!v||typeof v!=='object')return'';return fromObj(v)||fromAny(v.output)||fromAny(v.result)||fromAny(v.data)||''};
  return fromObj(j)||fromAny(j.output)||fromAny(j.result)||fromAny(j.data)||fromObj(j.video||{})||'';
}
function extractVideoStatus(j){
  if(!j||typeof j!=='object')return'';
  const data=j.data&&!Array.isArray(j.data)?j.data:{};
  const output=j.output&&typeof j.output==='object'?j.output:{};
  const result=j.result&&typeof j.result==='object'?j.result:{};
  return String(j.status||j.state||data.status||data.state||output.status||output.state||result.status||result.state||'').toLowerCase();
}
function extractVideoId(j){
  if(!j||typeof j!=='object')return'';
  const data=j.data&&!Array.isArray(j.data)?j.data:{};
  const output=j.output&&typeof j.output==='object'?j.output:{};
  const result=j.result&&typeof j.result==='object'?j.result:{};
  return j.video_id||j.videoId||j.id||j.task_id||j.taskId||data.video_id||data.videoId||data.id||data.task_id||data.taskId||output.video_id||output.id||result.video_id||result.id||'';
}
function buildVideoStatusUrl(base,cfg,taskId,model,videoMode){
  let url=String(cfg.statusPath||VIDEO_STATUS_PATH_DEFAULT).split('{id}').join(encodeURIComponent(taskId)).split('{model}').join(encodeURIComponent(model||cfg.model||''));
  if(!isHttpUrl(url))url=String(base||'').replace(/\/$/,'')+(url.startsWith('/')?url:('/'+url));
  if((videoMode==='keyframe'||videoMode==='reference')&&(model||cfg.model)&&!/([?&])model_name=/.test(url))url+=(url.includes('?')?'&':'?')+'model_name='+encodeURIComponent(model||cfg.model);
  return url;
}
function collectVideoRefs(opts={}){
  const first=firstHttpUrl(opts.firstFrame,opts.first_frame,opts.firstFrameUrl,opts.first_frame_url);
  const last=firstHttpUrl(opts.lastFrame,opts.last_frame,opts.lastFrameUrl,opts.last_frame_url);
  let refs=httpUrlsFrom(opts.images||opts.referenceImages||opts.reference_images||opts.referenceUrls||opts.reference_urls||opts.reference||opts.referenceImage||opts.reference_image||opts.imageUrls||opts.image_urls||opts.image_url||opts.refs||opts.refUrls||opts.refUrl||opts.ref_url||opts.image||opts.imageUrl||opts.referenceUrl||opts.assetUrl);
  refs=[...new Set(refs.filter(u=>u!==first&&u!==last))];
  const wantsFrames=opts.omni==='首尾帧'||opts.frameMode==='keyframe'||opts.videoMode==='keyframe';
  if(!first&&!last&&wantsFrames&&refs.length){return{firstFrame:refs[0],lastFrame:refs[1]||'',refs:[]}}
  return{firstFrame:first,lastFrame:last,refs};
}
function buildVideoSubmitBody(model,prompt,opts={},cfg={}){
  const submitPath=String(cfg.videoSubmitPath||VIDEO_SUBMIT_PATH_DEFAULT).trim();
  if(submitPath!=='/videos'){const b={model,prompt,ratio:opts.ratio||state.ratio,duration:opts.duration||state.duration};const ff=opts.firstFrame||opts.first_frame||'';if(ff){b.first_frame=ff;b.image=ff}const rimgs=Array.isArray(opts.images)?opts.images.filter(Boolean):[];if(rimgs.length)b.images=rimgs;return b}
  const {firstFrame,lastFrame,refs}=collectVideoRefs(opts);
  const body={model,prompt,mode:'text',seconds:String(opts.duration||5),size:opts.size||opts.resolution||'720P',aspect_ratio:(opts.ratio&&opts.ratio!=='Auto')?opts.ratio:'16:9'};
  if(firstFrame||lastFrame){body.mode='keyframe';if(firstFrame)body.first_frame=firstFrame;if(lastFrame)body.last_frame=lastFrame}
  else if(refs.length){body.mode='reference';body.images=refs}
  return body;
}
function buildVideoSubmitUrl(base,cfg){
  const submitPath=String(cfg.videoSubmitPath||VIDEO_SUBMIT_PATH_DEFAULT).trim()||VIDEO_SUBMIT_PATH_DEFAULT;
  return isHttpUrl(submitPath)?submitPath:String(base||'').replace(/\/$/,'')+(submitPath.startsWith('/')?submitPath:('/'+submitPath));
}
async function readJsonResponse(r){try{return await r.json()}catch(e){return null}}
async function pollVideoResult(base,headers,cfg,taskId,opts={}){
const url=buildVideoStatusUrl(base,cfg,taskId,opts.model||cfg.model||'',opts.videoMode||opts.mode&&['keyframe','reference'].includes(opts.mode)?(opts.videoMode||opts.mode):'');
const interval=opts.pollIntervalMs??2000,timeout=opts.pollTimeoutMs??120000,deadline=Date.now()+timeout;
const doneStatuses=['succeeded','success','completed','complete','done','finished'];
const activeStatuses=['','queued','queue','pending','processing','running','in_progress','in-progress','created','submitted','waiting','generating'];
while(true){
  const r=await fetch(url,{headers});const j=await readJsonResponse(r);
  if(!r.ok)throw new Error(videoResponseError(j)||('视频状态查询 HTTP '+r.status));
  const responseError=videoResponseError(j);if(responseError)throw new Error(responseError);
  const videoUrl=extractVideoUrl(j),st=extractVideoStatus(j);
  if(videoUrl&&(!st||doneStatuses.includes(st)||!activeStatuses.includes(st)))return videoUrl;
  if(['failed','error','cancelled','canceled'].includes(st))throw new Error(j.message||j.error?.message||('视频任务失败（状态 '+st+'）'));
  if(Date.now()+interval>deadline)throw new Error('视频任务轮询超时（'+Math.round(timeout/1000)+'s）');
  if(opts.onPoll)try{opts.onPoll()}catch(_){}
  await new Promise(res=>setTimeout(res,interval));
}
}
// Agnes image contract (official docs): size is a tier string "1K"|"2K"|"3K"|"4K"
// (never a pixel string); ratio is optional from a fixed list; image-to-image
// passes the reference as a top-level image: string[] (public URL or Data URI).
function imgSizeTier(s){s=String(s||'').trim();if(/^[1-4]K$/i.test(s))return s.toUpperCase();const m=s.match(/(\d+)\s*x\s*(\d+)/i);if(m){const mx=Math.max(+m[1],+m[2]);return mx<=1200?'1K':mx<=2200?'2K':mx<=3200?'3K':'4K'}return '1K'}
// Agnes-shaped image config (the provider whose image CDN serves results
// WITHOUT CORS headers — the V22.5 reproduction, see QA.md): matched on the
// configured base URL or the effective model name.
function isAgnesImageCfg(c,model){return /agnes/i.test(String((c&&c.baseUrl)||''))||/agnes/i.test(String(model||(c&&c.model)||''))}
const IMG_RATIOS=['1:1','3:4','4:3','16:9','9:16','2:3','3:2','21:9'];
function isRefImage(v){return typeof v==='string'&&(isHttpUrl(v)||v.startsWith('data:image/'))}
async function callReal(cap,prompt,opts={}){
const c=getCfg()[cap],base=c.baseUrl.replace(/\/$/,''),model=c.model||opts.model||state.model,headers={Authorization:'Bearer '+c.apiKey,'Content-Type':'application/json'};
if(cap==='llm'){const r=await fetch(base+'/chat/completions',{method:'POST',headers,body:JSON.stringify({model,messages:[{role:'user',content:prompt}]})});if(!r.ok)throw new Error('HTTP '+r.status);const j=await r.json();return{type:'text',text:j.choices?.[0]?.message?.content||JSON.stringify(j)}}
if(cap==='image'){const refList=[...new Set([...(Array.isArray(opts.refImages)?opts.refImages:[]),...(isRefImage(opts.refImage)?[opts.refImage]:[])].filter(isRefImage))];const useRef=refList.length>0;
// V22.5: a caller that needs the result to be canvas-safe (the three-view
// strip, which gets composed with the portrait) asks for base64 output.
// Agnes documents return_base64 / extra_body.response_format='b64_json',
// and the parser below already turns b64_json into a data URI — a data URI
// is same-origin by definition, so composition can always draw it, unlike
// the CDN URLs Agnes otherwise returns (no CORS headers; see QA.md V22.5
// for the reproduction). Only Agnes-shaped configs get the extra fields;
// other OpenAI-shaped endpoints keep the plain URL flow untouched.
const wantB64=!!opts.wantB64&&isAgnesImageCfg(c,model);
const mkBody=(withRef,withB64)=>{const b={model,prompt,n:1,size:imgSizeTier(opts.size)};if(IMG_RATIOS.includes(opts.ratio))b.ratio=opts.ratio;if(withB64){b.return_base64=true;b.response_format='b64_json';b.extra_body={response_format:'b64_json'}}if(withRef)b.image=refList.slice();return b};
const postImg=body=>fetch(base+'/images/generations',{method:'POST',headers,body:JSON.stringify(body)});
let r=await postImg(mkBody(useRef,wantB64));let refDropped=false,b64Dropped=false;
if(!r.ok&&useRef){refDropped=true;r=await postImg(mkBody(false,wantB64))}
if(!r.ok&&wantB64){b64Dropped=true;r=await postImg(mkBody(false,false))}
if(!r.ok)throw new Error('HTTP '+r.status);const j=await r.json();const d=j.data?.[0]||{};const b64Url=d.b64_json?('data:image/png;base64,'+d.b64_json):'';const imgUrl=(wantB64&&!b64Dropped&&b64Url)?b64Url:(d.url||b64Url);
// V22.7 diagnostics: WHAT the provider actually did with the base64
// request was unobservable before this — every V22.5/V22.6 "b64 works"
// proof ran against our own mock, which returns b64_json unconditionally.
// diag records the request/response facts so ONE real generation can pin
// the failing leg: b64Req (we asked), b64Dropped (the provider rejected
// the b64 fields and the retry ladder fell back to a plain request),
// respShape ('b64' | 'url' | 'both' | 'none' — what the successful
// response actually carried). The b64 body variant now ALSO sends the
// OpenAI-standard top-level response_format alongside the Agnes-docs
// return_base64 / extra_body fields: an OpenAI-compatible gateway that
// ignores extra_body may still honor the standard field, and if it
// rejects unknown fields instead, the ladder drops b64 and diag says so.
const diag={b64Req:wantB64,b64Dropped,respShape:b64Url?(d.url?'both':'b64'):(d.url?'url':'none')};
return{type:'image',url:imgUrl,refUsed:useRef&&!refDropped,refDropped,refCount:refList.length,b64:wantB64&&!b64Dropped&&!!b64Url,httpUrl:d.url||'',diag}}
const submitBody=buildVideoSubmitBody(model,prompt,opts,c);
const r=await fetch(buildVideoSubmitUrl(base,c),{method:'POST',headers,body:JSON.stringify(submitBody)});const j=await readJsonResponse(r);
if(!r.ok)throw new Error(videoResponseError(j)||('HTTP '+r.status));
const responseError=videoResponseError(j);if(responseError)throw new Error(responseError);
const directUrl=extractVideoUrl(j);
if(directUrl)return{type:'video',url:directUrl,raw:j};
const taskId=extractVideoId(j);
if(taskId){const url=await pollVideoResult(base,headers,c,taskId,{...opts,model,videoMode:submitBody.mode});return{type:'video',url,raw:j,taskId}}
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

// ---------- Generation progress (V13) ----------
// One reusable progress UI for every generation surface. Real APIs return no
// progress, so the bar is driven by a smooth asymptotic animation capped at
// 90%; it only reaches 100% when the result actually arrives (finish(true)).
// Video polling attempts boost the bar via opts.onPoll (still capped at 90%).
const genProgs={};
function genProgHtml(key,label){
  return `<div class="genprog" id="gp-${key}"><div class="genprog-head"><span class="genprog-label">${esc(label||'生成中')}</span><span class="genprog-meta"><span id="gp-pct-${key}">0%</span> · <span id="gp-el-${key}">0s</span></span></div><div class="genprog-track"><i id="gp-bar-${key}"></i></div></div>`;
}
function genProgState(key){const c=genProgs[key];return c?{pct:Math.round(c.pct),done:c.done,failed:c.failed,elapsed:Math.floor((Date.now()-c.t0)/1000)}:null}
function stopGenProgress(key,keep){const c=genProgs[key];if(!c)return;if(c.timer)clearInterval(c.timer);c.timer=null;if(!keep)delete genProgs[key]}
function startGenProgress(key,opts={}){
  stopGenProgress(key);
  const c={pct:0,t0:Date.now(),done:false,failed:false,manual:!!opts.manual,onTick:opts.onTick||null,timer:null};
  const paint=()=>{
    const bar=$('#gp-bar-'+key),pctEl=$('#gp-pct-'+key),elEl=$('#gp-el-'+key),wrap=$('#gp-'+key);
    const p=Math.max(0,Math.min(100,Math.round(c.pct)));
    if(bar)bar.style.width=p+'%';
    if(pctEl)pctEl.textContent=p+'%';
    if(elEl)elEl.textContent=Math.floor((Date.now()-c.t0)/1000)+'s';
    if(wrap&&c.failed)wrap.classList.add('failed');
    if(wrap&&c.done)wrap.classList.add('done');
    if(c.onTick)try{c.onTick(c.pct,c)}catch(_){}
  };
  c.paint=paint;
  c.set=v=>{c.pct=Math.max(c.pct,Math.min(90,v));paint()};
  c.boost=(n=6)=>{c.set(c.pct+n)};
  c.finish=okFlag=>{c.done=true;c.failed=!okFlag;c.pct=100;paint();stopGenProgress(key,true)};
  genProgs[key]=c;
  paint();
  c.timer=setInterval(()=>{if(!c.manual)c.pct=Math.min(90,c.pct+(90-c.pct)*0.07+0.5);paint()},150);
  return c;
}
// Small concurrency pool (<= limit workers); one item's failure never aborts the rest.
async function runPool(items,limit,fn){
  let i=0;const n=Math.max(1,Math.min(limit,items.length||1));const workers=[];
  for(let w=0;w<n;w++)workers.push((async()=>{while(i<items.length){const idx=i++;await fn(items[idx],idx)}})());
  await Promise.all(workers);
}
// Batch selection is transient UI state: cleared when leaving the page/step.
function clearBatchState(){state.assetBatch=false;state.assetBatchSel=[];state.epBatch=false;state.epBatchSel=[]}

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
  if(head!=='playlet')clearBatchState();
  if(h==='' )return showView('home');
  if(head==='skills')return showView('skills');
  if(head==='playlet'){
    if(parts[1]==='review'&&parts[2]!==undefined){
      state.playletId=isNaN(+parts[2])?parts[2]:+parts[2];
      state.playletEpisode=(parts[3]==='episode'&&parts[4]!==undefined)?+parts[4]:null;
      if(state.playletEpisode)state.playletShot=0;
      if(parts[3]==='asset'&&parts[4]!==undefined&&parts[5]!==undefined){
        const tgt=parts[4]+'/'+parts[5];
        if(!state.playletAssetDetail||state.playletAssetDetail.type+'/'+state.playletAssetDetail.idx!==tgt)state.playletAssetLook=0;
        state.playletAssetDetail={type:parts[4],idx:+parts[5]};
      }else state.playletAssetDetail=null;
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
// ---------- Image preview lightbox (global) ----------
function openImagePreview(src){if(!src)return;const lb=$('#img-lightbox'),im=$('#lb-img'),lk=$('#lb-open');if(!lb||!im)return;im.src=src;if(lk){if(/^https?:\/\//i.test(src)){lk.href=src;lk.style.display=''}else lk.style.display='none'}lb.classList.add('open')}
function closeImagePreview(){const lb=$('#img-lightbox');if(lb)lb.classList.remove('open');const im=$('#lb-img');if(im){if(typeof im.removeAttribute==='function')im.removeAttribute('src');else im.src=''}}
document.addEventListener('keydown',e=>{
  if(!e)return;
  if(e.key==='Escape'||e.keyCode===27){closeImagePreview();closeEditorMenus();return}
  // Editor shortcuts (V11): only on the canvas editor, not while typing in a field, not over an open modal.
  const inEditor=(location.hash||'').startsWith('#/editor');
  const tag=((e.target&&e.target.tagName)||'').toLowerCase();
  const typing=tag==='input'||tag==='textarea'||tag==='select';
  const modalOpen=$('#modal')&&$('#modal').classList&&$('#modal').classList.contains('open');
  if(!inEditor||typing||modalOpen)return;
  const k=e.key;
  if((k==='Delete'||k==='Backspace')){if(state.selectedConn){deleteSelectedConnection();e.preventDefault()}else if(state.selectedNode){const p=currentProject();const idx=p?(p.nodes||[]).findIndex(n=>n.id===state.selectedNode):-1;if(idx>=0){delNode(idx);e.preventDefault()}}}
  else if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&(k==='z'||k==='Z')){undoEditor();e.preventDefault()}
  else if((e.ctrlKey||e.metaKey)&&e.shiftKey&&(k==='z'||k==='Z')){redoEditor();e.preventDefault()}
  else if((e.ctrlKey||e.metaKey)&&(k==='y'||k==='Y')){redoEditor();e.preventDefault()}
  else if((e.ctrlKey||e.metaKey)&&(k==='d'||k==='D')){duplicateNode();e.preventDefault()}
  else if((e.ctrlKey||e.metaKey)&&(k==='='||k==='+')){setZoom(10);e.preventDefault()}
  else if((e.ctrlKey||e.metaKey)&&k==='-'){setZoom(-10);e.preventDefault()}
  else if((e.ctrlKey||e.metaKey)&&k==='0'){fitCanvas();e.preventDefault()}
  else if(e.altKey&&e.shiftKey&&(k==='F'||k==='f')){tidyNodes();e.preventDefault()}
});
function closeActivity(){$('#activity-popup').classList.remove('open');LS.set('pavo_popup_seen',1)}
// ---------- Home promo bar / banner rotation (V11) ----------
const PROMOS=['Seedance2.5 flash 模型正式上线','全能图片 G2.6 重磅上线'];
let promoIdx=0,promoTimer=null;
function promoTick(){promoIdx=(promoIdx+1)%PROMOS.length;const t=$('#promo-text');if(t)t.textContent=PROMOS[promoIdx];const im=$('#promo-img');if(im)im.src=promoIdx?KEY_COVERS.brand:KEY_COVERS.canvas}
function startPromoLoop(){const el=$('#promo-text');if(!el)return;const bar=$('#promo-bar');const start=()=>{if(!promoTimer)promoTimer=setInterval(promoTick,4000)};const stop=()=>{if(promoTimer){clearInterval(promoTimer);promoTimer=null}};if(bar){bar.addEventListener('mouseenter',stop);bar.addEventListener('mouseleave',start);bar.addEventListener('focusin',stop);bar.addEventListener('focusout',start)}start()}
function closePromo(){if(promoTimer)clearInterval(promoTimer);const b=$('#promo-bar');if(b)b.remove()}
// V22.12: the 3 hero banner cards are fixed content (measured original) —
// the third card's title no longer rotates; the rotation loop was removed.
// (The top promo bar carousel is a separate element and still rotates.)
function shareText(t){if(navigator.clipboard)navigator.clipboard.writeText(t+' — 来自 Pavo Clone（本地）');alert('已复制分享文本')}

// ---------- User / credits / top bar (logged-in) ----------
function getUser(){return LS.get('pavo_user',null)}
function getCredits(){let c=LS.get('pavo_credits',null);if(c===null){c=getUser()?100:0;if(getUser())LS.set('pavo_credits',100)}return c}
function getUserId(){let id=LS.get('pavo_user_id',null);if(!id){id='uid-'+Math.random().toString(16).slice(2,10)+Date.now().toString(36);LS.set('pavo_user_id',id)}return id}
function maskPhone(p){return /^\d{11}$/.test(String(p||''))?(String(p).slice(0,3)+'****'+String(p).slice(7)):String(p||'')}
function renderUser(){
  const u=getUser(),btn=$('#nav-user'),top=$('#top-user');if(!btn||!top)return;
  if(u){btn.innerHTML='<img class="nav-avatar" src="assets/styles/real-06.jpg" alt="">';btn.title='我的：'+u.nickname;top.innerHTML=`<button onclick="openCredits()">积分超市</button> <button class="chip" onclick="openPricing()">✦ ${getCredits()} 升级</button> <button class="user-chip" onclick="onUserBtn()"><img class="top-avatar" src="assets/styles/real-06.jpg" alt=""> ${esc(u.nickname)} ▾</button>`}
  else{btn.innerHTML='<img class="nav-avatar" src="assets/styles/2d-13.jpg" alt="">';btn.title='登录';top.innerHTML=`<button onclick="go('login')">登录</button>`}
  $$('.credits-val').forEach(el=>el.textContent=getCredits());
}
function renderAvatarMenu(){
  const u=getUser();if(!u)return;
  $('#user-menu-body').innerHTML=`<b style="padding:6px 10px;display:block">${esc(u.nickname)} · ✦${getCredits()}</b>
  <button class="accent" style="margin:4px 6px;width:calc(100% - 12px)" onclick="openPricing();hideMenus()">升级套餐</button>
  <button onclick="openAccountModal();hideMenus()">账号</button>
  <button onclick="openWatermarkModal();hideMenus()">AI生成水印设置</button>
  <button onclick="openRedeemModal();hideMenus()">权益兑换</button>
  <button style="color:var(--danger)" onclick="logout();hideMenus()">退出登录</button>`;
}
function onUserBtn(){const u=getUser();if(!u){go('login');return}$('#settings-menu').classList.remove('open');renderAvatarMenu();$('#user-menu').classList.toggle('open')}
function logout(){localStorage.removeItem('pavo_user');renderUser();alert('已退出登录（本地）');go('home')}
function copyUserId(){if(navigator.clipboard)navigator.clipboard.writeText(getUserId());alert('用户ID已复制')}
function deleteAccount(){if(!confirm('确定删除账号？将清除本机用户、积分与对话数据（本地演示，不影响任何服务器）。'))return;['pavo_user','pavo_user_id','pavo_credits','pavo_agent_sessions'].forEach(k=>localStorage.removeItem(k));closeModal();renderUser();alert('账号已删除（本地）');go('home')}
function openAccountModal(){const u=getUser();if(!u)return alert('请先登录');
  openModal(`<h3>账户信息</h3><p>用户名：${esc(u.nickname)}</p><p>手机号：${esc(maskPhone(u.phone))}</p><p>微信号：<span class="badge">绑定</span></p><p>用户ID：<span class="kv">${esc(getUserId())}</span></p><div class="row"><button onclick="copyUserId()">复制用户ID</button><button style="color:var(--danger)" onclick="deleteAccount()">删除账号</button><button onclick="closeModal()">关闭</button></div>`)}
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
function creditTasks(){return LS.get('pavo_credit_tasks',{checkinDate:'',wechat:false,phone:false})}
function addCredits(n){const c=getCredits()+n;LS.set('pavo_credits',c);renderUser();return c}
function openCredits(){
  const t=creditTasks();const today=new Date().toDateString();const secs=LS.get('pavo_video_seconds',0);
  openModal(`<h3>积分超市</h3><p>积分余额：<b class="credits-val">${getCredits()}</b></p><div class="grid">${PACKS.map(p=>`<div class="card"><div class="body"><b>${p.n} 积分</b><div style="font-size:20px;margin:6px 0">¥${p.price}</div><div class="muted">${p.unit}</div><button class="primary" style="margin-top:10px" onclick="buyPack(${p.n})">购买</button></div></div>`).join('')}</div>
  <h4 style="margin-top:16px">获取积分规则</h4>
  <div class="row between"><span>每日签到 +5 积分</span><button ${t.checkinDate===today?'disabled':''} onclick="doCreditTask('checkin')">${t.checkinDate===today?'今日已签到 ✓':'签到'}</button></div>
  <div class="row between"><span>邀请好友 +100 积分/人</span><span class="muted">分享本站链接给好友即可（演示）</span></div>
  <h4 style="margin-top:16px">任务中心</h4>
  <div class="row between"><span>新用户绑定微信 +40 积分</span><button ${t.wechat?'disabled':''} onclick="doCreditTask('wechat')">${t.wechat?'已完成 ✓':'绑定微信'}</button></div>
  <div class="row between"><span>新用户绑定手机 +10 积分</span><button ${t.phone?'disabled':''} onclick="doCreditTask('phone')">${t.phone?'已完成 ✓':'绑定手机'}</button></div>
  <div class="row between"><span>购买套餐 +2000 积分</span><button onclick="openPricing()">去开通</button></div>
  <h4 style="margin-top:16px">兑换区</h4>
  <div class="row between"><span>100 积分兑换 25 秒视频时长（已拥有 ${secs} 秒）</span><button onclick="exchangeCredits()">兑换</button></div>
  <p id="credits-note" class="muted">积分可通过购买积分包、签到、任务或开通会员套餐获得（本地复刻版：任务为本地模拟，余额本地生效）。</p><div class="row"><button onclick="closeModal()">关闭</button></div>`);
}
function buyPack(n){const el=$('#credits-note');if(el)el.textContent='本地复刻版无支付功能，未发起购买，'+n+' 积分包未生效，积分余额不变。'}
function doCreditTask(kind){
  const t=creditTasks();const today=new Date().toDateString();let gain=0,msg='';
  if(kind==='checkin'){if(t.checkinDate===today)return;t.checkinDate=today;gain=5;msg='签到成功，+5 积分'}
  else if(kind==='wechat'){if(t.wechat)return;t.wechat=true;gain=40;msg='绑定微信成功（本地模拟），+40 积分'}
  else if(kind==='phone'){if(t.phone)return;t.phone=true;gain=10;msg='绑定手机成功（本地模拟），+10 积分'}
  LS.set('pavo_credit_tasks',t);addCredits(gain);openCredits();const el=$('#credits-note');if(el)el.textContent=msg+'，当前余额 '+getCredits()+'。';
}
function exchangeCredits(){
  if(getCredits()<100){openCredits();const el=$('#credits-note');if(el)el.textContent='积分不足 100，无法兑换。';return}
  addCredits(-100);LS.set('pavo_video_seconds',LS.get('pavo_video_seconds',0)+25);openCredits();const el=$('#credits-note');if(el)el.textContent='兑换成功：+25 秒视频时长。';
}

// ---------- Contest ----------
function renderContest(){const s=LS.get('pavo_contest',null);$('#contest-state').textContent=s?('已报名（本地记录）：'+s.time):'尚未报名';$('#contest-btn').textContent=s?'已报名 ✓':'立即报名'}
function signupContest(){LS.set('pavo_contest',{time:new Date().toLocaleString()});renderContest();alert('报名成功（本地演示记录）。正式参赛请以原站规则为准。')}
function bannerGo(tab){setFeedTab(tab);document.querySelector('#feed-grid')?.scrollIntoView({behavior:'smooth'})}

// ---------- Skills ----------
const SKILL_CATS=['全部','商业广告','专业影视','动漫游戏','短剧漫剧','自媒体创作','特效玩法','音乐MV','教育培训'];
const PRESET_SKILLS=[
{name:'AI漫剧高级运镜',cat:'短剧漫剧',fav:96,use:1520,desc:'漫剧专用的高级运镜组合：推拉摇移、环绕、跟随与升降镜头一键编排，让静态画面拥有电影级调度。',tpl:'用漫剧高级运镜拍摄：{prompt}',updated:'2026-11-12'},
{name:'AI数字人',cat:'自媒体创作',fav:88,use:1390,desc:'上传形象或选择预设，生成可说话的数字人出镜视频，口型与表情自然同步，适合口播与课程讲解。',tpl:'数字人出镜口播，文案：{prompt}',updated:'2026-11-12'},
{name:'AI漫剧',cat:'短剧漫剧',fav:92,use:1470,desc:'输入剧本或梗概，自动生成漫剧分镜画面与连贯剧情视频，角色与画风保持一致，新手也能快速开更。',tpl:'生成漫剧，剧情：{prompt}',updated:'2026-11-12'},
{name:'炫酷一镜到底广告',cat:'商业广告',fav:42,use:88,desc:'一镜到底运镜的品牌广告片：镜头无缝穿梭于场景之间，穿屏转场与高燃节奏拉满，适合产品发布与品牌大片。',tpl:'一镜到底广告片：{prompt}',updated:'2026-11-12'},
{name:'英语课文与绘本动画',cat:'教育培训',fav:64,use:830,desc:'把英语课文与绘本故事转成带配音的动画视频，图文同步、发音标准，适合课堂教学与亲子共读。',tpl:'把这段英语课文做成绘本动画：{prompt}',updated:'2026-11-12'},
{name:'第一视角FPV穿越生',cat:'特效玩法',fav:71,use:960,desc:'第一人称 FPV 穿越镜头：高速穿梭于城市、山林与室内空间，沉浸感拉满的飞行视角短片。',tpl:'FPV第一视角穿越：{prompt}',updated:'2026-11-12'},
{name:'AI战斗导演',cat:'专业影视',fav:77,use:1040,desc:'武打与战斗场面的动作编排：招式拆解、节奏卡点与镜头调度，生成高燃打斗片段。',tpl:'战斗场面导演：{prompt}',updated:'2026-11-12'},
{name:'高转化时尚模特图',cat:'商业广告',fav:31,use:64,desc:'电商时尚模特展示图：高转化构图与商业级布光，模特姿态自然、服装细节清晰，适合商品主图与详情页。',tpl:'时尚模特商业图：{prompt}',updated:'2026-11-12'},
{name:'韦斯·安德森风格短片',cat:'专业影视',fav:58,use:690,desc:'对称构图、马卡龙色调与居中调度的安德森式美学短片，一键复刻经典作者电影风格。',tpl:'韦斯·安德森风格短片：{prompt}',updated:'2026-11-12'},
{name:'原创潮玩角色设计',cat:'动漫游戏',fav:66,use:780,desc:'原创潮玩角色设定：造型、配色与三视图一站生成，适合盲盒、手办与 IP 形象创作。',tpl:'原创潮玩角色设计：{prompt}',updated:'2026-11-12'},
{name:'选角导演与角色设定',cat:'专业影视',fav:69,use:860,desc:'为剧本角色做选角与设定：外貌、气质、服装与人物小传一次成型，并保持全剧形象一致。',tpl:'为角色做选角与设定：{prompt}',updated:'2026-11-12'},
{name:'智能分镜',cat:'专业影视',fav:980,use:126000,desc:'输入剧情自动拆解分镜脚本与镜头语言。',tpl:'为这段剧情生成智能分镜：{prompt}'},
{name:'漫剧运镜',cat:'短剧漫剧',fav:860,use:98400,desc:'漫剧专用运镜组合，推拉摇移一键编排。',tpl:'用漫剧运镜拍摄：{prompt}'},
{name:'角色一致性',cat:'动漫游戏',fav:920,use:87300,desc:'多镜头保持同一角色形象一致。',tpl:'保持角色一致性生成：{prompt}'},
{name:'生物机制可视化教学',cat:'教育培训',fav:17,use:29,desc:'一句话生成指定学科、任意主题的 3D 风格科学可视化教学视频，包含完整旁白与字幕。',tpl:'用3D可视化方式讲解：{prompt}，带旁白和字幕'},
{name:'一镜到底 12 种相机运镜',cat:'专业影视',fav:17,use:33,desc:'12种经典相机运镜在一镜到底中依次呈现。',tpl:'用一镜到底+多运镜拍摄：{prompt}'},
{name:'AI动漫风',cat:'动漫游戏',fav:24,use:57,desc:'将画面转成AI动漫风格短片。',tpl:'动漫风格短片：{prompt}'},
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
{name:'国风仙侠短片',cat:'短剧漫剧',fav:73,use:320,desc:'国风仙侠题材短剧片段。',tpl:'国风仙侠短片：{prompt}'},
{name:'霸总短剧片段',cat:'短剧漫剧',fav:66,use:410,desc:'都市短剧高能片段生成。',tpl:'都市短剧片段：{prompt}'},
{name:'悬疑反转短剧',cat:'短剧漫剧',fav:54,use:230,desc:'带反转的悬疑短剧片段。',tpl:'悬疑反转短剧：{prompt}'},
{name:'绘本故事视频',cat:'教育培训',fav:39,use:150,desc:'儿童绘本故事转动态视频。',tpl:'绘本故事视频：{prompt}'},
{name:'历史事件重现',cat:'教育培训',fav:27,use:83,desc:'历史事件场景重现短片。',tpl:'历史事件重现：{prompt}'},
{name:'电影级调色',cat:'专业影视',fav:47,use:160,desc:'为画面套用电影级调色风格。',tpl:'电影级调色：{prompt}'},
{name:'老照片修复上色',cat:'专业影视',fav:52,use:190,desc:'老照片修复并上色成短片。',tpl:'老照片修复上色：{prompt}'},
{name:'航拍延时大片',cat:'专业影视',fav:35,use:110,desc:'航拍延时摄影风格大片。',tpl:'航拍延时：{prompt}'},
{name:'变身特效',cat:'特效玩法',fav:43,use:180,desc:'人物变身特效短视频。',tpl:'变身特效：{prompt}'},
{name:'时空穿越转场',cat:'特效玩法',fav:37,use:130,desc:'时空穿越感转场镜头。',tpl:'时空穿越转场：{prompt}'},
{name:'水墨风转场',cat:'特效玩法',fav:22,use:58,desc:'水墨晕染风格转场。',tpl:'水墨风转场：{prompt}'},
{name:'国风音乐MV',cat:'音乐MV',fav:34,use:105,desc:'国风音乐MV画面。',tpl:'国风MV：{prompt}'},
{name:'美食特写广告',cat:'商业广告',fav:49,use:220,desc:'美食特写广告镜头。',tpl:'美食特写广告：{prompt}'},
{name:'汽车大片运镜',cat:'商业广告',fav:41,use:135,desc:'汽车广告大片运镜。',tpl:'汽车大片：{prompt}'},
{name:'房产漫游视频',cat:'商业广告',fav:26,use:71,desc:'房产室内漫游视频。',tpl:'房产漫游：{prompt}'},
{name:'知识卡点视频',cat:'自媒体创作',fav:30,use:88,desc:'知识类卡点短视频。',tpl:'知识卡点视频：{prompt}'},
{name:'动漫MMD风',cat:'动漫游戏',fav:36,use:122,desc:'MMD风格动漫视频。',tpl:'MMD风视频：{prompt}'},
{name:'武侠打斗片段',cat:'短剧漫剧',fav:58,use:280,desc:'武侠打斗短剧片段。',tpl:'武侠打斗：{prompt}'},
{name:'科幻机甲预告',cat:'动漫游戏',fav:45,use:168,desc:'科幻机甲预告片。',tpl:'机甲预告：{prompt}'}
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
function skillCard(s,i,cover){
  const fav=isFavSkill(s.name),idx=skillIdx(s.name);
  return `<div class="card" style="cursor:pointer" onclick="showSkill(${idx})">${coverHtml(cover||skillCover(s),`<button class="fav-star" title="收藏" onclick="event.stopPropagation();toggleFavSkillIdx(${idx})">${icon(fav?'starFill':'star')}</button>`)}<div class="body"><b>${esc(s.name)}</b><p style="margin:6px 0">${esc(s.desc||'')}</p><span class="badge">${esc(s.cat)}</span></div></div>`;
}
function renderSkills(){
  const catsEl=$('#skill-cats');if(!catsEl)return;
  catsEl.innerHTML=SKILL_CATS.map(c=>`<button class="${state.skillCat===c?'primary':''}" onclick="setSkillCat('${c}')">${c}</button>`).join('');
  const q=($('#skill-search').value||'').toLowerCase();
  let list=allSkills();
  if(state.skillTab==='fav')list=list.filter(s=>isFavSkill(s.name));
  if(state.skillTab==='mine')list=customSkills();
  list=list.filter(s=>(state.skillCat==='全部'||s.cat===state.skillCat)&&s.name.toLowerCase().includes(q));
  const covers=distinctCovers(list,s=>SKILL_COVERS[s.name],s=>'skill-'+s.name);$('#skill-grid').innerHTML=list.length?list.map((s,i)=>skillCard(s,i,covers[i])).join(''):emptyStateHtml('assets/styles/2d-14.jpg',state.skillTab==='fav'?'还没有收藏的 Skill':state.skillTab==='mine'?'还没有自建 Skill':'暂无技能',state.skillTab==='fav'?'去精选里点星标收藏。':state.skillTab==='mine'?'用右上角「新建Skill ▾」创建或导入。':'换个分类或关键词试试。');
}
function showSkill(i){const s=allSkills()[i];if(!s)return;
  openModal(`${coverHtml(skillCover(s),'','','height:240px;border-radius:12px')}<h3 style="margin-top:14px">${esc(s.name)}</h3><p>${esc(s.desc||'')}</p><p class="muted">分类：${esc(s.cat)}</p>${s.updated?`<p class="muted">最后更新时间：${esc(s.updated)}</p>`:''}<div class="row"><button onclick="shareSkillIdx(${i})">分享</button><button class="primary" onclick="useSkill(${i});closeModal()">去使用 Skill</button><button onclick="closeModal()">关闭</button></div>`)}
function openSkillBarPicker(kind){
  let items,cur;
  if(kind==='skill'){items=allSkills().map(s=>s.name);cur=state.skillsBarSkill||'未选择'}
  else{items=MODELS.llm;cur=kind==='agent'?state.skillsBarAgent:state.skillsBarModel}
  openModal(`<h3>选择${kind==='agent'?'Agent':kind==='model'?'模型':'Skill'}</h3><div class="row">${items.map((n,ix)=>`<button class="${n===cur?'primary':''}" onclick="pickSkillBar('${kind}',${ix})">${esc(n)}</button>`).join('')}</div><div class="row" style="margin-top:10px"><button onclick="closeModal()">取消</button></div>`);
}
function pickSkillBar(kind,ix){
  if(kind==='agent'){state.skillsBarAgent=MODELS.llm[ix];const el=$('#skills-agent-name');if(el)el.textContent=state.skillsBarAgent}
  else if(kind==='model'){state.skillsBarModel=MODELS.llm[ix];const el=$('#skills-model-name');if(el)el.textContent=state.skillsBarModel}
  else{state.skillsBarSkill=allSkills()[ix].name;const el=$('#skills-skill-name');if(el)el.textContent=state.skillsBarSkill}
  closeModal();
}
function useSkill(i){const s=allSkills()[i];if(!s)return;state.skill=s;const chip=$('#skill-chip');chip.innerHTML=`<span class="chip">${esc(s.name)} ${icon('x','ic-sm')}</span>`;chip.onclick=()=>{state.skill=null;chip.innerHTML=''};go('home')}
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
{id:1,title:'明天见',author:'阿梨',time:'2026-11-30 19:52',tag:'短剧',cat:'画布',grad:1,dur:'02:19',prompt:'一个小土豆的温暖冒险故事',desc:'一个小土豆的温暖冒险，AI 动漫短剧示例作品。',tags:['AI动漫','短剧']},
{id:2,title:'读心术',author:'阿梨',time:'2026-11-28 14:20',tag:'短剧',cat:'短剧',grad:2,dur:'01:45',prompt:'都市短剧：能听见心声的女孩',desc:'能听见心声的女孩在都市里遇见了沉默的他。',tags:['都市','短剧']},
{id:3,title:'山海奇缘',author:'南风',time:'2026-11-27 09:10',tag:'短剧',cat:'短剧',grad:3,dur:'02:02',prompt:'东方幻想短剧预告',desc:'东方幻想世界的一段奇缘预告。',tags:['幻想','短剧']},
{id:4,title:'品牌概念片',author:'可乐',time:'2026-11-26 20:00',tag:'画布',cat:'画布',grad:4,dur:'00:45',prompt:'极简科技品牌概念广告',desc:'极简科技风品牌概念广告片。',tags:['广告','品牌']},
{id:5,title:'海边日记',author:'南风',time:'2026-11-25 11:30',tag:'发现',cat:'发现',grad:5,dur:'01:12',prompt:'夏日海边治愈短片',desc:'夏日海边的治愈日记。',tags:['治愈']},
{id:6,title:'霓虹都市',author:'阿哲',time:'2026-11-24 23:41',tag:'发现',cat:'发现',grad:6,dur:'00:58',prompt:'赛博朋克城市夜景',desc:'霓虹灯下的未来都市夜景。',tags:['赛博朋克']},
{id:7,title:'森林来信',author:'可乐',time:'2026-11-23 08:05',tag:'发现',cat:'发现',grad:7,dur:'01:30',prompt:'森林里的一封信',desc:'一封来自森林深处的信。',tags:['自然','治愈']},
{id:8,title:'一镜餐厅',author:'阿哲',time:'2026-11-22 19:19',tag:'画布',cat:'画布',grad:8,dur:'01:05',prompt:'一镜到底美食广告',desc:'一镜到底的美食广告，运镜示例。',tags:['广告','一镜到底']},
{id:9,title:'星际漫游',author:'阿梨',time:'2026-11-21 16:16',tag:'发现',cat:'发现',grad:2,dur:'02:30',prompt:'星际漫游科幻短片',desc:'一段星际漫游的科幻旅程。',tags:['科幻']},
{id:10,title:'古镇清晨',author:'南风',time:'2026-11-20 07:07',tag:'发现',cat:'发现',grad:3,dur:'01:18',prompt:'古镇清晨纪实短片',desc:'清晨古镇的烟火气。',tags:['纪实']},
{id:11,title:'机甲觉醒',author:'阿哲',time:'2026-11-19 21:21',tag:'短剧',cat:'短剧',grad:6,dur:'02:44',prompt:'机甲觉醒动漫短剧',desc:'少年与机甲的故事开篇。',tags:['动漫','机甲']},
{id:12,title:'花开有时',author:'可乐',time:'2026-11-18 10:10',tag:'画布',cat:'画布',grad:7,dur:'00:52',prompt:'花开延时摄影风格短片',desc:'花开有时的延时之美。',tags:['自然']},
{id:13,title:'城市跑者',author:'阿梨',time:'2026-11-17 06:30',tag:'发现',cat:'发现',grad:4,dur:'01:01',prompt:'城市晨跑跟拍短片',desc:'跟着跑者穿过清晨的城市。',tags:['运动']},
{id:14,title:'深海来信',author:'南风',time:'2026-11-16 22:22',tag:'短剧',cat:'短剧',grad:5,dur:'02:11',prompt:'深海主题悬疑短剧',desc:'来自深海的一封信，悬疑开篇。',tags:['悬疑','短剧']}
];
function favWorks(){return LS.get('pavo_fav_works',[])}
function isFavWork(id){return favWorks().includes(id)}
function toggleFavWork(id){let f=favWorks();f=f.includes(id)?f.filter(x=>x!==id):f.concat(id);LS.set('pavo_fav_works',f);renderFeed();if(state.detailWork&&state.detailWork.id===id)renderDetail(id);renderFavorites()}
function workCard(w,cover){return `<div class="card" style="cursor:pointer" onclick="go('detail',${w.id})">${coverHtml(cover||workCover(w))}<div class="body"><b>${esc(w.title)}</b><div class="muted">${esc(w.author)}</div></div></div>`}
function contestFeedCard(){return `<div class="card feed-contest" style="cursor:pointer" onclick="go('contest')">${coverHtml(KEY_COVERS.contest,`<span class="cover-label">${icon('trophy','ic-sm')} 第一镜 AI短片创作大赛</span>`)}<div class="body"><b>第一镜 AI短片创作大赛</b><div class="muted">Pavo 官方</div></div></div>`}
function renderFeed(){
  const grid=$('#feed-grid');if(!grid)return;
  const q=($('#feed-search')?.value||'').toLowerCase();
  const list=WORKS.filter(w=>(state.feedTab==='发现'||w.cat===state.feedTab||w.tag===state.feedTab)&&(w.title.toLowerCase().includes(q)||w.author.toLowerCase().includes(q)));
  const workCovers=distinctCovers(WORKS,x=>WORK_COVERS[x.id],x=>'work-'+x.title);const coverById=new Map(WORKS.map((w,i)=>[w.id,workCovers[i]]));const cards=list.map(w=>workCard(w,coverById.get(w.id)));
  if(state.feedTab==='发现'&&!q)cards.unshift(contestFeedCard());
  grid.innerHTML=cards.length?cards.join(''):emptyStateHtml('assets/styles/2d-07.jpg','没有匹配的作品','换个关键词或分类试试。');
}
function toggleFeedSearch(){const i=$('#feed-search');if(!i)return;const show=i.style.display==='none';i.style.display=show?'':'none';if(show)i.focus();else{i.value='';renderFeed()}}
function setFeedTab(t){state.feedTab=t;$$('#feed-tabs button').forEach(b=>b.classList.toggle('active',b.textContent===t));renderFeed()}
let playerTimer=null,playerPct=0,playing=false;
function nextWork(){const w=state.detailWork||WORKS[0];const i=WORKS.findIndex(x=>x.id===w.id);const n=WORKS[(i+1)%WORKS.length];go('detail',n.id)}
function renderDetail(id){
  const w=WORKS.find(x=>x.id===id)||PUBLISHED_SAMPLES.find(x=>x.id===id)||WORKS[0];state.detailWork=w;playerPct=0;playing=false;clearInterval(playerTimer);
  $('#detail-content').innerHTML=`
  <button onclick="go('home')">← 返回首页</button>
  <div class="player has-cover" id="mock-player" style="margin-top:12px">${coverImg(workCover(w),w.title,'player-img')}<span class="cover-shade"></span><span class="player-label" id="player-label">${icon('play')}</span></div>
  <div class="progress" style="margin-top:8px;cursor:pointer" onclick="seekPlayer(event)"><i id="player-bar" style="width:0%"></i></div>
  <div class="row between"><span class="muted" id="player-time">00:00 / ${w.dur}</span><span class="row"><button class="primary" id="play-btn" onclick="togglePlay()">播放</button><button onclick="viewWorkCanvas()">查看画布</button><button onclick="nextWork()">下一个</button></span></div>
  <h2 style="margin-top:14px">${esc(w.title)}</h2>
  <p class="muted">更新时间：${w.time} <span class="badge">含AI生成内容</span></p>
  <div class="row"><button onclick="toggleFavWork(${w.id})">${icon(isFavWork(w.id)?'starFill':'star','ic-sm')} ${isFavWork(w.id)?'已收藏':'收藏作品'}</button><button onclick="publishWork(${w.id})">发布</button><button onclick="copyPrompt()">复制提示词</button><button onclick="shareWork(${w.id})">分享</button></div>
  <div class="filmstrip" style="margin-top:18px">${(()=>{const covers=distinctCovers(WORKS,x=>WORK_COVERS[x.id],x=>'work-'+x.title);return WORKS.map((r,i)=>`<div class="film" onclick="go('detail',${r.id})">${coverHtml(covers[i],'','','height:80px')}<div style="padding:6px"><b style="font-size:13px">${esc(r.title)}</b><div class="muted">${esc(r.author)}</div></div></div>`).join('')})()}</div>`;
}
function publishWork(id){const l=LS.get('pavo_published',[]);if(!l.includes(id)){l.push(id);LS.set('pavo_published',l)}alert('已发布（本地），可在创作资产 → 已发布 查看');renderDetail(id)}
function togglePlay(){
  playing=!playing;const btn=$('#play-btn'),pl=$('#mock-player');
  if(btn)btn.textContent=playing?'暂停':'播放';const plabel=$('#player-label');if(plabel)plabel.innerHTML=playing?icon('pause','ic-sm')+' 播放中（演示播放器）':icon('play');
  clearInterval(playerTimer);
  if(playing){playerTimer=setInterval(()=>{playerPct=Math.min(100,playerPct+1);const bar=$('#player-bar');if(bar)bar.style.width=playerPct+'%';const t=$('#player-time');if(t&&state.detailWork){const total=state.detailWork.dur.split(':').reduce((a,b)=>a*60+ +b,0);const cur=Math.round(total*playerPct/100);t.textContent=String(Math.floor(cur/60)).padStart(2,'0')+':'+String(cur%60).padStart(2,'0')+' / '+state.detailWork.dur}if(playerPct>=100)togglePlay()},300)}
}
function seekPlayer(e){const r=e.currentTarget.getBoundingClientRect();playerPct=Math.round((e.clientX-r.left)/r.width*100);const bar=$('#player-bar');if(bar)bar.style.width=playerPct+'%'}
function copyPrompt(){if(state.detailWork&&navigator.clipboard)navigator.clipboard.writeText(state.detailWork.prompt);alert('提示词已复制')}
function shareWork(id){const w=WORKS.find(x=>x.id===id)||PUBLISHED_SAMPLES.find(x=>x.id===id);if(w)shareText(w.title)}
function viewWorkCanvas(){let p=LS.get('pavo_projects',[])[0];if(!p)p=createProjectObj((state.detailWork?state.detailWork.title:'作品')+' 画布');editingId=p.id;go('editor',p.id)}
function renderFavorites(){
  const fw=$('#fav-works'),fs=$('#fav-skills');if(!fw)return;
  const works=WORKS.filter(w=>isFavWork(w.id));
  fw.innerHTML=works.length?works.map(workCard).join(''):emptyStateHtml('assets/styles/2d-04.jpg','还没有收藏作品','在作品详情或首页卡片点收藏。');
  const skills=allSkills().filter(s=>isFavSkill(s.name));
  const covers=distinctCovers(skills,s=>SKILL_COVERS[s.name],s=>'skill-'+s.name);fs.innerHTML=skills.length?skills.map((s,i)=>skillCard(s,i,covers[i])).join(''):emptyStateHtml('assets/styles/2d-13.jpg','还没有收藏的 Skill','去 Skill 广场点星标收藏。');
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
function resultHtml(p){if(!p.result)return'';const r=p.result;if(r.type==='text')return`<p>${esc(r.text||'')}</p>`;if(r.type==='image'&&r.url)return`<img class="thumb zoomable" src="${r.url}" onclick="openImagePreview(this.src);event.stopPropagation()">`;if(r.type==='video'&&r.url)return`<video class="thumb" controls src="${r.url}"></video>`;return`<div class="player has-cover" style="height:140px;font-size:28px">${coverImg(poolCover('result-'+(p.title||p.id)),'演示结果','player-img')}<span class="cover-shade"></span><span class="player-label">${icon('play','ic-sm')} 演示结果</span></div>`}
function updateProj(id,patch){const list=LS.get('pavo_projects',[]);const p=list.find(x=>x.id===id);if(p)Object.assign(p,patch);LS.set('pavo_projects',list);const bar=$('#prog-'+id);if(bar)bar.style.width=(patch.progress||100)+'%';const st=$('#status-'+id);if(st&&patch.status)st.textContent=patch.status;if(patch.status&&document.querySelector('#chat-projects'))renderChatProjects()}
async function generate(){
  let prompt=$('#prompt').value.trim(); if(!prompt)return;
  if(state.skill)prompt=state.skill.tpl.replace('{prompt}',prompt);
  const cap=state.mode==='3d'?'video':state.cap;
  const proj={id:Date.now(),title:prompt.slice(0,24)||'未命名项目',prompt,model:state.model,cap,mode:state.mode,ratio:state.ratio,duration:state.duration,refMode:state.refMode,created:new Date().toLocaleString(),status:'生成中',progress:0,result:null,nodes:[],type:state.mode==='3d'?'3D预演':'自由创作'};
  const projects=LS.get('pavo_projects',[]);projects.unshift(proj);LS.set('pavo_projects',projects);
  go('canvas');renderProjects();
  const ctrl=startGenProgress('home-'+proj.id,{onTick:p=>updateProj(proj.id,{progress:Math.min(92,Math.round(p))})});
  let finalStatus,finalResult,finalError;
  try{
    const {result,real}=await runGeneration(cap,prompt,{model:state.model,ratio:state.ratio,duration:state.duration,onPoll:()=>ctrl.boost(5)});
    ctrl.finish(true);finalStatus=real?'已完成（真实API）':'已完成（演示模式）';finalResult=result;
    updateProj(proj.id,{progress:100,status:finalStatus,result});
  }catch(e){ctrl.finish(false);finalStatus='已完成（演示模式，真实调用失败）';finalResult={type:'video-demo',text:''};finalError=e.message;updateProj(proj.id,{progress:100,status:finalStatus,result:finalResult,error:finalError});alert('真实 API 调用失败：'+e.message+'\n已回退到演示模式完成流程。')}
  addGenerationRecord({id:proj.id,projectId:proj.id,cap,prompt,model:state.model,mode:state.mode,created:proj.created,status:finalStatus,result:finalResult,error:finalError});
  renderProjects();
  if(document.querySelector('#chat-projects'))renderChatProjects();
}
function setMode(m){state.mode=m;$('#tab-free').classList.toggle('active',m==='free');$('#tab-3d').classList.toggle('active',m==='3d');$('#free-params').style.display=m==='free'?'flex':'none';$('#d3-params').style.display=m==='3d'?'block':'none';updateSend()}

// ---------- Canvas view / Projects ----------
const FEATURES=[
{n:'01',name:'一镜到底广告',desc:'一镜到底运镜的品牌广告片'},{n:'02',name:'3D预演台',desc:'3D 场景预演与机位规划'},{n:'03',name:'AI战斗大师',desc:'战斗场面动作编排与导演'},{n:'04',name:'可视化教学',desc:'学科知识 3D 可视化教学视频'},{n:'05',name:'选角导演与角色设定',desc:'剧本角色选角与形象设定'},{n:'06',name:'视频编辑',desc:'素材剪辑与视频合成'}];
const FEATURE_SKILL_CHIPS=['AI战斗导演','高转化时尚模特图','第一视角FPV穿越生','韦斯·安德森风格短片','原创潮玩角色设计'];
function useSkillByName(name){const i=skillIdx(name);if(i>=0)useSkill(i);else go('skills')}
function renderFeatures(){const el=$('#feature-strip');if(!el)return;const covers=distinctCovers(FEATURES,f=>FEATURE_COVERS[f.name],f=>'feature-'+f.name);el.innerHTML=FEATURES.map((f,i)=>`<div class="card" style="cursor:pointer" onclick="startTypedProject('${f.name}')">${coverHtml(covers[i],'','','height:90px')}<div class="body"><span class="badge">${f.n}</span> <b>${f.name}</b><div class="muted">${f.desc}</div></div></div>`).join('');
  const fs=$('#feature-skills');if(fs)fs.innerHTML=FEATURE_SKILL_CHIPS.map(n=>`<button onclick="useSkillByName('${n}')">${n}</button>`).join('')+`<button onclick="go('skills')">更多Skill →</button>`}
function startTypedProject(type){const p=createProjectObj(type+' 项目',type);state.chatProjectId=p.id;go('chat');renderChatProjects();const cp=$('#chat-prompt');if(cp)cp.value='用「'+type+'」创作：';alert('已新建「'+type+'」项目，并打开创作工作台')}
function startCanvasCreation(){const p=createProjectObj('未命名项目','画布项目');editingId=p.id;go('editor',p.id)}
function createProjectObj(title,type){const p={id:Date.now()+Math.floor(Math.random()*999),title:title||'新的视频项目',prompt:'',model:state.model,cap:'video',created:new Date().toLocaleString(),status:'草稿',progress:0,result:null,nodes:[],type:type||'视频项目'};const l=LS.get('pavo_projects',[]);l.unshift(p);LS.set('pavo_projects',l);return p}
function createProject(gotoChat){const list=LS.get('pavo_projects',[]);const p=createProjectObj('新的视频项目 '+(list.length+1));renderProjects();if(gotoChat){state.chatProjectId=p.id;go('chat')}}
function renderProjects(){
  renderFeatures();
  const el=$('#project-list');if(!el)return;
  const list=LS.get('pavo_projects',[]);
  const covers=distinctCovers(list,p=>(p.result&&p.result.type==='image'&&p.result.url)?p.result.url:'',p=>'project-'+p.title+'-'+p.id);el.innerHTML=list.length?list.map((p,i)=>`<div class="card" style="cursor:pointer" onclick="go('editor',${p.id})">${coverHtml(covers[i])}<div class="body"><div class="row between"><b>${esc(p.title)}</b><span style="position:relative"><button onclick="event.stopPropagation();toggleProjectMenu(event,${p.id})">⋯</button><span id="proj-menu-${p.id}" class="popmenu inmenu"><button onclick="event.stopPropagation();go('editor',${p.id})">打开</button><button onclick="event.stopPropagation();delProject(${p.id})">删除</button></span></span></div><div class="muted">${esc(p.type||'')} · ${esc(p.model||'')} · ${esc(p.created||'')}</div><div id="status-${p.id}" class="muted">${esc(p.status||'')}</div><div class="progress"><i id="prog-${p.id}" style="width:${p.progress||0}%"></i></div>${resultHtml(p)}${p.error?`<div class="muted">错误：${esc(p.error)}</div>`:''}</div></div>`).join(''):emptyStateHtml(KEY_COVERS.canvas,'暂无项目','点上方「开始创作」或选一个玩法开始。');
}
function delProject(id){LS.set('pavo_projects',LS.get('pavo_projects',[]).filter(p=>p.id!==id));renderProjects()}
function toggleProjectMenu(e,id){e.stopPropagation();const m=$('#proj-menu-'+id);if(m)m.classList.toggle('open')}
function openChatFor(id){state.chatProjectId=id;go('chat')}

// ---------- Chat workspace (real structure) ----------
function chatCap(){return state.chatMode==='image'?'image':'video'}
function renderChatModelOptions(){
  const sel=$('#chat-model');if(!sel)return;
  let list,fallback;
  if(state.chatMode==='image'){list=CHAT_IMAGE_MODELS;fallback='Agnes Image 2.5 Flash'}
  else if(state.chatMode==='story'){list=CHAT_DRAMA_IMAGE_MODELS;fallback='Agnes Image 2.5 Flash'}
  else{list=CHAT_VIDEO_MODELS;fallback='Agnes Video 2.5 Flash'}
  const names=modelNames(list);
  if(!names.includes(state.chatModel))state.chatModel=fallback;
  sel.innerHTML=names.map(m=>`<option ${state.chatModel===m?'selected':''}>${m}</option>`).join('');
  const vnames=modelNames(CHAT_VIDEO_MODELS);
  const sel2=$('#chat-model2');if(sel2){if(!vnames.includes(state.chatModel2))state.chatModel2='Agnes Video 2.5 Flash';sel2.innerHTML=vnames.map(m=>`<option ${state.chatModel2===m?'selected':''}>${m}</option>`).join('')}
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
  const prompt=$('#chat-prompt');if(prompt)prompt.placeholder=(m==='image')?'上传参考素材、输入文字，请描述你想生成的图片':((m==='video')?'输入想法或剧本，上传参考，和Pavo一起创作':'你只管发出指令或上传参考，Pavo来搞定一切');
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
  const covers=distinctCovers(list,p=>(p.result&&p.result.type==='image'&&p.result.url)?p.result.url:'',p=>'project-'+p.title+'-'+p.id);el.innerHTML=list.length?list.map((p,i)=>`<button class="chat-proj ${state.chatProjectId===p.id?'active':''}" onclick="state.chatProjectId=${p.id};renderChatProjects();renderChatResults()"><img class="cp-thumb" src="${esc(covers[i])}" alt="" loading="lazy" onerror="this.remove()"><span class="cp-title">${esc(p.title)}</span></button>`).join(''):emptyStateHtml('assets/styles/2d-14.jpg','暂无项目','点上方「+ 新作品」开始。');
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
  const ctrl=startGenProgress('chat-'+rec.id);
  try{
    const {result,real}=await runGeneration(cap,prompt,{...opts,onPoll:()=>ctrl.boost(5)});
    ctrl.finish(true);
    Object.assign(rec,{status:real?'已完成（真实API）':'已完成（演示模式）',result});
  }catch(e){ctrl.finish(false);await new Promise(r=>setTimeout(r,350));Object.assign(rec,{status:'已完成（演示模式，真实调用失败）',result:{type:cap+'-demo',text:''},error:e.message});alert('真实 API 调用失败：'+e.message+'\n已回退演示模式。')}
  const all2=chatResults().map(r=>r.id===rec.id?rec:r);LS.set('pavo_chat_results',all2);renderChatResults();
}
function renderChatResults(){
  const el=$('#chat-results');if(!el)return;
  const list=chatResults().filter(r=>!state.chatProjectId||r.projectId===state.chatProjectId||!r.projectId);
  el.innerHTML=list.length?list.map(r=>`<div class="panel"><div class="row between"><b>${icon(r.cap==='video'?'video':r.cap==='llm'?'chat':'image','ic-sm')} ${r.cap==='video'?'视频':r.cap==='llm'?'文本':'图像'} · ${esc(r.model)}</b><span class="muted">${esc(r.created)} · ${esc(r.status)}</span></div><p>${esc(r.prompt)}</p>${r.result?resultHtml({id:r.id,result:r.result}):genProgHtml('chat-'+r.id,(r.cap==='video'?'视频':'图片')+'生成中')}${r.error?`<div class="muted">错误：${esc(r.error)}</div>`:''}<div class="row" style="margin-top:8px"><button onclick="saveResultToProject(${r.id})">保存到项目</button><button onclick="downloadResult(${r.id})">下载结果</button><button onclick="copyResultPrompt(${r.id})">复制提示词</button></div></div>`).join(''):emptyStateHtml('assets/styles/3d-07.jpg','暂无生成记录','在上方输入提示词点发送。');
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
function toggleNodeSearch(){const s=$('#node-search');if(s&&s.focus)s.focus()}
function ensureNodeIds(p){p.nodes=p.nodes||[];p.connections=p.connections||[];let dirty=false;p.nodes.forEach((n,i)=>{if(!n.id){n.id='nd'+(p.id||0)+'-'+i+'-'+Math.random().toString(36).slice(2,7);dirty=true}});return dirty}
function nodeById(p,id){return (p.nodes||[]).find(n=>n.id===id)}
// ---------- Editor undo/redo history (V11) ----------
let editorHistory={},editorFuture={};
function snapEditor(p){if(!p)return;(editorHistory[p.id]=editorHistory[p.id]||[]).push(JSON.stringify({nodes:p.nodes||[],connections:p.connections||[]}));if(editorHistory[p.id].length>50)editorHistory[p.id].shift();delete editorFuture[p.id]}
function applyEditorSnap(p,snap){const s=JSON.parse(snap);p.nodes=s.nodes;p.connections=s.connections;state.selectedConn=null;state.pendingPort=null;state.selectedNode=null;saveProject(p);renderEditor()}
function undoEditor(){const p=currentProject();if(!p)return;const h=editorHistory[p.id]||[];if(!h.length)return;(editorFuture[p.id]=editorFuture[p.id]||[]).push(JSON.stringify({nodes:p.nodes||[],connections:p.connections||[]}));applyEditorSnap(p,h.pop())}
function redoEditor(){const p=currentProject();if(!p)return;const f=editorFuture[p.id]||[];if(!f.length)return;(editorHistory[p.id]=editorHistory[p.id]||[]).push(JSON.stringify({nodes:p.nodes||[],connections:p.connections||[]}));applyEditorSnap(p,f.pop())}
function selectNode(id){if(Date.now()<suppressNodeClickUntil)return;state.selectedNode=id;state.selectedConn=null;renderEditor()}
function duplicateNode(id){const p=currentProject();const srcId=id||state.selectedNode;if(!p||!srcId)return null;const n=nodeById(p,srcId);if(!n)return null;snapEditor(p);const c=JSON.parse(JSON.stringify(n));c.id='nd'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);const placed=findNodePlacement(p,{x:n.x+28,y:n.y+28},{mode:'point',src:c.src});c.x=placed.x;c.y=placed.y;delete c.generating;p.nodes.push(c);state.selectedNode=c.id;state.selectedConn=null;ensureNodeVisible(c);saveProject(p);renderEditor();return c}
function fitCanvas(){
  const p=currentProject();const nodes=p?(p.nodes||[]):[];
  if(!nodes.length){state.zoom=100;state.panX=0;state.panY=0;renderEditor();return}
  const areaEl=$('#canvas-area');const vw=(areaEl&&areaEl.clientWidth)||900,vh=(areaEl&&areaEl.clientHeight)||520;
  let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
  nodes.forEach(n=>{minX=Math.min(minX,n.x);minY=Math.min(minY,n.y);maxX=Math.max(maxX,n.x+220);maxY=Math.max(maxY,n.y+nodeHeight(n))});
  const bw=Math.max(220,maxX-minX),bh=Math.max(150,maxY-minY);
  const scale=Math.max(.2,Math.min(1,(vw-64)/bw,(vh-150)/bh));
  state.zoom=Math.round(scale*100);
  state.panX=Math.round((vw-bw*scale)/2-minX*scale);
  state.panY=Math.round((vh-bh*scale)/2-minY*scale);
  renderEditor();
}
// ---------- V22.18 canvas wiring (original hand gestures) ----------
// Original interaction measured hands-on: green circular "+" ports,
// press-drag from the right port with a live teal bezier, target outline
// highlight + snap to the left-edge midpoint, release on the port OR the
// target body to connect; click (no drag) on the right "+" opens the
// add-node menu and the chosen node is created already connected.
const NODE_TYPE_META={
  '文本':{icon:'doc',desc:'输入或生成文本内容',shortcut:'写提示词',cap:'llm'},
  '图片':{icon:'image',desc:'文生图或参考图生成',shortcut:'文生图',cap:'image'},
  '视频':{icon:'video',desc:'文生视频或图生视频',shortcut:'生成视频',cap:'video'},
  '音频':{icon:'music',desc:'配音、音乐与音效',shortcut:'生成音频文案',cap:'llm'},
  '视频合成':{icon:'clapper',desc:'把多个片段合成为成片',shortcut:'合成片段',cap:'video'},
  '视频编辑':{icon:'screen',desc:'剪辑与调整已有视频',shortcut:'编辑视频',cap:'video'},
  '导演台':{icon:'bulb',desc:'分镜调度与镜头设计',shortcut:'设计分镜',cap:'llm'}
};
function nodeMeta(type){return NODE_TYPE_META[type]||NODE_TYPE_META['文本']}
function nodeHeight(n){return n&&(n.src||n.resultUrl)?340:150}
function nodeCenterY(n){return n.y+nodeHeight(n)/2}
// V22.18.2 collision-free node placement. A newly added node used to land
// exactly on an existing card (port add at source.x+320, toolbar add at
// canvas center, double-click add at the point), so a successful add looked
// like nothing happened. Every add path now resolves its preferred point
// against the actual visual rects (220px card + title above it) and takes
// the nearest clear slot instead of covering a sibling.
const NODE_CARD_W=220,NODE_TITLE_H=27,NODE_PLACE_PAD=12;
function nodePlacementRect(x,y,src){
  const h=src?340:150;
  return{x:x-NODE_PLACE_PAD,y:y-NODE_TITLE_H-NODE_PLACE_PAD,w:NODE_CARD_W+NODE_PLACE_PAD*2,h:h+NODE_TITLE_H+NODE_PLACE_PAD*2};
}
function existingNodeRect(n){
  return{x:n.x-NODE_PLACE_PAD,y:n.y-NODE_TITLE_H-NODE_PLACE_PAD,w:NODE_CARD_W+NODE_PLACE_PAD*2,h:nodeHeight(n)+NODE_TITLE_H+NODE_PLACE_PAD*2};
}
function rectsOverlap(a,b){
  return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
}
function nodePlacementBlocked(p,x,y,src,ignoreId){
  const r=nodePlacementRect(x,y,src);
  return (p.nodes||[]).some(n=>n.id!==ignoreId&&rectsOverlap(r,existingNodeRect(n)));
}
function canvasViewportRect(){
  const areaEl=$('#canvas-area');
  if(!areaEl||!areaEl.clientWidth||!areaEl.clientHeight)return null;
  const scale=Math.max(.2,(state.zoom||100)/100);
  return{
    left:-(state.panX||0)/scale,top:-(state.panY||0)/scale,
    right:(areaEl.clientWidth-(state.panX||0))/scale,
    bottom:(areaEl.clientHeight-(state.panY||0))/scale,
    width:areaEl.clientWidth,height:areaEl.clientHeight,scale
  };
}
function placementViewportPenalty(x,y,src){
  const view=canvasViewportRect();if(!view)return 0;
  const r=nodePlacementRect(x,y,src);
  return (r.x<view.left||r.y<view.top||r.x+r.w>view.right||r.y+r.h>view.bottom)?5000:0;
}
function findNodePlacement(p,preferred,opts={}){
  const mode=opts.mode||'point';
  const src=opts.src;
  let px=Math.round(Number.isFinite(preferred.x)?preferred.x:40);
  let py=Math.round(Number.isFinite(preferred.y)?preferred.y:40);
  if(state.gridSnap){px=Math.round(px/20)*20;py=Math.round(py/20)*20}
  const candidates=[];
  const seen=new Set();
  const push=(x,y,score)=>{
    if(state.gridSnap){x=Math.round(x/20)*20;y=Math.round(y/20)*20}
    const key=x+','+y;if(seen.has(key))return;seen.add(key);
    candidates.push({x,y,score});
  };
  if(mode==='downstream'){
    const source=opts.sourceId?nodeById(p,opts.sourceId):null;
    const baseX=source?Math.max(px,source.x+320):px;
    const baseY=source?source.y:py;
    // Stay downstream of the source: search the first clear vertical slot
    // in the downstream column, then step further right only if that whole
    // column is occupied. Downward wins ties so the edit panel has room.
    for(let col=0;col<=12;col++){
      for(let row=0;row<=80;row++){
        const offsets=row===0?[0]:[row*20,-row*20];
        for(const dy of offsets){
          const x=baseX+col*280,y=baseY+dy;
          push(x,y,col*10000+Math.abs(dy)+(dy<0?1:0)+placementViewportPenalty(x,y,src));
        }
      }
    }
  }else{
    // Toolbar/default adds search radially from canvas center; double-click
    // adds search radially from the click point. A finer step for point
    // adds keeps the nudge minimal when the exact point is occupied.
    const step=mode==='point'?20:40;
    const range=mode==='point'?1200:1600;
    for(let dx=-range;dx<=range;dx+=step){
      for(let dy=-range;dy<=range;dy+=step){
        const x=px+dx,y=py+dy;
        let score=Math.hypot(dx,dy)+(dx<0?40:0)+(dy<0?80:0);
        if(mode!=='point')score+=placementViewportPenalty(x,y,src);
        push(x,y,score);
      }
    }
  }
  candidates.sort((a,b)=>a.score-b.score||a.y-b.y||a.x-b.x);
  for(const c of candidates){
    if(!nodePlacementBlocked(p,c.x,c.y,src,opts.ignoreId))return c;
  }
  // Extremely crowded canvas fallback: park to the right of everything and
  // walk down until clear. This guarantees termination with a visible slot.
  const nodes=p.nodes||[];
  let fx=nodes.length?Math.max(...nodes.map(n=>n.x+NODE_CARD_W))+80:px;
  let fy=py;
  if(state.gridSnap){fx=Math.round(fx/20)*20;fy=Math.round(fy/20)*20}
  for(let i=0;i<1000&&nodePlacementBlocked(p,fx,fy,src,opts.ignoreId);i++)fy+=20;
  return{x:fx,y:fy};
}
function ensureNodeVisible(n){
  const areaEl=$('#canvas-area');
  if(!areaEl||!areaEl.clientWidth||!areaEl.clientHeight)return;
  const vw=areaEl.clientWidth,vh=areaEl.clientHeight;
  const scale=Math.max(.2,(state.zoom||100)/100);
  const margin=16,bottomReserve=Math.min(88,Math.max(48,Math.round(vh*.12)));
  let left=(state.panX||0)+(n.x-NODE_PLACE_PAD)*scale;
  let right=(state.panX||0)+(n.x+NODE_CARD_W+NODE_PLACE_PAD)*scale;
  let top=(state.panY||0)+(n.y-NODE_TITLE_H-NODE_PLACE_PAD)*scale;
  let bottom=(state.panY||0)+(n.y+nodeHeight(n)+NODE_PLACE_PAD)*scale;
  if(left<margin)state.panX=Math.round((state.panX||0)+margin-left);
  else if(right>vw-margin)state.panX=Math.round((state.panX||0)-(right-(vw-margin)));
  if(top<margin)state.panY=Math.round((state.panY||0)+margin-top);
  else if(bottom>vh-bottomReserve)state.panY=Math.round((state.panY||0)-(bottom-(vh-bottomReserve)));
  left=(state.panX||0)+(n.x-NODE_PLACE_PAD)*scale;
  top=(state.panY||0)+(n.y-NODE_TITLE_H-NODE_PLACE_PAD)*scale;
  if(left<margin)state.panX=Math.round((state.panX||0)+margin-left);
  if(top<margin)state.panY=Math.round((state.panY||0)+margin-top);
}
function nodeTitle(p,n){
  if(n.title)return n.title;
  let count=0;for(const x of (p.nodes||[])){if(x.type===n.type)count++;if(x.id===n.id)break}
  return n.type+'节点 '+Math.max(1,count);
}
function bezierD(x1,y1,x2,y2){
  const dx=Math.max(48,Math.abs(x2-x1)*0.5);
  return `M ${x1} ${y1} C ${x1+dx} ${y1}, ${x2-dx} ${y2}, ${x2} ${y2}`;
}
// V22.19.1: wire endpoints glue to the RENDERED edge midpoint (where the
// green port sits, top:50% of the node element). nodeHeight() is a
// placement reserve (340 for media nodes); a rendered 16:9 image card is
// ~158px tall, so geometry from nodeHeight put every wire end ~90px below
// the port. Callers that can measure pass real heights; fallback keeps
// the estimate for off-DOM computation.
function domNodeHeight(id){
  const el=document.querySelector(`[data-node-id="${id}"]`);
  return el&&el.offsetHeight?el.offsetHeight:null;
}
function editorEdgeD(a,b,aH,bH){return bezierD(a.x+220,a.y+(aH||nodeHeight(a))/2,b.x,b.y+(bH||nodeHeight(b))/2)}
function edgeMidpoint(a,b,aH,bH){
  const x1=a.x+220,y1=a.y+(aH||nodeHeight(a))/2,x2=b.x,y2=b.y+(bH||nodeHeight(b))/2;
  const dx=Math.max(48,Math.abs(x2-x1)*0.5);
  const cx1=x1+dx,cy1=y1,cx2=x2-dx,cy2=y2,t=0.5,u=1-t;
  return{x:u*u*u*x1+3*u*u*t*cx1+3*u*t*t*cx2+t*t*t*x2,
         y:u*u*u*y1+3*u*u*t*cy1+3*u*t*t*cy2+t*t*t*y2};
}
// V22.19.1: resolve a node's wires ONCE per drag, against the SAME project
// object the drag mutates. The old updateConnectedEdges re-read the project
// via currentProject() on every pointermove — LS.get re-parses localStorage
// per call, so endpoints came from the pre-drag saved copy and every wire
// was redrawn at its OLD position until pointerup saved + re-rendered
// (user: "线不是跟着拖动跟随，拖动停止之后才可以看到"). The per-move
// JSON.parse of the whole project (base64 node images included) was also
// the drag jank. Endpoint node objects here are references into the drag's
// project, so editorEdgeD always sees the live coordinates.
function collectDragEdges(p,nodeId){
  const byConn=new Map();
  (p.connections||[]).forEach(c=>{
    if(c.from!==nodeId&&c.to!==nodeId)return;
    const a=nodeById(p,c.from),b=nodeById(p,c.to);
    if(a&&b)byConn.set(c.id,{conn:c,a,b,aH:domNodeHeight(a.id),bH:domNodeHeight(b.id),paths:[],btn:null});
  });
  if(byConn.size){
    $$('#canvas-edges path[data-edge-id]').forEach(path=>{
      const rec=byConn.get(path.dataset.edgeId);if(rec)rec.paths.push(path);
    });
    $$('.wire-disconnect').forEach(btn=>{
      const rec=byConn.get(btn.dataset.edgeId);if(rec)rec.btn=btn;
    });
  }
  return Array.from(byConn.values());
}
function updateDragEdges(drag){
  (drag.edges||[]).forEach(rec=>{
    const d=editorEdgeD(rec.a,rec.b,rec.aH,rec.bH);
    rec.paths.forEach(path=>{path.setAttribute('d',d);path.classList.toggle('dragging',true)});
    if(rec.btn){const m=edgeMidpoint(rec.a,rec.b,rec.aH,rec.bH);rec.btn.style.left=m.x+'px';rec.btn.style.top=m.y+'px'}
  });
}
function canvasPointFromClient(clientX,clientY){
  const areaEl=$('#canvas-area');
  const rect=areaEl&&areaEl.getBoundingClientRect?areaEl.getBoundingClientRect():{left:0,top:0};
  const scale=Math.max(.2,(state.zoom||100)/100);
  return{x:(clientX-(rect.left||0)-(state.panX||0))/scale,y:(clientY-(rect.top||0)-(state.panY||0))/scale};
}
let nodeDrag=null,canvasPan=null,wireDrag=null,suppressNodeClickUntil=0,suppressPortClickUntil=0;
let editorAddContext=null,nodeClipboard=null;
function startNodeDrag(e,id){
  if(e.button!==undefined&&e.button!==0)return;
  if(e.target&&e.target.closest&&e.target.closest('button,input,select,textarea,a,.port,.node-edit'))return;
  const p=currentProject();const n=p&&nodeById(p,id);if(!n)return;
  state.selectedNode=id;state.selectedConn=null;closeEditorMenus();
  nodeDrag={id,project:p,node:n,startX:e.clientX,startY:e.clientY,origX:n.x,origY:n.y,moved:false,snapped:false,el:e.currentTarget,startTarget:e.target,edges:null,pending:null,raf:0};
  if(e.currentTarget&&e.currentTarget.setPointerCapture&&e.pointerId!==undefined){try{e.currentTarget.setPointerCapture(e.pointerId)}catch(_){}}
  $$('.node.sel').forEach(el=>{if(el!==e.currentTarget)el.classList.remove('sel')});
  if(e.currentTarget&&e.currentTarget.classList)e.currentTarget.classList.add('sel');
}
// V22.19.1: pointermove only records the latest point; the visual update
// runs once per animation frame — node moved by transform (compositor,
// no layout/repaint of the base64 image), connected wires recomputed in
// the same frame from the live node object, no re-render and no
// localStorage write until pointerup.
function moveNodeDrag(e){
  if(!nodeDrag)return;
  nodeDrag.pending={clientX:e.clientX,clientY:e.clientY};
  if(nodeDrag.raf)return;
  if(typeof requestAnimationFrame==='function'){
    nodeDrag.raf=requestAnimationFrame(()=>{if(nodeDrag){nodeDrag.raf=0;applyNodeDrag()}});
  }else applyNodeDrag();
}
function applyNodeDrag(){
  if(!nodeDrag||!nodeDrag.pending)return;
  const p=nodeDrag.project;const n=nodeDrag.node;if(!p||!n)return;
  const pt=nodeDrag.pending;nodeDrag.pending=null;
  const dx=pt.clientX-nodeDrag.startX,dy=pt.clientY-nodeDrag.startY;
  if(!nodeDrag.moved&&Math.hypot(dx,dy)<3)return;
  if(!nodeDrag.snapped){
    snapEditor(p);nodeDrag.snapped=true;
    nodeDrag.edges=collectDragEdges(p,n.id);
    if(nodeDrag.el&&nodeDrag.el.classList)nodeDrag.el.classList.add('dragging');
  }
  nodeDrag.moved=true;
  const scale=Math.max(.2,(state.zoom||100)/100);
  n.x=Math.round(nodeDrag.origX+dx/scale);n.y=Math.round(nodeDrag.origY+dy/scale);
  if(state.gridSnap){n.x=Math.round(n.x/20)*20;n.y=Math.round(n.y/20)*20}
  if(nodeDrag.el&&nodeDrag.el.style)nodeDrag.el.style.transform=`translate(${n.x-nodeDrag.origX}px,${n.y-nodeDrag.origY}px)`;
  updateDragEdges(nodeDrag);
}
function endNodeDrag(){
  if(!nodeDrag)return;
  if(nodeDrag.raf&&typeof cancelAnimationFrame==='function')cancelAnimationFrame(nodeDrag.raf);
  nodeDrag.raf=0;
  applyNodeDrag();
  const p=nodeDrag.project;const moved=nodeDrag.moved;const startTarget=nodeDrag.startTarget;const el=nodeDrag.el;nodeDrag=null;
  if(el&&el.style)el.style.transform='';
  if(el&&el.classList)el.classList.remove('dragging');
  if(moved){suppressNodeClickUntil=Date.now()+250;if(p)saveProject(p);renderEditor()}
  else if(startTarget&&startTarget.closest&&startTarget.closest('.node-img')&&startTarget.src){
    // Pointer capture retargets pointerup/click to the node, so the img's
    // own handlers never fire; a no-move press on the image is a click
    // asking for the lightbox (stored original, no re-shrink).
    openImagePreview(startTarget.src);
  }
}
function startWireDrag(e,id){
  if(e.button!==undefined&&e.button!==0)return;
  e.stopPropagation();e.preventDefault();
  const p=currentProject();const n=p&&nodeById(p,id);if(!n)return;
  state.selectedNode=id;state.selectedConn=null;closeEditorMenus();
  wireDrag={fromId:id,project:p,node:n,srcH:domNodeHeight(id),startX:e.clientX,startY:e.clientY,moved:false,targetId:null,el:e.currentTarget};
  if(e.currentTarget&&e.currentTarget.setPointerCapture&&e.pointerId!==undefined){try{e.currentTarget.setPointerCapture(e.pointerId)}catch(_){}}
  const nodesEl=$('#canvas-nodes');if(nodesEl&&nodesEl.classList)nodesEl.classList.add('wiring');
  const svg=$('#canvas-edges');
  if(svg&&document.createElementNS){
    let live=svg.querySelector('#wire-live');
    if(!live){live=document.createElementNS('http://www.w3.org/2000/svg','path');live.setAttribute('id','wire-live');live.setAttribute('class','edge live');svg.appendChild(live)}
    const cy=n.y+(wireDrag.srcH||nodeHeight(n))/2;
    live.setAttribute('d',bezierD(n.x+220,cy,n.x+220,cy));
  }
}
function wireTargetAt(e,fromId){
  if(!document.elementFromPoint)return null;
  const hit=document.elementFromPoint(e.clientX,e.clientY);
  const nodeEl=hit&&hit.closest?hit.closest('.node'):null;
  if(!nodeEl||nodeEl.dataset.nodeId===fromId)return null;
  return nodeEl;
}
function moveWireDrag(e){
  if(!wireDrag)return;
  e.stopPropagation();
  const dx=e.clientX-wireDrag.startX,dy=e.clientY-wireDrag.startY;
  if(Math.hypot(dx,dy)>=4)wireDrag.moved=true;
  if(!wireDrag.moved)return;
  const p=wireDrag.project;const src=wireDrag.node;
  const targetEl=wireTargetAt(e,wireDrag.fromId);
  $$('.node.wire-target').forEach(el=>{if(el!==targetEl)el.classList.remove('wire-target')});
  let end=canvasPointFromClient(e.clientX,e.clientY);
  wireDrag.targetId=null;
  if(targetEl){
    targetEl.classList.add('wire-target');
    const target=nodeById(p,targetEl.dataset.nodeId);
    if(target){wireDrag.targetId=target.id;end={x:target.x,y:target.y+(targetEl.offsetHeight||nodeHeight(target))/2}}
  }
  const live=document.querySelector('#wire-live');
  if(live)live.setAttribute('d',bezierD(src.x+220,src.y+(wireDrag.srcH||nodeHeight(src))/2,end.x,end.y));
}
function endWireDrag(e){
  if(!wireDrag)return;
  e.stopPropagation();
  const drag=wireDrag;wireDrag=null;
  suppressPortClickUntil=Date.now()+350;
  const nodesEl=$('#canvas-nodes');if(nodesEl&&nodesEl.classList)nodesEl.classList.remove('wiring');
  $$('.node.wire-target').forEach(el=>el.classList.remove('wire-target'));
  const live=document.querySelector('#wire-live');if(live)live.remove();
  if(!drag.moved){openPortAddMenu(drag.fromId,e);return}
  if(drag.targetId){
    state.selectedNode=drag.targetId;
    connectNodes(drag.fromId,drag.targetId);
  }else renderEditor();
}
function portClick(nodeId,kind,e){
  if(Date.now()<suppressPortClickUntil)return;
  if(kind==='out'){openPortAddMenu(nodeId,e);return}
  state.selectedNode=nodeId;state.selectedConn=null;renderEditor();
}
function startCanvasPan(e){
  if(e.button!==undefined&&e.button!==0)return;
  if(e.target&&e.target.closest&&e.target.closest('.node,button,input,select,textarea,a,.qcard,.minimap,.editor-menu,.edge-hit,.wire-disconnect'))return;
  canvasPan={startX:e.clientX,startY:e.clientY,origX:state.panX||0,origY:state.panY||0,moved:false,el:e.currentTarget};
  if(e.currentTarget&&e.currentTarget.setPointerCapture&&e.pointerId!==undefined){try{e.currentTarget.setPointerCapture(e.pointerId)}catch(_){}}
  if(e.currentTarget&&e.currentTarget.classList)e.currentTarget.classList.add('panning');
}
function applyCanvasTransform(){
  const area=$('#canvas-nodes');const scale=Math.max(.2,(state.zoom||100)/100);
  if(area)area.style.transform=`translate(${state.panX||0}px,${state.panY||0}px) scale(${scale})`;
  const ca=$('#canvas-area');
  if(ca&&ca.style){ca.style.backgroundSize=(22*scale)+'px '+(22*scale)+'px';ca.style.backgroundPosition=(state.panX||0)+'px '+(state.panY||0)+'px'}
}
function moveCanvasPan(e){
  if(!canvasPan)return;
  if(Math.hypot(e.clientX-canvasPan.startX,e.clientY-canvasPan.startY)>=3)canvasPan.moved=true;
  state.panX=Math.round(canvasPan.origX+e.clientX-canvasPan.startX);
  state.panY=Math.round(canvasPan.origY+e.clientY-canvasPan.startY);
  applyCanvasTransform();
}
function endCanvasPan(){
  if(!canvasPan)return;
  const moved=canvasPan.moved;
  if(canvasPan.el&&canvasPan.el.classList)canvasPan.el.classList.remove('panning');
  canvasPan=null;
  if(!moved){state.selectedNode=null;state.selectedConn=null;closeEditorMenus();renderEditor()}
}
function canvasWheel(e){
  if(!(location.hash||'').startsWith('#/editor'))return;
  e.preventDefault();
  if(e.ctrlKey||e.metaKey){
    const factor=e.deltaY<0?1.1:1/1.1;
    setZoomTo((state.zoom||100)*factor,e.clientX,e.clientY);
  }else{
    state.panX=Math.round((state.panX||0)-(e.deltaX||0));
    state.panY=Math.round((state.panY||0)-(e.deltaY||0));
    applyCanvasTransform();
  }
}
function centerNode(id){
  const p=currentProject();const n=p&&nodeById(p,id);if(!n)return;
  state.selectedNode=id;
  const areaEl=$('#canvas-area');const vw=(areaEl&&areaEl.clientWidth)||900,vh=(areaEl&&areaEl.clientHeight)||520;
  const scale=Math.max(.2,(state.zoom||100)/100);
  state.panX=Math.round(vw/2-(n.x+110)*scale);
  state.panY=Math.round(vh/2-(n.y+64)*scale);
  renderEditor();
}
function upstreamConnections(p,nodeId){return (p.connections||[]).filter(c=>c.to===nodeId)}
function nodeOwnPrompt(n){
  if(n.prompt!==undefined&&n.prompt!==null)return n.prompt;
  const generic=['文本节点','图片节点','视频节点','音频节点','视频合成节点','视频编辑节点','导演台节点',n.type+' 节点'];
  return generic.includes(n.text)?'':(n.text||'');
}
function nodeUpstreamText(p,n){
  return upstreamConnections(p,n.id).map(c=>{
    const up=nodeById(p,c.from);if(!up)return'';
    return (up.resultText||nodeOwnPrompt(up)||up.text||'').trim();
  }).filter(Boolean);
}
function composedNodePrompt(p,n){
  const parts=nodeUpstreamText(p,n);
  const own=(nodeOwnPrompt(n)||'').trim();
  if(own)parts.push(own);
  return parts.join('\n');
}
const NODE_IMG_RATIOS=['1:1','3:4','4:3','9:16','16:9','2:3','3:2','21:9'];
const NODE_VIDEO_RATIOS=['16:9','9:16','1:1','4:3','3:4','21:9'];
const NODE_IMG_SIZES=['1K','2K','4K'];
const NODE_VIDEO_DURATIONS=[4,5,6,8,10,12];
function nodeParam(n,key,fallback){const v=n?n[key]:undefined;return (v===undefined||v===null||v==='')?fallback:v}
function updateNodeParam(id,key,value){
  const p=currentProject();const n=p&&nodeById(p,id);if(!n)return;
  n[key]=(key==='duration')?Number(value)||5:value;
  saveProject(p);
}
function nodeParamsHtml(n,cap){
  const cfg=getCfg()[cap]||{};
  const modelName=cfg.model||'未配置模型（演示）';
  const ratios=cap==='image'?NODE_IMG_RATIOS:NODE_VIDEO_RATIOS;
  const ratio=nodeParam(n,'ratio','16:9');
  const style=nodeParam(n,'style','');
  const sel=(key,options,current)=>`<select class="node-param-sel" data-node-param="${key}" onchange="updateNodeParam('${n.id}','${key}',this.value)">${options.map(o=>`<option value="${esc(o.value)}"${String(o.value)===String(current)?' selected':''}>${esc(o.label)}</option>`).join('')}</select>`;
  const styleOpts=[{value:'',label:'无风格'}].concat(STYLE_LIB_FLAT.map(s=>({value:s,label:s})));
  const mid=cap==='image'
    ?`<label class="node-param">清晰度${sel('size',NODE_IMG_SIZES.map(s=>({value:s,label:s})),nodeParam(n,'size','2K'))}</label>`
    :`<label class="node-param">时长${sel('duration',NODE_VIDEO_DURATIONS.map(d=>({value:d,label:d+'秒'})),nodeParam(n,'duration',5))}</label>`;
  return `<div class="node-params">
    <span class="node-param node-param-model" title="在 API 配置里修改">模型 <b>${esc(modelName)}</b></span>
    <label class="node-param">比例${sel('ratio',ratios.map(r=>({value:r,label:r})),ratio)}</label>
    ${mid}
    <label class="node-param node-param-style">风格${sel('style',styleOpts,style)}</label>
  </div>`;
}
function nodeEditPanelHtml(p,n){
  const ups=upstreamConnections(p,n.id);
  const chips=ups.map((c,i)=>{
    const up=nodeById(p,c.from);if(!up)return'';
    const preview=(up.resultText||nodeOwnPrompt(up)||up.text||nodeTitle(p,up)).trim();
    return `<span class="ref-chip" title="${esc(preview)}">${icon(nodeMeta(up.type).icon,'ic-sm')}<span class="ref-chip-name">${esc(nodeTitle(p,up))}</span><span class="ref-chip-badge">${i+1}</span><button type="button" class="ref-chip-x" title="移除引用（断开连线）" aria-label="移除引用" onclick="deleteConnection('${c.id}');event.stopPropagation()">×</button><span class="ref-chip-preview">${esc(preview||'（上游暂无文本）')}</span></span>`;
  }).join('');
  const own=nodeOwnPrompt(n);
  const cap=nodeMeta(n.type).cap;
  const params=(cap==='image'||cap==='video')?nodeParamsHtml(n,cap):'';
  return `<div class="node-edit" onpointerdown="event.stopPropagation()" onclick="event.stopPropagation()">
    ${ups.length?`<div class="node-edit-refs"><span class="node-edit-label">引用上游</span>${chips}</div>`:''}
    <textarea class="node-prompt" data-node-prompt="${esc(n.id)}" placeholder="输入${esc(n.type)}提示词${ups.length?'，上游文本会自动带入':''}" oninput="updateNodePrompt('${n.id}',this.value)">${esc(own)}</textarea>
    ${params}
    ${n.resultText?`<div class="node-result">${esc(n.resultText)}</div>`:''}
    <div class="node-edit-actions">
      <button type="button" class="node-edit-del" onclick="deleteNodeById('${n.id}');event.stopPropagation()">${icon('trash','ic-sm')} 删除节点</button>
      <button type="button" class="primary" ${n.generating?'disabled':''} onclick="generateNode('${n.id}');event.stopPropagation()">${n.generating?'生成中…':'生成'}</button>
    </div>
  </div>`;
}
function nodeImgPointerUp(e,src){
  // startNodeDrag takes pointer capture on the node, so the click after a
  // press on the image retargets to the node and the img onclick never
  // fires (same swallow as the wire-disconnect button). Open the lightbox
  // on pointerup when the press was a click, not a drag.
  if(nodeDrag&&nodeDrag.moved)return;
  e.stopPropagation();
  openImagePreview(src);
}
function updateNodePrompt(id,value){
  const p=currentProject();const n=p&&nodeById(p,id);if(!n)return;
  n.prompt=value;
  if(n.type==='文本')n.text=value;
  saveProject(p);
  // V22.19: sync the card + left list on every keystroke (input event).
  // A full renderEditor() here would rebuild the textarea and lose focus,
  // so paint the two text spots directly, mirroring renderEditor's choice
  // of display text (resultText wins over the prompt).
  if(!n.resultText){
    const shown=value||nodeMeta(n.type).desc;
    const card=document.querySelector('[data-node-id="'+id+'"] .node-text');
    if(card){card.textContent=shown;card.title=value}
    const row=document.querySelector('[data-node-row="'+id+'"] .editor-node-row-text');
    if(row)row.textContent=value||'未命名节点';
  }
}
function focusNodePrompt(id){
  state.selectedNode=id;state.selectedConn=null;renderEditor();
  const ta=document.querySelector('[data-node-prompt="'+id+'"]');
  if(ta&&ta.focus)ta.focus();
}
async function generateNode(id){
  const p=currentProject();const n=p&&nodeById(p,id);if(!n||n.generating)return;
  const prompt=composedNodePrompt(p,n);
  if(!prompt){alert('先输入提示词，或连一个有文本的上游节点');return}
  const cap=nodeMeta(n.type).cap;
  const style=nodeParam(n,'style','');
  const sentPrompt=(style&&!prompt.includes(style))?prompt+'，整体视觉风格：'+style:prompt;
  n.generating=true;saveProject(p);renderEditor();
  try{
    const refImages=upstreamConnections(p,n.id).map(c=>nodeById(p,c.from)).filter(Boolean).map(up=>up.src).filter(src=>typeof src==='string'&&(isHttpUrl(src)||src.startsWith('data:image/')));
    const {result,real}=await runGeneration(cap,sentPrompt,{refImages,ratio:nodeParam(n,'ratio','16:9'),size:cap==='image'?nodeParam(n,'size','2K'):undefined,duration:nodeParam(n,'duration',5)});
    const p2=currentProject();const n2=p2&&nodeById(p2,id);if(!n2)return;
    n2.generating=false;
    if(result&&result.url&&cap==='image'){
      // Canvas node images keep more resolution than playlet portraits:
      // data-URI results store at <=1600px / JPEG q0.85 (budget-guarded);
      // http(s) results store as the original URL, uncompressed.
      n2.src=result.url.startsWith('data:image/')?await compressImageForStore(result.url,{maxDim:1600,budget:900000}):result.url;
      n2.resultText=real?'':'（演示结果）已按提示词生成占位。'}
    else if(result&&result.url&&cap==='video'){n2.resultUrl=result.url;n2.resultText=real?'':'（演示结果）视频占位。'}
    else n2.resultText=(result&&result.text)||(real?'生成完成。':'（演示结果）围绕“'+prompt+'”的示例结果。配置 API 后显示真实生成。');
    if(n2.type==='文本'&&n2.resultText)n2.text=n2.resultText;
    saveProject(p2);renderEditor();
  }catch(err){
    const p2=currentProject();const n2=p2&&nodeById(p2,id);
    if(n2){n2.generating=false;n2.resultText='生成失败：'+err.message;saveProject(p2);renderEditor()}
  }
}
function renderEditor(){
  const p=currentProject();
  const area=$('#canvas-nodes');const empty=$('#canvas-empty'),quick=$('#quick-cards');
  const nodes=p?(p.nodes||[]):[];
  if(p)ensureNodeIds(p);
  const title=$('#editor-project-title');
  if(title&&p&&document.activeElement!==title){title.value=p.title||'未命名项目';title.title=title.value}
  if(empty)empty.style.display=nodes.length?'none':'block';
  if(quick)quick.style.display=nodes.length?'none':'flex';
  const kind=$('#node-filter-kind')?.value||'全部';
  const scope=$('#node-filter-scope')?.value||'全部';
  const q=($('#node-search')?.value||'').trim().toLowerCase();
  const connectedIds=new Set();
  (p?.connections||[]).forEach(c=>{connectedIds.add(c.from);connectedIds.add(c.to)});
  const shown=nodes.filter(n=>{
    if(kind!=='全部'&&n.type!==kind)return false;
    if(scope==='connected'&&!connectedIds.has(n.id))return false;
    if(scope==='unconnected'&&connectedIds.has(n.id))return false;
    if(scope==='image'&&!n.src)return false;
    return !q||(n.type+' '+(n.text||'')+' '+(n.prompt||'')).toLowerCase().includes(q);
  });
  if(area){
    const shownIds=new Set(shown.map(n=>n.id));
    const conns=(p?.connections||[]).filter(c=>shownIds.has(c.from)&&shownIds.has(c.to));
    const edges=conns.map(c=>{
      const a=nodeById(p,c.from),b=nodeById(p,c.to);if(!a||!b)return'';
      const sel=state.selectedConn===c.id;
      const d=editorEdgeD(a,b);
      return `<path data-edge-id="${esc(c.id)}" d="${d}" class="edge-hit" onpointerdown="selectConnection('${c.id}');event.stopPropagation()" onclick="event.stopPropagation()"><title>连线：点击选中，点中点按钮或按 Backspace 删除</title></path><path data-edge-id="${esc(c.id)}" d="${d}" class="edge${sel?' sel':''}"></path>`;
    }).join('');
    const disconnects=conns.filter(c=>state.selectedConn===c.id).map(c=>{
      const a=nodeById(p,c.from),b=nodeById(p,c.to);if(!a||!b)return'';
      const m=edgeMidpoint(a,b);
      return `<button type="button" class="wire-disconnect" data-edge-id="${esc(c.id)}" style="left:${m.x}px;top:${m.y}px" title="断开连线" aria-label="断开连线" onpointerdown="deleteConnection('${c.id}');event.stopPropagation();event.preventDefault()" onclick="deleteConnection('${c.id}');event.stopPropagation()">${icon('unlink','ic-sm')}</button>`;
    }).join('');
    area.innerHTML=`<svg id="canvas-edges" width="2400" height="1400" style="position:absolute;left:0;top:0;overflow:visible;pointer-events:none"><defs><linearGradient id="wire-grad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="2400" y2="0"><stop offset="0" stop-color="#00EFB3"/><stop offset="1" stop-color="#2DD4BF"/></linearGradient></defs>${edges}</svg>`+disconnects+shown.map(n=>{
      const selN=state.selectedNode===n.id;
      const meta=nodeMeta(n.type);
      const media=n.resultUrl&&n.type!=='图片'
        ?`<video class="node-img" src="${esc(n.resultUrl)}" controls muted playsinline></video>`
        :(n.src?`<img class="node-img zoomable" draggable="false" src="${esc(n.src)}" alt="${esc(n.text||n.type)}" onpointerup="nodeImgPointerUp(event,this.src)" onclick="openImagePreview(this.src);event.stopPropagation()">`:'');
      return `<div class="node${selN?' sel':''}" data-node-id="${esc(n.id)}" style="left:${n.x}px;top:${n.y}px" onpointerdown="startNodeDrag(event,'${n.id}')" onpointermove="moveNodeDrag(event)" onpointerup="endNodeDrag(event)" onpointercancel="endNodeDrag(event)" onclick="selectNode('${n.id}')" oncontextmenu="openNodeContextMenu(event,'${n.id}')">
        <div class="node-title">${icon(meta.icon,'ic-sm')}<span>${esc(nodeTitle(p,n))}</span></div>
        <button type="button" class="port in" title="输入端口" aria-label="输入端口" onclick="portClick('${n.id}','in',event);event.stopPropagation()">+</button>
        <div class="node-card${media?' has-media':''}">
          <button type="button" class="node-del" title="删除节点" aria-label="删除节点" onclick="deleteNodeById('${n.id}');event.stopPropagation()">×</button>
          ${media}
          <div class="node-body">
            <span class="node-bigicon">${icon(meta.icon)}</span>
            <div class="node-text" title="${esc(n.resultText||n.text||'')}">${esc(n.resultText||nodeOwnPrompt(n)||n.text||meta.desc)}</div>
          </div>
          <button type="button" class="node-shortcut" onclick="focusNodePrompt('${n.id}');event.stopPropagation()">${esc(meta.shortcut)}</button>
        </div>
        <button type="button" class="port out" title="拖到另一节点连线，或点击添加下游节点" aria-label="输出端口：拖拽连线或点击添加节点" onpointerdown="startWireDrag(event,'${n.id}')" onpointermove="moveWireDrag(event)" onpointerup="endWireDrag(event)" onpointercancel="endWireDrag(event)" onclick="portClick('${n.id}','out',event);event.stopPropagation()">+</button>
        ${selN?nodeEditPanelHtml(p,n):''}
      </div>`;
    }).join('');
    // V22.19.1: re-glue wire endpoints to the rendered edge midpoints now
    // that node elements exist to measure (initial d used the placement
    // height estimate, ~90px below the port on media nodes).
    if(conns.length){
      const heightById={};
      shown.forEach(n=>{heightById[n.id]=domNodeHeight(n.id)});
      const connById={};conns.forEach(c=>{connById[c.id]=c});
      area.querySelectorAll('#canvas-edges path[data-edge-id]').forEach(path=>{
        const c=connById[path.dataset.edgeId];if(!c)return;
        const a=nodeById(p,c.from),b=nodeById(p,c.to);
        if(a&&b)path.setAttribute('d',editorEdgeD(a,b,heightById[a.id],heightById[b.id]));
      });
      area.querySelectorAll('.wire-disconnect').forEach(btn=>{
        const c=connById[btn.dataset.edgeId];if(!c)return;
        const a=nodeById(p,c.from),b=nodeById(p,c.to);
        if(a&&b){const m=edgeMidpoint(a,b,heightById[a.id],heightById[b.id]);btn.style.left=m.x+'px';btn.style.top=m.y+'px'}
      });
    }
  }
  const list=$('#editor-node-list');
  if(list)list.innerHTML=shown.length?shown.map(n=>`<button class="editor-node-row${state.selectedNode===n.id?' sel':''}" data-node-row="${esc(n.id)}" onclick="centerNode('${n.id}')"><span class="editor-node-row-type">${esc(nodeTitle(p,n))}</span><span class="editor-node-row-text">${esc(n.resultText||nodeOwnPrompt(n)||n.text||'未命名节点')}</span></button>`).join(''):'<div class="editor-node-empty">暂无匹配节点。双击画布，或点下方「添加节点」开始。</div>';
  const count=$('#editor-node-count');if(count)count.textContent=shown.length+' / '+nodes.length+' 个节点';
  const stats=$('#editor-canvas-stats');if(stats)stats.textContent=nodes.length+' 节点 · '+((p?.connections||[]).length)+' 连线';
  const undo=$('#editor-undo');if(undo)undo.disabled=!(p&&(editorHistory[p.id]||[]).length);
  const redo=$('#editor-redo');if(redo)redo.disabled=!(p&&(editorFuture[p.id]||[]).length);
  const ca=$('#conn-actions');
  if(ca){const nConn=(p?.connections||[]).length;ca.innerHTML=nConn?`<span class="muted">连线 ${nConn} 条${state.selectedConn?'（已选中 1 条）':''}</span> <button onclick="deleteSelectedConnection()" ${state.selectedConn?'':'disabled'}>删除连线</button> <button onclick="clearConnections()">清除连线</button>`:''}
  const zv=$('#zoom-val');if(zv)zv.textContent=state.zoom+'%';
  applyCanvasTransform();
  renderMinimap();
}
function addNode(type,text,x,y,src,opts={}){
  const p=currentProject();if(!p){alert('先创建一个项目');return null}
  ensureNodeIds(p);
  if(!opts.skipSnap)snapEditor(p);
  let preferred;
  if(x!==undefined&&x!==null&&y!==undefined&&y!==null){
    preferred={x,y};
  }else{
    const view=canvasViewportRect();
    preferred=view
      ?{x:Math.round((view.left+view.right)/2-NODE_CARD_W/2),y:Math.round((view.top+view.bottom)/2-75)}
      :{x:40+(p.nodes.length%3)*300,y:40+Math.floor(p.nodes.length/3)*220};
  }
  const placed=findNodePlacement(p,preferred,{
    mode:opts.placementMode||((x===undefined||x===null||y===undefined||y===null)?'radial':'point'),
    sourceId:opts.sourceId||opts.fromId,
    src
  });
  const n={id:'nd'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),type,text:text||(type+' 节点'),x:placed.x,y:placed.y};
  if(src)n.src=src;
  p.nodes.push(n);
  if(opts.select!==false){state.selectedNode=n.id;state.selectedConn=null}
  if(opts.ensureVisible!==false)ensureNodeVisible(n);
  saveProject(p);
  if(!opts.skipRender)renderEditor();
  return n;
}
function connectNodes(fromId,toId,opts={}){
  const p=currentProject();if(!p||fromId===toId)return null;
  ensureNodeIds(p);
  if(!nodeById(p,fromId)||!nodeById(p,toId))return null;
  const existing=p.connections.find(c=>c.from===fromId&&c.to===toId);
  if(existing)return existing;
  if(!opts.skipSnap)snapEditor(p);
  const c={id:'cn'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),from:fromId,to:toId};
  p.connections.push(c);saveProject(p);
  if(!opts.skipRender)renderEditor();
  return c;
}
function selectConnection(id){state.selectedConn=id;state.selectedNode=null;closeEditorMenus();renderEditor()}
function deleteConnection(id){
  const p=currentProject();if(!p)return;
  if(!(p.connections||[]).some(c=>c.id===id))return;
  snapEditor(p);
  p.connections=(p.connections||[]).filter(c=>c.id!==id);
  if(state.selectedConn===id)state.selectedConn=null;
  saveProject(p);renderEditor();
}
function deleteSelectedConnection(){if(state.selectedConn)deleteConnection(state.selectedConn)}
function clearConnections(){
  const p=currentProject();if(!p)return;
  snapEditor(p);p.connections=[];state.selectedConn=null;saveProject(p);renderEditor();
}
function deleteNodeById(id){
  const p=currentProject();if(!p||!id)return;
  const idx=(p.nodes||[]).findIndex(n=>n.id===id);if(idx<0)return;
  snapEditor(p);
  p.nodes.splice(idx,1);
  p.connections=(p.connections||[]).filter(c=>c.from!==id&&c.to!==id);
  if(state.selectedNode===id)state.selectedNode=null;
  closeEditorMenus();
  saveProject(p);renderEditor();
}
function delNode(i){
  const p=currentProject();if(!p)return;
  const removed=p.nodes[i];if(removed)deleteNodeById(removed.id);
}
// ----- add-node menus (toolbar / double-click point / right "+" port) -----
const ADD_NODE_TYPES=['文本','图片','视频','音频','视频合成','导演台'];
const PORT_ADD_TYPES=['文本','图片','视频','音频'];
function closeEditorMenus(){
  ['node-add-menu','node-context-menu','zoom-menu'].forEach(id=>{
    const el=$('#'+id);
    if(el&&el.classList)el.classList.remove('open');
  });
}
function positionEditorMenu(el,clientX,clientY,opts={}){
  // V22.18.2: position from the menu's REAL rendered size, not an assumed
  // 430px height (the full add menu is taller, so the bottom toolbar menu
  // used to spill past the viewport and clip 上传/从资产添加）. Toolbar/zoom
  // menus anchor their bottom edge above the toolbar; every menu flips and
  // clamps inside the viewport ∩ editor-center bounds with >=8px margin,
  // capping height with internal scroll when space is short.
  const center=document.querySelector('.editor-center');
  const raw=center&&center.getBoundingClientRect?center.getBoundingClientRect():{};
  const rect={
    left:raw.left||0,top:raw.top||0,
    width:raw.width||1200,height:raw.height||800
  };
  rect.right=raw.right!==undefined?raw.right:rect.left+rect.width;
  rect.bottom=raw.bottom!==undefined?raw.bottom:rect.top+rect.height;
  const vw=(typeof window!=='undefined'&&window.innerWidth)||rect.right||1280;
  const vh=(typeof window!=='undefined'&&window.innerHeight)||rect.bottom||800;
  const minX=Math.max(8,rect.left+8),maxX=Math.min(vw-8,rect.right-8);
  const minY=Math.max(8,rect.top+8),maxY=Math.min(vh-8,rect.bottom-8);
  const availableW=Math.max(80,maxX-minX),availableH=Math.max(80,maxY-minY);

  el.style.width='';el.style.maxHeight='';el.style.left='0px';el.style.top='0px';
  el.style.visibility='hidden';
  if(el.classList)el.classList.add('open');
  const fallbackW=el.id==='zoom-menu'?170:272;
  const menuW=Math.min(el.offsetWidth||fallbackW,availableW);
  const naturalH=el.scrollHeight||el.offsetHeight||430;
  el.style.width=menuW+'px';

  let x,y,menuH;
  if(opts.anchorAbove&&opts.anchorRect){
    const a=opts.anchorRect;
    const anchor={left:a.left||0,top:a.top||0,width:a.width||0,height:a.height||0};
    const bottomLimit=Math.min(maxY,(opts.anchorBottom!==undefined?opts.anchorBottom:anchor.top)-10);
    const maxH=Math.max(80,bottomLimit-minY);
    menuH=Math.min(naturalH,maxH);
    x=anchor.left+anchor.width/2-menuW/2;
    y=bottomLimit-menuH;
  }else{
    menuH=Math.min(naturalH,availableH);
    x=(clientX||minX)+10;
    y=(clientY||minY)+10;
    if(x+menuW>maxX)x=(clientX||maxX)-menuW-10;
    if(y+menuH>maxY)y=(clientY||maxY)-menuH-10;
  }
  x=Math.max(minX,Math.min(x,maxX-menuW));
  y=Math.max(minY,Math.min(y,maxY-menuH));
  el.style.maxHeight=menuH+'px';
  el.style.left=(x-rect.left)+'px';
  el.style.top=(y-rect.top)+'px';
  el.style.visibility='';
  return{x,y,width:menuW,height:menuH};
}
function renderAddMenu(types,showResources){
  const el=$('#node-add-menu');if(!el)return;
  const items=types.map(type=>{
    const meta=nodeMeta(type);
    return `<button type="button" class="add-node-item" onclick="chooseAddNode('${type}')"><span class="add-node-ic">${icon(meta.icon)}</span><span class="add-node-copy"><b>${type}</b><small>${esc(meta.desc)}</small></span></button>`;
  }).join('');
  const resources=showResources?`<div class="editor-menu-sep">添加资源</div>
    <button type="button" class="add-node-item" onclick="chooseAddUpload()"><span class="add-node-ic">${icon('upload')}</span><span class="add-node-copy"><b>上传</b><small>上传图片作为节点</small></span></button>
    <button type="button" class="add-node-item" onclick="chooseAddAsset()"><span class="add-node-ic">${icon('folder')}</span><span class="add-node-copy"><b>从资产添加</b><small>从创作资产库选择</small></span></button>`:'';
  el.innerHTML=`<div class="editor-menu-title">${editorAddContext&&editorAddContext.fromId?'添加下游节点':'添加节点'}</div>${items}${resources}`;
}
function openNodeAddMenu(context,clientX,clientY,menuOpts){
  editorAddContext=context||{};
  closeEditorMenus();
  const el=$('#node-add-menu');if(!el)return;
  renderAddMenu(context&&context.fromId?PORT_ADD_TYPES:ADD_NODE_TYPES,!(context&&context.fromId));
  positionEditorMenu(el,clientX,clientY,menuOpts);
  el.classList.add('open');
}
function openPortAddMenu(fromId,e){
  const p=currentProject();const n=p&&nodeById(p,fromId);if(!n)return;
  state.selectedNode=fromId;state.selectedConn=null;
  const areaEl=$('#canvas-area');
  const rect=areaEl&&areaEl.getBoundingClientRect?areaEl.getBoundingClientRect():{left:0,top:0};
  const scale=Math.max(.2,(state.zoom||100)/100);
  const fallbackX=rect.left+(state.panX||0)+(n.x+220)*scale;
  const fallbackY=rect.top+(state.panY||0)+nodeCenterY(n)*scale;
  openNodeAddMenu({fromId,mode:'downstream',x:n.x+320,y:n.y},e&&e.clientX!==undefined?e.clientX:fallbackX,e&&e.clientY!==undefined?e.clientY:fallbackY);
  renderEditor();
  const el=$('#node-add-menu');if(el)el.classList.add('open');
}
function openToolbarAddMenu(e){
  if(e)e.stopPropagation();
  const areaEl=$('#canvas-area');
  const raw=areaEl&&areaEl.getBoundingClientRect?areaEl.getBoundingClientRect():{};
  const rect={left:raw.left||0,top:raw.top||0,width:raw.width||1200,height:raw.height||800};
  const center=canvasPointFromClient(rect.left+rect.width/2,rect.top+rect.height/2);
  const anchorEl=(e&&e.currentTarget)||document.querySelector('.editor-bottombar');
  const anchorRect=anchorEl&&anchorEl.getBoundingClientRect?anchorEl.getBoundingClientRect():{
    left:rect.left+rect.width/2-60,top:rect.top+rect.height-56,width:120,height:38
  };
  const toolbarEl=document.querySelector('.editor-bottombar');
  const toolbarRect=toolbarEl&&toolbarEl.getBoundingClientRect?toolbarEl.getBoundingClientRect():anchorRect;
  openNodeAddMenu(
    {mode:'toolbar',x:Math.round(center.x-110),y:Math.round(center.y-75)},
    anchorRect.left+anchorRect.width/2,
    anchorRect.top,
    {anchorAbove:true,anchorRect,anchorBottom:toolbarRect.top}
  );
}
function toggleAddNodeMenu(e){openToolbarAddMenu(e)}
function chooseAddNode(type){
  const ctx=editorAddContext||{};editorAddContext=null;closeEditorMenus();
  const p=currentProject();if(!p)return null;
  if(ctx.fromId){
    snapEditor(p);
    const n=addNode(type,undefined,ctx.x,ctx.y,undefined,{skipSnap:true,skipRender:true,placementMode:'downstream',sourceId:ctx.fromId});
    if(n)connectNodes(ctx.fromId,n.id,{skipSnap:true,skipRender:true});
    state.selectedNode=n?n.id:null;state.selectedConn=null;
    renderEditor();
    return n;
  }
  return addNode(type,undefined,ctx.x,ctx.y,undefined,{placementMode:ctx.mode==='toolbar'?'radial':'point'});
}
function chooseAddUpload(){
  closeEditorMenus();
  const input=$('#editor-upload');if(input)input.click();
}
function chooseAddAsset(){
  closeEditorMenus();
  openAssetPicker('editor');
}
function addNodeAt(e){
  if(e.target&&e.target.closest&&e.target.closest('.node,button,input,select,textarea,a,.qcard,.minimap,.editor-menu,.edge-hit,.wire-disconnect'))return;
  const rect=e.currentTarget&&e.currentTarget.getBoundingClientRect?e.currentTarget.getBoundingClientRect():{left:0,top:0};
  const clientX=e.clientX!==undefined?e.clientX:rect.left+(e.offsetX??0);
  const clientY=e.clientY!==undefined?e.clientY:rect.top+(e.offsetY??0);
  const pt=canvasPointFromClient(clientX,clientY);
  openNodeAddMenu({x:Math.round(pt.x-110),y:Math.round(pt.y-75),mode:'point'},clientX,clientY);
}
// ----- node right-click menu -----
function openNodeContextMenu(e,id){
  e.preventDefault();e.stopPropagation();
  state.selectedNode=id;state.selectedConn=null;
  closeEditorMenus();renderEditor();
  const el=$('#node-context-menu');if(!el)return;
  const hasClip=!!nodeClipboard;
  el.innerHTML=`
    <button type="button" onclick="duplicateNode('${id}');closeEditorMenus()">创建副本</button>
    <button type="button" onclick="copyNode('${id}')">复制</button>
    <button type="button" ${hasClip?'':'disabled'} onclick="pasteNode()">粘贴</button>
    <button type="button" class="danger" onclick="deleteNodeById('${id}')">删除</button>
    <div class="editor-menu-sep"></div>
    <button type="button" onclick="addNodeToToolbox('${id}')">添加到工具箱</button>
    <button type="button" onclick="saveNodeAsAsset('${id}')">另存为资产</button>
    <button type="button" onclick="downloadNode('${id}')">下载</button>`;
  positionEditorMenu(el,e.clientX,e.clientY);
  el.classList.add('open');
}
function copyNode(id){
  const p=currentProject();const n=p&&nodeById(p,id);if(!n)return;
  nodeClipboard=JSON.parse(JSON.stringify(n));
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(nodeOwnPrompt(n)||n.text||'').catch(()=>{});
  closeEditorMenus();
}
function pasteNode(){
  if(!nodeClipboard)return;
  const p=currentProject();if(!p)return;
  snapEditor(p);
  const c=JSON.parse(JSON.stringify(nodeClipboard));
  c.id='nd'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const placed=findNodePlacement(p,{x:(c.x||40)+32,y:(c.y||40)+32},{mode:'point',src:c.src});
  c.x=placed.x;c.y=placed.y;delete c.generating;
  p.nodes.push(c);state.selectedNode=c.id;state.selectedConn=null;ensureNodeVisible(c);
  closeEditorMenus();saveProject(p);renderEditor();
}
function addNodeToToolbox(id){
  const p=currentProject();const n=p&&nodeById(p,id);if(!n)return;
  const list=LS.get('pavo_node_toolbox',[]);
  list.unshift({type:n.type,text:nodeOwnPrompt(n)||n.text||'',savedAt:new Date().toISOString()});
  LS.set('pavo_node_toolbox',list.slice(0,50));
  closeEditorMenus();alert('已添加到工具箱（本地）');
}
function saveNodeAsAsset(id){
  const p=currentProject();const n=p&&nodeById(p,id);if(!n)return;
  const list=LS.get('pavo_visual_extra',[]);
  list.unshift({id:'node'+Date.now(),kind:n.type==='视频'||n.type==='视频合成'?'video':n.type==='音频'?'audio':'image',name:nodeTitle(p,n),date:new Date().toISOString().slice(0,10),size:'—',dur:'',src:n.src||n.resultUrl||'',cover:n.src||''});
  LS.set('pavo_visual_extra',list);
  closeEditorMenus();alert('已另存为资产（本地创作资产）');
}
function downloadNode(id){
  const p=currentProject();const n=p&&nodeById(p,id);if(!n)return;
  closeEditorMenus();
  const a=document.createElement('a');
  if(n.src||n.resultUrl){a.href=n.src||n.resultUrl;a.download=nodeTitle(p,n);a.target='_blank'}
  else{
    const blob=new Blob([nodeTitle(p,n)+'\n\n'+(n.resultText||nodeOwnPrompt(n)||n.text||'')],{type:'text/plain'});
    a.href=URL.createObjectURL(blob);a.download=nodeTitle(p,n)+'.txt';
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  }
  a.click();
}
function quickCard(name){const map={'角色四视图':'图片','参考生视频':'视频','音色克隆':'音频'};addNode(map[name]||'文本',name)}
function editorUpload(e){
  const f=e.target.files&&e.target.files[0];if(!f)return;
  const ctx=editorAddContext||{};editorAddContext=null;
  const finish=src=>{
    if(ctx.fromId){
      const p=currentProject();if(!p)return;
      snapEditor(p);
      const n=addNode('图片',f.name,ctx.x,ctx.y,src,{skipSnap:true,skipRender:true,placementMode:'downstream',sourceId:ctx.fromId});
      if(n)connectNodes(ctx.fromId,n.id,{skipSnap:true,skipRender:true});
      state.selectedNode=n?n.id:null;renderEditor();
    }else addNode('图片',f.name,ctx.x,ctx.y,src,{placementMode:ctx.mode==='toolbar'?'radial':'point'});
  };
  if(f.type&&f.type.startsWith('image/')){const r=new FileReader();r.onload=async()=>finish(await compressImageForStore(r.result,{maxDim:1600,budget:900000}));r.readAsDataURL(f)}
  else finish(undefined);
  e.target.value='';
}
function tidyNodes(){const p=currentProject();if(!p)return;snapEditor(p);(p.nodes||[]).forEach((n,i)=>{n.x=40+(i%3)*300;n.y=60+Math.floor(i/3)*380});state.panX=0;state.panY=0;saveProject(p);renderEditor()}
function renderMinimap(){const m=$('#minimap');if(!m||m.style.display!=='block')return;const p=currentProject();if(!p){m.textContent='小地图';return}m.innerHTML=`小地图<br>${(p.nodes||[]).length} 节点 · ${(p.connections||[]).length} 连线`}
function toggleMinimap(){const m=$('#minimap');if(m)m.style.display=(m.style.display==='block')?'none':'block';renderMinimap()}
function setZoomTo(value,clientX,clientY){
  const oldScale=Math.max(.2,(state.zoom||100)/100);
  state.zoom=Math.max(20,Math.min(200,Math.round(value)));
  const newScale=Math.max(.2,state.zoom/100);
  const areaEl=$('#canvas-area');
  if(areaEl&&areaEl.clientWidth&&areaEl.clientHeight){
    const rect=areaEl.getBoundingClientRect?areaEl.getBoundingClientRect():{left:0,top:0};
    const cx=clientX!==undefined?clientX-rect.left:areaEl.clientWidth/2;
    const cy=clientY!==undefined?clientY-rect.top:areaEl.clientHeight/2;
    state.panX=Math.round(cx-((cx-(state.panX||0))/oldScale)*newScale);
    state.panY=Math.round(cy-((cy-(state.panY||0))/oldScale)*newScale);
  }
  renderEditor();
}
function setZoom(d){setZoomTo((state.zoom||100)+d)}
function toggleZoomMenu(e){
  if(e)e.stopPropagation();
  const el=$('#zoom-menu');if(!el)return;
  const wasOpen=el.classList.contains('open');
  closeEditorMenus();
  if(wasOpen)return;
  el.innerHTML=`
    <button type="button" onclick="setZoom(10);closeEditorMenus()">放大</button>
    <button type="button" onclick="setZoom(-10);closeEditorMenus()">缩小</button>
    <button type="button" onclick="fitCanvas();closeEditorMenus()">适合屏幕</button>
    <button type="button" onclick="setZoomTo(100);closeEditorMenus()">100%</button>
    <button type="button" onclick="setZoomTo(50);closeEditorMenus()">50%</button>`;
  const anchorEl=(e&&e.currentTarget)||$('#zoom-val');
  const anchorRect=anchorEl&&anchorEl.getBoundingClientRect?anchorEl.getBoundingClientRect():{left:180,top:760,width:52,height:30};
  const toolbarEl=document.querySelector('.editor-bottomleft');
  const toolbarRect=toolbarEl&&toolbarEl.getBoundingClientRect?toolbarEl.getBoundingClientRect():anchorRect;
  positionEditorMenu(el,anchorRect.left+anchorRect.width/2,anchorRect.top,{anchorAbove:true,anchorRect,anchorBottom:toolbarRect.top});
  el.classList.add('open');
}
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
  const recs=$('#agent-recs');if(recs){const AGENT_REC_SKILLS=['炫酷一镜到底广告','英语课文与绘本动画','AI漫剧高级运镜','第一视角FPV穿越生','AI战斗导演','高转化时尚模特图','原创潮玩角色设计','国风仙侠短片','音乐MV生成','游戏CG预告','航拍延时大片','美食特写广告'];const off=state.agentRecOffset%AGENT_REC_SKILLS.length;const shown=[0,1,2,3].map(k=>AGENT_REC_SKILLS[(off+k)%AGENT_REC_SKILLS.length]);const recSkills=shown.map(nm=>allSkills().find(x=>x.name===nm));const covers=distinctCovers(recSkills,sk=>sk&&SKILL_COVERS[sk.name],(sk,i)=>'skill-'+shown[i]);recs.innerHTML='<div class="agent-rec-grid">'+shown.map((nm,i)=>`<button class="agent-rec-card" onclick="agentUseSkill(${skillIdx(nm)})">${coverImg(covers[i],nm,'agent-rec-img')}<span>${esc(nm)}</span></button>`).join('')+'</div>'}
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
function rotateAgentSkills(){state.agentRecOffset=(state.agentRecOffset+4)%12;renderAgent()}
function agentUseSkill(i){const s=allSkills()[i];if(!s)return;const inp=$('#agent-input');if(inp)inp.value='/'+s.name+' '}
function cycleAgentModel(){const list=MODELS.llm;const cur=state.model||list[0];const nxt=list[(list.indexOf(cur)+1)%list.length];state.model=nxt}
function openAgentSkillPicker(){openModal('<h3>选择技能</h3>'+allSkills().slice(0,20).map(s=>`<button style="margin:3px" onclick="agentUseSkill(${skillIdx(s.name)});closeModal()">${esc(s.name)}</button>`).join('')+'<div style="margin-top:10px"><button onclick="closeModal()">关闭</button></div>')}
function openAgentSettings(){openModal('<h3>Agent 设置</h3><p class="muted">模型与技能在下方工具栏切换；水印设置在头像菜单中。本面板为本地等价实现。</p><button onclick="closeModal()">关闭</button>')}
function openAgentHistory(){const list=agentSessions();openModal('<h3>历史对话</h3>'+(list.length?list.map(s=>`<button style="display:block;width:100%;text-align:left;margin:4px 0" onclick="loadAgentSession(${s.id})">对话 ${new Date(s.id).toLocaleString()} · ${s.msgs.length} 条消息</button>`).join(''):'<p class="muted">暂无历史对话</p>')+'<button onclick="closeModal()">关闭</button>')}
function loadAgentSession(id){state.agentSessionId=id;closeModal();renderAgent()}
function newAgentSession(){const s={id:Date.now(),projectId:editingId,msgs:[]};const l=agentSessions();l.unshift(s);saveSessions(l);state.agentSessionId=s.id;state.skillFlow=null;renderAgent()}
function shareAgent(){const s=currentSession();if(navigator.clipboard)navigator.clipboard.writeText('Agent 对话（本地复刻）共 '+s.msgs.length+' 条消息');alert('已复制分享信息（本地占位链接）')}
function collapseAgent(){$('#agent-panel').style.display='none';$('#agent-reopen').style.display='block';const l=document.querySelector('.editor-layout');if(l&&l.classList)l.classList.remove('agent-open')}
function expandAgent(){$('#agent-panel').style.display='';$('#agent-reopen').style.display='none';const l=document.querySelector('.editor-layout');if(l&&l.classList)l.classList.add('agent-open');renderAgent()}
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
  state.agentRecOffset=0;state.skillFlow={choice:null,submitted:false,readySave:false};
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
function openShortcuts(){openModal(`<h3>快捷键</h3>
<h4>节点编辑</h4><p>· Delete：删除选中连线 / 节点</p><p>· Ctrl+D：复制选中节点副本</p><p>· 双击画布：新建文本节点</p>
<h4>历史</h4><p>· Ctrl+Z：撤销</p><p>· Ctrl+Shift+Z / Ctrl+Y：重做</p>
<h4>画布视图</h4><p>· Ctrl + + / Ctrl + -：放大 / 缩小</p><p>· Ctrl+0：适应画布</p><p>· Alt+Shift+F：整理画布</p>
<h4>Agent 输入</h4><p>· 输入 @：引用资产</p><p>· 输入 /：调用技能</p>
<button onclick="closeModal()">关闭</button>`)}

// ---------- Assets picker ----------
function openAssetPicker(target){
  const items=allVisualItems();
  openModal('<h3>选择资产（@资产）</h3>'+(items.length?(()=>{const covers=distinctCovers(items,a=>a.cover||a.src||'',a=>'asset-'+a.name);return items.map((a,i)=>`<button class="asset-picker-item" onclick="pickAsset('${esc(a.name)}','${target}')">${coverImg(covers[i],a.name,'asset-picker-thumb')}<span>${esc(a.name)} <span class="muted">${esc(a.kind)}</span></span></button>`).join('')})():emptyStateHtml('assets/styles/2d-11.jpg','暂无资产','先去创作资产上传或生成。'))+'<button onclick="closeModal()">取消</button>');
}
function pickAsset(name,target){
  closeModal();
  if(target==='chat'){state.chatAsset=name;const chip=$('#chat-asset-chip');if(chip)chip.innerHTML=`<span class="chip">@${esc(name)} ${icon('x','ic-sm')}</span>`;alert('已引用资产 @'+name)}
  else{const a=allVisualItems().find(x=>x.name===name);const ctx=editorAddContext||{};editorAddContext=null;const src=(a&&(a.src||a.cover))||poolCover('asset-'+name);if(ctx.fromId){const p=currentProject();if(p){snapEditor(p);const n=addNode('图片','@'+name,ctx.x,ctx.y,src,{skipSnap:true,skipRender:true,placementMode:'downstream',sourceId:ctx.fromId});if(n)connectNodes(ctx.fromId,n.id,{skipSnap:true,skipRender:true});state.selectedNode=n?n.id:null;renderEditor()}}else addNode('图片','@'+name,ctx.x,ctx.y,src,{placementMode:ctx.mode==='toolbar'?'radial':'point'})}
}

// ---------- Visuals /assets -> /visuals ----------
const VISUAL_SEED=[
{id:'vs1',kind:'image',name:'海报示例图',date:'2026-12-20',size:'2.3 MB',dur:'',src:'',cover:VISUAL_COVERS.vs1},
{id:'vs2',kind:'video',name:'城市夜景片段',date:'2026-12-19',size:'18 MB',dur:'0:05',src:'',cover:VISUAL_COVERS.vs2},
{id:'vs3',kind:'audio',name:'旁白示例音',date:'2026-12-21',size:'1.1 MB',dur:'0:30',src:'',cover:VISUAL_COVERS.vs3},
{id:'vs4',kind:'short',name:'短剧第1集',date:'2026-12-22',size:'42 MB',dur:'2:19',src:'',cover:VISUAL_COVERS.vs4},
{id:'vs5',kind:'3d',name:'预演场景A',date:'2026-12-20',size:'6.8 MB',dur:'',src:'',cover:VISUAL_COVERS.vs5},
{id:'vs6',kind:'image',name:'角色设定图',date:'2026-12-20',size:'3.0 MB',dur:'',src:'',cover:VISUAL_COVERS.vs6},
{id:'vs7',kind:'video',name:'海边延时',date:'2026-12-19',size:'25 MB',dur:'0:12',src:'',cover:VISUAL_COVERS.vs7},
{id:'vs8',kind:'image',name:'冬日市集海报',date:'2026-12-26',size:'4.1 MB',dur:'',src:'',cover:'assets/styles/real-19.jpg'},
{id:'vs9',kind:'image',name:'角色三视图-红衣少女',date:'2026-12-26',size:'5.6 MB',dur:'',src:'',cover:'assets/styles/2d-04.jpg'},
{id:'vs10',kind:'image',name:'产品白底图-保温杯',date:'2026-12-26',size:'1.8 MB',dur:'',src:'',cover:'assets/styles/3d-10.jpg'},
{id:'vs11',kind:'image',name:'圣诞氛围插画',date:'2026-12-26',size:'3.9 MB',dur:'',src:'',cover:'assets/styles/2d-12.jpg'},
{id:'vs12',kind:'image',name:'古风庭院设定',date:'2026-12-26',size:'4.7 MB',dur:'',src:'',cover:'assets/styles/2d-11.jpg'},
{id:'vs13',kind:'image',name:'时尚模特街拍',date:'2026-12-26',size:'2.6 MB',dur:'',src:'',cover:'assets/styles/real-14.jpg'},
{id:'vs14',kind:'image',name:'城市天际线夜景',date:'2026-12-24',size:'6.4 MB',dur:'',src:'',cover:'assets/styles/real-20.jpg'},
{id:'vs15',kind:'image',name:'绘本内页-森林小屋',date:'2026-12-24',size:'3.2 MB',dur:'',src:'',cover:'assets/styles/2d-23.jpg'},
{id:'vs16',kind:'image',name:'品牌主视觉KV',date:'2026-12-24',size:'5.1 MB',dur:'',src:'',cover:'assets/styles/real-03.jpg'},
{id:'vs17',kind:'image',name:'水墨山水长卷',date:'2026-12-24',size:'7.3 MB',dur:'',src:'',cover:'assets/styles/2d-21.jpg'},
{id:'vs18',kind:'image',name:'机甲概念设定',date:'2026-12-24',size:'4.4 MB',dur:'',src:'',cover:'assets/styles/3d-04.jpg'},
{id:'vs19',kind:'image',name:'美食特写-拉面',date:'2026-12-24',size:'2.9 MB',dur:'',src:'',cover:'assets/styles/2d-19.jpg'},
{id:'vs20',kind:'image',name:'街头涂鸦墙',date:'2026-12-20',size:'3.6 MB',dur:'',src:'',cover:'assets/styles/2d-03.jpg'},
{id:'vs21',kind:'image',name:'宠物写真-橘猫',date:'2026-12-20',size:'2.2 MB',dur:'',src:'',cover:'assets/styles/2d-06.jpg'},
{id:'vs22',kind:'image',name:'雪山星空壁纸',date:'2026-12-20',size:'5.8 MB',dur:'',src:'',cover:'assets/styles/2d-07.jpg'},
{id:'vs23',kind:'video',name:'跨年倒计时开场',date:'2026-12-26',size:'22 MB',dur:'0:08',src:'',cover:'assets/styles/real-07.jpg'},
{id:'vs24',kind:'video',name:'无人机环绕大楼',date:'2026-12-26',size:'31 MB',dur:'0:15',src:'',cover:'assets/styles/real-26.jpg'},
{id:'vs25',kind:'video',name:'雨夜街道跟拍',date:'2026-12-26',size:'18 MB',dur:'0:10',src:'',cover:'assets/styles/real-15.jpg'},
{id:'vs26',kind:'video',name:'圣诞市集漫游',date:'2026-12-26',size:'27 MB',dur:'0:20',src:'',cover:'assets/styles/real-19.jpg'},
{id:'vs27',kind:'video',name:'咖啡拉花特写',date:'2026-12-26',size:'12 MB',dur:'0:06',src:'',cover:'assets/styles/2d-19.jpg'},
{id:'vs28',kind:'video',name:'滑雪第一视角',date:'2026-12-26',size:'35 MB',dur:'0:18',src:'',cover:'assets/styles/2d-10.jpg'},
{id:'vs29',kind:'video',name:'海浪拍岸慢动作',date:'2026-12-23',size:'29 MB',dur:'0:12',src:'',cover:'assets/styles/real-18.jpg'},
{id:'vs30',kind:'video',name:'城市车流延时',date:'2026-12-23',size:'24 MB',dur:'0:09',src:'',cover:'assets/styles/real-17.jpg'},
{id:'vs31',kind:'video',name:'猫咪日常混剪',date:'2026-12-23',size:'16 MB',dur:'0:25',src:'',cover:'assets/styles/2d-06.jpg'},
{id:'vs32',kind:'video',name:'山间云海航拍',date:'2026-12-23',size:'41 MB',dur:'0:30',src:'',cover:'assets/styles/2d-07.jpg'},
{id:'vs33',kind:'video',name:'霓虹招牌闪烁',date:'2026-12-23',size:'14 MB',dur:'0:07',src:'',cover:'assets/styles/real-25.jpg'},
{id:'vs34',kind:'video',name:'街舞动作捕捉',date:'2026-12-19',size:'26 MB',dur:'0:14',src:'',cover:'assets/styles/2d-03.jpg'},
{id:'vs35',kind:'video',name:'落日公路驾驶',date:'2026-12-19',size:'33 MB',dur:'0:16',src:'',cover:'assets/styles/real-24.jpg'},
{id:'vs36',kind:'audio',name:'节日氛围钢琴',date:'2026-12-25',size:'3.4 MB',dur:'1:20',src:'',cover:'assets/styles/2d-02.jpg'},
{id:'vs37',kind:'audio',name:'市集环境音',date:'2026-12-25',size:'2.1 MB',dur:'0:45',src:'',cover:'assets/styles/real-19.jpg'},
{id:'vs38',kind:'audio',name:'古风笛子独奏',date:'2026-12-25',size:'4.2 MB',dur:'1:48',src:'',cover:'assets/styles/2d-21.jpg'},
{id:'vs39',kind:'audio',name:'雨声白噪音',date:'2026-12-25',size:'5.6 MB',dur:'2:30',src:'',cover:'assets/styles/2d-12.jpg'},
{id:'vs40',kind:'audio',name:'悬疑氛围垫乐',date:'2026-12-25',size:'2.8 MB',dur:'1:05',src:'',cover:'assets/styles/real-15.jpg'},
{id:'vs41',kind:'audio',name:'治愈吉他指弹',date:'2026-12-25',size:'3.9 MB',dur:'1:36',src:'',cover:'assets/styles/2d-16.jpg'},
{id:'vs42',kind:'audio',name:'城市清晨鸟鸣',date:'2026-12-21',size:'1.6 MB',dur:'0:40',src:'',cover:'assets/styles/2d-07.jpg'},
{id:'vs43',kind:'audio',name:'电子律动Loop',date:'2026-12-21',size:'2.4 MB',dur:'0:32',src:'',cover:'assets/styles/2d-17.jpg'},
{id:'vs44',kind:'audio',name:'海浪与海鸥',date:'2026-12-21',size:'3.1 MB',dur:'1:12',src:'',cover:'assets/styles/2d-14.jpg'},
{id:'vs45',kind:'audio',name:'儿童合唱片段',date:'2026-12-21',size:'2.7 MB',dur:'0:58',src:'',cover:'assets/styles/2d-23.jpg'},
{id:'vs46',kind:'audio',name:'旁白试音-女声',date:'2026-12-21',size:'0.9 MB',dur:'0:22',src:'',cover:'assets/styles/real-10.jpg'},
{id:'vs47',kind:'short',name:'巷口的早餐摊 第3集',date:'2026-12-26',size:'58 MB',dur:'1:47',src:'',cover:'assets/styles/real-19.jpg'},
{id:'vs48',kind:'short',name:'重生后我开了茶馆 第1集',date:'2026-12-26',size:'64 MB',dur:'2:05',src:'',cover:'assets/styles/real-11.jpg'},
{id:'vs49',kind:'short',name:'县城卤菜摊 第5集',date:'2026-12-26',size:'52 MB',dur:'1:38',src:'',cover:'assets/styles/real-16.jpg'},
{id:'vs50',kind:'short',name:'她的读心术 第2集',date:'2026-12-26',size:'49 MB',dur:'1:29',src:'',cover:'assets/styles/real-15.jpg'},
{id:'vs51',kind:'short',name:'山海小妖怪 第4集',date:'2026-12-26',size:'71 MB',dur:'2:16',src:'',cover:'assets/styles/2d-22.jpg'},
{id:'vs52',kind:'short',name:'奶奶的旧收音机',date:'2026-12-26',size:'45 MB',dur:'1:52',src:'',cover:'assets/styles/real-23.jpg'},
{id:'vs53',kind:'short',name:'夜班便利店 第6集',date:'2026-12-22',size:'56 MB',dur:'1:44',src:'',cover:'assets/styles/real-21.jpg'},
{id:'vs54',kind:'short',name:'替嫁新娘 第1集',date:'2026-12-22',size:'68 MB',dur:'2:21',src:'',cover:'assets/styles/real-14.jpg'},
{id:'vs55',kind:'short',name:'小镇邮差 第2集',date:'2026-12-22',size:'43 MB',dur:'1:31',src:'',cover:'assets/styles/2d-11.jpg'},
{id:'vs56',kind:'short',name:'雾桥来信 第3集',date:'2026-12-22',size:'61 MB',dur:'2:02',src:'',cover:'assets/styles/2d-20.jpg'},
{id:'vs57',kind:'short',name:'面馆打烊之后',date:'2026-12-22',size:'39 MB',dur:'1:18',src:'',cover:'assets/styles/real-18.jpg'},
{id:'vs58',kind:'3d',name:'客厅机位预演',date:'2026-12-24',size:'8.6 MB',dur:'',src:'',cover:'assets/styles/3d-10.jpg'},
{id:'vs59',kind:'3d',name:'街道追逐走位',date:'2026-12-24',size:'11 MB',dur:'',src:'',cover:'assets/styles/3d-06.jpg'},
{id:'vs60',kind:'3d',name:'宫殿大殿布局',date:'2026-12-24',size:'14 MB',dur:'',src:'',cover:'assets/styles/3d-02.jpg'},
{id:'vs61',kind:'3d',name:'森林小屋场景',date:'2026-12-24',size:'7.9 MB',dur:'',src:'',cover:'assets/styles/3d-01.jpg'},
{id:'vs62',kind:'3d',name:'擂台对决机位',date:'2026-12-24',size:'9.4 MB',dur:'',src:'',cover:'assets/styles/3d-09.jpg'},
{id:'vs63',kind:'3d',name:'咖啡馆双人对话',date:'2026-12-24',size:'6.2 MB',dur:'',src:'',cover:'assets/styles/3d-08.jpg'},
{id:'vs64',kind:'3d',name:'天台夜景预演',date:'2026-12-20',size:'8.1 MB',dur:'',src:'',cover:'assets/styles/3d-07.jpg'},
{id:'vs65',kind:'3d',name:'渡口送别走位',date:'2026-12-20',size:'10 MB',dur:'',src:'',cover:'assets/styles/3d-05.jpg'},
{id:'vs66',kind:'3d',name:'书房内景搭建',date:'2026-12-20',size:'5.7 MB',dur:'',src:'',cover:'assets/styles/3d-03.jpg'},
{id:'vs67',kind:'3d',name:'雪原营地预演',date:'2026-12-20',size:'12 MB',dur:'',src:'',cover:'assets/styles/3d-04.jpg'},
{id:'vs68',kind:'3d',name:'巷战机位测试',date:'2026-12-20',size:'9.8 MB',dur:'',src:'',cover:'assets/styles/2d-24.jpg'},
{id:'vs69',kind:'image',name:'跨年海报-烟花',date:'2026-12-26',size:'4.8 MB',dur:'',src:'',cover:'assets/styles/real-07.jpg'},
{id:'vs70',kind:'image',name:'冬装穿搭图',date:'2026-12-24',size:'3.3 MB',dur:'',src:'',cover:'assets/styles/real-06.jpg'},
{id:'vs71',kind:'image',name:'老街晨光',date:'2026-12-20',size:'4.0 MB',dur:'',src:'',cover:'assets/styles/real-21.jpg'},
{id:'vs72',kind:'image',name:'角色设定-少年侠客',date:'2026-12-20',size:'5.2 MB',dur:'',src:'',cover:'assets/styles/2d-01.jpg'},
{id:'vs73',kind:'video',name:'烟花绽放特写',date:'2026-12-26',size:'19 MB',dur:'0:06',src:'',cover:'assets/styles/2d-15.jpg'},
{id:'vs74',kind:'video',name:'雪地脚印跟拍',date:'2026-12-23',size:'15 MB',dur:'0:11',src:'',cover:'assets/styles/2d-16.jpg'},
{id:'vs75',kind:'video',name:'旋转木马夜景',date:'2026-12-23',size:'21 MB',dur:'0:13',src:'',cover:'assets/styles/2d-12.jpg'},
{id:'vs76',kind:'video',name:'渔船归港',date:'2026-12-19',size:'28 MB',dur:'0:17',src:'',cover:'assets/styles/real-21.jpg'},
{id:'vs77',kind:'video',name:'老茶馆日常',date:'2026-12-19',size:'17 MB',dur:'0:21',src:'',cover:'assets/styles/real-11.jpg'},
{id:'vs78',kind:'video',name:'山顶日出延时',date:'2026-12-19',size:'36 MB',dur:'0:09',src:'',cover:'assets/styles/real-20.jpg'},
{id:'vs79',kind:'audio',name:'跨年倒计时音效',date:'2026-12-25',size:'1.2 MB',dur:'0:15',src:'',cover:'assets/styles/2d-08.jpg'},
{id:'vs80',kind:'audio',name:'雪夜壁炉声',date:'2026-12-21',size:'2.9 MB',dur:'1:40',src:'',cover:'assets/styles/2d-11.jpg'},
{id:'vs81',kind:'short',name:'跨年夜的饺子馆 第1集',date:'2026-12-26',size:'59 MB',dur:'1:56',src:'',cover:'assets/styles/real-07.jpg'},
{id:'vs82',kind:'short',name:'雪乡来客 第2集',date:'2026-12-22',size:'47 MB',dur:'1:39',src:'',cover:'assets/styles/2d-07.jpg'},
{id:'vs83',kind:'3d',name:'跨年舞台走位',date:'2026-12-24',size:'13 MB',dur:'',src:'',cover:'assets/styles/2d-20.jpg'},
{id:'vs84',kind:'3d',name:'雪村夜景预演',date:'2026-12-20',size:'9.1 MB',dur:'',src:'',cover:'assets/styles/2d-16.jpg'}];
const VISUAL_SUBCATS=['图片','视频','音频','短片','3D'];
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
function setAssetTab(t){state.visualSubcat=t==='image'?'图片':'视频';go('visuals');renderVisuals()}
function renderVisuals(){
  const vc=$('#visual-created'),vs=$('#visual-subjects'),vp=$('#visual-published');if(!vc)return;
  vc.style.display=state.visualTab==='created'?'':'none';
  vs.style.display=state.visualTab==='subjects'?'':'none';
  vp.style.display=state.visualTab==='published'?'':'none';
  if(state.visualTab==='subjects')return renderSubjects();
  if(state.visualTab==='published')return renderPublished();
  $('#visual-subcats').innerHTML=VISUAL_SUBCATS.map(c=>`<button class="${state.visualSubcat===c?'primary':''}" onclick="state.visualSubcat='${c}';renderVisuals()">${c}</button>`).join('');
  let list=allVisualItems().filter(a=>KIND_LABEL[a.kind]===state.visualSubcat);
  const groups={};list.forEach(a=>{(groups[a.date]=groups[a.date]||[]).push(a)});
  const bd=$('#batch-delete-btn');if(bd)bd.style.display=state.visualMulti?'':'none';
  const visualCovers=distinctCovers(list,x=>x.src||x.cover||'',x=>'visual-'+x.name+'-'+x.id);const coverByItem=new Map(list.map((a,i)=>[a,visualCovers[i]]));$('#visual-groups').innerHTML=list.length?Object.keys(groups).sort().reverse().map(d=>`<h4>${esc(d)}</h4><div class="grid">${groups[d].map(a=>visualCard(a,coverByItem.get(a))).join('')}</div>`).join(''):emptyStateHtml('assets/styles/2d-11.jpg','暂无资产','生成内容后会自动汇入这里。');
}
function visualCard(a,assignedCover){
  const checked=state.visualChecked.includes(a.id);
  const poster=assignedCover||a.cover||poolCover('visual-'+a.name+'-'+a.id);
  const media=(a.src&&(a.kind==='video'||a.kind==='short'))?`<video class="asset-video" src="${a.src}" poster="${esc(poster)}" controls></video>`:coverHtml(poster,(a.kind==='video'||a.kind==='short')?`<span class="cover-play">${icon('play')}${a.dur?' '+esc(a.dur):''}</span>`:'','','','visual-'+a.kind);
  return `<div class="card">${media}<div class="body"><b>${esc(a.name)}</b><div class="muted">${KIND_LABEL[a.kind]||a.kind} · ${esc(a.size||'—')}${a.dur?' · '+esc(a.dur):''}</div>${state.visualMulti?`<label style="margin:6px 0"><input type="checkbox" ${checked?'checked':''} style="width:auto" onchange="toggleAssetCheck('${a.id}',this.checked)"> 选中</label>`:''}</div></div>`;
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
function assetMore(id){openModal('<h3>更多操作</h3><p class="muted">该资产的更多操作（本地）。</p><button style="color:var(--danger)" onclick="delAsset(\''+id+'\');closeModal();renderVisuals()">删除</button> <button onclick="closeModal()">取消</button>')}
function downloadAsset(id){const a=allVisualItems().find(x=>x.id===id);if(!a)return;if(a.src){const l=document.createElement('a');l.href=a.src;l.download=a.name;l.target='_blank';l.click();return}const blob=new Blob(['Pavo Clone 资产占位\n名称：'+a.name],{type:'text/plain'});const l=document.createElement('a');l.href=URL.createObjectURL(blob);l.download=a.name+'.txt';l.click();URL.revokeObjectURL(l.href)}
function sendAssetToCanvas(id){const a=allVisualItems().find(x=>x.id===id);let p=currentProject()||LS.get('pavo_projects',[])[0];if(!p)p=createProjectObj('未命名项目','画布项目');editingId=p.id;go('editor',p.id);addNode(a&&(a.kind==='video'||a.kind==='short')?'视频':'图片',a?a.name:'资产',undefined,undefined,(a&&a.kind==='image')?a.src:'')}
function visualUpload(e){const f=e.target.files&&e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const assets=LS.get('pavo_assets',[]);assets.unshift({id:'up'+Date.now(),kind:'image',name:f.name,src:r.result,source:'上传'});LS.set('pavo_assets',assets);renderVisuals()};r.readAsDataURL(f)}
// Subjects
const SUBJECT_SEED=[{name:'林黛玉',type:'角色',tag:'角色-古风',count:7},{name:'孙悟空',type:'角色',tag:'角色-神话',count:6},{name:'哪吒',type:'角色',tag:'角色-神话',count:5},{name:'白娘子',type:'角色',tag:'角色-古风',count:4},{name:'花木兰',type:'角色',tag:'角色-古风',count:6},{name:'诸葛亮',type:'角色',tag:'角色-历史',count:5},{name:'李白',type:'角色',tag:'角色-历史',count:4},{name:'嫦娥',type:'角色',tag:'角色-神话',count:3},{name:'江南小镇',type:'场景',tag:'场景-写实',count:5},{name:'竹林深处',type:'场景',tag:'场景-国风',count:4},{name:'古城街道',type:'场景',tag:'场景-古风',count:6},{name:'青花瓷瓶',type:'道具',tag:'道具-器物',count:3},{name:'苏轼',type:'角色',tag:'角色-历史',count:5},{name:'武松',type:'角色',tag:'角色-古典',count:6},{name:'貂蝉',type:'角色',tag:'角色-古典',count:4},{name:'岳飞',type:'角色',tag:'角色-历史',count:5},{name:'杨贵妃',type:'角色',tag:'角色-古风',count:4},{name:'关羽',type:'角色',tag:'角色-历史',count:6},{name:'雪山之巅',type:'场景',tag:'场景-自然',count:4},{name:'海边渔村',type:'场景',tag:'场景-写实',count:5},{name:'老北京胡同',type:'场景',tag:'场景-写实',count:6},{name:'敦煌石窟',type:'场景',tag:'场景-古风',count:5},{name:'西湖断桥',type:'场景',tag:'场景-国风',count:4},{name:'长城烽火台',type:'场景',tag:'场景-历史',count:5},{name:'徽州古村',type:'场景',tag:'场景-古风',count:4},{name:'大漠孤烟',type:'场景',tag:'场景-自然',count:3},{name:'樱花庭院',type:'场景',tag:'场景-日系',count:5},{name:'油纸伞',type:'道具',tag:'道具-器物',count:3},{name:'青铜鼎',type:'道具',tag:'道具-古器',count:2},{name:'玉簪',type:'道具',tag:'道具-首饰',count:4},{name:'折扇',type:'道具',tag:'道具-器物',count:3},{name:'长剑',type:'道具',tag:'道具-兵器',count:5},{name:'古琴',type:'道具',tag:'道具-乐器',count:3},{name:'红灯笼',type:'道具',tag:'道具-器物',count:4},{name:'酒葫芦',type:'道具',tag:'道具-器物',count:2},{name:'狼毫毛笔',type:'道具',tag:'道具-文房',count:3},{name:'罗盘',type:'道具',tag:'道具-器物',count:2},{name:'绣花鞋',type:'道具',tag:'道具-服饰',count:3}];
function allSubjects(){return SUBJECT_SEED.concat(LS.get('pavo_subjects',[]))}
function setSubjectTab(t){state.subjectTab=t;$$('#subject-tabs button').forEach(b=>b.classList.toggle('active',b.dataset.sutab===t));renderSubjects()}
function renderSubjects(){const el=$('#subject-grid');if(!el)return;const all=allSubjects();const subjectCovers=distinctCovers(all,x=>SUBJECT_COVERS[x.name],x=>'subject-'+x.name);const coverByItem=new Map(all.map((s,i)=>[s,subjectCovers[i]]));const list=all.filter(s=>s.type===state.subjectTab);el.innerHTML=list.length?list.map(s=>`<div class="card">${coverHtml(coverByItem.get(s),'','','','subject-'+s.type)}<div class="body"><b>${esc(s.name)}</b><div class="muted">${esc(s.type)} · <span class="badge">${esc(s.tag)}</span>${s.count?` · ${s.count} 张`:''}</div></div></div>`).join(''):emptyStateHtml('assets/styles/2d-16.jpg','暂无该类主体','新建主体后会显示在这里。')}
function openSubjectModal(){openModal(`<h3>新建主体</h3><label>名称</label><input id="subj-name"><label>类型</label><select id="subj-type"><option>角色</option><option>场景</option><option>道具</option></select><label>标签</label><select id="subj-tag"><option>角色-动漫</option><option>角色-漫剧</option><option>角色-3D</option><option>角色-写实</option></select><div class="row" style="margin-top:12px"><button class="primary" onclick="saveSubject()">保存</button><button onclick="closeModal()">取消</button></div>`)}
function saveSubject(){const n=$('#subj-name').value.trim();if(!n)return alert('请填名称');const type=$('#subj-type').value||'角色',tag=$('#subj-tag').value||'角色-动漫';const l=LS.get('pavo_subjects',[]);l.push({name:n,type,tag});LS.set('pavo_subjects',l);closeModal();state.subjectTab=type;$$('#subject-tabs button').forEach(b=>b.classList.toggle('active',b.dataset.sutab===type));renderSubjects();alert('主体已保存（本地）')}
const PUBLISHED_SAMPLES=[
{id:101,title:'冬日市集的灯',author:'我',time:'2026-12-25 20:14',tag:'短片',cat:'已发布',dur:'01:36',prompt:'冬日市集灯火与人流，温暖纪实短片',desc:'冬日市集的灯火人间，AI 纪实短片。',tags:['市集', '治愈'],views:'1.2万',likes:'386',cover:'assets/styles/real-19.jpg'},
{id:102,title:'巷口早餐摊',author:'我',time:'2026-12-24 07:30',tag:'短片',cat:'已发布',dur:'01:47',prompt:'清晨巷口早餐摊的烟火气',desc:'巷口早餐摊开张前的半小时。',tags:['短剧', '市井'],views:'8,431',likes:'274',cover:'assets/styles/real-16.jpg'},
{id:103,title:'雪山来信',author:'我',time:'2026-12-22 21:05',tag:'短片',cat:'已发布',dur:'02:08',prompt:'雪山脚下收到一封远方的信',desc:'雪山来信，悬疑与温情并行。',tags:['悬疑', '风光'],views:'2.3万',likes:'912',cover:'assets/styles/2d-07.jpg'},
{id:104,title:'茶馆打烊后',author:'我',time:'2026-12-21 22:40',tag:'短片',cat:'已发布',dur:'01:58',prompt:'茶馆打烊后老板娘的独白',desc:'打烊后的茶馆，故事才刚开始。',tags:['短剧', '都市'],views:'6,208',likes:'198',cover:'assets/styles/real-11.jpg'},
{id:105,title:'无人机看县城',author:'我',time:'2026-12-20 16:12',tag:'短片',cat:'已发布',dur:'00:52',prompt:'无人机航拍县城全景与河道',desc:'一镜看完一座县城。',tags:['航拍', '县城'],views:'3.7万',likes:'1,204',cover:'assets/styles/2d-14.jpg'},
{id:106,title:'奶奶的收音机',author:'我',time:'2026-12-18 19:26',tag:'短片',cat:'已发布',dur:'01:52',prompt:'旧收音机里传出几十年前的歌',desc:'奶奶和她的收音机。',tags:['亲情', '年代'],views:'1.8万',likes:'640',cover:'assets/styles/real-23.jpg'},
{id:107,title:'雾桥',author:'我',time:'2026-12-16 06:48',tag:'短片',cat:'已发布',dur:'02:02',prompt:'清晨雾桥上擦肩而过的两个人',desc:'雾桥之上，错过与重逢。',tags:['文艺', '短片'],views:'9,764',likes:'331',cover:'assets/styles/2d-11.jpg'},
{id:108,title:'樱花庭院四季',author:'我',time:'2026-12-14 15:33',tag:'短片',cat:'已发布',dur:'01:05',prompt:'同一庭院四季流转延时',desc:'樱花庭院的四季延时。',tags:['延时', '自然'],views:'2.9万',likes:'857',cover:'assets/styles/2d-12.jpg'},
{id:109,title:'夜班便利店',author:'我',time:'2026-12-12 23:58',tag:'短片',cat:'已发布',dur:'01:44',prompt:'深夜便利店里的人生百态',desc:'夜班便利店，收留每个晚归的人。',tags:['短剧', '都市'],views:'1.5万',likes:'502',cover:'assets/styles/real-15.jpg'},
{id:110,title:'山海小妖怪日常',author:'我',time:'2026-12-10 18:20',tag:'短片',cat:'已发布',dur:'02:16',prompt:'山海经小妖怪的现代日常',desc:'小妖怪下山打工记。',tags:['动漫', '喜剧'],views:'4.6万',likes:'1,733',cover:'assets/styles/2d-22.jpg'},
{id:111,title:'渡口送别',author:'我',time:'2026-12-08 17:45',tag:'短片',cat:'已发布',dur:'01:29',prompt:'渡口送别，船开人不散',desc:'渡口一别，各自珍重。',tags:['古风', '短片'],views:'7,315',likes:'246',cover:'assets/styles/2d-21.jpg'},
{id:112,title:'城市跑者·冬',author:'我',time:'2026-12-06 06:30',tag:'短片',cat:'已发布',dur:'01:01',prompt:'冬日清晨城市晨跑跟拍',desc:'跟着跑者穿过冬日的城市。',tags:['运动', '跟拍'],views:'5,902',likes:'187',cover:'assets/styles/real-18.jpg'},
{id:113,title:'深夜食堂一碗面',author:'我',time:'2026-12-04 23:12',tag:'短片',cat:'已发布',dur:'01:18',prompt:'深夜食堂一碗阳春面的治愈',desc:'一碗面，治愈一整夜。',tags:['美食', '治愈'],views:'2.1万',likes:'689',cover:'assets/styles/2d-19.jpg'},
{id:114,title:'长城日出',author:'我',time:'2026-12-02 05:56',tag:'短片',cat:'已发布',dur:'00:47',prompt:'长城烽火台日出航拍',desc:'长城日出，云海翻涌。',tags:['航拍', '风光'],views:'3.2万',likes:'998',cover:'assets/styles/3d-02.jpg'}];
function publishedCard(w,cover,mine){return `<div class="card" style="cursor:pointer" onclick="go('detail',${w.id})">${coverHtml(cover,`<span class="cover-play">${icon('play')}${w.dur?' '+esc(w.dur):''}</span>`)}<div class="body"><b>${esc(w.title)}</b><div class="muted">${mine?'我发布 · ':''}${esc((w.time||'').slice(0,10))}${w.views?' · 播放 '+esc(w.views):''}${w.likes?' · 点赞 '+esc(w.likes):''}</div></div></div>`}
function renderPublished(){const el=$('#published-list');if(!el)return;const ids=LS.get('pavo_published',[]);const mine=WORKS.filter(w=>ids.includes(w.id));const all=mine.concat(PUBLISHED_SAMPLES.filter(w=>!ids.includes(w.id)));const covers=distinctCovers(all,x=>WORK_COVERS[x.id]||x.cover||'',x=>'published-'+x.title+'-'+x.id);el.innerHTML=all.map((w,i)=>publishedCard(w,covers[i],mine.includes(w))).join('')}
// compat alias
function renderAssets(){renderVisuals()}

// ---------- 3D-BOX list + editor ----------
function update3DSend(){const sb=$('#d3-list-send');if(sb)sb.disabled=!($('#d3-prompt')?.value||'').trim()}
function new3DItem(name,prompt){return{id:Date.now()+Math.floor(Math.random()*999),name:name||'未命名3D项目',prompt:prompt||'',model:$('#d3-model')?.value||'DeepSeek V4.1 Flash 1017',ratio:$('#d3-list-ratio')?.value||'16:9',duration:$('#d3-list-duration')?.value||'自动',created:new Date().toLocaleString('zh-CN',{hour12:false}).replace(/\//g,'-'),objects:[],lights:[],cameras:[],keyframes:[],settings:{bg:'#0D1017',ground:'#1A2130',fog:false,grid:true,axis:true,rotate:false},shots:[{scene:'默认场景',camera:'全景固定机位',role:'主角',desc:'开场镜头，交代环境'}]}}
function fill3DExample(t){const ta=$('#d3-prompt');if(ta){ta.value=t;update3DSend()}}
function seed3DIfNeeded(){if(LS.get('pavo_3d_seeded'))return;const l=LS.get('pavo_3d',[]);if(!l.length){const mk=(id,created)=>({id,name:'未命名 3D 项目',prompt:'',model:'DeepSeek V4.1 Flash 1017',ratio:'16:9',duration:'自动',created,objects:[],lights:[],cameras:[],keyframes:[],settings:{bg:'#0D1017',ground:'#1A2130',fog:false,grid:true,axis:true,rotate:false},shots:[{scene:'默认场景',camera:'全景固定机位',role:'主角',desc:'开场镜头，交代环境'}]});LS.set('pavo_3d',[mk(1764759900001,'2026-12-03 14:05'),mk(1764553560002,'2026-11-30 14:46'),mk(1763874840003,'2026-11-22 14:14')])}LS.set('pavo_3d_seeded',1)}
function createNew3DProject(){const item=new3DItem('未命名 3D 项目','');const l=LS.get('pavo_3d',[]);l.unshift(item);LS.set('pavo_3d',l);go('3deditor',item.id)}
function create3DFromPrompt(){const prompt=$('#d3-prompt').value.trim();if(!prompt)return;const item=new3DItem(prompt.slice(0,24),prompt);const l=LS.get('pavo_3d',[]);l.unshift(item);LS.set('pavo_3d',l);render3D();go('3deditor',item.id)}
function create3D(){const item=new3DItem('未命名3D项目','');const l=LS.get('pavo_3d',[]);l.unshift(item);LS.set('pavo_3d',l);render3D();go('3deditor',item.id);return item}
function createNew3DProject(){const item=new3DItem('未命名3D项目','');const l=LS.get('pavo_3d',[]);l.unshift(item);LS.set('pavo_3d',l);state.editing3dId=item.id;go('3deditor',item.id);render3DEditor()}
function render3D(){seed3DIfNeeded();const el=$('#d3-list');if(!el)return;const list=LS.get('pavo_3d',[]);const newCard=`<div class="card" style="cursor:pointer" onclick="createNew3DProject()">${coverHtml(KEY_COVERS.canvas,'<span class="cover-plus">＋</span>')}<div class="body"><b>新建3D-BOX</b><div class="muted">从空白场景开始预演</div></div></div>`;const covers=distinctCovers(list,null,d=>'3d-'+d.name+'-'+d.id,[KEY_COVERS.canvas]);el.innerHTML=newCard+list.map((d,i)=>`<div class="card">${coverHtml(covers[i],'','onclick="go(\'3deditor\','+d.id+')"','cursor:pointer')}<div class="body"><b>${esc(d.name)}</b><div class="muted">${d.created?esc(d.created)+' · ':''}比例 ${esc(d.ratio)} · 时长 ${esc(d.duration)} · ${(d.objects||[]).length} 个物体</div><div class="row" style="margin-top:8px"><button class="primary" onclick="go('3deditor',${d.id})">打开编辑器</button><button onclick="del3D(${d.id})">删除</button></div></div></div>`).join('')}
function del3D(id){LS.set('pavo_3d',LS.get('pavo_3d',[]).filter(x=>x.id!==id));render3D()}
function current3D(){return LS.get('pavo_3d',[]).find(x=>x.id===state.editing3dId)}
function save3DItem(item){LS.set('pavo_3d',LS.get('pavo_3d',[]).map(x=>x.id===item.id?item:x))}
function toggle3DMenu(e){e.stopPropagation();$('#d3-menu').classList.toggle('open')}
function toggle3DAddMenu(e){e.stopPropagation();$('#d3-add-menu').classList.toggle('open')}
function toggleSnap(el){state.snapOn=!state.snapOn;if(el)el.classList.toggle('active',state.snapOn)}
function set3DTab(t){state.d3Tab=t;$$('#d3-tabs button').forEach(b=>b.classList.toggle('active',b.dataset.dtab===t));['scene','camera','role'].forEach(k=>{const el=$('#d3-tab-'+k);if(el)el.style.display=k===t?'':'none'})}
function set3DGalleryTab(t){state.d3GalleryTab=t;const g=$('#d3-gallery-panel'),a=$('#d3-assets-panel');if(g)g.style.display=t==='gallery'?'':'none';if(a)a.style.display=t==='assets'?'':'none';$$('[data-d3gallery]').forEach(b=>b.classList.toggle('active',b.dataset.d3gallery===t))}
function addGalleryToScene(kind){addToScene(kind);const st=$('#d3e-status');if(st)st.textContent='已从图库添加：'+kind}
function addRoleToScene(){const d=current3D();if(!d)return alert('先新建一个 3D 项目');d.objects=d.objects||[];const n=d.objects.filter(o=>o.kind==='role').length;d.objects.push({id:Date.now()+n,kind:'role',label:'角色'+(n+1),x:80+n*36,y:80,pos:{x:(n-1)*1.4,y:0.6,z:0.4},rot:0,scale:1});save3DItem(d);render3DEditor();const st=$('#d3e-status');if(st)st.textContent='已添加角色，可在场景树点选后拖拽调整'}
function render3DEditor(){
  const d=current3D();const title=$('#d3e-title');if(!title)return;
  if(!d){title.textContent='3D 项目（先在列表新建/选择一条）';return}
  title.textContent=d.name;
  renderUser();
  const stage=$('#d3-stage');if(stage)stage.style.background=d.settings?.bg||'#0D1017';
  ensure3DTransforms(d.objects);ensure3DTransforms(d.lights,1.5);ensure3DTransforms(d.cameras,2);
  const tree=$('#d3-tree');if(tree){const items=[...(d.objects||[]).map(o=>({sec:'objects',o})),...(d.lights||[]).map(o=>({sec:'lights',o})),...(d.cameras||[]).map(o=>({sec:'cameras',o}))];tree.innerHTML=items.length?items.map(({sec,o})=>`<div class="row between" style="padding:3px 0;${state.selected3d&&state.selected3d.sec===sec&&state.selected3d.id===o.id?'background:rgba(0,239,179,.16);border-radius:6px':''}"><span style="cursor:pointer" onclick="selectSceneObj('${sec}',${o.id})">${icon(sec==='objects'?'cube':sec==='lights'?'bulb':'video','ic-sm')} ${esc(o.label)}</span><button onclick="delSceneObj('${sec}',${o.id})">删</button></div>`).join(''):'<p class="muted">场景为空</p>'}
  const lights=$('#d3-lights');if(lights)lights.innerHTML=(d.lights||[]).length?d.lights.map(o=>`<div class="muted">${icon('bulb','ic-sm')} ${esc(o.label)}</div>`).join(''):'<p class="muted">暂无光源</p>';
  const cams=$('#d3-cameras');if(cams)cams.innerHTML=(d.cameras||[]).length?d.cameras.map(o=>`<div class="muted">${icon('video','ic-sm')} ${esc(o.label)}</div>`).join(''):'<p class="muted">暂无机位</p>';const roles=$('#d3-roles');if(roles){const rl=(d.objects||[]).filter(o=>o.kind==='role');roles.innerHTML=rl.length?rl.map(o=>`<div class="row between"><span>${icon('user','ic-sm')} ${esc(o.label)}</span><button onclick="selectSceneObj('objects',${o.id})">选中</button></div>`).join(''):'<p class="muted">暂无角色。点下方按钮添加角色到场景。</p>'}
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
function draw3DFace(ctx,pts,fill,alpha){if(pts.length<3)return;ctx.globalAlpha=alpha;ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i].x,pts[i].y);ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle='rgba(0,239,179,.75)';ctx.stroke();ctx.globalAlpha=1}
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
    if(it.sec==='lights'){ctx.fillStyle='#F5D98A';ctx.beginPath();ctx.arc(cx,cy,6,0,7);ctx.fill();if(sel){ctx.strokeStyle='#00EFB3';ctx.beginPath();ctx.arc(cx,cy,10,0,7);ctx.stroke()}}
    else if(it.sec==='cameras'){ctx.fillStyle='#A9C6F5';ctx.beginPath();ctx.moveTo(cx,cy-9);ctx.lineTo(cx+11,cy+8);ctx.lineTo(cx-11,cy+8);ctx.closePath();ctx.fill();if(sel){ctx.strokeStyle='#00EFB3';ctx.stroke()}}
    else if(it.label.startsWith('球体')||it.kind==='球体'){const grd=ctx.createRadialGradient?ctx.createRadialGradient(cx-r*0.3,cy-r*0.3,r*0.1,cx,cy,r):null;ctx.fillStyle=grd||'#7FB2E5';if(grd){grd.addColorStop(0,'#C7D7FA');grd.addColorStop(1,'#3D5A99')}ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();if(sel){ctx.strokeStyle='#00EFB3';ctx.lineWidth=2;ctx.stroke();ctx.lineWidth=1}}
    else if(it.label.startsWith('棱锥')||it.kind==='棱锥'){const d2=current3D();const o=(d2.objects||[]).find(x=>x.id===it.id);const sc=(o?.scale||1);const base=[[-0.6,0,-0.6],[0.6,0,-0.6],[0.6,0,0.6],[-0.6,0,0.6]].map(c=>{const wx=(o?.pos.x||0)+c[0]*sc,wz=(o?.pos.z||0)+c[2]*sc;return project3D(wx,0,wz,W,H)});const apex=project3D(o?.pos.x||0,(o?.pos.y||0)+1.1*sc,o?.pos.z||0,W,H);draw3DFace(ctx,[base[0],base[1],apex],'#5B4BC4',it.alpha);draw3DFace(ctx,[base[1],base[2],apex],'#7A5AE0',it.alpha);draw3DFace(ctx,[base[2],base[3],apex],'#4A3A9E',it.alpha);draw3DFace(ctx,[base[3],base[0],apex],'#8B76E8',it.alpha)}
    else{ // box / glb: projected cube
      const d2=current3D();const o=(d2?.objects||[]).find(x=>x.id===it.id);const sc=(o?.scale||1)*0.55,px=o?.pos.x||0,py=o?.pos.y||0,pz=o?.pos.z||0,rot=o?.rot||0,cr=Math.cos(rot),sr=Math.sin(rot);
      const verts=[];for(const [vx,vy,vz] of [[-1,0,-1],[1,0,-1],[1,0,1],[-1,0,1],[-1,1.1,-1],[1,1.1,-1],[1,1.1,1],[-1,1.1,1]]){const lx=vx*sc,lz=vz*sc;verts.push(project3D(px+lx*cr-lz*sr,py+vy*sc,pz+lx*sr+lz*cr,W,H))}
      draw3DFace(ctx,[verts[4],verts[5],verts[6],verts[7]],'#3E4C63',it.alpha);draw3DFace(ctx,[verts[1],verts[2],verts[6],verts[5]],'#2F4A73',it.alpha);draw3DFace(ctx,[verts[0],verts[1],verts[5],verts[4]],'#1F7A6D',it.alpha);
      if(sel){ctx.strokeStyle='#00EFB3';ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,r+6,0,7);ctx.stroke();ctx.lineWidth=1}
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
function advance3DTime(dt){state.d3Time=Math.min(d3DurationSec(),state.d3Time+dt);const d=current3D();if(d&&(d.settings?.rotate||(d.keyframes||[]).length)){state.d3Angle+=dt*0.3;if(state.selected3d){const sel=(d[state.selected3d.sec]||[]).find(x=>x.id===state.selected3d.id);if(sel&&state.selected3d.sec==='objects'){sel.rot=(sel.rot||0)+dt*0.15;save3DItem(d)}}}if(state.d3Time>=d3DurationSec()){state.d3Playing=false;const b=$('#d3-play-btn');if(b){b.textContent='播放';b.innerHTML=icon('play','ic-sm')+' 播放'}}update3DTimeLabel();renderKeyframes();render3DScene()}
let d3Timer=null;
function toggle3DPlay(){state.d3Playing=!state.d3Playing;const b=$('#d3-play-btn'),t=$('#d3-play-top');if(b){b.textContent=state.d3Playing?'暂停':'播放';b.innerHTML=icon(state.d3Playing?'pause':'play','ic-sm')+' '+b.textContent}if(t)t.textContent=state.d3Playing?'暂停':'播放';clearInterval(d3Timer);if(state.d3Playing){d3Timer=setInterval(()=>advance3DTime(0.5),500)}}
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
// V22.9: canonical in-memory playlet store. Before this, playlets() and
// templatePlaylet() re-parsed localStorage on EVERY call, so a
// generation's mutations lived on a throwaway parse and reached the next
// render only if persistPlaylet's LS.set succeeded — and LS.set swallows
// quota errors, unchecked by every caller. The V22.8 live test proved
// the hole: the executing page's stamp read V22.8, a portrait + a
// three-view were regenerated in that session, yet the caption under the
// sheet still showed the pre-V22.7 stored note (old format, no reason
// clause) and the sheet was still the old strip — the write had failed
// silently (the stored JSON, grown by unguarded data-URI strips/sheets,
// no longer fit the origin quota) and renderPlayletReview() re-parsed
// the stale stored object. Now the parsed value is memoized against the
// raw stored string: renders and generations share ONE object; a failed
// write marks the memo dirty so the session keeps serving the new object
// (and persistPlaylet REPORTS the failure — see the tv diag line), while
// an external change to the stored string still re-parses.
let _playletsMemo=null;
function playlets(){
let raw=null;try{raw=localStorage.getItem('pavo_playlets')}catch(e){}
if(_playletsMemo&&((_playletsMemo.dirty&&!(raw===null&&_playletsMemo.raw!==null))||_playletsMemo.raw===raw))return _playletsMemo.obj;
const l=LS.get('pavo_playlets',[]);
_playletsMemo={raw,obj:l,dirty:false};
return l;
}
function savePlaylets(l){
const ok=LS.set('pavo_playlets',l);
let raw=null;try{raw=localStorage.getItem('pavo_playlets')}catch(e){}
_playletsMemo={raw,obj:l,dirty:!ok};
// V22.10: a failed write (quota) schedules a compaction pass — the
// stored data shrinks in place and later persists land again.
if(!ok)schedulePlayletCompaction();
return ok;
}
function customStyles(){return LS.get('pavo_playlet_styles',[])}
function fmtDateTime(d){const p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())}
function makeSeg(k){return{name:'片段'+k,duration:3+k*2,prompt:'',status:'未生成',kf:'未生成',video:'未生成',src:'',videoUrl:'',kfNote:'',videoNote:'',log:[],kfHist:[],videoHist:[],kfSel:-1,videoSel:-1}}
function makeShot(i,refs){return{name:SHOT_NAMES[i%SHOT_NAMES.length],prompt:SHOT_PROMPTS[i%SHOT_PROMPTS.length],refs:(refs||[]).slice(),segments:[makeSeg(1),makeSeg(2)]}}
function makeEpisode(n,title,refs){const count=3+((n*7)%3);const shots=[];for(let i=0;i<count;i++)shots.push(makeShot(i,refs));return{n,title:title||('第'+n+'集'),status:'已完成',final:false,shots}}
// ----- playlet asset model v2: every asset carries looks[] （形象）, each look has its own desc （生成提示词） + src -----
let playletAssetSeq=0;
function newPlayletAssetId(){return 'pa'+Date.now().toString(36)+(playletAssetSeq++)+Math.random().toString(36).slice(2,5)}
function assetStyleOf(p){return (p&&(p.assetStyle||p.style))||'现代都市写实风'}
// ----- style-driven generation wiring (V22) -----
// The 风格库 selection is stored on the project (p.style; p.assetStyle
// overrides it for assets). Before V22 it reached generation only
// indirectly — baked into auto-composed asset 描述 at extraction time —
// and never reached keyframe/video prompts at all; the asset-detail
// 风格 select was display-only. Now every SENT prompt carries the style
// directive, appended at send time only (stored text is never mutated,
// and a prompt that already names the style is sent unchanged).
// Built-in (and any named) style -> ，整体视觉风格：{name}; a saved
// 自定义风格 -> the user's own text appended verbatim.
const STYLE_LIB_FLAT=STYLE_LIB['2D'].concat(STYLE_LIB['3D'],STYLE_LIB['真人']);
function projectStyleText(p){return String((p&&(p.assetStyle||p.style))||'').trim()}
function styleDirective(p){
  const s=projectStyleText(p);if(!s)return '';
  if(customStyles().includes(s))return '，'+s;
  return '，整体视觉风格：'+s;
}
function withStyle(prompt,p){
  const s=projectStyleText(p);if(!s)return prompt;
  const t=String(prompt||'');if(t.includes(s))return t;
  return t+styleDirective(p);
}
function demoStyleSuffix(p){const s=projectStyleText(p);return s?'；已选风格「'+s+'」（演示模式未真正发送）':''}
function styleThumb(name){
  for(const cat of Object.keys(STYLE_LIB)){const i=STYLE_LIB[cat].indexOf(name);if(i>=0)return 'assets/styles/'+({'2D':'2d','3D':'3d','真人':'real'}[cat])+'-'+String(i+1).padStart(2,'0')+'.jpg'}
  return '';
}
function makePlayletLook(name,desc,grad){return{name:name||'基础形象',desc:desc||'',src:'',grad:grad||1,threeViewSrc:'',tvStripSrc:'',tvGrad:0,tvNote:'',tvTime:'',tvFallback:false,portraitB64:false,portraitStore:'',portraitDiag:null,tvDiag:null}}
function assetLooks(a){
  if(!a)return[];
  if(!Array.isArray(a.looks)||!a.looks.length)a.looks=[makePlayletLook('基础形象',a.desc||'',a.grad||1)];
  a.looks.forEach(l=>{if(l.desc===undefined)l.desc='';if(l.src===undefined)l.src='';if(!l.grad)l.grad=a.grad||1;if(l.threeViewSrc===undefined)l.threeViewSrc='';if(l.tvStripSrc===undefined)l.tvStripSrc='';if(l.tvGrad===undefined)l.tvGrad=0;if(l.tvNote===undefined)l.tvNote='';if(l.tvTime===undefined)l.tvTime='';if(l.tvFallback===undefined)l.tvFallback=false;if(l.portraitB64===undefined)l.portraitB64=false});
  if(a.src&&!a.looks.some(l=>l.src))a.looks[0].src=a.src;
  a.gen=a.looks.length;
  const w=a.looks.find(l=>l.src);
  a.src=w?w.src:'';
  return a.looks;
}
function assetMainSrc(a){if(!a)return'';const ls=assetLooks(a);const w=ls.find(l=>l.src);return w?w.src:''}
function normalizePlayletAssets(p){if(!p||!p.assets)return p;['characters','scenes','props'].forEach(k=>{(p.assets[k]||[]).forEach(a=>assetLooks(a))});return p}
// ----- 生成提示词 templates (same shapes the original writes into asset 描述） -----
function stripTrail(s){return String(s||'').trim().replace(/[。；;]+$/,'')}
// V20: Agnes renders Chinese idioms literally — 豹头环眼 comes back as an
// actual leopard head. Expand the worst animal/body-part idioms into concrete
// features before composing. This runs ONLY on composed text (inside
// composeCharPrompt): verbatim original prompts are stored directly and
// never pass through here, so they stay byte-identical.
const IDIOM_EXPANSIONS=[['豹头环眼','头颅宽大、双目圆睁、满脸络腮胡须'],['丹凤眼','细长上挑的眼睛'],['卧蚕眉','粗浓平直的眉毛'],['虎背熊腰','肩背宽厚、腰身粗壮']];
function expandIdioms(s){let out=String(s||'');IDIOM_EXPANSIONS.forEach(([k,v])=>{out=out.split(k).join(v)});return out}
function composeCharPrompt(name,desc,style){
  // V15: a character's BASE description is a plain single-portrait description
  // (like the original's own base descs, e.g. 刘备） — appearance/outfit/
  // temperament on a pure white background, 9:16. It must NOT carry three-view
  // wording: the base image generated from it is the single front portrait,
  // and the three-view sheet has its own dedicated prompt (threeViewPrompt).
  let d=stripTrail(expandIdioms(desc))||'形象鲜明，服装贴合剧情设定';
  if(d.startsWith(name))d=d.slice(name.length).replace(/^[，,：:、\s]+/,'');
  return name+'，'+d+'。背景为纯白色背景，无阴影，单人正面全身站立，全身完整入镜，比例9:16。画面风格为'+(style||'现代都市写实风')+'。';
}
function composeScenePrompt(name,ctx,style){
  const d=stripTrail(ctx)||('一处「'+name+'」场景，环境布置贴合剧情氛围，陈设真实自然，光线柔和');
  return d+'。画面风格为'+(style||'现代都市写实风')+'，色彩温暖，细节丰富，光影柔和。';
}
// V22.11: the ctx fed into a prop description comes from script sentences
// / LLM output / seed text and routinely drags scene placement and people
// along ("停在草庐门前", "由南宫英雄牵着出场", "开来的座驾"). Those whole
// clauses are dropped at composition time so a NEWLY composed prop
// description is object-only in its BODY too, not just in its headline —
// the same class of fix V15 applied to character descriptions. Only whole
// clauses matching person/scene markers are dropped; the prop subject
// itself (which may be an animal or a vehicle) is never a marker.
const PROP_CTX_DROP=/牵着|牵一|骑着|骑上|驾驶|开着|开来|驶入|停在|停放|出场|门前|雪地|环境|场景|座驾|拜访|反差|手中|手里|身旁|旁边站着|站着一位|站着一个/;
function sanitizePropCtx(ctx){
  const parts=String(ctx||'').split(/[，,；;。]/).map(s=>s.trim()).filter(Boolean);
  const kept=parts.filter(s=>!PROP_CTX_DROP.test(s));
  return kept.join('，');
}
function composePropPrompt(name,ctx){
  const d=stripTrail(sanitizePropCtx(ctx))||('道具「'+name+'」，完整呈现其材质、颜色与结构细节');
  return '独立道具产品摄影，纯白色背景，无人物、无环境。'+d+'。完整展示道具本体，不裁切，不单独展示局部组件。采用干净清晰的产品摄影方式，准确表现材质、纹理、颜色、结构、功能和细节。';
}
function makeAssetV2(kind,name,desc,style,gradSeed){
  const d=kind==='characters'?composeCharPrompt(name,desc,style):kind==='scenes'?composeScenePrompt(name,desc,style):composePropPrompt(name,desc);
  return{id:newPlayletAssetId(),name,grad:gradSeed||1,src:'',gen:1,looks:[makePlayletLook('基础形象',d,gradSeed||1)]};
}
// ----- real-name extraction from the user's own script (never 主角/配角 placeholders) -----
const PROP_LEXICON=['手机','书包','电脑','钢笔','纸条','行李箱','书本','校服','请帖','面条','调料','钥匙','信封','照片','雨伞','水杯','茶杯','酒杯','项链','戒指','手表','相机','吉他','画笔','药瓶','合同','银行卡','身份证','车票','花束','蛋糕','宝剑','扇子','镜子','梳子','灯笼','玉佩','令牌','地图','日记本','录音笔','耳机','眼镜','围巾','手套','帽子','背包','钱包','手电筒','蜡烛','古琴','毛笔','砚台','账本','算盘','银子','铜钱','文件夹'];
const SCENE_LEXICON=['云海一中教室','学校门口文具店','文具店','奶茶店','教室','学校走廊','天台','宿舍','食堂','图书馆','校园','面馆','后院','街道','客栈','美食节现场','办公室','会议室','医院','病房','客厅','卧室','厨房','公园','车站','机场','酒吧','咖啡馆','厕所','朝堂','皇宫','山庄','竹林','河边','湖边','海边','山洞','寺庙','书房','庭院','集市','码头','电梯','地铁站','火车站','操场','教学楼','基地'];
const PERSON_DESCRIPTORS=['现代青年','白衣少女','黑衣男子','红衣女子','少年','少女','青年','姑娘','书生','侠客','女子','男子','老人','僧人','将军','商人','农夫','母亲','父亲','孩童'];
const SPEAKER_STOP=new Set(['画面','台词','旁白','镜头','音效','音乐','背景音乐','字幕','场景','地点','时间','人物','角色','内心独白','独白','提示','注意','标题','简介','大纲','概要','世界观','故事类型','目标受众','风格','主题','背景设定','创作视角','剧集名','剧集','语气','旁白字幕','环境','动作','表情','心理','画外音','同期声']);
function extractCoreChars(text){
  const t=String(text||'');
  const m=t.match(/(?:核心角色|主要人物|人物介绍|角色介绍|人物小传|角色小传)[：:\n]/);
  if(!m)return[];
  let sec=t.slice(m.index+m[0].length);
  const cut=sec.search(/\n\s*(?:世界观|剧情概要|故事梗概|剧本内容|分集|第[一二三四五六七八九十\d]+集|场景设定|道具)/);
  if(cut>0)sec=sec.slice(0,cut);
  const out=[];const seen=new Set();
  const re=/(?:^|\n)\s*(?:\d+\s*[.、．]\s*)?([一-龥·]{2,6})(?:（(主角)）|\((主角)\))?[：:]([^\n]{2,200})/g;let mm;
  while((mm=re.exec(sec))!==null){const name=mm[1].trim();if(seen.has(name)||SPEAKER_STOP.has(name))continue;seen.add(name);out.push({name,desc:mm[4].trim(),lead:!!(mm[2]||mm[3])})}
  return out.slice(0,10);
}
function extractSpeakers(text){
  const counts=new Map();
  String(text||'').split(/\r?\n/).forEach(raw=>{
    let line=raw.trim().replace(/^△\s*/,'').replace(/^(?:画面|台词)[：:]\s*/,'');
    const m=line.match(/^([一-龥A-Za-z0-9·]{2,6})(?:（[^）]*）|\([^)]*\))?\s*[：:]/);
    if(!m)return;const name=m[1];
    if(SPEAKER_STOP.has(name)||/^第[一二三四五六七八九十\d]+[集幕场]$/.test(name)||/^[一二三四五六七八九十\d]+$/.test(name))return;
    counts.set(name,(counts.get(name)||0)+1);
  });
  return[...counts.entries()].sort((a,b)=>b[1]-a[1]).map(e=>e[0]);
}
function sentenceWith(text,name){
  const parts=String(text||'').split(/[。！？\n]/).map(s=>s.trim());
  const hit=parts.find(s=>s.includes(name)&&s.length>=6);
  return hit?hit.slice(0,120):'';
}
function lexiconHits(text,lexicon,cap){
  const t=String(text||'');
  const hits=lexicon.map(w=>({w,c:t.split(w).length-1})).filter(x=>x.c>0).sort((a,b)=>(b.c-a.c)||(b.w.length-a.w.length));
  const kept=[];
  for(const h of hits){if(kept.some(k=>k.includes(h.w)))continue;kept.push(h.w);if(kept.length>=cap)break}
  return kept;
}
function explicitScenes(text){
  const out=[];const re=/(?:场景|地点)[：:]\s*([^\n，,。；;、]{2,12})/g;let m;const t=String(text||'');
  while((m=re.exec(t))!==null){const v=m[1].trim();if(v&&!out.includes(v))out.push(v)}
  return out;
}
function derivePlayletAssets(text,llmAssets,style){
  const t=String(text||'');const st=style||'现代都市写实风';let gi=0;const grad=()=>1+(gi++%8);
  if(llmAssets&&(Array.isArray(llmAssets.characters)||Array.isArray(llmAssets.scenes)||Array.isArray(llmAssets.props))){
    const build=(kind,list)=>(list||[]).filter(x=>x&&(typeof x==='string'?x.trim():(x.name||'').trim())).slice(0,10).map((x,xi)=>{
      const name=String(typeof x==='string'?x:x.name).trim();const raw=typeof x==='string'?'':(x.desc||x.description||'');
      const a=makeAssetV2(kind,name,raw,st,grad());
      // V15: a raw LLM desc is kept as-is only when it is substantial — except
      // character descs carrying three-view wording, which would make the base
      // portrait come out as a sheet; those fall back to the composed portrait.
      // V22.11: an LLM prop desc carrying person/scene markers is likewise
      // rejected — the composed (ctx-sanitized) prop description stays, so
      // a newly extracted prop description is object-only end to end.
      if(raw&&(raw.length>60||raw.includes('三视图')||raw.includes('独立道具产品摄影'))&&!(kind==='characters'&&raw.includes('三视图'))&&!(kind==='props'&&PROP_CTX_DROP.test(raw)))a.looks[0].desc=raw;
      if(kind==='characters'&&xi<3)a.lead=true;
      return a;
    });
    const assets={characters:build('characters',llmAssets.characters),scenes:build('scenes',llmAssets.scenes),props:build('props',llmAssets.props)};
    if(assets.characters.length||assets.scenes.length||assets.props.length)return assets;
  }
  const core=extractCoreChars(t);
  const charDescs=new Map(core.map(c=>[c.name,c.desc]));
  const markedLead=new Set(core.filter(c=>c.lead).map(c=>c.name));
  let charNames=[...new Set(core.map(c=>c.name).concat(extractSpeakers(t)))].slice(0,8);
  if(!charNames.length){const hits=PERSON_DESCRIPTORS.filter(d=>t.includes(d));charNames=hits.filter(d=>!hits.some(o=>o!==d&&o.includes(d))).slice(0,3)}
  const characters=charNames.map((name,i)=>{const a=makeAssetV2('characters',name,charDescs.get(name)||sentenceWith(t,name),st,grad());if(markedLead.size?markedLead.has(name):i<3)a.lead=true;return a});
  const sceneNames=[...new Set(explicitScenes(t).concat(lexiconHits(t,SCENE_LEXICON,6)))].slice(0,6);
  const scenes=sceneNames.map(name=>makeAssetV2('scenes',name,sentenceWith(t,name),st,grad()));
  const props=lexiconHits(t,PROP_LEXICON,6).map(name=>makeAssetV2('props',name,sentenceWith(t,name),st,grad()));
  return{characters,scenes,props};
}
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
    const r=await callReal('llm','请根据下面的短剧剧本/创意，只输出 JSON（不要多余文字）：{"title":"剧名","genre":"故事类型","audience":"目标受众","summary":"剧情概要","episodes":[{"title":"分集标题"}],"assets":{"characters":[{"name":"角色真实姓名（取自剧本，禁止用主角/配角）","desc":"外貌与服装描述（单人正面全身形象，纯白背景；只写本人外貌服装气质，禁止三视图/多视角表述）"}],"scenes":[{"name":"场景真实名称（取自剧本）","desc":"环境描述"}],"props":[{"name":"道具真实名称（取自剧本）","desc":"道具本体描述（只写道具本身的材质、颜色、结构与细节；禁止出现人物、骑手、驾驶者，禁止场景与环境描写）"}]}}\n内容：\n'+String(text||'').slice(0,4000),{});
    const m=String(r.text||'').match(/\{[\s\S]*\}/);if(!m)return null;
    const j=JSON.parse(m[0]);return (j&&typeof j==='object')?j:null;
  }catch(e){return null}
}
async function buildPlayletProject(opts){
  const sourceText=opts.scriptText||opts.ideaText||'';
  const llmData=await parsePlayletWithLLM(sourceText);
  if(opts.wantLLM&&isConfigured('llm')&&!llmData)alert('真实 API 解析未返回可用结果，已回退本地演示解析（项目照常创建）。');
  const assets=derivePlayletAssets(sourceText,llmData?llmData.assets:null,opts.style||'');
  const refs=[assets.characters[0]?.name,assets.scenes[0]?.name].filter(Boolean);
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
  card.innerHTML=`<div class="panel" style="margin:0"><div class="row between"><b>${icon('doc','ic-sm')} ${esc(s.title)}</b><button onclick="removePlayletScript()">${icon('x','ic-sm')} 移除</button></div><div class="muted">${isPaste?'已粘贴文本':('文件：'+esc(s.name||''))} · ${s.content?s.content.length+' 字':'正文未解析'}</div><p class="muted pl-paste-preview" style="margin:8px 0 0">${preview}</p></div>`;
  if(btn){btn.disabled=false;btn.textContent='剧本解析'}
}
function renderPlayletStyleBtns(){const label=state.playletStyle||'风格库 ▾';['pl-style-btn','pl-style-btn2'].forEach(id=>{const b=$('#'+id);if(b)b.textContent=label})}
// ----- style library modal -----
function openStyleLibrary(){state.playletStyleTab='全部';renderStyleLibrary()}
function setStyleTab(t){state.playletStyleTab=t;renderStyleLibrary()}
let stylePickList=[];
function styleCardHtml(name,i){const thumb=styleThumb(name);return `<div class="pl-style" onclick="pickStyleByIdx(${i})"><div class="cover g${(i%8)+1}" style="height:64px;border-radius:10px">${thumb?`<img src="${thumb}" alt="" loading="lazy" onerror="this.style.display='none'">`:''}</div><div style="font-size:12px;margin-top:4px">${esc(name)}</div></div>`}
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
  openModal(`<h3>风格库 <button style="float:right" title="关闭" onclick="closeModal()">${icon('x','ic-sm')}</button></h3><div class="tabs" style="justify-content:flex-start">${['全部','2D','3D','真人','自定义风格'].map(t=>`<button class="${tab===t?'active':''}" onclick="setStyleTab('${t}')">${t}</button>`).join('')}</div>${body}`);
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
// ----- featured samples （精选项目）: data captured verbatim from the original site -----
// Bumping PLAYLET_SEED_VERSION refreshes the built-in samples in existing browsers
// (they live under pavo_playlet_samples); user projects in pavo_playlets are never touched.
const PLAYLET_SEED_VERSION=4;
function sampleShot(name,text,refs){const sh=makeShot(0,refs);sh.name=name;sh.prompt=text;return sh}
function sampleEpisode(n,title,acts,stats,refs){return{n,title,status:'已完成',final:false,shots:acts.map(a=>sampleShot(a[0],a[1],refs)),stats}}
// V12: sample assets carry looks[] with real 生成提示词 （描述）. spec.prompt = verbatim prompt;
// otherwise spec.desc / look.desc is composed through the shared templates for the project's style.
function sampleAssetList(pid,kind,specs,style){
  return specs.map((sp,i)=>{
    const base=(kind==='scenes'?3:kind==='props'?5:0);
    const looks=(sp.looks||[{name:'基础形象',desc:sp.desc||'',prompt:sp.prompt}]).map((l,li)=>{
      let desc=l.prompt||'';
      if(!desc){const raw=l.desc||sp.desc||'';desc=kind==='characters'?composeCharPrompt(sp.name,raw,style):kind==='scenes'?composeScenePrompt(sp.name,raw,style):composePropPrompt(sp.name,raw)}
      return{name:l.name||'基础形象',desc,src:'',grad:((i+li+base)%8)+1};
    });
    const a={id:'ps'+pid+'-'+kind+'-'+i,name:sp.name,grad:looks[0].grad,src:'',gen:looks.length,looks};
    if(kind==='characters'&&(sp.lead===true||(sp.lead!==false&&i<3)))a.lead=true;
    return a;
  });
}
function sampleProjectShell(o){o.source='sample';o.scriptText='';o.ideaText='';o.autoSync=true;o.step=1;o.unlocked=1;o.sample=true;return o}
function sampleProject1(){
  const chars=['林小夏','林默','李晓雅','文具店姐姐','女生混混'];
  const scenes=['云海一中教室','废弃男厕所','学校门口文具店','文具店后方基地','奶茶店','厕所'];
  const props=['折起来的纸条','李晓雅的限量版钢笔'];
  const refs=[chars[0],scenes[0]];
  const STY='90年代写实电影风格';
  const charSpecs=[
    {name:'林小夏',prompt:'以三视图与角色设定图的形式呈现林小夏的形象。林小夏，17岁女高中生，齐肩黑色直发，侧分刘海，眉眼温柔，面部线条柔和，肤色白皙。身着云海一中校服，白衬衫搭配深蓝色百褶裙，校服合身清爽，黑色皮鞋，整体形象阳光清爽，气质柔和坚定。背景为纯白色背景（色号 #f），角色全身形象展示，面部特写、正面、侧面、背面四个视角，构图完整，比例协调，画面清晰，细节丰富。画面风格为90年代写实电影风格。'},
    {name:'林默',looks:[
      {name:'基础形象',prompt:'以三视图与角色设定图的形式呈现林默的形象。林默，17岁男高中生，黑色短发，眉眼清秀，面容温和，眼神中带着一丝疏离，肤色偏白。身着云海一中校服，蓝白相间运动服，运动鞋，整体形象清爽干净，气质温和内敛。背景为纯白色背景（色号 #f），角色全身形象展示，面部特写、正面、侧面、背面四个视角，构图完整，比例协调，画面清晰，细节丰富。画面风格为90年代写实电影风格。'},
      {name:'战斗装束',prompt:'以三视图与角色设定图的形式呈现林默战斗装束的形象。林默，17岁男高中生，黑色短发，眉眼清秀，面容温和，眼神中带着一丝疏离，肤色偏白。身着白色背心、牛仔短裤和运动鞋，整体形象清爽干净，气质温和内敛。背景为纯白色背景（色号 #f），角色全身形象展示，面部特写、正面、侧面、背面四个视角，构图完整，比例协调，画面清晰，细节丰富。画面风格为90年代写实电影风格。'}
    ]},
    {name:'李晓雅',desc:'16岁，班级公认的富家千金，表面亲切友善，内心傲慢冷漠，善于利用他人的秘密进行操控，是校园霸凌的始作俑者'},
    {name:'文具店姐姐',desc:'二十多岁的年轻女性，学校门口文具店的店员，面容亲切温和，长发束起，身着日常休闲装，气质温暖可靠，曾在林小夏绝望时递给她一张写有神秘电话号码的纸条'},
    {name:'女生混混',desc:'十几岁的高中女生，神情倨傲，妆容略浓，身着云海一中校服却穿得松垮随意，气质张扬，是跟在李晓雅身边的女生'}
  ];
  const sceneSpecs=[
    {name:'云海一中教室',prompt:'一间90年代中国县城中学的教室，阳光明媚的下午，教室宽敞明亮，木质课桌椅整齐排列，黑板上写着板书，窗台上摆放着绿植，窗外是操场和教学楼。教室里弥漫着阳光和尘埃的气息，空气中弥漫着淡淡的粉笔灰味道。教室的墙壁是米白色的，地面是水泥地面，教室的角落里堆放着扫帚和簸箕。教室的氛围温馨而怀旧，充满了90年代的青春气息。画面风格为90年代写实电影风格，色彩温暖，细节丰富，光影柔和。'},
    {name:'废弃男厕所',desc:'一间废弃的男厕所，墙面斑驳，瓷砖破损，水渍与灰尘遍布，光线阴暗压抑，弥漫着潮湿的气息'},
    {name:'学校门口文具店',desc:'学校门口的一家小文具店，货架上摆满练习本、钢笔和文具，柜台后是温暖的灯光，充满90年代县城的生活气息'},
    {name:'文具店后方基地',desc:'文具店后方的一间隐蔽小屋，被改造成神秘组织「裁决组」的秘密基地，桌上摊着收集来的证据与资料，墙上贴着照片和线索'},
    {name:'奶茶店',desc:'一家90年代县城街边的奶茶店，店面小巧温馨，塑料桌椅与玻璃柜台，墙上贴着手写菜单'},
    {name:'厕所',desc:'学校教学楼里的厕所，白色瓷砖墙面，洗手池与隔间整齐排列，日光灯光线偏冷'}
  ];
  const propSpecs=[
    {name:'折起来的纸条',prompt:'独立道具产品摄影，纯白色背景（色号 #f），无人物、无环境。折起来的纸条，以略微偏侧的俯视角度完整呈现，主体居中，占据画面主要区域，完整轮廓与所有主要组成部分清晰可见，画面四周保留充足空间。道具整体为一张反复折叠成四分之一大小的浅米黄色便签纸，尺寸约有名片大小，包括清晰的折痕、微微起翘的纸张边缘以及手写文字区域。上面写着"学生求助电话——932258"。纸张主体采用微粗糙的道林纸制作，表面纹理自然，呈现无光泽的纸张质感；上面写有钢笔字迹。整体以米黄色为主，搭配墨蓝色钢笔手写墨迹，字迹略有洇墨现象，呈现出温润、日常的手写体质感。道具表面具有轻微的使用摩擦和折痕压印状态，具体表现为角部轻微磨损起毛、边缘有指纹压过的浅淡折痕。完整展示道具本体，不裁切，不单独展示局部组件。采用干净清晰的产品摄影方式，准确表现材质、纹理、颜色、结构、功能和细节。'},
    {name:'李晓雅的限量版钢笔',desc:'李晓雅的限量版钢笔，笔身为深色烤漆配金色笔夹与笔尖，做工精致，带有奢华质感，是李晓雅用来向林小夏勒索的借口之物'}
  ];
  return sampleProjectShell({id:-1,title:'裁决少女',style:'悬疑剧情',assetStyle:STY,ratio:'9:16',grad:2,created:'2026-11-30 11:24',totalShots:11,
    outline:{genre:'校园霸凌',audience:'青少年、家长、教育工作者、年轻女性观众',styleText:'悬疑剧情、都市现实、悬疑、复仇、校园霸凌、剧情反转、成长',styleTags:['校园霸凌','悬疑剧情','都市现实'],tone:'深刻、感人、引人深思',narration:'无',subtitles:'无',theme:'校园霸凌、复仇、成长',perspective:'以暴制暴、逆袭成长',setting:'现代都市高中',
    summary:'高一开学初，性格内向、自卑敏感的女孩林小夏渴望融入集体，因而在班级公认的富家千金李晓雅主动示好时毫无防备，对其推心置腹，倾诉了自己的家庭变故与暗恋秘密。不料李晓雅表面亲切，内心却极为傲慢冷漠，不仅将林小夏的秘密当作谈资公之于众，还伙同他人对其进行长期的言语羞辱、使唤与孤立，甚至以钢笔事件为借口进一步勒索。林小夏在孤立无援中几近崩溃，却在文具店姐姐的帮助下意外得到一张写有神秘电话号码的纸条。绝望之际，她拨通了电话，由此联系上隐藏在校园中的神秘组织“裁决组”。随后，林默以转学生的身份悄然潜入云海一中，他表面笨拙懦弱，实则冷静敏锐，通过装傻充愣暗中观察、收集证据，并在关键时刻出手，揭露李晓雅等人的霸凌行径与虚伪面目。在“裁决组”的协助下，林小夏逐渐从受害者蜕变为勇敢的反抗者，亲手揭开霸凌者的真面目并让他们付出代价。然而，事件背后却牵扯出一年前坠楼学姐的悬案，暗示着更大的阴谋与秘密。林小夏与林默的反抗，注定将揭开校园深处更多不为人知的真相，而属于他们的正义的较量才刚刚开始。',
    worldview:'1. 裁决少女：本剧以现代都市高中为背景，聚焦校园霸凌与复仇的现实问题，通过林小夏的成长与逆袭，探讨人性善恶与正义的界限。\n2. 校园霸凌的隐蔽性：剧中李晓雅等人的霸凌行为以"开玩笑"为名，隐蔽而持续，揭示了校园霸凌的复杂性和隐蔽性。\n3. 以暴制暴的反思：林小夏的复仇之路充满争议，剧集通过她的经历反思以暴制暴的合理性，引发观众对正义与复仇的思考。',
    coreChars:'1. 林小夏：16岁，高一新生，性格内向、自卑敏感，家庭变故后变得更加封闭。经历了李晓雅的背叛与霸凌后，她逐渐觉醒，开始以自己的方式反击，最终成长为"裁决少女"。\n2. 李晓雅：16岁，班级公认的富家千金，表面亲切友善，内心傲慢冷漠，善于利用他人的秘密进行操控，是校园霸凌的始作俑者。\n3. 陈默：17岁，高二学长，性格沉稳内敛，外表冷峻，内心善良。他默默关注着林小夏，是她在复仇路上的重要支持者。\n4. 王小雨：16岁，林小夏的同班同学，性格开朗活泼，是林小夏在班级中唯一的朋友，在关键时刻给予她支持和帮助。'},
    episodes:[
      sampleEpisode(1,'裁决少女',[
        ['第一幕：校园的初遇','林小夏（内心独白）："新的开始，新的学校，希望这次能交到朋友。"李晓雅（微笑，伸出手）："你好，我是李晓雅，以后我们就是朋友了。"林小夏（有些受宠若惊）："你好，我是林小夏。"（背景音乐：轻快而略带忧伤的旋律）'],
        ['第二幕：信任的崩塌','李晓雅（冷笑）："你以为你是谁？一个穷鬼也配和我做朋友？"林小夏（震惊，声音颤抖）："晓雅，你……你说什么？"李晓雅（嘲讽）："你那些秘密，全班都知道了，哈哈哈！"（教室里爆发出哄笑声）'],
        ['第三幕：孤立与嘲笑','同学甲（嘲笑）："看，那就是林小夏，听说她家破产了。"同学乙（附和）："就是，还暗恋陈默，也不看看自己什么样。"林小夏（低头，快步走过，内心独白）："为什么……为什么会这样？"'],
        ['第四幕：反击的开始','林小夏（眼神坚定，内心独白）："我不能再这样下去了，我要让他们付出代价。"（林小夏开始收集李晓雅等人的黑料，画面快速切换）'],
        ['第五幕：裁决的序章','林小夏（站在天台，望着远方，内心独白）："裁决，才刚刚开始。"（镜头拉远，天台上的林小夏显得孤独而坚定）']
      ],{chars:5,scenes:5,shots:11,secs:53},refs),
      sampleEpisode(2,'复仇的代价',[
        ['第一幕：黑料的曝光','林小夏（冷静地操作电脑）："是时候让他们尝尝被曝光的滋味了。"（学校论坛上，李晓雅等人的黑料被一一曝光，引起轩然大波）'],
        ['第二幕：李晓雅的反击','李晓雅（愤怒，冲进教室）："林小夏，是你干的对不对？"林小夏（平静）："是我，又怎样？"李晓雅（威胁）："你等着，我不会放过你的。"'],
        ['第三幕：陈默的出现','陈默（走到林小夏身边，轻声）："你做得很好，但别让仇恨吞噬了你。"林小夏（有些动容）："陈默学长……"'],
        ['第四幕：真相的揭露','王小雨（拿出证据）："大家看，这是李晓雅霸凌林小夏的证据！"（同学们纷纷震惊，李晓雅的真面目被揭露）'],
        ['第五幕：新的开始','林小夏（微笑，望着天空）："复仇结束了，但我的成长才刚刚开始。"（镜头定格在林小夏坚定的笑容上）']
      ],{chars:5,scenes:5,shots:11,secs:53},refs)
    ],
    assets:{characters:sampleAssetList(-1,'characters',charSpecs,STY),scenes:sampleAssetList(-1,'scenes',sceneSpecs,STY),props:sampleAssetList(-1,'props',propSpecs,STY)}});
}
function sampleProject2(){
  const chars=['林小萌','苏晴','陈晓','王丽','张老师'];
  const scenes=['大学宿舍','大学食堂','大学图书馆','大学校园','联谊会现场'];
  const props=['行李箱','手机','书本','联谊会装饰'];
  const refs=[chars[0],scenes[0]];
  const charSpecs=[
    {name:'林小萌',desc:'18岁，大一新生，性格单纯善良，初入大学对一切充满期待。遭遇苏晴的"绿茶"行为后，她逐渐学会辨别真假，最终成长为自信独立的女生'},
    {name:'苏晴',desc:'18岁，林小萌的舍友，表面温柔体贴、善解人意，实则心机深沉，善于利用他人的善良进行操控，是宿舍矛盾的制造者'},
    {name:'陈晓',desc:'18岁，林小萌的好友，性格直爽，敢爱敢恨，在林小萌最困难的时候给予她支持和帮助，是她成长路上的重要伙伴'},
    {name:'王丽',desc:'18岁，林小萌的另一位舍友，性格温和，起初被苏晴蒙蔽，后来在真相揭露后选择支持林小萌'},
    {name:'张老师',desc:'大学老师，气质温和稳重，治学严谨，是学生们信赖的师长'}
  ];
  const sceneSpecs=[
    {name:'大学宿舍',desc:'现代都市大学的女生宿舍，温馨整洁，四张床铺与书桌整齐排列，窗边洒进明亮的阳光'},
    {name:'大学食堂',desc:'大学食堂大厅，窗口林立，桌椅整齐，学生们来来往往，烟火气十足'},
    {name:'大学图书馆',desc:'大学图书馆阅览室，高大的书架与长桌，学生们安静地翻看资料，阳光透过窗户洒在书页上'},
    {name:'大学校园',desc:'现代都市大学的校园，林荫道与教学楼相映，学生们三三两两走过，青春气息浓厚'},
    {name:'联谊会现场',desc:'宿舍联谊会现场，气球与彩带装饰，桌上摆着零食饮料，氛围热闹温馨'}
  ];
  const propSpecs=[
    {name:'行李箱',desc:'一只常见的拉杆行李箱，箱面带有旅途的轻微磨损，是林小萌初入大学时拖进宿舍的那只'},
    {name:'手机',desc:'一部日常使用的智能手机，屏幕亮着聊天界面，是舍友们散布谣言与收集证据的关键工具'},
    {name:'书本',desc:'几本大学课本与笔记本，整齐地摆在书桌上，书页间夹着书签'},
    {name:'联谊会装饰',desc:'联谊会用的气球、彩带与横幅，色彩明快，烘托热闹的现场气氛'}
  ];
  return sampleProjectShell({id:-2,title:'绿茶舍友的现形记',style:'校园写实',ratio:'9:16',grad:4,created:'2026-11-29 17:30',
    outline:{genre:'校园生活 / 青春励志 / 悬疑反转',audience:'15-25岁在校学生、年轻白领、喜欢校园题材和反转剧情的观众',styleText:'温馨励志、校园、悬疑、成长',tone:'温馨、励志、悬疑',narration:'无',subtitles:'无',theme:'宿舍关系、校园霸凌、成长',perspective:'女性成长、宿舍生活、反绿茶',setting:'现代都市大学',
    summary:'大一新生林小萌怀揣梦想进入大学，却遭遇了表面温柔体贴、实则心机深沉的"绿茶"舍友苏晴。苏晴表面上对林小萌关怀备至，实则暗中挑拨离间，散布谣言，让林小萌在宿舍中逐渐被孤立。林小萌在好友陈晓的帮助下，逐渐看清苏晴的真面目，并收集证据，最终在宿舍联谊会上当众揭露苏晴的虚伪，赢得了室友们的理解与支持，完成了从自卑到自信的蜕变。',
    worldview:'1. 绿茶舍友的现形记：本剧以现代都市大学为背景，聚焦宿舍生活中的"绿茶"现象，通过林小萌与苏晴的较量，探讨人际关系中的真诚与虚伪。\n2. 宿舍关系的复杂性：剧中苏晴的"绿茶"行为以关怀为名，实则暗藏心机，揭示了宿舍人际关系的复杂性和隐蔽性。\n3. 成长的力量：林小萌从自卑到自信的蜕变，展现了年轻人在面对困境时的成长与蜕变，传递了积极向上的正能量。',
    coreChars:'1. 林小萌：18岁，大一新生，性格单纯善良，初入大学对一切充满期待。遭遇苏晴的"绿茶"行为后，她逐渐学会辨别真假，最终成长为自信独立的女生。\n2. 苏晴：18岁，林小萌的舍友，表面温柔体贴、善解人意，实则心机深沉，善于利用他人的善良进行操控，是宿舍矛盾的制造者。\n3. 陈晓：18岁，林小萌的好友，性格直爽，敢爱敢恨，在林小萌最困难的时候给予她支持和帮助，是她成长路上的重要伙伴。\n4. 王丽：18岁，林小萌的另一位舍友，性格温和，起初被苏晴蒙蔽，后来在真相揭露后选择支持林小萌。'},
    episodes:[
      sampleEpisode(1,'绿茶舍友的现形记',[
        ['第一幕：初入大学','△ 画面：林小萌拖着行李箱走进宿舍，脸上洋溢着对大学生活的期待。△ 台词：林小萌（兴奋）："终于到大学了，新的生活开始了！"△ 台词：苏晴（微笑，主动上前）："你好，我是苏晴，以后我们就是舍友了，有什么需要帮忙的尽管说。"']
      ],{chars:3,scenes:5,shots:7,secs:51},refs),
      sampleEpisode(2,'暗流涌动',[
        ['第一幕：挑拨离间','△ 画面：苏晴在王丽耳边低语，王丽的表情逐渐变得疑惑。△ 台词：苏晴（故作关心）："小萌最近好像总是一个人，是不是有什么心事啊？"△ 台词：王丽（疑惑）："是啊，她最近确实有点奇怪。"'],
        ['第二幕：孤立的开始','△ 画面：林小萌独自坐在食堂角落，看着苏晴和王丽有说有笑，心中感到失落。△ 台词：林小萌（内心独白）："为什么大家都开始疏远我了？我做错了什么？"']
      ],{chars:4,scenes:5,shots:8,secs:58},refs),
      sampleEpisode(3,'真相的线索',[
        ['第一幕：好友的提醒','△ 画面：陈晓拉着林小萌走到角落，神情严肃。△ 台词：陈晓（认真）："小萌，我觉得苏晴有点不对劲，你要小心她。"△ 台词：林小萌（疑惑）："不会吧，苏晴对我挺好的啊。"']
      ],{chars:4,scenes:5,shots:8,secs:54},refs),
      sampleEpisode(4,'证据的收集',[
        ['第一幕：暗中调查','△ 画面：林小萌和陈晓在图书馆翻看资料，神情专注。△ 台词：陈晓（小声）："你看，这是苏晴在背后说你坏话的聊天记录。"△ 台词：林小萌（震惊）："原来真的是她……"'],
        ['第二幕：联谊会的准备','△ 画面：宿舍里大家忙着准备联谊会，苏晴表面上热情地帮忙，实则暗中观察林小萌。△ 台词：苏晴（微笑）："联谊会一定会很精彩的，大家都要来哦！"']
      ],{chars:4,scenes:5,shots:8,secs:56},refs),
      sampleEpisode(5,'绿茶的现形',[
        ['第一幕：当众揭露','△ 画面：联谊会上，林小萌站起来，拿出证据，苏晴的脸色瞬间变得苍白。△ 台词：林小萌（坚定）："苏晴，你的真面目大家都看清楚了！"△ 台词：苏晴（慌乱）："你……你在说什么？我听不懂。"△ 台词：王丽（恍然大悟）："原来一直都是你在挑拨离间！"△ 画面：室友们纷纷向林小萌道歉，大家重新和好，宿舍里充满了欢声笑语。']
      ],{chars:4,scenes:5,shots:9,secs:49},refs)
    ],
    assets:{characters:sampleAssetList(-2,'characters',charSpecs,'校园写实'),scenes:sampleAssetList(-2,'scenes',sceneSpecs,'校园写实'),props:sampleAssetList(-2,'props',propSpecs,'校园写实')}});
}
function sampleProject3(){
  const chars=['林小满','刘账房','赵衙役','桂婶','张婶','楼掌柜'];
  const scenes=['林家面馆','面馆后院','县城街道','老面庄','县城客栈','美食节现场'];
  const props=['阳春面','葱油面','油泼面','面条','调料','请帖'];
  const refs=[chars[0],scenes[0]];
  const charSpecs=[
    {name:'林小满',desc:'22岁，现代百万粉面食博主，意外穿越到古代，成为林家面馆的少东家。性格乐观开朗，厨艺精湛，凭借现代面食知识在古代闯出一片天'},
    {name:'刘账房',desc:'50岁，林家面馆的老账房，性格严谨，忠心耿耿，是林小满创业路上的得力助手'},
    {name:'赵衙役',desc:'县城衙役，公差打扮，性格爽直，是面馆的常客'},
    {name:'桂婶',desc:'40岁，邻居，性格泼辣，喜欢说闲话，是林小满创业路上的小麻烦'},
    {name:'张婶',desc:'45岁，邻居，性格温和，喜欢美食，是林小满的忠实顾客'},
    {name:'楼掌柜',desc:'35岁，县城客栈老板，性格精明，是林小满的商业合作伙伴'}
  ];
  const sceneSpecs=[
    {name:'林家面馆',desc:'架空古代南方县城里的一家小面馆，木质桌椅与灶台，热气腾腾，市井烟火气十足'},
    {name:'面馆后院',desc:'面馆后院，堆放着食材与柴火，墙角有水井，是林小满穿越醒来的地方'},
    {name:'县城街道',desc:'古代南方县城的街道，青石板路，两旁店铺林立，行人往来热闹'},
    {name:'老面庄',desc:'竞争对手老面庄的店面，装修气派，老字号招牌高悬'},
    {name:'县城客栈',desc:'县城客栈大堂，桌椅整齐，掌柜柜台后迎来送往'},
    {name:'美食节现场',desc:'县城美食节现场，摊位林立，人山人海，各家小吃香气四溢'}
  ];
  const propSpecs=[
    {name:'阳春面',desc:'一碗骨汤阳春面，汤清面细，葱花点缀，热气腾腾，是林小满征服首位顾客的招牌'},
    {name:'葱油面',desc:'一碗葱油面，葱香浓郁，面条筋道，是林小满稳住口碑的拿手好面'},
    {name:'油泼面',desc:'一碗油泼面，香辣筋道，红油透亮，是意外爆火的新品'},
    {name:'面条',desc:'手工拉制的面条，粗细均匀，筋道爽滑'},
    {name:'调料',desc:'面馆灶台上的各色调料罐，油盐酱醋一应俱全'},
    {name:'请帖',desc:'一张县城美食节的请帖，纸面烫金，字迹工整'}
  ];
  return sampleProjectShell({id:-3,title:'小满面馆 - 5集短剧.docx',style:'古装美食',ratio:'9:16',grad:6,created:'2026-11-28 10:58',
    outline:{genre:'古装穿越 + 美食爽文 + 市井创业',audience:'女频 / 短剧泛受众 / 美食爱好者',styleText:'温馨治愈、古装、美食、励志、创业',tone:'温馨、励志、轻松',narration:'无',subtitles:'无',theme:'美食、创业、成长',perspective:'女性创业、市井生活、美食治愈',setting:'架空古代南方县城',
    summary:'现代百万粉面食博主林小满意外穿越到架空古代南方县城，成了父母欠债、濒临倒闭的林家面馆少东家，开局即面临二两银子的债务危机。林小满凭借专业面食手艺，先以一碗骨汤阳春面征服首位顾客赵绅；面对竞争对手老面庄钱坤的当众踢馆刁难，她以精湛的葱油面稳住口碑；在遭遇左邻右舍碎嘴供应的恶意打压时，她顺势推出香辣筋道的油泼面意外爆火。五集内，林小满从濒临倒闭的小面馆起步，凭借手艺与智慧逐步打响名声，开启一段从危机四伏到渐入佳境的美食创业之旅。',
    worldview:'1. 小满面馆：本剧以架空古代南方县城为背景，聚焦美食与创业的市井生活，通过林小满的穿越创业，展现古代市井的烟火气与人情味。\n2. 美食的力量：剧中林小满的面食手艺不仅是谋生的手段，更是连接人心的桥梁，通过一碗碗面，传递了美食治愈人心的力量。\n3. 市井创业的艰辛与希望：林小满的创业之路充满挑战，从债务危机到同行打压，她凭借智慧与手艺克服困难，展现了市井创业的艰辛与希望。',
    coreChars:'1. 林小满：22岁，现代百万粉面食博主，意外穿越到古代，成为林家面馆的少东家。性格乐观开朗，厨艺精湛，凭借现代面食知识在古代闯出一片天。\n2. 赵绅：30岁，县城首富，性格豪爽，喜欢美食，是林小满面馆的首位顾客，也是她创业路上的重要支持者。\n3. 钱坤：45岁，老面庄老板，性格傲慢，视林小满为竞争对手，多次当众踢馆刁难，是剧中的主要反派。\n4. 刘账房：50岁，林家面馆的老账房，性格严谨，忠心耿耿，是林小满创业路上的得力助手。\n5. 桂婶：40岁，邻居，性格泼辣，喜欢说闲话，是林小满创业路上的小麻烦。\n6. 张婶：45岁，邻居，性格温和，喜欢美食，是林小满的忠实顾客。\n7. 楼掌柜：35岁，县城客栈老板，性格精明，是林小满的商业合作伙伴。'},
    episodes:[
      sampleEpisode(1,'开局一碗阳春面',[
        ['第一幕：穿越初醒','△ 画面：林小满睁开眼，发现自己躺在破旧的面馆后院，周围是陌生的古代摆设。△ 台词：林小满（惊讶）："我这是……穿越了？这面馆也太破了吧！"△ 画面：刘账房走进来，神情焦急。△ 台词：刘账房（焦急）："少东家，债主又来催了，咱们还欠二两银子呢！"'],
        ['第二幕：首位顾客','△ 画面：赵绅走进面馆，坐下点了一碗阳春面。△ 台词：赵绅（好奇）："听说这面馆换了新东家，来碗阳春面尝尝。"△ 台词：林小满（自信）："好嘞，马上就来！"△ 画面：林小满熟练地煮面、调汤，端上一碗热气腾腾的阳春面。△ 台词：赵绅（惊喜）："这面……也太好吃了！"']
      ],{chars:3,scenes:6,shots:12,secs:57},refs),
      sampleEpisode(2,'葱油面稳住口碑',[
        ['第一幕：钱坤踢馆','△ 画面：钱坤带着几个伙计走进面馆，气势汹汹。△ 台词：钱坤（傲慢）："听说你这面馆换了新东家，我来尝尝，看看是不是浪得虚名！"△ 台词：林小满（镇定）："钱老板，请坐，尝尝我们的葱油面。"'],
        ['第二幕：葱油面的胜利','△ 画面：林小满精心制作葱油面，香气四溢。△ 台词：钱坤（尝了一口，脸色微变）："这……这味道……"△ 台词：赵绅（笑道）："怎么样，钱老板，服不服？"']
      ],{chars:3,scenes:6,shots:8,secs:52},refs),
      sampleEpisode(3,'油泼面意外爆火',[
        ['第一幕：碎嘴的打压','△ 画面：桂婶和张婶在面馆门口说闲话，神情不屑。△ 台词：桂婶（刻薄）："这面馆迟早要倒闭，换了东家也没用！"△ 台词：张婶（附和）："就是，也不知道能撑几天。"'],
        ['第二幕：油泼面的爆火','△ 画面：林小满推出新品油泼面，香辣筋道，吸引了众多顾客。△ 台词：林小满（热情）："新品油泼面，香辣过瘾，大家快来尝尝！"△ 台词：顾客甲（惊喜）："这面也太好吃了，我要再来一碗！"']
      ],{chars:4,scenes:6,shots:8,secs:48},refs),
      sampleEpisode(4,'县城美食节的邀请',[
        ['第一幕：意外的邀请','△ 画面：楼掌柜走进面馆，递给林小满一张请帖。△ 台词：楼掌柜（微笑）："林姑娘，县城美食节邀请你去参加，这可是个好机会！"△ 台词：林小满（惊喜）："真的吗？太好了！"'],
        ['第二幕：美食节的准备','△ 画面：林小满和刘账房忙着准备美食节的食材，神情专注。△ 台词：刘账房（认真）："少东家，这次一定要好好表现，让全县城都知道咱们面馆！"△ 台词：林小满（自信）："放心吧，一定没问题！"']
      ],{chars:3,scenes:6,shots:9,secs:59},refs),
      sampleEpisode(5,'美食节上的对决',[
        ['第一幕：美食节的现场','△ 画面：美食节现场人山人海，各个摊位前都排满了人。△ 台词：林小满（紧张）："这么多人，有点紧张啊。"△ 台词：赵绅（鼓励）："别怕，你一定行的！"'],
        ['第二幕：与钱坤的对决','△ 画面：林小满和钱坤的摊位相邻，两人同时开始制作面食。△ 台词：钱坤（挑衅）："小丫头，今天就让你见识见识什么叫真正的面食！"△ 台词：林小满（镇定）："那就比比看吧！"△ 画面：林小满的面食赢得了评委和顾客的一致好评，钱坤灰溜溜地离开。']
      ],{chars:3,scenes:6,shots:10,secs:55},refs)
    ],
    assets:{characters:sampleAssetList(-3,'characters',charSpecs,'古装美食'),scenes:sampleAssetList(-3,'scenes',sceneSpecs,'古装美食'),props:sampleAssetList(-3,'props',propSpecs,'古装美食')}});
}
function buildSamplePlaylets(){return[sampleProject1(),sampleProject2(),sampleProject3()]}
function samplePlaylets(){
  const stored=LS.get('pavo_playlet_samples',null);
  if(!Array.isArray(stored)||LS.get('pavo_playlet_seed_version',0)!==PLAYLET_SEED_VERSION){
    const fresh=buildSamplePlaylets();
    LS.set('pavo_playlet_samples',fresh);
    LS.set('pavo_playlet_seed_version',PLAYLET_SEED_VERSION);
    return fresh;
  }
  return stored;
}
// ----- template project （样板项目《三顾草庐拉PG》): seeded into 我的项目 under its own storage key -----
const TPL_PLAYLET_ID=1900000000001;
const TPL_SEED_VERSION=3;
function tplAsset(kind,name,prompt,lead,extraLooks){
  const looks=[{name:'基础形象',desc:prompt,src:'',grad:1+Math.floor(Math.random()*8)}].concat(extraLooks||[]);
  const a={id:'tpl-'+kind+'-'+name,name,grad:looks[0].grad,src:'',gen:looks.length,looks};
  if(lead)a.lead=true;
  return a;
}
function tplSeg(name,duration,prompt){return{name,duration,prompt,status:'未生成',kf:'未生成',video:'未生成',src:'',videoUrl:'',kfNote:'',videoNote:'',log:[],kfHist:[],videoHist:[],kfSel:-1,videoSel:-1}}
function tplShot(title,refs,segs){return{name:title,prompt:segs.map(s=>s.prompt).join(' '),refs:refs.slice(),segments:segs}}
function buildTemplatePlaylet(){
  const STY='三国真人古风';
  const R=(n,l)=>n+' - '+(l||'基础形象');
  const chars=[
    tplAsset('characters','刘备','30岁男性，汉室宗亲后裔的长者气质，身高约175cm，体型匀称，眉清目秀，留有胡须，面容和善。穿着深绿色绣有暗纹的传统汉服长袍，质地厚重，衣摆拖地，头戴黑色软帽，脚穿布鞋。神态温和而坚定，眼神中透着仁义与智慧。手持一把羽扇，细节清晰，羽毛纹理可见。背景为纯白色背景(#f)，无阴影，比例9:16',true),
    tplAsset('characters','关羽',composeCharPrompt('关羽','30岁左右男性，义气忠诚，红脸长髯，面容威严，身高约185cm，体格魁梧。穿着绿色战袍配铠甲，头戴绿色纶巾，手持青龙偃月刀。神态凛然，目光如炬，江湖气十足',STY),true),
    tplAsset('characters','张飞',composeCharPrompt('张飞','30岁左右男性，性情急躁，头颅宽大，双目圆睁，下颌方正，满脸浓密络腮胡须，嗓门洪亮，身高约180cm，体格魁梧。身着黑色劲装布甲，手持丈八蛇矛。神态直爽夸张，喜怒形于色，是全剧的笑点担当',STY),true),
    tplAsset('characters','南宫英雄',composeCharPrompt('南宫英雄','风度翩翩的"世外高人"，白衣胜雪，面容俊朗，气质儒雅出尘。说话慢条斯理，牵一匹白马出场，对 PG 的规则了如指掌',STY),false),
    tplAsset('characters','仆人',composeCharPrompt('仆人','草庐的看门人，面无表情，衣着朴素，身形瘦削。负责拦客、收礼、传话，说话冷淡简短，自带冷幽默气场',STY),false)
  ];
  const scenes=[
    tplAsset('scenes','隆中',composeScenePrompt('隆中','三国隆中，草庐坐落在青山绿水之间，茅檐低小，溪上青青草，环境清幽古朴',STY),false,[{name:'雪景',desc:composeScenePrompt('隆中','雪夜的隆中草庐，大雪纷飞，草庐与山路覆满白雪，灯火在风雪中摇曳',STY),src:'',grad:2}])
  ];
  const props=[
    tplAsset('props','路虎揽胜',composePropPrompt('路虎揽胜','一辆黑色路虎揽胜越野车，车身高大方正，线条硬朗，车漆亮泽，做工精致')),
    tplAsset('props','旧轿车',composePropPrompt('旧轿车','一辆略显破旧的轿车，车漆斑驳，车身带有岁月痕迹')),
    tplAsset('props','摩托',composePropPrompt('摩托','一辆现代摩托车，车身线条流畅，黑色与金属银配色，质感硬朗')),
    tplAsset('props','白马',composePropPrompt('白马','一匹通体雪白的骏马，毛色光亮，体态健美，神骏非凡'))
  ];
  const shots=[
    tplShot('首次拜访·摩托',[R('隆中'),R('摩托'),R('刘备'),R('关羽'),R('张飞'),R('仆人')],[
      tplSeg('摩托列队与整理仪容',5,'隆中草庐外，@刘备 - 基础形象、@关羽 - 基础形象、@张飞 - 基础形象 三兄弟骑着 @摩托 - 基础形象 而来，停在 @隆中 - 基础形象 门前整理仪容，衣冠齐整，神情郑重。'),
      tplSeg('关羽叩门与仆人现身',7,'@关羽 - 基础形象 上前叩响 @隆中 - 基础形象 的柴门，@仆人 - 基础形象 探出头来，面无表情地说："先生在休息。"')
    ]),
    tplShot('试探充值十块',[R('隆中'),R('关羽'),R('仆人'),R('刘备'),R('张飞')],[
      tplSeg('关羽叩门',5,'@关羽 - 基础形象 再次上前叩门，姿态恭敬，@刘备 - 基础形象 与 @张飞 - 基础形象 在身后肃立等候。'),
      tplSeg('兄弟俩附和',4,'@刘备 - 基础形象 与 @张飞 - 基础形象 在一旁小声附和，表明三兄弟此行诚意十足。'),
      tplSeg('仆人说先生在休息',3,'@仆人 - 基础形象 冷冷回话："先生在休息。"说完便要关门。')
    ]),
    tplShot('拒绝凑钱离开',[R('隆中'),R('仆人'),R('张飞'),R('刘备'),R('关羽'),R('摩托')],[
      tplSeg('张飞质疑',4,'@张飞 - 基础形象 急了，瞪眼嚷道："10块不是钱啊？！"'),
      tplSeg('拒绝与拦踹',4,'@仆人 - 基础形象 冷冷道："先生说了，他这儿，不接小单。"@张飞 - 基础形象 抬脚想踹门，被 @关羽 - 基础形象 拦住。'),
      tplSeg('决定离开',4,'@刘备 - 基础形象 拉住 @张飞 - 基础形象："走！哥几个——凑钱！"三兄弟骑上 @摩托 - 基础形象 离开 @隆中 - 基础形象。')
    ]),
    tplShot('第二次拜访·轿车',[R('隆中'),R('旧轿车'),R('刘备'),R('关羽'),R('张飞'),R('仆人')],[
      tplSeg('旧轿车驶入停稳',6,'三兄弟开着一辆 @旧轿车 - 基础形象，抬着一箱礼品来到 @隆中 - 基础形象，轿车缓缓驶入停稳。'),
      tplSeg('张飞表明心意',3,'@张飞 - 基础形象 拍着礼品箱："这回充一千！外加两条好烟！够排面了吧？"'),
      tplSeg('仆关门三人愕然',3,'@仆人 - 基础形象 二话不说，收了礼品，关上门。@刘备 - 基础形象、@关羽 - 基础形象、@张飞 - 基础形象 三人愕然。')
    ]),
    tplShot('要求排队',[R('隆中'),R('仆人'),R('刘备'),R('关羽'),R('张飞')],[
      tplSeg('仆人拒单',4,'@仆人 - 基础形象 隔着门拒单，示意三兄弟按规矩排队。'),
      tplSeg('刘备质疑',3,'@刘备 - 基础形象 不解："排队？这门口就我们哥仨！"'),
      tplSeg('提及监控',5,'@仆人 - 基础形象 指了指监控："先生说，监控里看得清清楚楚，你们上次想踹门。"@张飞 - 基础形象 默默缩回脚。')
    ]),
    tplShot('离去的无奈',[R('隆中'),R('刘备'),R('关羽'),R('张飞'),R('旧轿车')],[
      tplSeg('无奈上车',3,'三兄弟无奈地坐进 @旧轿车 - 基础形象，垂头丧气。'),
      tplSeg('发泄轮胎',2,'@张飞 - 基础形象 下车踢了一脚轮胎发泄，又悻悻上车离去。')
    ]),
    tplShot('第三次拜访·揽胜',[R('隆中','雪景'),R('路虎揽胜'),R('刘备'),R('关羽'),R('张飞')],[
      tplSeg('路虎碾雪停稳',6,'雪夜，三兄弟开着 @路虎揽胜 - 基础形象 来到 @隆中 - 雪景，车轮碾过积雪稳稳停住。'),
      tplSeg('刘备要求通报',6,'@刘备 - 基础形象 整理衣冠："进去通报，就说……隔壁郡的首富到了，充十万。"')
    ]),
    tplShot('南宫英雄出场',[R('隆中','雪景'),R('南宫英雄'),R('仆人'),R('白马'),R('刘备'),R('关羽'),R('张飞')],[
      tplSeg('英雄牵马出迎',6,'门开了，@南宫英雄 - 基础形象 牵着 @白马 - 基础形象 走出 @隆中 - 雪景，白衣胜雪。'),
      tplSeg('三人躬身行礼',6,'@刘备 - 基础形象、@关羽 - 基础形象、@张飞 - 基础形象 三兄弟躬身行礼，态度恭敬。')
    ]),
    tplShot('识破装腔',[R('隆中','雪景'),R('刘备'),R('关羽'),R('张飞'),R('南宫英雄')],[
      tplSeg('识破与狂喜',5,'@南宫英雄 - 基础形象 笑道："还是你们哥仨吧。骑摩托充十块的那三个。"三兄弟先是一愣，随即狂喜。'),
      tplSeg('小声请求',4,'@张飞 - 基础形象 小声说："先生……我们就是想拉两把PG……"'),
      tplSeg('冲入草庐',3,'三人狂喜地冲进 @隆中 - 雪景 的草庐。')
    ]),
    tplShot('风雪中的道理',[R('隆中','雪景'),R('南宫英雄'),R('刘备'),R('关羽'),R('张飞')],[
      tplSeg('揭示公平',7,'@南宫英雄 - 基础形象 站在雪地里，语气平静："进来吧。南宫集团开了十年——充十块的，充十万的，拉的都是同一台机子。公开透明，不看排面。"'),
      tplSeg('滑倒与震撼',5,'@张飞 - 基础形象 一愣，脚下一滑摔倒在雪地里。@刘备 - 基础形象、@关羽 - 基础形象、@张飞 - 基础形象 三人面面相觑。')
    ])
  ];
  const scriptText='【开场】隆中草庐外，刘备、关羽、张飞三兄弟骑着摩托车而来。关羽上前叩门，仆人探头说："先生在休息。"张飞急了："10块不是钱啊？！"仆人冷冷道："先生说了，他这儿，不接小单。"刘备拉住张飞："走！哥几个——凑钱！"\n【第二次拜访】三兄弟开着一辆旧轿车，抬着一箱礼品来到草庐。张飞拍着礼品箱："这回充一千！外加两条好烟！够排面了吧？"仆人二话不说，收了礼品，关上门。刘备不解："排队？这门口就我们哥仨！"仆人指了指监控："先生说，监控里看得清清楚楚，你们上次想踹门。"张飞默默缩回脚。\n【第三次拜访】雪夜，三兄弟开着路虎揽胜来到草庐。刘备整理衣冠："进去通报，就说……隔壁郡的首富到了，充十万。"门开了，南宫英雄牵着白马走出，白衣胜雪。三兄弟躬身行礼。南宫英雄笑道："还是你们哥仨吧。骑摩托充十块的那三个。"张飞小声说："先生……我们就是想拉两把PG……"三人狂喜地冲进草庐。\n【结尾】南宫英雄站在雪地里，语气平静："进来吧。南宫集团开了十年——充十块的，充十万的，拉的都是同一台机子。公开透明，不看排面。"张飞一愣，脚下一滑摔倒在雪地里。三人面面相觑。';
  return{id:TPL_PLAYLET_ID,seedTpl:true,title:'三顾草庐拉PG',style:STY,ratio:'9:16',source:'sample',scriptText,ideaText:'',
    outline:{genre:'穿越古装喜剧短剧',audience:'短视频用户，偏爱幽默、反差萌、三国梗、微剧情',
      summary:'刘备、关羽、张飞三兄弟穿越到三国隆中，骑着摩托车去找诸葛亮拉 PG，一次次被仆人拒绝，最终明白"充多少都拉同一台机子"的公平道理。',
      worldview:'本剧以三国隆中为背景，融入现代元素（如摩托车、轿车、路虎揽胜、PG 电子），通过时空错位制造笑点，整体基调轻松诙谐。故事主线为"三顾茅庐"——三兄弟三次拜访诸葛亮，每次都被仆人以"充值金额不够""要排队"等理由拒绝，最终在第三次拜访时得见"诸葛亮"南宫英雄，领悟"公平"的道理。',
      coreChars:'刘备（主角）：沉稳仁厚，带头大哥。虽处窘境仍坚持体面，讲究"排面"，在兄弟面前强装镇定，是三兄弟的"门面担当"。\n关羽（主角）：义气忠诚，红脸长髯，行动力极强，负责敲门、探路，是三兄弟中最有"江湖气"的一个。\n张飞（主角）：性情急躁，嗓门大，动不动就想动手，对"充十块被瞧不起"反应最激烈，是全剧的笑点担当。\n南宫英雄（诸葛亮的扮演者）：风度翩翩的"世外高人"，白衣胜雪，牵白马出场，说话慢条斯理，实则对 PG 的规则了如指掌。\n仆人：草庐的看门人，面无表情，负责拦客、收礼、传话，是三兄弟每次被拒的"执行者"，冷幽默担当。'},
    episodes:[{n:1,title:'三顾草庐拉PG',status:'已完成',final:false,shots}],
    assets:{characters:chars,scenes:scenes,props:props},autoSync:true,step:1,unlocked:3,grad:3,created:fmtDateTime(new Date()),sample:false};
}
// V22.9: the template project is memoized exactly like playlets() (see
// the store comment there) — it is the project the live failure hit:
// every currentPlaylet() call re-parsed it from localStorage, so a
// generation whose persist write failed was invisible to the very next
// render IN THE SAME SESSION.
let _tplMemo=null;
function templatePlaylet(){
  let raw=null;try{raw=localStorage.getItem('pavo_playlet_template')}catch(e){}
  if(_tplMemo&&((_tplMemo.dirty&&!(raw===null&&_tplMemo.raw!==null))||_tplMemo.raw===raw))return _tplMemo.obj;
  if(LS.get('pavo_playlet_tpl_version',0)!==TPL_SEED_VERSION){const p=buildTemplatePlaylet();const ok=LS.set('pavo_playlet_template',p);LS.set('pavo_playlet_tpl_version',TPL_SEED_VERSION);let r2=null;try{r2=localStorage.getItem('pavo_playlet_template')}catch(e){}_tplMemo={raw:r2,obj:p,dirty:!ok};return p}
  const p=LS.get('pavo_playlet_template',null)||buildTemplatePlaylet();
  _tplMemo={raw,obj:p,dirty:false};
  return p;
}
function persistTemplatePlaylet(p){
  const ok=LS.set('pavo_playlet_template',p);
  let raw=null;try{raw=localStorage.getItem('pavo_playlet_template')}catch(e){}
  _tplMemo={raw,obj:p,dirty:!ok};
  // V22.10: a failed write (quota) schedules a compaction pass.
  if(!ok)schedulePlayletCompaction();
  return ok;
}
function currentPlaylet(){
  const id=state.playletId;if(id===null||id===undefined)return null;
  if(typeof id==='number'&&id<0){if(!state.playletSampleObj||state.playletSampleObj.id!==id)state.playletSampleObj=samplePlaylets().find(p=>p.id===id)||null;return state.playletSampleObj}
  if(id===TPL_PLAYLET_ID)return templatePlaylet();
  return playlets().find(p=>p.id===id)||null;
}
// V22.9: persistPlaylet RETURNS whether the write landed (false = the
// localStorage write failed, e.g. quota; the in-memory canonical object
// still carries the change for this session). Before V22.9 the result
// was discarded everywhere, so a failed write was indistinguishable from
// success — the root of the stale-caption failure.
function persistPlaylet(p){if(!p)return true;if(p.seedTpl)return persistTemplatePlaylet(p);if(p.sample)return true;const l=playlets();const i=l.findIndex(x=>x.id===p.id);if(i>=0)l[i]=p;else l.unshift(p);return savePlaylets(l)}
function setPlayletListTab(t){state.playletListTab=t;const b1=$('#pl-list-tab-mine'),b2=$('#pl-list-tab-featured');if(b1)b1.classList.toggle('active',t==='mine');if(b2)b2.classList.toggle('active',t==='featured');renderPlayletGrid()}
function renderPlaylet(){
  clearPlayletNote();
  setPlayletTab(state.playletTab);
  renderPlayletScriptArea();renderPlayletStyleBtns();playletAiInput();playletEpSel();
  const mb=$('#pl-manage-btn');if(mb)mb.textContent=state.playletManage?'完成':'管理';
  const b1=$('#pl-list-tab-mine'),b2=$('#pl-list-tab-featured');if(b1)b1.classList.toggle('active',state.playletListTab==='mine');if(b2)b2.classList.toggle('active',state.playletListTab==='featured');
  renderPlayletGrid();renderPlayletManageBar();
}
function playletCardHtml(p,cover){
  const manage=state.playletManage&&state.playletListTab==='mine'&&!p.seedTpl;
  const checked=state.playletChecked.includes(p.id);
  return `<div class="card">${coverHtml(cover||PLAYLET_COVERS[p.title]||poolCover('playlet-'+p.title+'-'+p.id),(p.sample?'<span class="badge cover-badge">示例</span>':p.seedTpl?'<span class="badge cover-badge">样板</span>':'')+(manage?`<label class="pl-check"><input type="checkbox" ${checked?'checked':''} onclick="event.stopPropagation()" onchange="togglePlayletCheck(${p.id},this.checked)"></label>`:''),'onclick="playletCardClick('+p.id+')"','height:156px;position:relative','pl-epcard')}
  <div class="body"><div class="row between"><b>${esc(p.title)}</b>${(p.sample||p.seedTpl)?'':`<span class="row" style="gap:2px"><button title="重命名" onclick="openRenamePlaylet(${p.id})">${icon('pencil','ic-sm')}</button><span style="position:relative"><button onclick="event.stopPropagation();this.nextElementSibling.classList.toggle('open')">…</button><span class="popmenu inmenu"><button onclick="openRenamePlaylet(${p.id})">重命名</button><button style="color:var(--danger)" onclick="deletePlaylet(${p.id})">删除</button></span></span></span>`}</div>
  <div class="muted">${(p.episodes||[]).length}集 · ${esc(p.created||'')}</div></div></div>`;
}
function renderPlayletGrid(){
  const el=$('#pl-project-grid');if(!el)return;
  const fh=$('#pl-featured-head');if(fh)fh.style.display=state.playletListTab==='featured'?'':'none';
  if(state.playletListTab==='featured'){const samples=samplePlaylets();const covers=distinctCovers(samples,p=>PLAYLET_COVERS[p.title],p=>'playlet-'+p.title+'-'+p.id);el.innerHTML=samples.map((p,i)=>playletCardHtml(p,covers[i])).join('');return}
  const list=[templatePlaylet(),...playlets()];
  const covers=distinctCovers(list,p=>PLAYLET_COVERS[p.title],p=>'playlet-'+p.title+'-'+p.id);el.innerHTML=list.length?list.map((p,i)=>playletCardHtml(p,covers[i])).join(''):'<p class="muted">暂无短剧项目。在上方上传剧本或输入创意，创建你的第一部短剧。</p>';
}
function playletCardClick(id){
  if(state.playletManage&&state.playletListTab==='mine'){togglePlayletCheck(id,!state.playletChecked.includes(id));return}
  openPlayletProject(id);
}
function openPlayletProject(id){state.playletEpisode=null;state.playletSampleObj=null;state.playletAssetDetail=null;state.playletAssetLook=0;location.hash='#/playlet/review/'+id}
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
return `<div class="pl-stepper">${names.map((n,i)=>{const s=i+1;const cls=s===cur?'active':(s<=unlocked?'done':'locked');return `<div class="pl-step ${cls}" onclick="playletGoStep(${s})">${n}${s>unlocked?' '+icon('lock','ic-sm'):''}</div>`}).join('')}<span class="pl-step-meta">视频风格：${esc(p.style||'未选择')}　视频比例：${esc(p.ratio||'9:16')}</span></div>
<div class="row" style="margin:10px 0;gap:8px"><button ${(cur<=1&&!state.playletEpisode&&!state.playletAssetDetail)?'disabled':''} onclick="playletPrevStep()">上一步</button><button class="primary" ${cur>=3?'disabled':''} onclick="playletNextStep()">下一步</button></div>`;
}
function playletGoStep(n){
const p=currentPlaylet();if(!p)return;
if(n>(p.unlocked||1))return;
clearBatchState();
p.step=n;persistPlaylet(p);
const wasDetail=!!state.playletAssetDetail||!!state.playletEpisode;
state.playletAssetDetail=null;state.playletEpisode=null;
if(wasDetail){location.hash='#/playlet/review/'+p.id;return}
renderPlayletReview();
}
function playletNextStep(){
const p=currentPlaylet();if(!p)return;
const cur=p.step||1;if(cur>=3)return;
clearBatchState();
const wasDetail=!!state.playletAssetDetail;state.playletAssetDetail=null;
p.step=cur+1;p.unlocked=Math.max(p.unlocked||1,cur+1);persistPlaylet(p);
if(wasDetail){location.hash='#/playlet/review/'+p.id;return}
renderPlayletReview();
}
function playletPrevStep(){
const p=currentPlaylet();if(!p)return;
clearBatchState();
if(state.playletEpisode){playletGoStep(3);return}
if(state.playletAssetDetail){backToAssetLibrary();return}
const cur=p.step||1;if(cur<=1)return;
p.step=cur-1;persistPlaylet(p);renderPlayletReview();
}
function playletPrevToAssets(){
const p=currentPlaylet();if(!p)return;
clearBatchState();
p.step=2;p.unlocked=Math.max(p.unlocked||1,2);persistPlaylet(p);
state.playletEpisode=null;location.hash='#/playlet/review/'+p.id;
}
function renderPlayletReview(){
const el=$('#pl-review-content');if(!el)return;
const p=currentPlaylet();
if(!p){el.innerHTML=`<button onclick="go('playlet')">← 返回短剧</button><p class="muted" style="margin-top:14px">项目不存在或已删除。</p>`;return}
if(state.playletEpisode){el.innerHTML=playletStepperHtml(p)+playletEpisodeHtml(p,state.playletEpisode);return}
if(state.playletAssetDetail){normalizePlayletAssets(p);el.innerHTML=playletStepperHtml(p)+playletAssetDetailHtml(p);return}
const step=p.step||1;
el.innerHTML=playletStepperHtml(p)+(step===1?playletStep1Html(p):step===2?playletStep2Html(p):playletStep3Html(p));
}
// ----- step 1: 剧本大纲 -----
function togglePlayletEpisodes(){state.playletExpanded=!state.playletExpanded;renderPlayletReview()}
function playletStep1Html(p){
const o=p.outline||{};
const eps=p.episodes||[];
const rows=eps.map((ep,i)=>{const need=episodeNeedsStoryboard(ep);return `<div class="panel" style="margin:8px 0"><div class="row between"><b>第${ep.n}集 ${esc(ep.title)}</b><span class="badge ${need?'tag-none':'tag-ok'}">${need?'未生成分镜':'已生成分镜'}</span></div>${state.playletExpanded?(need?`<p class="muted" style="margin:8px 0 0">尚未生成分镜资料：完成资产库后点「下一步」，在分集视频里点「生成分镜」按本集剧本拆分镜头。</p>`:`<div class="row" style="margin-top:8px">${(ep.shots||[]).map((sh,si)=>`<span class="panel" style="margin:0;padding:10px"><b>分镜${si+1}：${esc(sh.name)}</b><div class="muted">${esc((sh.prompt||'').slice(0,36))}…</div><button style="margin-top:6px" onclick="openShotModal(${i},${si})">查看</button></span>`).join('')}</div>`):''}</div>`}).join('');
return `<button onclick="go('playlet')">← 返回短剧</button>
<h2 style="margin:12px 0 4px">${esc(p.title)}</h2>
${p.totalShots?`<p class="muted">共${eps.length}集，共${p.totalShots}个镜头</p>`:''}
<div class="panel"><h3>简介</h3><p>剧集名：${esc(p.title)}</p><p>剧集：${eps.length} 集</p><p>故事类型：${esc(o.genre||'')}</p><p>目标受众：${esc(o.audience||'')}</p>${o.styleText?`<p>风格：${esc(o.styleText)}</p>`:''}${o.styleTags&&o.styleTags.length?`<p>风格标签：${o.styleTags.map(t=>`<span class="badge">${esc(t)}</span>`).join(' ')}</p>`:''}${o.tone?`<p>语气：${esc(o.tone)}</p>`:''}${o.narration?`<p>旁白：${esc(o.narration)}</p>`:''}${o.subtitles?`<p>字幕：${esc(o.subtitles)}</p>`:''}${o.theme?`<p>主题：${esc(o.theme)}</p>`:''}${o.perspective?`<p>创作视角：${esc(o.perspective)}</p>`:''}${o.setting?`<p>背景设定：${esc(o.setting)}</p>`:''}<p>剧情概要：${esc(o.summary||'')}</p>${o.worldview?`<p style="white-space:pre-wrap">世界观设定：${esc(o.worldview)}</p>`:''}${o.coreChars?`<p style="white-space:pre-wrap">角色设定：${esc(o.coreChars)}</p>`:''}</div>
<div class="panel"><div class="row between"><h3 style="margin:0">剧本内容</h3><span class="row"><span style="position:relative"><button onclick="this.nextElementSibling.classList.toggle('open')">剧本操作 ▾</button><span class="popmenu inmenu"><button onclick="exportPlayletScript()">下载剧本</button></span></span><button onclick="togglePlayletEpisodes()">${state.playletExpanded?'收起分集':'展开分集'}</button></span></div>${rows||'<p class="muted">暂无分集</p>'}</div>
<div class="pl-bottombar"><span>剧本整理完成，可开始生成资产</span><button class="primary" onclick="playletNextStep()">下一步</button></div>`;
}
function openShotModal(ei,si){
const p=currentPlaylet();if(!p)return;const ep=(p.episodes||[])[ei];const sh=ep&&(ep.shots||[])[si];if(!sh)return;
openModal(`<h3>第${ep.n}集 · 分镜${si+1}：${esc(sh.name)}</h3><p class="muted">${shotDuration(sh)}秒${sh.scene?' · 场景：'+esc(sh.scene):''}${sh.characters&&sh.characters.length?' · 出场：'+esc(sh.characters.join('、')):''}</p>${sh.dialogue?`<p>台词：${esc(sh.dialogue)}</p>`:''}<p>${esc(sh.prompt||'')}</p><p class="muted">片段：${(sh.segments||[]).map(s=>esc(s.name)+'（'+s.duration+'s）').join('、')}</p><p class="muted">引用资产：${(sh.refs||[]).map(esc).join('、')||'无'}</p><button onclick="closeModal()">关闭</button>`);
}
async function reparsePlaylet(){
const p=currentPlaylet();if(!p)return;hideMenus();
const text=p.scriptText||p.ideaText||p.title;
const llmData=await parsePlayletWithLLM(text);
p.outline=buildPlayletOutline(text,llmData);
if(llmData&&Array.isArray(llmData.episodes)&&llmData.episodes.length){const refs=[p.assets.characters[0]?.name,p.assets.scenes[0]?.name].filter(Boolean);p.episodes=buildPlayletEpisodes('',0,refs,llmData.episodes)}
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
const d=derivePlayletAssets(p.scriptText||p.ideaText||'',null,assetStyleOf(p));let added=0;
ASSET_KINDS.forEach(kind=>{const key=ASSET_KIND_KEY[kind];p.assets[key]=p.assets[key]||[];(d[key]||[]).forEach(na=>{if(!p.assets[key].some(a=>a.name===na.name)){p.assets[key].push(na);added++}})});
persistPlaylet(p);renderPlayletReview();
alert(added?('已同步资产：按剧本重新提取，新增 '+added+' 个资产（已有资产与图片保留）。'):('资产已是最新，无需同步。'));
}
function exportAllAssets(){
const p=currentPlaylet();if(!p)return;hideMenus();
const data={project:p.title,style:p.style||'',ratio:p.ratio||'',exportedAt:new Date().toISOString(),assets:{}};
ASSET_KINDS.forEach(kind=>{const key=ASSET_KIND_KEY[kind];data.assets[key]=(p.assets[key]||[]).map(a=>({name:a.name,lead:!!a.lead,looks:assetLooks(a).map(l=>({name:l.name,desc:l.desc,src:l.src}))}))});
const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=p.title+'-全部资产.json';a.click();URL.revokeObjectURL(a.href);
}
// ----- V16: one-click download of every REAL generated asset image -----
// Only real images count: an http(s) URL or a data: URI stored on a look
// (src = main portrait, threeViewSrc = three-view sheet). CSS-gradient
// placeholders have empty src and are never downloaded.
const assetImgDl={busy:false,done:0,total:0};
function isRealImageSrc(s){return typeof s==='string'&&(/^https?:\/\//i.test(s)||s.startsWith('data:'))}
function sanitizeDlName(s){return String(s==null?'':s).replace(/[\u0000-\u001f\\/:*?"<>|]/g,'_').trim()||'未命名'}
function collectAssetImages(p){
if(!p)return[];
normalizePlayletAssets(p);
const items=[];
ASSET_KINDS.forEach(kind=>{const key=ASSET_KIND_KEY[kind];(p.assets[key]||[]).forEach(a=>{assetLooks(a).forEach(l=>{
if(isRealImageSrc(l.src))items.push({src:l.src,file:sanitizeDlName(a.name)+'_'+sanitizeDlName(l.name)+'.png'});
if(isRealImageSrc(l.threeViewSrc))items.push({src:l.threeViewSrc,file:sanitizeDlName(a.name)+'_'+sanitizeDlName(l.name)+'_三视图.png'});
})})});
const used=new Set();
items.forEach(it=>{let f=it.file;if(used.has(f)){const base=f.replace(/\.png$/,'');let n=2;while(used.has(base+'_'+n+'.png'))n++;f=base+'_'+n+'.png'}used.add(f);it.file=f});
return items;
}
async function downloadOneAssetImage(src,file){
const r=await fetch(src);
if(!r.ok)throw new Error('HTTP '+r.status);
const blob=await r.blob();
const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file;a.click();
setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}
function openAssetImageTab(src){const a=document.createElement('a');a.href=src;a.target='_blank';a.click()}
async function downloadAllAssetImages(){
const p=currentPlaylet();if(!p||assetImgDl.busy)return;
const items=collectAssetImages(p);
if(!items.length){alert('暂无已生成的图片可下载');return}
assetImgDl.busy=true;assetImgDl.done=0;assetImgDl.total=items.length;renderPlayletReview();
let okN=0,failN=0;const files=[];
for(const it of items){
try{await downloadOneAssetImage(it.src,it.file);okN++;files.push(it.file)}
catch(e){failN++;try{openAssetImageTab(it.src)}catch(_){}}
assetImgDl.done++;
renderPlayletReview();
if(assetImgDl.done<items.length)await new Promise(r=>setTimeout(r,400));
}
assetImgDl.busy=false;assetImgDl.done=0;assetImgDl.total=0;
state.lastAssetImgDl={ok:okN,fail:failN,total:items.length,files};
renderPlayletReview();
alert('资产图片下载完成：成功 '+okN+'、失败 '+failN+(failN?'（失败的图片已在新标签页打开，请手动保存）':'')+'。');
}
function playletStep2Html(p){
normalizePlayletAssets(p);
const kind=state.playletAssetTab,key=ASSET_KIND_KEY[kind];
const list=playletAssetsOf(p,kind);
const cards=list.map((a,ai)=>{const looks=assetLooks(a);const mainSrc=assetMainSrc(a);return `<div class="card">${mainSrc?`<img class="zoomable pl-asset-card-img pl-asset-${key}" src="${mainSrc}" onclick="openImagePreview(this.src)">`:coverHtml(poolCover('plasset-'+kind+'-'+a.name),'<span class="cover-badge muted-badge">待生成</span>','onclick="goAssetDetail(\''+key+'\','+ai+')"','height:130px;cursor:pointer')}<div class="body">${state.assetBatch?`<label class="pl-batchcheck"><input type="checkbox" ${state.assetBatchSel.includes(key+':'+a.id)?'checked':''} onchange="toggleAssetBatchSel('${key}','${a.id}',this.checked)"> 选择</label>`:''}<div class="row between"><b style="cursor:pointer" onclick="goAssetDetail('${key}',${ai})">${esc(a.name)}</b><span style="position:relative"><button onclick="this.nextElementSibling.classList.toggle('open')">…</button><span class="popmenu inmenu"><button style="color:var(--danger)" onclick="deletePlayletAsset('${kind}','${a.id}')">删除</button></span></span></div>${a.lead?`<span class="badge" style="background:var(--warn);color:#241A05">主角</span>`:''}<div class="muted">已添加形象 ${looks.length}/${looks.length} · ${looks.map(l=>esc(l.name)).join(' / ')}</div>${a.demoNote?`<div class="muted">${esc(a.demoNote)}</div>`:''}${assetBusy.has(a.id)?genProgHtml('asset-'+a.id,'图片生成中'):''}<span class="row" style="margin-top:8px"><button onclick="regenPlayletAsset('${kind}','${a.id}')">再次生成</button><button onclick="goAssetDetail('${key}',${ai})">详情</button></span></div></div>`}).join('');
const assetBatchBar=state.assetBatch?`<div class="pl-batchbar"><span>已选 ${state.assetBatchSel.length} 个资产</span><button onclick="assetBatchSelectPage()">全选本页</button><button onclick="assetBatchClear()">取消选择</button><button class="primary" ${state.assetBatchSel.length?'':'disabled'} onclick="batchGenSelectedAssets()">批量生成所选资产</button><button onclick="toggleAssetBatch()">退出批量选择</button>${state.assetBatchBusy?genProgHtml('assetbatch','批量生成中'):''}</div>`:'';
return `<button onclick="go('playlet')">← 返回短剧</button>
<h2 style="margin:12px 0 4px">${esc(p.title)} · 资产库</h2>
<div class="row"><button class="accent" onclick="syncPlayletAssets()">同步资产</button><label style="margin:0"><input type="checkbox" ${p.autoSync?'checked':''} style="width:auto" onchange="setPlayletAutoSync(this.checked)"> 自动同步资产</label><button onclick="exportAllAssets()">导出全部资产</button><button ${assetImgDl.busy?'disabled':''} onclick="downloadAllAssetImages()">${assetImgDl.busy?('正在下载 '+assetImgDl.done+'/'+assetImgDl.total):'下载全部资产图片'}</button><button class="${state.assetBatch?'accent':''}" onclick="toggleAssetBatch()">批量选择</button></div>
<div class="tabs" style="justify-content:flex-start">${ASSET_KINDS.map(k=>`<button class="${kind===k?'active':''}" onclick="setPlayletAssetTab('${k}')">${k}列表</button>`).join('')}</div>
<div class="row"><button class="primary" onclick="openAddAssetModal()">+ 新增${kind}</button>${kind==='角色'?'<span class="muted">创建空白角色或从素材库添加</span>':''}</div>
${assetBatchBar}
<div class="grid" style="margin-top:12px">${cards||'<p class="muted">暂无'+kind+'，点上方按钮添加，或点「同步资产」按剧本提取。</p>'}</div>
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
p.assets[key].push(makeAssetV2(key,name,'',assetStyleOf(p),1+Math.floor(Math.random()*8)));
persistPlaylet(p);closeModal();renderPlayletReview();
}
function submitAddAsset(){const v=($('#plm-asset-name')?.value||'').trim();if(!v)return alert('先填写名称');addAssetByName(state.playletAssetTab,v)}
function deletePlayletAsset(kind,id){const p=currentPlaylet();if(!p)return;const key=ASSET_KIND_KEY[kind];p.assets[key]=(p.assets[key]||[]).filter(a=>a.id!==id);persistPlaylet(p);renderPlayletReview()}
const assetBusy=new Set();
function isAssetBusy(id){return assetBusy.has(id)}
// ----- base-portrait framing guard (V15) -----
// A character's base image is ONE single front full-body portrait. Composed
// descriptions are portrait-form already, but a user-edited / imported desc
// may lack the framing — append the framing suffix to the SENT prompt only;
// the stored 描述 is never modified. Prompts that carry 三视图 wording are
// the original's own verbatim data and are sent exactly as stored.
const PORTRAIT_FRAME_SUFFIX='，单人正面全身站立，纯白色背景，全身完整入镜不裁切';
function portraitPrompt(text){
const t=String(text||'');
if(!t||t.includes('三视图'))return t;
return t+PORTRAIT_FRAME_SUFFIX;
}
// ----- prop object-only guard (V22.11) -----
// A prop's base image is the OBJECT ALONE on pure white — the original's
// prop cards never show a scene or a person. Stored prop descriptions are
// composed from script sentences and seed text, so their BODIES routinely
// carry scene/person clauses （摩托车 "停在草庐门前，与古风环境形成强烈
// 的反差萌"; 白马 "由南宫英雄牵着出场") that the composed object-only
// headline cannot outvote — the live template project shipped exactly
// those two defects: a 摩托车 WITH a background and a 白马 WITH a person
// holding it. The guard is appended to the SENT prompt only, as a closing
// highest-priority clause that explicitly overrides earlier scene/person
// wording; the stored 描述 is never modified. The ban targets PEOPLE and
// SCENERY only — a prop may itself be an animal （白马） or a vehicle, and
// the guard never bans the prop subject itself. A prompt that already
// carries the guard's marker is sent unchanged (no double-append).
const PROP_GUARD_SUFFIX='。画面要求（最高优先级）：只呈现道具本体，道具主体单独呈现，纯白色背景，无场景、无环境；画面中不得出现任何人物、人形、骑手或驾驶者；若前文描述涉及场景、环境或人物，一律以本句为准将其忽略；道具主体居中并尽量占满画面，完整呈现不裁切。';
function propPrompt(text){
const t=String(text||'');
if(!t||t.includes('只呈现道具本体'))return t;
return t+PROP_GUARD_SUFFIX;
}
// ----- bounded image storage + compaction (V22.10) -----
// Live V22.9 verification proved the generation + composition pipeline
// works end-to-end against real Agnes (resp=b64 for portrait and strip,
// the composed sheet file is 4 panels, the note is clean) — and exposed
// the ONLY remaining blocker in the generation's own diag line:
// 「正面照存储=data-oversize，本地存储写入失败（空间不足…）」. The raw
// base64 portrait alone exceeds the 2,000,000-char store budget, and the
// stored playlet JSON (data-URI portraits / strips / sheets / keyframes,
// including the raw strip duplicated next to every composed sheet) had
// grown past the origin quota, so persists failed. Storage economics,
// fixed durably:
// 1. COMPRESS BEFORE STORING. Every data-URI image the playlet asset
//    flows store (portraits, strips, composed sheets, scene/prop images,
//    keyframes) is re-encoded through a canvas to a bounded JPEG first:
//    max dimension 1024px for portraits, 1280px for the rest, quality
//    0.85, with harder passes (smaller + lower quality) while the result
//    is still above the per-image budget of 600,000 chars. Keyframe
//    history REFERENCE thumbnails are bounded harder (256px / 80,000
//    chars) — they are display records, not generation inputs. An
//    oversize image is compressed, never refused; if no canvas/Image
//    exists (test harness) or the image cannot load, the original value
//    is kept — compression never loses an image.
// 2. NO BULK DUPLICATES. look.tvStripSrc keeps the raw strip ONLY when
//    it is an http(s) URL; a data-URI strip is dropped once the sheet is
//    stored (composed sheet, or the strip itself as the fallback sheet).
// 3. ONE-TIME COMPACTION. When the stored playlet data is large at load
//    (or a persist fails), compactPlayletStorage() re-encodes every
//    stored data-URI image in place and drops strip duplicates, so
//    bloated legacy data shrinks and persists land again. It downscales
//    only — a current portrait / sheet / keyframe image is never
//    deleted — and it is idempotent (an already-bounded image is
//    returned unchanged, so a second pass changes nothing).
const IMG_STORE_BUDGET_CHARS=600000;
const IMG_STORE_THUMB_BUDGET_CHARS=80000;
const IMG_STORE_COMPACT_THRESHOLD_CHARS=1000000;
function encodeCanvasJpeg(img,tw,th,q){
if(typeof document==='undefined')return '';
let cv;try{cv=document.createElement('canvas')}catch(e){return ''}
if(!cv||typeof cv.getContext!=='function'||typeof cv.toDataURL!=='function')return '';
cv.width=Math.max(1,tw);cv.height=Math.max(1,th);
const ctx=cv.getContext('2d');if(!ctx||typeof ctx.drawImage!=='function')return '';
ctx.fillStyle='#ffffff';ctx.fillRect(0,0,cv.width,cv.height);
ctx.drawImage(img,0,0,cv.width,cv.height);
try{const out=cv.toDataURL('image/jpeg',q);return (typeof out==='string'&&out.indexOf('data:image/')===0)?out:''}catch(e){return ''}
}
async function compressImageForStore(src,opts){
const maxDim=(opts&&opts.maxDim)||1280;
const budget=(opts&&opts.budget)||IMG_STORE_BUDGET_CHARS;
if(typeof src!=='string'||src.indexOf('data:image/')!==0)return src;
if(typeof Image==='undefined')return src;
let img;
try{img=await loadSheetImage(src)}catch(e){return src}
const w=img.naturalWidth||img.width||0,h=img.naturalHeight||img.height||0;
if(!w||!h)return src;
if(Math.max(w,h)<=maxDim&&src.length<=budget)return src;
let scale=Math.min(1,maxDim/Math.max(w,h)),q=0.85,best='';
for(let pass=0;pass<3;pass++){
  const out=encodeCanvasJpeg(img,Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale)),q);
  if(!out)return src;
  if(!best||out.length<best.length)best=out;
  if(out.length<=budget)break;
  scale*=0.7;q=Math.max(0.6,q-0.15);
}
return best&&best.length<src.length?best:src;
}
async function compactPlayletProject(p){
if(!p)return false;
let changed=false;
const setF=(obj,key,val)=>{if(typeof val==='string'&&obj[key]!==val){obj[key]=val;changed=true}};
normalizePlayletAssets(p);
for(const key of ['characters','scenes','props']){
  for(const a of (p.assets&&p.assets[key])||[]){
    for(const look of assetLooks(a)){
      if(typeof look.src==='string'&&look.src.indexOf('data:image/')===0)setF(look,'src',await compressImageForStore(look.src,{maxDim:key==='characters'?1024:1280}));
      if(typeof look.threeViewSrc==='string'&&look.threeViewSrc.indexOf('data:image/')===0)setF(look,'threeViewSrc',await compressImageForStore(look.threeViewSrc,{maxDim:1280}));
      if(typeof look.tvStripSrc==='string'&&look.tvStripSrc.indexOf('data:')===0){
        if(look.threeViewSrc){setF(look,'tvStripSrc','')}
        else{const cs=await compressImageForStore(look.tvStripSrc,{maxDim:1280});setF(look,'threeViewSrc',cs);setF(look,'tvStripSrc','');if(cs)look.tvFallback=true}
      }
    }
    assetLooks(a);
  }
}
for(const ep of p.episodes||[]){
  for(const sh of ep.shots||[]){
    for(const sg of sh.segments||[]){
      if(sg.src&&sg.src.indexOf('data:image/')===0)setF(sg,'src',await compressImageForStore(sg.src,{maxDim:1280}));
      for(const hst of sg.kfHist||[]){
        if(hst.src&&hst.src.indexOf('data:image/')===0)setF(hst,'src',await compressImageForStore(hst.src,{maxDim:1280}));
        for(const rf of hst.refs||[]){if(rf.src&&rf.src.indexOf('data:image/')===0)setF(rf,'src',await compressImageForStore(rf.src,{maxDim:256,budget:IMG_STORE_THUMB_BUDGET_CHARS}))}
      }
    }
  }
}
return changed;
}
let _compactRunning=false,_compactScheduled=false;
async function compactPlayletStorage(){
if(_compactRunning)return false;
_compactRunning=true;
try{
  let changed=false;
  const list=playlets();
  for(const p of list){if(await compactPlayletProject(p))changed=true}
  let tpl=null;try{tpl=templatePlaylet()}catch(e){}
  if(tpl&&await compactPlayletProject(tpl))changed=true;
  if(changed){savePlaylets(list);if(tpl)persistTemplatePlaylet(tpl)}
  return changed;
}catch(e){return false}
finally{_compactRunning=false}
}
function schedulePlayletCompaction(){
if(_compactScheduled||_compactRunning)return;
_compactScheduled=true;
const run=()=>{compactPlayletStorage().then(()=>{_compactScheduled=false},()=>{_compactScheduled=false})};
if(typeof setTimeout==='function')setTimeout(run,0);else run();
}
function maybeCompactPlayletStorage(){
if(estimateStoredChars()>IMG_STORE_COMPACT_THRESHOLD_CHARS)schedulePlayletCompaction();
}
// ----- base64 portrait storage + localStorage quota guard (V22.6) -----
// V22.5 made the three-view STRIP a Data URI, but the character PORTRAIT
// was still stored as an Agnes CDN http URL — and that CDN sends no CORS
// headers, so composeThreeViewSheet still fell back at file level (the
// display guarantee covered what the user sees, but the downloaded/stored
// sheet was the 3-panel strip). Portraits are now requested as base64 on
// Agnes-shaped configs too (callReal wantB64). V22.7 NOTE: the V22.6
// claim that this makes a fresh portrait "itself a Data URI" did NOT
// hold live — it holds only when the provider actually returns b64_json,
// which was verified solely against our own mock. storePortraitSrc now
// records what really arrived and what was stored (see below).
// A Data URI portrait is large and localStorage is ~5MB per origin
// (measured in UTF-16 code units, so ~2.5M chars), so the store is
// guarded: if the projected total would pass the budget, the HTTP URL is
// stored instead and the look is flagged honestly (portraitB64=false).
// Generation NEVER fails on storage: LS.set also swallows quota errors.
const PORTRAIT_STORE_BUDGET_CHARS=2000000;
function estimateStoredChars(){
let n=0;
try{
  ['pavo_playlets','pavo_playlet_template','pavo_playlet_samples'].forEach(k=>{
    const v=localStorage.getItem(k);if(typeof v==='string')n+=v.length;
  });
}catch(e){}
return n;
}
function portraitStoreFits(dataUri,oldSrc){
return estimateStoredChars()-String(oldSrc||'').length+String(dataUri||'').length<=PORTRAIT_STORE_BUDGET_CHARS;
}
// Stores a generated portrait on the look. Returns true when the stored
// value is a Data URI (portraitB64=true — canvas-safe for three-view
// composition); false when a URL is stored (quota fallback or a plain URL
// result). A Data URI that does not fit and has no URL to fall back to is
// kept anyway — losing the image is worse than the (last-resort-guarded)
// quota risk at persist time.
// V22.7: the store DECISION is recorded on look.portraitStore ('data' |
// 'data-oversize' | 'url-budget' | 'url-response') together with the
// provider diag from the generation (look.portraitDiag = {req, dropped,
// resp, store}). Before this, a URL store was silent — the live V22.6
// failure could not be attributed to the provider's response shape, the
// retry ladder, or this budget from anything the app recorded.
function storePortraitSrc(look,dataUri,httpUrl,diag){
look.portraitB64=false;
let store;
if(typeof dataUri==='string'&&dataUri.indexOf('data:')===0){
  // V22.10: callers compress before storing (compressImageForStore), so
  // an oversize arrival reaches this guard already bounded; the store
  // token records when compression produced the stored value
  // ('data-compressed'), and 'data-oversize' survives only for the
  // residual case — compressed, still over the total budget, and no URL
  // to fall back to (the image is kept; losing it is worse).
  const dataStore=(diag&&diag.compressed)?'data-compressed':'data';
  if(portraitStoreFits(dataUri,look.src||'')){look.src=dataUri;look.portraitB64=true;store=dataStore}
  else if(typeof httpUrl==='string'&&httpUrl){look.src=httpUrl;look.portraitB64=false;store='url-budget'}
  else{look.src=dataUri;look.portraitB64=true;store=(diag&&diag.compressed)?'data-compressed':'data-oversize'}
}else{
  look.src=dataUri||'';look.portraitB64=false;store='url-response';
}
look.portraitStore=store;
look.portraitDiag={req:!!(diag&&diag.b64Req),dropped:!!(diag&&diag.b64Dropped),resp:(diag&&diag.respShape)||'',store,compressed:!!(diag&&diag.compressed)};
return look.portraitB64;
}
async function regenAssetCore(p,kind,a,ctrl){
const looks=assetLooks(a);const look=looks[0];
try{
const rawPrompt=look.desc||(kind+'形象：'+a.name+'（'+(p.style||'短剧风格')+'）');
const styledPrompt=withStyle(rawPrompt,p);
const sendPrompt=ASSET_KIND_KEY[kind]==='characters'?portraitPrompt(styledPrompt):ASSET_KIND_KEY[kind]==='props'?propPrompt(styledPrompt):styledPrompt;
// V22.3: character base portraits are requested at an explicit 9:16 ratio —
// before this, no ratio parameter was sent at all and the provider's
// default aspect decided the framing (see QA.md V22.3).
// V22.6: character portraits are also requested as base64 (wantB64) on
// Agnes-shaped configs, so the stored portrait is a Data URI and the
// three-view sheet can compose end-to-end; scenes/props keep the URL flow.
const genOpts={onPoll:()=>ctrl&&ctrl.boost(5)};
if(ASSET_KIND_KEY[kind]==='characters'){genOpts.ratio='9:16';genOpts.wantB64=true}
const r=await genMedia('image',sendPrompt,genOpts);
if(r.real&&r.url){
  if(ASSET_KIND_KEY[kind]==='characters'){
    // V22.10: the portrait is compressed to a bounded JPEG before it is
    // stored (see the storage block above); the store diag records it.
    const pUrl=await compressImageForStore(r.url,{maxDim:1024});
    storePortraitSrc(look,pUrl,r.httpUrl,Object.assign({},r.diag||{},{compressed:pUrl!==r.url}));
    a.src=assetMainSrc(a)||pUrl;
  }
  else{const sUrl=await compressImageForStore(r.url,{maxDim:1280});look.src=sUrl;a.src=sUrl}
  a.demoNote=''
}
else{a.grad=1+Math.floor(Math.random()*8);look.grad=a.grad;a.src='';a.demoNote='演示模式：未配置图像API，已用占位图刷新'+demoStyleSuffix(p)}
return true;
}catch(e){a.demoNote='真实 API 调用失败：'+e.message;return false}
}
async function regenPlayletAsset(kind,id){
const p=currentPlaylet();if(!p)return;const key=ASSET_KIND_KEY[kind];const a=(p.assets[key]||[]).find(x=>x.id===id);if(!a)return;
assetBusy.add(a.id);renderPlayletReview();
const ctrl=startGenProgress('asset-'+a.id);
const okFlag=await regenAssetCore(p,kind,a,ctrl);
ctrl.finish(okFlag);
assetBusy.delete(a.id);
persistPlaylet(p);renderPlayletReview();
}
// ----- asset library batch-select (V13) -----
function toggleAssetBatch(){state.assetBatch=!state.assetBatch;if(!state.assetBatch)state.assetBatchSel=[];renderPlayletReview()}
function toggleAssetBatchSel(key,id,on){const k=key+':'+id;state.assetBatchSel=on?Array.from(new Set(state.assetBatchSel.concat(k))):state.assetBatchSel.filter(x=>x!==k);renderPlayletReview()}
function assetBatchSelectPage(){const p=currentPlaylet();if(!p)return;const key=ASSET_KIND_KEY[state.playletAssetTab];const ids=playletAssetsOf(p,state.playletAssetTab).map(a=>key+':'+a.id);state.assetBatchSel=Array.from(new Set(state.assetBatchSel.concat(ids)));renderPlayletReview()}
function assetBatchClear(){state.assetBatchSel=[];renderPlayletReview()}
async function batchGenSelectedAssets(){
const p=currentPlaylet();if(!p||!state.assetBatchSel.length)return;
const items=state.assetBatchSel.map(sel=>{const ci=sel.indexOf(':');const key=sel.slice(0,ci),id=sel.slice(ci+1);const kind=ASSET_KINDS.find(k=>ASSET_KIND_KEY[k]===key);const a=(p.assets[key]||[]).find(x=>x.id===id);return a?{kind,key,a}:null}).filter(Boolean);
if(!items.length)return;
state.assetBatchBusy=true;
items.forEach(it=>assetBusy.add(it.a.id));
renderPlayletReview();
const overall=startGenProgress('assetbatch',{manual:true});
let done=0,okN=0,failN=0;
await runPool(items,3,async it=>{
  const ctrl=startGenProgress('asset-'+it.a.id);
  const okFlag=await regenAssetCore(p,it.kind,it.a,ctrl);
  ctrl.finish(okFlag);
  assetBusy.delete(it.a.id);
  if(okFlag)okN++;else failN++;
  done++;overall.set(done/items.length*90);
});
overall.finish(failN===0);
state.lastBatchSummary={ok:okN,fail:failN,total:items.length};
state.assetBatchBusy=false;
persistPlaylet(p);renderPlayletReview();
alert('批量生成资产完成：成功 '+okN+'、失败 '+failN+'（'+(isConfigured('image')?'真实API':'演示模式')+'）。');
}


// ----- step 3: 分集视频 + episode detail -----
async function genMedia(cap,prompt,opts={}){
  if(isConfigured(cap)){const r=await callReal(cap,prompt,opts);return{url:r.url||'',real:true,refUsed:!!r.refUsed,refDropped:!!r.refDropped,b64:!!r.b64,httpUrl:r.httpUrl||'',diag:r.diag||null}}
  await new Promise(r=>setTimeout(r,1200));
  return{url:'',real:false};
}
// ----- step-3 reference wiring (V17) -----
// A shot's @refs ("张飞 - 基础形象", "隆中 - 雪景", or a bare asset name)
// resolve against the project's OWN asset library, and generation feeds the
// referenced looks' generated images back in as reference inputs: keyframes
// are generated image-to-image from them, videos use keyframe/reference
// modes. Before V17 the refs were display-only chips and generation never
// read a single asset image.
function parseRefLabel(r){
  const parts=String(r||'').trim().split(/\s+-\s+/);
  return{name:(parts[0]||'').trim(),look:(parts[1]||'').trim()};
}
function findPlayletAsset(p,name){
  for(const kind of ['角色','场景','道具']){const a=playletAssetsOf(p,kind).find(x=>x.name===name);if(a)return{a,kind}}
  return null;
}
function resolveShotRefs(p,sh,sg){
  const out=[];const seen=new Set();
  const push=(name,lookName)=>{
    name=String(name||'').trim();if(!name)return;
    const f=findPlayletAsset(p,name);if(!f)return;
    const looks=assetLooks(f.a);
    const look=(lookName&&looks.find(l=>l.name===lookName))||looks[0];if(!look)return;
    const key=f.a.name+'|'+look.name;if(seen.has(key))return;seen.add(key);
    out.push({name:f.a.name,lookName:look.name,kind:f.kind,src:look.src||''});
  };
  (sh.refs||[]).forEach(r=>{const pr=parseRefLabel(r);push(pr.name,pr.look)});
  // @mentions inside the shot/segment prompt text that sh.refs does not cover
  const text=(sh.prompt||'')+' '+(sg?(sg.prompt||''):'');
  if(text.includes('@')){
    ['角色','场景','道具'].forEach(kind=>{playletAssetsOf(p,kind).forEach(a=>{
      const idx=text.indexOf('@'+a.name);if(idx<0)return;
      const rest=text.slice(idx+a.name.length+1);
      const lm=rest.match(/^\s*-\s*([一-龥A-Za-z0-9·]+)/)||rest.match(/^\s+-\s+([一-龥A-Za-z0-9·]+)/);
      push(a.name,lm?lm[1]:'');
    })});
  }
  return out;
}
function refImgNames(refs){return new Set(refs.filter(r=>isRealImageSrc(r.src)).map(r=>r.name))}
function segDone(seg){return seg.video==='已生成'}
function shotStatus(sh){const segs=sh.segments||[];if(segs.some(s=>s.status==='正在生成'))return'正在生成';if(segs.length&&segs.every(segDone))return'已生成';return'未生成'}
function shotStatusTag(sh){const st=shotStatus(sh);const cls=st==='已生成'?'tag-ok':st==='正在生成'?'tag-run':'tag-none';return `<span class="badge ${cls}">${st}</span>`}

// ----- V22.19.2 storyboard generation （分镜资料） -----
// Fresh projects used to ship with generic placeholder shots （开场/冲突升级…
// with stock prompts) that looked like a storyboard but carried no script
// content, no dialogue/scene/characters, and no way to (re)build them after
// the asset step. Now an episode with no shots — or only those placeholders —
// shows a clear 生成分镜 action at step 3 and in the episode detail; the
// storyboard is built from the episode script/outline via the configured
// Agent LLM (structured JSON) or a deterministic local split (honestly
// labeled 本地拆分（演示）). 重新生成分镜 is non-destructive: the old shot
// list is archived on ep.shotHistory and generated keyframes/videos carry
// over by shot index into the new shots' history.
const storyboardBusy=new Set();
function isPlaceholderShot(sh){return !!sh&&SHOT_NAMES.includes(sh.name)&&SHOT_PROMPTS.includes(sh.prompt)}
function episodeNeedsStoryboard(ep){const shots=(ep&&ep.shots)||[];return !shots.length||shots.every(isPlaceholderShot)}
function shotDuration(sh){if(sh&&typeof sh.duration==='number'&&sh.duration>0)return sh.duration;return (sh&&sh.segments||[]).reduce((a,s)=>a+(s.duration||0),0)}
function storyboardSourceText(p,ep){
  const parsed=splitScriptEpisodes(p.scriptText||'');
  const mine=parsed[ep.n-1];
  if(mine&&mine.text)return mine.text;
  return [p.scriptText||'',p.ideaText||'',(p.outline&&p.outline.summary)||'',ep.title||''].filter(Boolean).join('\n');
}
function storyboardAssetNames(p,kind){return playletAssetsOf(p,kind).map(a=>a.name)}
function extractDialogue(text){
  const out=[];const re=/([一-龥A-Za-z0-9·]{2,6})(?:（[^）]*）|\([^)]*\))?\s*[：:]\s*[“"]([^”"]{1,120})[”"]/g;let m;
  while((m=re.exec(String(text||'')))!==null){if(!SPEAKER_STOP.has(m[1]))out.push(m[1]+'：“'+m[2]+'”')}
  if(!out.length){const re2=/[“"]([^”"]{2,80})[”"]/g;while((m=re2.exec(String(text||'')))!==null)out.push('“'+m[1]+'”')}
  return out;
}
function makeStoryboardShot(p,spec){
  const chars=(Array.isArray(spec.characters)?spec.characters:String(spec.characters||'').split(/[、,，/]/)).map(x=>String(x).trim()).filter(Boolean).slice(0,6);
  const scene=String(spec.scene||'').trim();
  const duration=Math.max(2,Math.min(15,Math.round(+spec.duration)||6));
  const prompt=String(spec.prompt||'').trim();
  const refs=[];
  const addRef=name=>{if(name&&findPlayletAsset(p,name)&&!refs.some(r=>parseRefLabel(r).name===name))refs.push(name+' - 基础形象')};
  chars.forEach(addRef);addRef(scene);
  (Array.isArray(spec.refs)?spec.refs:[]).forEach(r=>addRef(parseRefLabel(r).name));
  const seg=makeSeg(1);seg.duration=duration;seg.prompt=prompt;
  return{name:String(spec.name||'分镜').trim().slice(0,40)||'分镜',prompt,dialogue:String(spec.dialogue||'').trim(),scene,characters:chars,duration,refs,segments:[seg]};
}
function localStoryboardShots(p,ep){
  const text=storyboardSourceText(p,ep);
  const charNames=storyboardAssetNames(p,'角色'),sceneNames=storyboardAssetNames(p,'场景'),propNames=storyboardAssetNames(p,'道具');
  // Beats: 【heading】 blocks, △画面 lines, else sentences.
  // Sentence split that respects “…” dialogue quotes (splitting inside a
  // quote would orphan it and dialogue extraction would miss the line).
  const splitSentences=t=>{const out=[];let cur='',q=false;for(const ch of String(t)){cur+=ch;if(ch==='“')q=true;else if(ch==='”')q=false;else if(!q&&'。！？!?'.includes(ch)){out.push(cur);cur=''}}if(cur.trim())out.push(cur);return out.map(x=>x.trim()).filter(x=>x.length>6)};
  let beats=[];
  const headed=String(text).split(/(?=【[^】]{1,20}】)/).map(x=>x.trim()).filter(x=>x.length>8);
  if(headed.length>1)beats=headed.flatMap(h=>{const parts=splitSentences(h);return parts.length>1?parts:[h]});
  else beats=String(text).split(/(?=△\s*画面[：:])|\n+/).map(x=>x.trim()).filter(x=>x.length>8);
  if(beats.length<3)beats=splitSentences(text);
  if(!beats.length)beats=[(p.outline&&p.outline.summary)||ep.title||p.title];
  beats=beats.slice(0,8);
  while(beats.length<3)beats.push(beats[beats.length-1]);
  const phases=['开场','冲突升级','关键转折','人物抉择','悬念收尾','余波','新线索','收束'];
  return beats.map((beat,i)=>{
    const clean=beat.replace(/^【([^】]+)】/,'$1：').replace(/△\s*(画面|台词)[：:]/g,'').replace(/\s+/g,' ').trim();
    const heading=(beat.match(/^【([^】]{1,20})】/)||[])[1]||'';
    const chars=charNames.filter(n=>clean.includes(n));
    extractDialogue(clean).forEach(d=>{const sp=d.split('：')[0];if(charNames.includes(sp)&&!chars.includes(sp))chars.push(sp)});
    const useChars=(chars.length?chars:charNames.slice(0,2)).slice(0,4);
    const scene=sceneNames.find(n=>clean.includes(n))||sceneNames[0]||'主场景';
    const props=propNames.filter(n=>clean.includes(n));
    const dialogue=extractDialogue(clean).join(' ');
    const action=clean.replace(/[“"][^”"]*[”"]/g,'').slice(0,140);
    const atRefs=useChars.concat([scene],props).map(n=>'@'+n+' - 基础形象').join('、');
    const prompt=(atRefs?atRefs+'，':'')+action+'。镜头：'+['全景交代环境，人物入画','中景跟拍，冲突正面展开','近景特写，情绪与关键信息放大','过肩镜头，人物作出抉择','拉远收尾，留下悬念'][i%5]+'，画面连贯，人物形象与资产库一致。';
    const duration=dialogue?Math.max(4,Math.min(12,4+Math.round(dialogue.length/14))):5+(i%4);
    return makeStoryboardShot(p,{name:heading||(phases[i%phases.length]+'·'+ep.title),duration,scene,characters:useChars,dialogue,prompt,refs:props});
  });
}
async function llmStoryboardShots(p,ep){
  if(!isConfigured('llm'))return null;
  const assets=['角色：'+storyboardAssetNames(p,'角色').join('、'),'场景：'+storyboardAssetNames(p,'场景').join('、'),'道具：'+storyboardAssetNames(p,'道具').join('、')].join('\n');
  const prompt='请把下面这一集短剧拆成分镜，只输出 JSON（不要多余文字）：{"shots":[{"name":"分镜名","duration":6,"scene":"场景名（优先用资产库场景）","characters":["出场角色名"],"dialogue":"说话人：“台词”（没有台词留空）","prompt":"画面生成提示词（写清人物动作、表情、镜头景别；引用资产写 @资产名 - 基础形象）"}]}\n要求：5-10 个分镜，duration 为 4-12 的整数秒，台词尽量取自原文，角色/场景优先用资产库里的名字。\n项目：《'+p.title+'》第'+ep.n+'集 '+ep.title+'，风格：'+(p.style||'未选择')+'，比例：'+(p.ratio||'9:16')+'\n资产库：\n'+assets+'\n本集剧本/大纲：\n'+storyboardSourceText(p,ep).slice(0,6000);
  try{
    const r=await callReal('llm',prompt,{});
    const m=String(r.text||'').match(/\{[\s\S]*\}/);if(!m)return null;
    const j=JSON.parse(m[0]);
    const raw=Array.isArray(j)?j:(j&&j.shots);
    if(!Array.isArray(raw)||!raw.length)return null;
    const shots=raw.slice(0,12).filter(x=>x&&(x.prompt||x.name)).map(x=>makeStoryboardShot(p,x));
    return shots.length?shots:null;
  }catch(e){return null}
}
function carryShotMedia(oldShots,newShots){
  const mergeInto=(seg,oldSeg)=>{
    normalizeSegMedia(seg);normalizeSegMedia(oldSeg);
    seg.kfHist=(seg.kfHist||[]).concat(oldSeg.kfHist||[]);
    seg.videoHist=(seg.videoHist||[]).concat(oldSeg.videoHist||[]);
    if(oldSeg.src){seg.src=oldSeg.src;seg.kf=oldSeg.kf;seg.kfNote=oldSeg.kfNote||'';seg.kfSel=seg.kfHist.length-1}
    if(oldSeg.videoUrl){seg.videoUrl=oldSeg.videoUrl;seg.video=oldSeg.video;seg.videoNote=oldSeg.videoNote||'';seg.videoSel=seg.videoHist.length-1;seg.status='已生成'}
    seg.log=(seg.log||[]).concat(oldSeg.log||[],[new Date().toLocaleTimeString()+' 重新生成分镜：已保留此前生成的分镜图/视频到历史记录']);
  };
  (oldShots||[]).forEach((osh,i)=>{
    const target=newShots[Math.min(i,newShots.length-1)];if(!target)return;
    (osh.segments||[]).forEach(osg=>mergeInto(target.segments[0],osg));
  });
}
async function generateStoryboard(epN){
  const p=currentPlaylet();if(!p)return false;
  const ep=(p.episodes||[]).find(e=>e.n===epN);if(!ep)return false;
  const key=p.id+'|'+epN;if(storyboardBusy.has(key))return false;
  storyboardBusy.add(key);renderPlayletReview();
  try{
    let shots=await llmStoryboardShots(p,ep);
    let source='Agent LLM';
    if(!shots){shots=localStoryboardShots(p,ep);source=isConfigured('llm')?'本地拆分（演示，Agent 未返回可用分镜）':'本地拆分（演示）'}
    const oldShots=ep.shots||[];
    const hadMedia=oldShots.some(sh=>(sh.segments||[]).some(sg=>sg.src||sg.videoUrl||(sg.kfHist||[]).length||(sg.videoHist||[]).length));
    if(oldShots.length&&!episodeNeedsStoryboard(ep)){
      ep.shotHistory=ep.shotHistory||[];
      ep.shotHistory.push({time:fmtDateTime(new Date()),source:ep.storyboardSource||'',shots:oldShots});
    }
    if(hadMedia)carryShotMedia(oldShots,shots);
    ep.shots=shots;ep.storyboardSource=source;ep.storyboardAt=fmtDateTime(new Date());
    delete ep.stats;ep.final=false;
    state.playletShot=0;
    persistPlaylet(p);
    return true;
  }finally{storyboardBusy.delete(key);renderPlayletReview()}
}
function regenStoryboard(epN){
  const p=currentPlaylet();if(!p)return;
  const ep=(p.episodes||[]).find(e=>e.n===epN);if(!ep)return;
  if(episodeNeedsStoryboard(ep)){generateStoryboard(epN);return}
  openModal(`<h3>重新生成分镜 · 第${ep.n}集 ${esc(ep.title)}</h3><p>将按本集剧本/大纲重新拆分分镜（${isConfigured('llm')?'使用已配置的 Agent LLM':'未配置 Agent API，使用本地拆分演示'}），替换当前 ${(ep.shots||[]).length} 个分镜。</p><p class="muted">不删除已有成果：旧分镜表会存档在本集历史中；已生成的分镜图/视频按分镜序号保留到新分镜的历史记录里，可随时切回。</p><div class="row" style="margin-top:12px"><button class="primary" onclick="confirmRegenStoryboard(${ep.n})">重新生成分镜</button><button onclick="closeModal()">取消</button></div>`);
}
async function confirmRegenStoryboard(epN){closeModal();await generateStoryboard(epN)}
async function generateAllStoryboards(){
  const p=currentPlaylet();if(!p)return;
  const todo=(p.episodes||[]).filter(episodeNeedsStoryboard);
  for(const ep of todo)await generateStoryboard(ep.n);
  if(todo.length)alert('已为 '+todo.length+' 集生成分镜，可打开分集逐镜查看、编辑或重新生成。');
}

function episodeStats(p,ep){
  if(ep.stats)return{chars:ep.stats.chars,scenes:ep.stats.scenes,shots:ep.stats.shots,secs:ep.stats.secs};
  const secs=(ep.shots||[]).reduce((a,sh)=>a+(sh.segments||[]).reduce((x,s)=>x+(s.duration||0),0),0);
  const shots=(ep.shots||[]).length;
  return{chars:playletAssetsOf(p,'角色').length,scenes:playletAssetsOf(p,'场景').length,shots,secs};
}
// ----- asset detail view (V12, template-project layout) -----
function goAssetDetail(key,idx){
const p=currentPlaylet();if(!p)return;
state.playletAssetDetail={type:key,idx};state.playletAssetLook=0;state.pladView='main';
location.hash='#/playlet/review/'+p.id+'/asset/'+key+'/'+idx;
}
function backToAssetLibrary(){
const p=currentPlaylet();state.playletAssetDetail=null;state.playletAssetLook=0;clearBatchState();
if(p)location.hash='#/playlet/review/'+p.id;
}
function currentAssetDetail(){
const p=currentPlaylet();if(!p||!state.playletAssetDetail)return null;
normalizePlayletAssets(p);
const d=state.playletAssetDetail;const a=(p.assets[d.type]||[])[d.idx];if(!a)return null;
const looks=assetLooks(a);const li=Math.max(0,Math.min(state.playletAssetLook||0,looks.length-1));
return{p,a,d,looks,look:looks[li],li};
}
function selectPlayletLook(i){state.playletAssetLook=i;renderPlayletReview()}
function setPladView(v){state.pladView=v;renderPlayletReview()}
function addPlayletLook(){
const c=currentAssetDetail();if(!c)return;
const name=prompt('新形象名称','新形象');if(name===null)return;
c.a.looks.push(makePlayletLook(name.trim()||'新形象',c.look.desc,c.a.grad||1));
c.a.gen=c.a.looks.length;state.playletAssetLook=c.a.looks.length-1;
persistPlaylet(c.p);renderPlayletReview();
}
function pladDescCount(){const t=$('#plad-desc');const c=$('#plad-desc-count');if(t&&c)c.textContent=t.value.length+'/1200'}
function pladVoiceCount(){const t=$('#plad-voice');const c=$('#plad-voice-count');if(t&&c)c.textContent=t.value.length+'/100'}
function savePlayletAssetDetail(){
const c=currentAssetDetail();if(!c)return;const p=c.p,a=c.a;
const nameEl=$('#plad-name');if(nameEl&&nameEl.value.trim())a.name=nameEl.value.trim();
const lookNameEl=$('#plad-lookname');if(lookNameEl&&lookNameEl.value.trim())c.look.name=lookNameEl.value.trim();
const descEl=$('#plad-desc');if(descEl)c.look.desc=descEl.value.slice(0,1200);
const voiceEl=$('#plad-voice');if(voiceEl)a.voiceDesc=voiceEl.value.slice(0,100);
const applyAll=$('#plad-voice-all');if(applyAll)a.voiceApplyAll=applyAll.checked;
a.episodes=[...document.querySelectorAll('.plad-ep-check')].filter(x=>x.checked).map(x=>+x.value);
a.gen=assetLooks(a).length;
persistPlaylet(p);renderPlayletReview();alert('已保存（本地）。');
}
async function genPlayletAssetImage(){
const c=currentAssetDetail();if(!c)return;const{p,a,look}=c;
const descEl=$('#plad-desc');const promptText=(descEl?descEl.value:look.desc)||a.name;
const styledText=withStyle(promptText,p);
const sendPrompt=c.d.type==='characters'?portraitPrompt(styledText):c.d.type==='props'?propPrompt(styledText):styledText;
state.pladBusy=true;renderPlayletReview();
const ctrl=startGenProgress('plad');
try{
const r=await genMedia('image',sendPrompt,{onPoll:()=>ctrl.boost(5),...(c.d.type==='characters'?{ratio:'9:16',wantB64:true}:{})});
if(r.real&&r.url){
  if(c.d.type==='characters'){
    // V22.10: compress before storing (see regenAssetCore).
    const pUrl=await compressImageForStore(r.url,{maxDim:1024});
    storePortraitSrc(look,pUrl,r.httpUrl,Object.assign({},r.diag||{},{compressed:pUrl!==r.url}));
    a.src=assetMainSrc(a)||pUrl;
  }
  else{const sUrl=await compressImageForStore(r.url,{maxDim:1280});look.src=sUrl;a.src=assetMainSrc(a)||sUrl}
  a.demoNote=''
}
else{look.src='';look.grad=1+Math.floor(Math.random()*8);a.demoNote='演示模式：未配置图像API，已生成占位图'+demoStyleSuffix(p)}
ctrl.finish(true);
}catch(e){ctrl.finish(false);a.demoNote='真实 API 调用失败：'+e.message}
state.pladBusy=false;
persistPlaylet(p);renderPlayletReview();
}
function downloadPlayletAssetImage(){
const c=currentAssetDetail();if(!c||!c.look.src)return;
const a=document.createElement('a');a.href=c.look.src;a.download=c.a.name+'-'+c.look.name+'.png';a.target='_blank';a.click();
}
// ----- three-view generation (V13, sheet format fixed in V14) -----
// The look stores the front portrait (src) and the three-view sheet (threeViewSrc) apart.
// The DISPLAYED sheet has four panels — bust close-up / front / side / back —
// exactly like the original site, but since V22.4 only THREE of them are drawn
// by the image model: the model reliably produces full-body front/side/back
// yet will not reliably produce the close-up panel (live inspection,
// 2026-12-06: with the 4-panel spec it substituted a duplicated front view
// for the close-up on 关羽 and 仆人， even with the mannequin template sent).
// So the model is asked for a THREE-panel full-body strip only, and the
// close-up panel is composed deterministically on a canvas afterwards:
// panel 1 is a head-and-shoulders crop of the character's own PORTRAIT,
// panels 2–4 are the model strip at matched height (composeThreeViewSheet).
// The raw strip is kept on look.tvStripSrc for traceability ONLY when it
// is an http(s) URL (V22.10: a data-URI strip is not stored twice); if composition
// is impossible (no portrait, image load/CORS failure) the raw strip is
// stored as the sheet and the note says 三视图（特写拼合失败，仅三格）.
// Flow: no front portrait yet -> generate it first, then the strip (chained, two bars).
// Per the official Agnes image docs, the reference goes in a top-level image: string[]
// field and may be a public URL *or* a Data URI — both are valid references. If the
// provider rejects the field, one text-only retry is made and the look is labeled as
// downgraded. Only a demo CSS placeholder (not a real image at all) cannot serve as a
// reference; that is the one case that falls back to text-to-image with a label.
// The strip uses ratio 16:9 first, with one retry at 3:2 (three full-body
// panels are far narrower than the old four-panel sheet; 21:9 gave the
// model spare width to invent extra panels in).
//
// ----- fixed template control (V22.2; anchoring replaced in V22.3) -----
// Why sheets drifted before V22.2: the prompt was one free-form sentence whose
// dominant variable was the raw look 描述 spliced into the middle — every
// character effectively received a different layout instruction (some stored
// descriptions even carry their own three-view wording, others are plain
// portrait text), the style directive landed after the layout sentence, and
// the ONLY reference sent was the character's own portrait, which anchors
// identity but says nothing about sheet composition — so the model reinvented
// the panel arrangement on every call. 刘备's sheet was canonical by luck,
// not by enforcement.
// The V22.2 fix: the layout is a CONSTANT (THREE_VIEW_SPEC), never improvised.
// The sent prompt is assembled only from the spec's parts, with the character's
// appearance description confined to the single desc slot (the style
// directive rides inside that slot via withStyle, so style can steer the
// look but never the layout).
// V22.2 ALSO sent a second reference — an existing sheet of ANOTHER
// character in the same project — as a "layout anchor", with text
// instructions to copy only its composition. That backfired in real use
// (user screenshot, 2026-12-05): 关羽's regenerated sheet came back with
// 刘备's FACE in the close-up panel. An image model copies reference
// CONTENT; a text instruction cannot fence a reference image into
// "layout only". The logic was wrong, not the wording.
// V22.3: sibling anchoring is removed entirely — no character's sheet is
// ever sent as a reference for another character. The second reference is
// now ONE fixed template image shipped with the site
// (assets/threeview-template.jpg): a featureless gray mannequin sheet.
// It carries the layout and NO identity, so there is nothing in it to leak.
// V22.4: the template is now a THREE-panel sheet (front / side / back
// mannequins only, extracted from the V22.3 template's own full-body
// figures), matching the 3-panel spec below: the model is no longer asked
// for a close-up panel at all — see the composition note above. The spec
// also bans animals/mounts outright: 南宫英雄's old sheet had the white
// horse from his portrait standing in panel 2, because nothing told the
// model that background content of the portrait stays out of the sheet.
// V22.11: the spec now also fixes FRAMING — each panel's figure must fill
// ≥90% of the panel height, head near the top edge, feet at the bottom
// edge, narrow side margins, with far-shot / small-figure / large-blank
// negatives. Before this the spec fixed panel ORDER and content but said
// nothing about scale, and live sheets came back as far shots: correct
// panels, tiny figures, wide empty margins.
const THREE_VIEW_SPEC={
panels:['正面全身站立','侧面全身站立','背面全身站立'],
layout:'角色设定三视图：一张横版图片，纯白色背景。画面从左到右严格排列恰好三个全身分格，依次为：正面全身站立、侧面全身站立、背面全身站立；三个分格必须是同一个角色、同一套服装与发型，三个分格等高、脚底对齐在同一水平线上，全身完整入镜不裁切；每个分格中的人物必须撑满分格：人物高度不低于分格高度的90%，头顶接近分格上边缘、脚底落在分格下边缘，左右两侧只留很窄的边距；不得使用远景构图，不得让人物在分格中显得过小，不得出现大面积空白留白；分格之间只用干净留白分隔。画面中不得出现任何文字、标签或标注；不得出现面部特写或半身像分格；不得多于或少于三个分格；不得出现动物、坐骑或场景景物，角色手中的物品与正面照保持一致。',
roleSolo:'参考图是该角色的正面照：三个分格中的人物形象与参考图中的正面照完全一致（面部、发型、服装、体型）；只画正面照中的人物本人与其服装，正面照背景中出现的动物、坐骑、道具或景物一律不得画入画面。',
roleDual:'第1张参考图是该角色的正面照，是人物身份的唯一依据：三个分格中人物的面部、发型、服装与体型必须与第1张参考图完全一致，并符合下方外观描述；只画第1张参考图中的人物本人与其服装，第1张参考图背景中出现的动物、坐骑、道具或景物一律不得画入画面；第2张参考图只是一个无脸的灰色人体模型版式模板，只复制它的构图版式（三个分格的排列顺序、每格的取景与占比、纯白色背景），人物的面部只能来自第1张参考图，绝对不要画成第2张参考图中的灰色模型、无脸面孔或素体外观。',
descLead:'角色外观描述（只决定长相与服装，不得改变上述版式）：'
};
// The fixed neutral layout template (V22.3): ONE mannequin sheet shipped
// with the site, loaded once and cached as a data URI (the image API
// accepts Data URI references). Sources, in order: the file next to the
// page (same origin as the page itself), then the canonical GitHub Pages
// copy. Any failure resolves to '' — the caller then falls back to the
// portrait alone and labels the history note honestly （未用版式模板）.
let tvTemplateCache='';
async function loadThreeViewTemplate(){
if(tvTemplateCache)return tvTemplateCache;
const sources=['assets/threeview-template.jpg','https://dingsheng8986.github.io/pavo-clone/assets/threeview-template.jpg'];
for(const src of sources){
  try{
    const r=await fetch(src);
    if(!r||!r.ok)continue;
    const blob=await r.blob();
    const uri=await new Promise((resolve,reject)=>{const fr=new FileReader();fr.onload=()=>resolve(String(fr.result||''));fr.onerror=()=>reject(new Error('template read failed'));fr.readAsDataURL(blob)});
    if(uri&&uri.indexOf('data:image/')===0){tvTemplateCache=uri;return uri}
  }catch(e){/* try the next source */}
}
return '';
}
function threeViewPrompt(a,look,p,dual){
const desc=((look.desc||'').trim()||a.name);
return THREE_VIEW_SPEC.layout+(dual?THREE_VIEW_SPEC.roleDual:THREE_VIEW_SPEC.roleSolo)+THREE_VIEW_SPEC.descLead+withStyle(desc,p);
}
// ----- deterministic close-up composition (V22.4) -----
// The model draws only the 3-panel full-body strip; the bust close-up that
// opens the displayed sheet is cropped from the character's own portrait
// by code, so it is ALWAYS the right face, in the right slot, by
// construction. Geometry lives in the pure helper threeViewComposeGeom so
// it is testable without a canvas: the crop is the portrait's top ~34% of
// height and the horizontally centered ~56% of width (head + shoulders of
// a standard full-body 9:16 portrait); the strip is drawn at its natural
// height to the right of the crop, both panels at one matched height on a
// white field, exported as a JPEG data URI.
function threeViewComposeGeom(pw,ph,sw,sh){
const cropW=Math.max(1,Math.round(pw*0.56));
const cropH=Math.max(1,Math.round(ph*0.34));
const cropX=Math.max(0,Math.round((pw-cropW)/2));
const H=sh;
const p1w=Math.max(1,Math.round(H*cropW/cropH));
return{
canvasW:p1w+sw,canvasH:H,
crop:{x:cropX,y:0,w:cropW,h:cropH},
panel1:{x:0,y:0,w:p1w,h:H},
strip:{x:p1w,y:0,w:sw,h:H}
};
}
function loadSheetImageOnce(src,corsMode){
return new Promise((resolve,reject)=>{
  const img=new Image();
  if(corsMode)img.crossOrigin='anonymous';
  img.onload=()=>resolve(img);
  img.onerror=()=>reject(new Error('sheet image load failed'));
  img.src=src;
});
}
// V22.5 loader chain for composition inputs. A remote image is drawable to
// canvas ONLY when it arrives through a CORS-clean channel; the V22.5
// reproduction (QA.md) pinned the production failure precisely: with
// crossOrigin='anonymous' against the Agnes image CDN (no
// Access-Control-Allow-Origin) the image LOAD ITSELF is refused, and a
// plain load taints the canvas so toDataURL throws SecurityError. Legs, in
// order: (1) data:/blob: sources load directly — always canvas-safe;
// (2) fetch(url, {mode:'cors'}) -> blob -> object URL, which succeeds
// whenever the CDN does send CORS headers; (3) a crossOrigin='anonymous'
// <img> load. If every leg fails the loader rejects and composition falls
// back honestly — for a truly header-less CDN no canvas route exists, and
// the DISPLAY layer guarantees the layout instead (sheetIsFallback).
async function loadSheetImage(src){
if(typeof src!=='string'||!src)throw new Error('sheet image src empty');
if(src.indexOf('data:')===0||src.indexOf('blob:')===0)return loadSheetImageOnce(src,false);
try{
  const r=await fetch(src,{mode:'cors'});
  if(r&&r.ok){const blob=await r.blob();if(blob&&blob.size)return await loadSheetImageOnce(URL.createObjectURL(blob),false)}
}catch(e){/* fall through to the anonymous-img leg */}
return loadSheetImageOnce(src,true);
}
// Compose the final 4-panel sheet: [portrait bust crop | strip].
// V22.7: resolves to a STRUCTURED result {sheet, reason, portraitKind,
// stripKind} — before this it resolved to a bare '' on any failure, so
// the live V22.6 failure (every real sheet still a fallback strip) could
// not be attributed to a leg from anything the app recorded. reason is a
// compact token naming the failing leg: 'portrait-url' / 'strip-url'
// (that input is a remote URL and could not be loaded for drawing — the
// header-less-CDN case proven in the V22.5 reproduction), 'portrait-load'
// / 'strip-load' (a data/blob input that failed to load), 'canvas-export'
// (drawn but toDataURL threw or returned a non-data value), 'no-canvas'
// (no Image/canvas in this environment), 'bad-dims', 'no-portrait',
// 'no-strip'. Composition NEVER blocks the generation; the caller falls
// back to the raw strip and labels it with this reason.
function sheetSrcKind(s){return typeof s!=='string'||!s?'none':(s.indexOf('data:')===0||s.indexOf('blob:')===0)?'data':'url'}
async function composeThreeViewSheet(portraitSrc,stripSrc){
const portraitKind=sheetSrcKind(portraitSrc),stripKind=sheetSrcKind(stripSrc);
const fail=reason=>({sheet:'',reason,portraitKind,stripKind});
if(!portraitSrc)return fail('no-portrait');
if(!stripSrc)return fail('no-strip');
if(typeof Image==='undefined'||typeof document==='undefined'){
  // No loader exists at all: a remote-URL input is still reported as the
  // blocking leg (it is the leg that blocks composition in every real
  // browser probed in V22.5); with both inputs as data the missing
  // canvas is the blocker.
  if(portraitKind==='url')return fail('portrait-url');
  if(stripKind==='url')return fail('strip-url');
  return fail('no-canvas');
}
let pImg,sImg;
try{pImg=await loadSheetImage(portraitSrc)}catch(e){return fail(portraitKind==='url'?'portrait-url':'portrait-load')}
try{sImg=await loadSheetImage(stripSrc)}catch(e){return fail(stripKind==='url'?'strip-url':'strip-load')}
const pw=pImg.naturalWidth||pImg.width||0, ph=pImg.naturalHeight||pImg.height||0;
const sw=sImg.naturalWidth||sImg.width||0, sh=sImg.naturalHeight||sImg.height||0;
if(!pw||!ph||!sw||!sh)return fail('bad-dims');
const g=threeViewComposeGeom(pw,ph,sw,sh);
let cv;
try{cv=document.createElement('canvas')}catch(e){return fail('no-canvas')}
if(!cv||typeof cv.getContext!=='function'||typeof cv.toDataURL!=='function')return fail('no-canvas');
cv.width=g.canvasW;cv.height=g.canvasH;
const ctx=cv.getContext('2d');
if(!ctx||typeof ctx.drawImage!=='function')return fail('no-canvas');
ctx.fillStyle='#ffffff';ctx.fillRect(0,0,g.canvasW,g.canvasH);
ctx.drawImage(pImg,g.crop.x,g.crop.y,g.crop.w,g.crop.h,g.panel1.x,g.panel1.y,g.panel1.w,g.panel1.h);
ctx.drawImage(sImg,g.strip.x,g.strip.y,g.strip.w,g.strip.h);
let out='';
try{out=cv.toDataURL('image/jpeg',0.92)}catch(e){return fail('canvas-export')}
if(typeof out!=='string'||out.indexOf('data:image/')!==0)return fail('canvas-export');
return{sheet:out,reason:'',portraitKind,stripKind};
}
// V22.5: is the stored sheet a raw fallback strip rather than the composed
// 4-panel sheet? The generation-time flag (look.tvFallback) is authoritative
// for new generations; for sheets stored before the flag existed, the
// stored sheet being byte-identical to the raw strip is the same fact (a
// composed sheet is a fresh JPEG data URI, never equal to its strip).
function sheetIsFallback(look){
if(!look||!look.threeViewSrc)return false;
if(look.tvFallback===true)return true;
return !!(look.tvStripSrc&&look.threeViewSrc===look.tvStripSrc);
}
// Display-layer guarantee (V22.5): when the stored sheet IS a fallback
// strip (composition was impossible in the browser that generated it), the
// asset-detail sheet tile still renders the canonical 4-panel layout in
// the DOM — panel 1 is the portrait in a frame cropped exactly like the
// composed crop (the img is scaled to 1/0.56 of the frame width and
// top-aligned, so the frame shows the centered top-34% head-and-shoulders
// region), panels 2–4 are the strip at matched height. The stored file
// and the history note stay honest; only the presentation is completed.
// Clicking either part previews the underlying real image (portrait /
// strip), and downloads keep downloading the stored strip.
function threeViewTileHtml(look){
const tvSrc=look.threeViewSrc||'';
if(!tvSrc)return '';
if(sheetIsFallback(look)&&isRealImageSrc(look.src||'')){
  return `<div class="plad-sheetfb"><div class="tv-p1"><img class="zoomable" src="${look.src}" onclick="openImagePreview(this.src)"></div><img class="tv-strip zoomable" src="${tvSrc}" onclick="openImagePreview(this.src)"></div>`;
}
return `<img class="zoomable" src="${tvSrc}" onclick="openImagePreview(this.src)">`;
}
// V22.7 honest end-state clause for the three-view note: when a
// composition input is a provider-returned LINK, no in-browser route can
// merge it (the V22.5 reproduction proved a header-less CDN image cannot
// be drawn to canvas at all), so the note says plainly that the download
// is the raw 3-panel strip and why. The storage-quota leg gets its own
// accurate wording (the link exists because the data URI did not fit
// the local store, not because the provider withheld data).
function tvFailClause(reason){
if(reason==='portrait-url'||reason==='strip-url')return '；下载文件为三格原条：接口返回的是图片链接，浏览器无法合并外站图片';
if(reason==='storage-quota')return '；下载文件为三格原条：正面照数据因本地存储空间不足改存为链接，无法合并';
return '';
}
async function genPlayletThreeView(){
const c=currentAssetDetail();if(!c||c.d.type!=='characters')return;const{p,a,look,li}=c;
// Step 1 (chained): make sure a front portrait exists.
if(!look.src){
  state.pladBusy=true;renderPlayletReview();
  const ctrlM=startGenProgress('plad');
  try{
    const descEl=$('#plad-desc');const mainPrompt=portraitPrompt(withStyle((descEl?descEl.value:look.desc)||a.name,p));
    const rm=await genMedia('image',mainPrompt,{ratio:'9:16',wantB64:true});
    if(rm.real&&rm.url){
      // V22.10: compress before storing (see regenAssetCore).
      const pmUrl=await compressImageForStore(rm.url,{maxDim:1024});
      storePortraitSrc(look,pmUrl,rm.httpUrl,Object.assign({},rm.diag||{},{compressed:pmUrl!==rm.url}));
      a.src=assetMainSrc(a)||pmUrl;a.demoNote='';
    }
    else{look.src='';look.grad=1+Math.floor(Math.random()*8);a.demoNote='演示模式：未配置图像API，正面照为占位图'+demoStyleSuffix(p)}
    ctrlM.finish(true);
  }catch(e){ctrlM.finish(false);state.pladBusy=false;a.demoNote='真实 API 调用失败：'+e.message;persistPlaylet(p);renderPlayletReview();return}
  state.pladBusy=false;
}
// Step 2: the three-panel strip (size tier + ratio per the official docs).
// References go in the top-level image: string[] field in a fixed order:
// [0] the character's own front portrait (identity), [1] the FIXED neutral
// template image (layout only — a faceless gray mannequin sheet shipped
// with the site; see loadThreeViewTemplate). No other character's sheet is
// ever sent: V22.2's sibling anchoring leaked the anchor's face into the
// close-up panel and was removed in V22.3. If the template cannot be
// loaded, the request falls back to the portrait alone and the history
// note says so （未用版式模板）.
state.pladTvBusy=true;renderPlayletReview();
const ctrl=startGenProgress('plad3v');
const refSrc=look.src||'';
const hasPortrait=isRealImageSrc(refSrc);
let templateUri='';
if(hasPortrait&&isConfigured('image')){try{templateUri=await loadThreeViewTemplate()}catch(e){templateUri=''}}
const useTemplate=!!(hasPortrait&&templateUri);
const sheetRefs=useTemplate?[refSrc,templateUri]:(hasPortrait?[refSrc]:[]);
const sheetPrompt=threeViewPrompt(a,look,p,useTemplate);
// V22.5: wantB64 makes the strip itself a data URI on Agnes-shaped configs
// (see callReal) so canvas composition can always draw it. V22.6: the
// portrait is requested as base64 the same way (see the three portrait
// paths). V22.7: the live V22.6 test DISPROVED the assumption that this
// makes composition succeed end-to-end — real sheets still fell back,
// and whether the real provider honors the base64 request at all was
// never verified (all earlier proofs ran against our own mock, which
// returns b64_json unconditionally). The flow now records the provider
// diag + composition leg (look.tvDiag / look.portraitDiag) so the next
// real generation identifies the blocker; the loader chain below
// remains as the fallback for URL inputs.
const sheetOpts=ratio=>({size:'1K',ratio,wantB64:true,...(sheetRefs.length?{refImages:sheetRefs}:{})});
try{
  let r;
  try{
    r=await genMedia('image',sheetPrompt,sheetOpts('16:9'));
  }catch(eWide){
    // Provider rejected the ratio — one retry at 3:2 (references kept).
    r=await genMedia('image',sheetPrompt,sheetOpts('3:2'));
  }
  if(r.real&&r.url){
    // V22.4: r.url is the THREE-panel strip. Compose the displayed sheet
    // deterministically — panel 1 is a bust crop of the portrait itself,
    // panels 2–4 are the strip. Composition failure (or no portrait to
    // crop from) stores the strip itself as the sheet and the note says
    // so; the generation itself never fails over composition.
    // V22.10: the strip is compressed to a bounded JPEG before it is
    // stored or composed from, and tvStripSrc keeps the raw strip ONLY
    // when it is an http(s) URL — a data-URI strip is no longer stored
    // twice (once as tvStripSrc, once inside the sheet).
    const stripStored=await compressImageForStore(r.url,{maxDim:1280});
    look.tvStripSrc=isHttpUrl(r.url)?r.url:'';
    let note;
    if(r.refDropped)note='参考图字段未被接口接受，已自动降级为纯文生图生成';
    else if(r.refUsed)note='由正面照参考生成（图生图）'+(useTemplate?'；版式参考：固定模板':'；未用版式模板');
    else note='无真实正面照可参考，已用角色描述文生图';
    // V22.7: composition reports WHICH leg failed (composeThreeViewSheet
    // returns a structured result); the look keeps the full diagnostic
    // record (look.tvDiag: both inputs' data/url kinds, the strip's and
    // portrait's provider response shapes, the portrait store decision)
    // and the note names the leg compactly — one real generation now
    // identifies the blocker instead of another round of guessing.
    let comp={sheet:'',reason:'no-portrait',portraitKind:'none',stripKind:sheetSrcKind(r.url)};
    if(hasPortrait){try{comp=await composeThreeViewSheet(refSrc,stripStored)}catch(e){comp={sheet:'',reason:'canvas-export',portraitKind:sheetSrcKind(refSrc),stripKind:sheetSrcKind(r.url)}}}
    const composed=comp.sheet||'';
    let failReason=composed?'':(comp.reason||'canvas-export');
    // A portrait that ARRIVED as data but was stored as a URL by the
    // local-storage budget is a quota failure, not a provider-link one —
    // report it precisely.
    if(failReason==='portrait-url'&&look.portraitStore==='url-budget')failReason='storage-quota';
    look.tvDiag={portrait:comp.portraitKind,strip:comp.stripKind,reason:failReason,stripResp:(r.diag&&r.diag.respShape)||'',portraitResp:(look.portraitDiag&&look.portraitDiag.resp)||'',portraitStore:look.portraitStore||''};
    if(composed){look.threeViewSrc=await compressImageForStore(composed,{maxDim:1280});look.tvFallback=false}
    else{look.threeViewSrc=stripStored;look.tvFallback=true;note+='；三视图（特写拼合失败，仅三格）；拼合失败：'+failReason+tvFailClause(failReason)}
    look.tvNote=note;
    look.tvTime=fmtDateTime(new Date());
  }else{
    look.threeViewSrc='';look.tvStripSrc='';look.tvFallback=false;look.tvGrad=1+Math.floor(Math.random()*8);
    look.tvNote=isConfigured('image')?'图像接口未返回图片，三视图为占位图':'演示模式：未配置图像API，三视图为占位图；参考生成需要先用真实 API 生成正面照'+demoStyleSuffix(p);
    look.tvTime=fmtDateTime(new Date());
  }
  ctrl.finish(true);
}catch(e){ctrl.finish(false);look.tvNote='真实 API 调用失败：'+e.message;look.tvTime=fmtDateTime(new Date())}
state.pladTvBusy=false;
// V22.9: if the write-through failed (quota), the canonical in-memory
// object still carries this generation, so the caption below shows the
// CURRENT note — and the diag record flags the failed write instead of
// the page silently reverting to a stale stored note on the next render.
const tvPersisted=persistPlaylet(p);
if(!tvPersisted){if(!look.tvDiag)look.tvDiag={portrait:'',strip:'',reason:'',stripResp:'',portraitResp:'',portraitStore:''};look.tvDiag.persistFailed=true}
renderPlayletReview();
}
function downloadPlayletThreeView(){
const c=currentAssetDetail();if(!c||!c.look.threeViewSrc)return;
const a=document.createElement('a');a.href=c.look.threeViewSrc;a.download=c.a.name+'-'+c.look.name+'-三视图.png';a.target='_blank';a.click();
}
function togglePlayletVoiceAuto(){const c=currentAssetDetail();if(!c)return;c.a.voiceAuto=c.a.voiceAuto===false?true:false;persistPlaylet(c.p);renderPlayletReview()}
// V22.9: compact self-diagnosing line under the three-view caption. The
// caption itself is the CURRENT generation's stored note (look.tvNote,
// rendered verbatim in tvControls — nothing synthesizes a replacement);
// this line renders the generation's own diagnostic record
// (look.tvDiag: both inputs' data/url kinds, the provider response
// shapes, the portrait store decision, the failing composition leg, a
// failed-persist flag) plus the generation time (look.tvTime), so what
// is shown can always be attributed to a specific generation. A look
// whose note predates the diag record is labeled as a legacy generation
// instead of masquerading as current output.
function tvDiagLineHtml(look){
const t=look.tvTime?(' · 生成时间 '+esc(look.tvTime)):'';
const d=look.tvDiag;
if(d){
  const parts=[];
  if(d.portrait)parts.push('正面照='+d.portrait);
  if(d.strip)parts.push('三格图='+d.strip);
  if(d.reason)parts.push('失败环节='+d.reason);
  if(d.portraitResp)parts.push('正面照响应='+d.portraitResp);
  if(d.stripResp)parts.push('三格图响应='+d.stripResp);
  if(d.portraitStore)parts.push('正面照存储='+d.portraitStore);
  if(d.persistFailed)parts.push('本地存储写入失败（空间不足，本次结果刷新后可能丢失）');
  if(!parts.length&&!t)return '';
  return `<div class="muted" style="font-size:11px;margin:-4px 0 12px">拼合诊断：${esc(parts.join('，'))}${t}</div>`;
}
if(look.tvNote)return `<div class="muted" style="font-size:11px;margin:-4px 0 12px">拼合诊断：无诊断记录（旧版本生成，备注为当时构建所写）${t}</div>`;
return '';
}
function playletAssetDetailHtml(p){
const c=currentAssetDetail();if(!c)return '<p class="muted">资产不存在。</p>';
const{a,d,looks,look,li}=c;
const isChar=d.type==='characters';
const kindName=isChar?'角色':(d.type==='scenes'?'场景':'道具');
const st=assetStyleOf(p);
const eps=p.episodes||[];
const checkedEps=a.episodes||eps.map(e=>e.n);
const mainSrc=look.src||'';
const view=state.pladView||'main';
const imgBtns=src=>`<span class="plad-imgbtns"><button title="重新生成" onclick="genPlayletAssetImage()">${icon('refresh')}</button><button title="下载" ${src?'':'disabled'} onclick="downloadPlayletAssetImage()">${icon('download')}</button></span>`;
const mainTile=mainSrc?`<div class="plad-tile ${view==='main'?'sel':''}"><img class="zoomable" src="${mainSrc}" onclick="openImagePreview(this.src)">${imgBtns(mainSrc)}<span class="plad-cap">${esc(a.name)}-${esc(look.name)}</span></div>`:`<div class="plad-tile has-cover plad-ph-${d.type} ${view==='main'?'sel':''}">${coverImg(poolCover('plasset-'+kindName+'-'+a.name),a.name,'plad-placeholder-img')}<span class="cover-shade"></span><span class="cover-badge muted-badge">示例封面 · 待生成</span>${imgBtns('')}<span class="plad-cap">${esc(a.name)}-${esc(look.name)}</span></div>`;
const tvSrc=look.threeViewSrc||'';
const tvBtns=`<span class="plad-imgbtns"><button title="生成三视图" onclick="genPlayletThreeView()">${icon('refresh')}</button><button title="下载" ${tvSrc?'':'disabled'} onclick="downloadPlayletThreeView()">${icon('download')}</button></span>`;
const sheet=isChar?`<div class="plad-tile plad-sheet ${view==='sheet'?'sel':''}">${tvSrc?threeViewTileHtml(look):`<div class="plad-sheetph has-cover">${coverImg('assets/threeview-template.jpg','三视图模板','plad-placeholder-img')}<span class="cover-badge muted-badge">三视图模板 · 待生成</span></div>`}${tvBtns}<span class="plad-cap">三视图</span></div>`:'';
const tvControls=isChar?`${state.pladTvBusy?genProgHtml('plad3v','三视图生成中'):''}<div class="row" style="margin:0 0 12px"><button onclick="genPlayletThreeView()">生成三视图</button>${look.tvNote?`<span class="muted">${esc(look.tvNote)}</span>`:''}</div>${tvDiagLineHtml(look)}`:'';
return `<button onclick="backToAssetLibrary()">← 返回资产库</button>
<h2 style="margin:12px 0 4px">${esc(a.name)} · ${kindName}详情</h2>
${a.demoNote?`<p class="muted">${esc(a.demoNote)}</p>`:''}
<div class="plad-layout">
<div class="plad-looks">${looks.map((l,i)=>`<button class="plad-looktab ${i===li?'active':''}" onclick="selectPlayletLook(${i})">${esc(l.name)}</button>`).join('')}<button class="plad-looktab add" title="添加形象" onclick="addPlayletLook()">+</button><span class="muted" style="font-size:12px">已添加形象 ${looks.length}/${looks.length}</span></div>
<div class="panel plad-form">
<label>${kindName}名称<input id="plad-name" value="${esc(a.name)}"></label>
<label>形象名称<input id="plad-lookname" value="${esc(look.name)}"></label>
<label>剧集</label>
<div class="plad-eps">${eps.map(e=>`<label class="plad-ep"><input type="checkbox" class="plad-ep-check" value="${e.n}" ${checkedEps.includes(e.n)?'checked':''} style="width:auto"> 第${e.n}集 ${esc(e.title)}</label>`).join('')||'<span class="muted">暂无分集</span>'}</div>
<label>描述<textarea id="plad-desc" rows="7" maxlength="1200" oninput="pladDescCount()">${esc(look.desc||'')}</textarea></label>
<div class="muted" style="text-align:right"><span id="plad-desc-count">${(look.desc||'').length}/1200</span></div>
<div class="row" style="flex-wrap:wrap"><select id="plad-model" title="选择模型"><option>Agnes Image 2.5 Flash</option></select><select id="plad-style" title="风格"><option>${esc(st)}</option></select><button class="accent" onclick="genPlayletAssetImage()">智能生成</button><button class="primary" onclick="savePlayletAssetDetail()">保存</button></div>
${isChar?`<div class="plad-voice"><h3>角色声音</h3><div class="row"><button class="${a.voiceAuto===false?'':'accent'}" onclick="togglePlayletVoiceAuto()">AI自动适配</button><button onclick="previewPlayletVoice()">Preview voice</button></div><label>音色描述<textarea id="plad-voice" rows="3" maxlength="100" placeholder="描述你想要的音色，例如：中年男声，沉稳有力，带有磁性" oninput="pladVoiceCount()">${esc(a.voiceDesc||'')}</textarea></label><div class="muted" style="text-align:right"><span id="plad-voice-count">${(a.voiceDesc||'').length}/100</span></div><label style="margin:0"><input type="checkbox" id="plad-voice-all" ${a.voiceApplyAll?'checked':''} style="width:auto"> 应用到所有形象</label></div>`:''}
</div>
<div class="plad-images"><h3 style="margin-top:0">${esc(a.name)}-${esc(look.name)}</h3>${state.pladBusy?genProgHtml('plad','图片生成中'):''}${mainTile}${sheet}${tvControls}<div class="plad-thumbs"><button class="plad-thumb ${view==='main'?'sel':''}" onclick="setPladView('main')">主图</button>${isChar?`<button class="plad-thumb ${view==='sheet'?'sel':''}" onclick="setPladView('sheet')">三视图</button>`:''}</div></div>
</div>`;
}
function previewPlayletVoice(){const t=($('#plad-voice')?.value||'').trim()||'你好，这是角色音色试听。';if(!('speechSynthesis' in window))return alert('当前浏览器不支持语音合成，无法试听。');try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='zh-CN';speechSynthesis.speak(u)}catch(e){alert('试听失败：'+e.message)}}
function episodeStatusText(p,ep){
  if(ep.final)return'已完成';
  const sts=(ep.shots||[]).map(shotStatus);
  if(sts.length&&sts.every(s=>s==='已生成'))return'已生成';
  if(sts.some(s=>s!=='未生成'))return'制作中';
  return'未生成';
}
function playletStep3Html(p){
  const needEps=(p.episodes||[]).filter(episodeNeedsStoryboard);
  const cards=(p.episodes||[]).map(ep=>{const st=episodeStats(p,ep);const need=episodeNeedsStoryboard(ep);const busy=storyboardBusy.has(p.id+'|'+ep.n);const firstSeg=((ep.shots||[])[0]?.segments||[])[0];const poster=(!need&&firstSeg&&firstSeg.src)?firstSeg.src:poolCover('episode-'+p.title+'-'+ep.n+'-'+ep.title);return `<div class="card">${coverHtml(poster,state.epListBatch?`<label class="pl-check"><input type="checkbox" ${state.epListSel.includes(ep.n)?'checked':''} onchange="toggleEpListSel(${ep.n},this.checked)"></label>`:'','onclick="goPlayletEpisode('+ep.n+')"','height:130px;cursor:pointer','ep-poster')}<div class="body"><div class="row between"><b class="pl-epcard" onclick="goPlayletEpisode(${ep.n})">第${ep.n}集 ${esc(ep.title)}</b><span style="position:relative"><button onclick="this.nextElementSibling.classList.toggle('open')">…</button><span class="popmenu inmenu"><button style="color:var(--danger)" onclick="deletePlayletEpisode(${ep.n})">删除剧集</button></span></span></div><div class="muted">${need?('未生成分镜 · '+(isConfigured('llm')?'点「生成分镜」用 Agent 按剧本拆分镜头':'点「生成分镜」按剧本本地拆分镜头（演示）')):(st.chars+'角色 '+st.scenes+'场景 '+st.shots+'镜头 '+st.secs+'秒 · '+episodeStatusText(p,ep)+(ep.storyboardSource?' · 分镜来源：'+esc(ep.storyboardSource):''))}</div><div class="row" style="margin-top:8px">${need?`<button class="primary" ${busy?'disabled':''} onclick="generateStoryboard(${ep.n})">${busy?'生成分镜中…':'生成分镜'}</button><button onclick="goPlayletEpisode(${ep.n})">打开分集</button>`:`<button onclick="goPlayletEpisode(${ep.n})">打开分集</button><button ${busy?'disabled':''} onclick="regenStoryboard(${ep.n})">${busy?'生成分镜中…':'重新生成分镜'}</button>`}</div></div></div>`}).join('');
  return `<button onclick="go('playlet')">← 返回短剧</button>
  <h2 style="margin:12px 0 4px">${esc(p.title)} · 分集视频</h2>
  ${needEps.length?`<div class="pl-wait" style="margin:10px 0"><b>下一步：生成分镜资料</b><p class="muted" style="margin:4px 0 8px">还有 ${needEps.length} 集没有分镜。点「生成分镜」会按本集剧本/大纲拆出镜头（含时长、场景、出场角色、台词与画面提示词）${isConfigured('llm')?'，使用已配置的 Agent LLM':'（未配置 Agent API，先用本地拆分演示，配置后可重新生成）'}；不满意可随时重新生成，已生成的分镜图/视频会保留在历史记录中。</p><button class="primary" onclick="generateAllStoryboards()">生成全部分镜（${needEps.length} 集）</button></div>`:''}
  <div class="row"><b>${(p.episodes||[]).length}集</b><button class="accent" onclick="addPlayletEpisode()">新剧集</button><button class="${state.epListBatch?'accent':''}" onclick="toggleEpListBatch()">${state.epListBatch?'退出批量选择':'批量选择'}</button>${state.epListBatch?`<button onclick="epListSelectAll()">全选</button><button class="primary" ${state.epListSel.length?'':'disabled'} onclick="deleteSelectedEpisodes()">删除所选（${state.epListSel.length}）</button>`:''}</div>
  <div class="grid" style="margin-top:12px">${cards||emptyStateHtml(KEY_COVERS.drama,'暂无剧集','点「新剧集」添加。')}</div>`;
}
function toggleEpListBatch(){state.epListBatch=!state.epListBatch;if(!state.epListBatch)state.epListSel=[];renderPlayletReview()}
function toggleEpListSel(n,on){state.epListSel=on?Array.from(new Set(state.epListSel.concat(n))):state.epListSel.filter(x=>x!==n);renderPlayletReview()}
function epListSelectAll(){const p=currentPlaylet();state.epListSel=p?(p.episodes||[]).map(e=>e.n):[];renderPlayletReview()}
function deleteSelectedEpisodes(){const p=currentPlaylet();if(!p||!state.epListSel.length)return;if(!confirm('删除选中的 '+state.epListSel.length+' 集？'))return;p.episodes=(p.episodes||[]).filter(e=>!state.epListSel.includes(e.n));state.epListSel=[];state.epListBatch=false;persistPlaylet(p);renderPlayletReview()}
function addPlayletEpisode(){
  const p=currentPlaylet();if(!p)return;const n=(p.episodes||[]).reduce((m,e)=>Math.max(m,e.n),0)+1;
  const refs=[p.assets.characters[0]?.name,p.assets.scenes[0]?.name].filter(Boolean);
  p.episodes.push(makeEpisode(n,EP_TITLE_IDEAS[(n-1)%EP_TITLE_IDEAS.length],refs));
  persistPlaylet(p);renderPlayletReview();
}
function deletePlayletEpisode(n){const p=currentPlaylet();if(!p)return;if(!confirm('删除第'+n+'集？'))return;p.episodes=(p.episodes||[]).filter(e=>e.n!==n);persistPlaylet(p);renderPlayletReview()}
function goPlayletEpisode(n){const p=currentPlaylet();if(!p)return;clearBatchState();state.playletShot=0;location.hash='#/playlet/review/'+p.id+'/episode/'+n}
function currentEpisode(p){return (p.episodes||[]).find(e=>e.n===state.playletEpisode)||null}
function episodeAllGenerated(ep){return (ep.shots||[]).length>0&&(ep.shots||[]).every(sh=>(sh.segments||[]).length>0&&(sh.segments||[]).every(segDone))}
function selectPlayletShot(i){state.playletShot=i;renderPlayletReview()}
function refChipLabel(r){return r.includes(' - ')?r:r+' - 基础形象'}
function segPromptHtml(text,imgNames){return esc(text).replace(/@([一-龥A-Za-z0-9·]+(?: - [一-龥A-Za-z0-9·]+)?)/g,(m,name)=>{if(!imgNames)return '<span class="chip">@'+name+'</span>';const has=imgNames.has(name.split(' - ')[0]);return '<span class="chip '+(has?'ref-has':'ref-none')+'" title="'+(has?'该资产已有生成图，生成时将作参考图':'该资产尚未生成形象，生成时将按文字处理')+'">@'+name+'</span>'})}
function segHistTitle(kind,h){return kind+(h.time?' · '+h.time:'')+(h.note?' · '+h.note:'')+(h.note===undefined?' · 早期生成 · 未用参考图':'')+'（点击设为当前）'}
// V19: entries created before V17 carry no note at all — they predate the
// reference wiring and are tagged as such so old results are never
// mistaken for anchored generations.
function isLegacyEntry(h){return !!h&&h.note===undefined}
function segRefsRowHtml(entryRefs,label){
  if(!entryRefs||!entryRefs.length)return '';
  return `<div class="row seg-refrow"><span class="muted">${label}</span>${entryRefs.map(r=>`<span class="seg-refitem">${r.src?`<img class="seg-refthumb" src="${r.src}">`:''}<span>${esc(r.name)}</span></span>`).join('')}</div>`;
}
function segBlockHtml(si,sg,gi,refInfo){
  normalizeSegMedia(sg);
  const kfHist=sg.kfHist||[],videoHist=sg.videoHist||[];
  const kfCur=sg.kfSel>=0?kfHist[sg.kfSel]:null;
  const vCur=sg.videoSel>=0?videoHist[sg.videoSel]:null;
  // V18: ONE current slot per zone; the strip next to it holds only the
  // OTHER history entries (the current one is never duplicated into it).
  const kfStrip=kfHist.map((h,hi)=>hi===sg.kfSel?'':`<span class="seg-histitem">${h.src?`<img class="seg-thumb zoomable" src="${h.src}" title="${esc(segHistTitle('关键帧',h))}" onclick="segSelectKf(${si},${gi},${hi})">`:`<span class="seg-thumb has-cover" title="${esc(segHistTitle('关键帧',h))}" onclick="segSelectKf(${si},${gi},${hi})">${coverImg(poolCover('seg-'+sg.name+'-'+hi),'','seg-thumb-img')}<span class="seg-thumb-label">待生成</span></span>`}<button class="seg-del" title="删除这条历史" onclick="segDelKf(${si},${gi},${hi})">×</button></span>`).join('');
  const vStrip=videoHist.map((h,hi)=>hi===sg.videoSel?'':`<span class="seg-histitem"><span class="seg-thumb seg-vthumb has-cover" title="${esc(segHistTitle('视频',h))}" onclick="segSelectVideo(${si},${gi},${hi})">${coverImg(poolCover('segv-'+sg.name+'-'+hi),'','seg-thumb-img')}<span class="seg-thumb-label">${icon('play')} 待生成</span></span><button class="seg-del" title="删除这条历史" onclick="segDelVideo(${si},${gi},${hi})">×</button></span>`).join('');
  return `<div class="pl-segblock">
  <div class="row between"><b>${esc(sg.name)}</b><span class="badge">${sg.duration}s</span></div>
  ${sg.prompt?`<p class="pl-segprompt">${segPromptHtml(sg.prompt,refInfo?refInfo.imgNames:null)}</p>`:''}
  <div class="pl-zone"><div class="row between"><span class="muted">(关键帧展示片段内容。可选择用作参考，或跳过生成)</span><span class="row"><button title="添加关键帧" onclick="segAddKeyframe(${si},${gi})">+</button><button onclick="genSegmentUI(${si},${gi},'image')"${sg.status==='正在生成'&&sg.genKind==='image'?' disabled':''}>${sg.kf==='已生成'?'重新生成关键帧':'生成关键帧'}</button><button ${sg.src?'':'disabled'} onclick="previewSegImage(${si},${gi})">Preview</button><button ${sg.src?'':'disabled'} onclick="downloadSegAsset(${si},${gi},'image')">Download</button><button onclick="segHistory(${si},${gi})">历史记录</button></span></div>
  ${sg.status==='正在生成'&&sg.genKind==='image'?genProgHtml('seg-'+si+'-'+gi+'-image','关键帧生成中'):''}
  ${kfCur?segRefsRowHtml(kfCur.refs,'本次参考图：'):segRefsRowHtml(orderRefsByKind(((refInfo&&refInfo.refs)||[]).filter(r=>isRealImageSrc(r.src))).slice(0,5).map(r=>({name:r.name,src:r.src})),'将使用参考图：')}
  <div class="row" style="margin-top:8px">${kfCur?`<span class="seg-histitem">${kfCur.src?`<img class="seg-thumb seg-cur zoomable" src="${kfCur.src}" title="当前关键帧${kfCur.time?' · '+esc(kfCur.time):''}" onclick="openImagePreview(this.src)">`:`<span class="seg-thumb seg-cur has-cover" title="当前关键帧${kfCur.time?' · '+esc(kfCur.time):''}">${coverImg(poolCover('seg-'+sg.name+'-cur'),'','seg-thumb-img')}<span class="seg-thumb-label">待生成</span></span>`}<button class="seg-del" title="删除当前关键帧" onclick="segDelKf(${si},${gi},${sg.kfSel})">×</button></span><span class="seg-curlabel">当前</span>`:`<span class="seg-thumb has-cover">${coverImg(poolCover('seg-'+sg.name+'-'+si+'-'+gi),'','seg-thumb-img')}<span class="seg-thumb-label">待生成</span></span>`}${kfStrip}${kfStrip?'<span class="muted">← 历史（点击可设为当前）</span>':''}<span class="muted">关键帧：${esc(sg.kf||'未生成')}${kfCur&&kfCur.time?' · '+esc(kfCur.time):''}</span>${isLegacyEntry(kfCur)?'<span class="legacy-tag">早期生成 · 未用参考图</span>':''}${sg.kfNote?`<span class="muted pl-refnote">${esc(sg.kfNote)}</span>`:''}</div></div>
  <div class="pl-zone"><div class="row between"><span class="muted">视频</span><span class="row"><button title="添加视频" onclick="segAddVideo(${si},${gi})">+</button><button ${sg.kf==='已生成'||sg.src?'':'disabled title="先生成分镜图，再生成视频"'} onclick="genSegmentUI(${si},${gi},'video')"${sg.status==='正在生成'&&sg.genKind==='video'?' disabled':''}>${sg.video==='已生成'?'重新生成片段视频':'生成片段视频'}</button>${sg.kf==='已生成'||sg.src?'':'<span class="muted">先生成分镜图</span>'}<button ${sg.videoUrl?'':'disabled'} onclick="downloadSegAsset(${si},${gi},'video')">Download</button><button onclick="segHistory(${si},${gi})">历史记录</button></span></div>
  ${sg.status==='正在生成'&&sg.genKind==='video'?genProgHtml('seg-'+si+'-'+gi+'-video','视频生成中'):''}
  ${segRefsRowHtml(vCur?vCur.refs:null,'本次参考图：')}
  <div class="row" style="margin-top:8px">${vCur?`<span class="seg-histitem">${vCur.url?`<video src="${vCur.url}" controls style="max-width:220px"></video>`:`<span class="player seg-cur has-cover" style="width:120px;height:68px;font-size:20px" title="当前视频${vCur.time?' · '+esc(vCur.time):''}">${coverImg(poolCover('segv-'+sg.name+'-cur'),'','player-img')}<span class="cover-shade"></span><span class="player-label">${icon('play','ic-sm')}</span></span>`}<button class="seg-del" title="删除当前视频" onclick="segDelVideo(${si},${gi},${sg.videoSel})">×</button></span><span class="seg-curlabel">当前</span>`:`<span class="player has-cover" style="width:120px;height:68px;font-size:20px">${coverImg(poolCover('segv-'+sg.name+'-'+si+'-'+gi),'','player-img')}<span class="cover-shade"></span><span class="player-label">${icon('play','ic-sm')}</span></span>`}${vStrip}${vStrip?'<span class="muted">← 历史（点击可设为当前）</span>':''}<span class="muted">视频：${esc(sg.video||'未生成')}${vCur&&vCur.time?' · '+esc(vCur.time):''}</span>${isLegacyEntry(vCur)?'<span class="legacy-tag">早期生成 · 未用参考图</span>':''}${sg.videoNote?`<span class="muted pl-refnote">${esc(sg.videoNote)}</span>`:''}</div></div>
  </div>`;
}
function playletEpisodeHtml(p,epN){
  const ep=currentEpisode(p);
  if(!ep)return `<button onclick="go('playlet')">← 返回短剧</button><p class="muted" style="margin-top:14px">这一集不存在或已删除。<button onclick="playletGoStep(3)">回分集视频</button></p>`;
  const st=episodeStats(p,ep);const allGen=episodeAllGenerated(ep);
  if(episodeNeedsStoryboard(ep)){const busy=storyboardBusy.has(p.id+'|'+ep.n);return `<div class="row"><button onclick="playletGoStep(3)">← 返回分集视频</button><h2 style="margin:0">第${ep.n}集 ${esc(ep.title)}</h2></div>
  <div class="pl-wait" style="margin-top:14px"><b>还没有分镜资料</b><p class="muted" style="margin:6px 0 10px">点「生成分镜」按本集剧本/大纲拆出镜头：每镜含时长、场景、出场角色、台词与画面提示词，并自动引用资产库角色/场景。${isConfigured('llm')?'将使用已配置的 Agent LLM 生成。':'未配置 Agent API，将用本地拆分演示（配置后可重新生成）。'}生成后不满意，可编辑每镜或重新生成分镜/分镜图/视频。</p><div class="row"><button class="primary" ${busy?'disabled':''} onclick="generateStoryboard(${ep.n})">${busy?'生成分镜中…':'生成分镜'}</button><button onclick="playletPrevToAssets()">上一步（资产库）</button></div></div>`}
  const thumbs=(ep.shots||[]).map((sh,si)=>`<button class="${state.playletShot===si?'sel':''}" onclick="selectPlayletShot(${si})">分镜 ${si+1} · ${esc(sh.name)}</button>`).join('');
  const shots=(ep.shots||[]).map((sh,si)=>{
    const segs=sh.segments||[];
    const shotRefs=resolveShotRefs(p,sh,null);
    const refInfo={refs:shotRefs,imgNames:refImgNames(shotRefs)};
    const refChips=(sh.refs||[]).map(r=>{const pr=parseRefLabel(r);const ri=shotRefs.find(x=>x.name===pr.name&&(!pr.look||x.lookName===pr.look))||shotRefs.find(x=>x.name===pr.name);const has=!!(ri&&isRealImageSrc(ri.src));return `<span class="chip ${has?'ref-has':'ref-none'}" title="${has?'该资产已有生成图，生成时将作参考图':'该资产尚未生成形象，生成时将按文字处理'}">@${esc(refChipLabel(r))}${has?' <span class="ref-dot"></span>':''}</span>`}).join('');
    const waiting=shotStatus(sh)==='未生成'?`<div class="pl-wait"><b>等待生成</b><p class="muted" style="margin:4px 0 0">建议先生成分镜图片，以获得更统一的角色形象和更流畅的故事呈现。</p></div>`:'';
    const shotHasKf=segs.some(sg=>sg.kf==='已生成'||sg.src);
    return `<div class="pl-shot ${state.playletShot===si?'sel':''}"><div class="row between"><span class="row">${state.epBatch?`<label class="pl-batchcheck"><input type="checkbox" ${state.epBatchSel.includes(si)?'checked':''} onchange="toggleEpShotSel(${si},this.checked)"> 选择</label>`:''}<span class="pl-shot-badge">分镜 ${si+1}</span><b>${esc(sh.name)}</b><span class="badge">${shotDuration(sh)}s</span></span><span class="row"><button onclick="regenShotMedia(${si},'image')">重新生成分镜图</button><button ${shotHasKf?'':'disabled title="先生成分镜图，再生成视频"'} onclick="regenShotMedia(${si},'video')">重新生成视频</button><button title="编辑分镜" onclick="openShotPrompt(${si})">${icon('pencil','ic-sm')} 编辑分镜</button><button title="删除" style="color:var(--danger)" onclick="deleteShot(${si})">${icon('trash','ic-sm')}</button></span></div>
    <p class="muted" style="margin:6px 0">${sh.scene?'场景：'+esc(sh.scene)+'　':''}${sh.characters&&sh.characters.length?'出场：'+esc(sh.characters.join('、'))+'　':''}片段时长请限制在4-15s，输入"@"可引用角色、场景</p>
    ${sh.dialogue?`<p style="margin:6px 0">台词：${esc(sh.dialogue)}</p>`:''}
    <div class="muted">根据以下分镜生成视频</div>
    <div class="row" style="margin:6px 0">${refChips||'<span class="muted">暂无引用资产</span>'}</div>
    <p style="margin:8px 0">${esc(sh.prompt||'')}</p>
    ${waiting}
    ${segs.map((sg,gi)=>segBlockHtml(si,sg,gi,refInfo)).join('')}
    <div class="row" style="margin-top:10px"><button onclick="addSegment(${si})">Add segment</button></div></div>`;
  }).join('');
  return `<div class="row"><button onclick="playletGoStep(3)">← 返回分集视频</button><h2 style="margin:0">第${ep.n}集 ${esc(ep.title)}</h2></div>
  <p class="muted">${st.chars}角色 ${st.scenes}场景 ${st.shots}镜头 ${st.secs}秒 · ${episodeStatusText(p,ep)}${ep.storyboardSource?' · 分镜来源：'+esc(ep.storyboardSource):''}${ep.shotHistory&&ep.shotHistory.length?' · 已存档旧分镜表 '+ep.shotHistory.length+' 版':''}</p>
  <div class="row"><button onclick="playletPrevToAssets()">上一步</button><button class="primary" onclick="batchGenEpisode('image')">一键生成全部分镜图</button><button onclick="batchGenEpisode('video')">一键生成全部视频</button><button ${storyboardBusy.has(p.id+'|'+ep.n)?'disabled':''} onclick="regenStoryboard(${ep.n})">重新生成分镜</button><button onclick="downloadStoryboard()">批量下载</button><button class="${state.epBatch?'accent':''}" onclick="toggleEpBatch()">批量选择</button><button ${allGen?'':'disabled'} onclick="previewEpisode()">预览</button><button class="primary" ${allGen?'':'disabled'} onclick="finalizeEpisode()">生成最终视频</button></div>
  ${state.epBatch?`<div class="pl-batchbar"><span>已选 ${state.epBatchSel.length} 个分镜</span><button onclick="epBatchSelectAll()">全选</button><button onclick="epBatchClear()">取消选择</button><button class="primary" ${state.epBatchSel.length?'':'disabled'} onclick="batchGenSelectedShots('image')">批量生成图片（所选）</button><button class="primary" ${state.epBatchSel.length?'':'disabled'} onclick="batchGenSelectedShots('video')">批量生成视频（所选）</button><button onclick="toggleEpBatch()">退出批量选择</button></div>`:''}
  ${state.epBatchBusy?`<div class="pl-batch-overall">${genProgHtml('epbatch','批量生成中')}</div>`:''}
  ${allGen?'':'<p class="muted">提示：全部分镜视频生成完成后，「预览」与「生成最终视频」才会启用。</p>'}
  <div class="ep-layout"><div class="ep-thumbs">${thumbs||'<p class="muted">暂无分镜</p>'}</div><div>${shots||'<p class="muted">暂无分镜</p>'}</div></div>`;
}
function previewSegImage(si,gi){const p=currentPlaylet();if(!p)return;const ep=currentEpisode(p);const sg=ep&&((ep.shots||[])[si]||{}).segments&&((ep.shots||[])[si].segments||[])[gi];if(sg&&sg.src)openImagePreview(sg.src)}
function downloadSegAsset(si,gi,kind){const p=currentPlaylet();if(!p)return;const ep=currentEpisode(p);const sg=ep&&((ep.shots||[])[si]||{}).segments&&((ep.shots||[])[si].segments||[])[gi];if(!sg)return;const url=kind==='image'?sg.src:sg.videoUrl;if(!url)return;const a=document.createElement('a');a.href=url;a.download=sg.name+(kind==='image'?'-关键帧.png':'-视频.mp4');a.target='_blank';a.click()}
function segAddKeyframe(si,gi){const p=currentPlaylet();if(!p)return;const ep=currentEpisode(p);const sg=ep&&((ep.shots||[])[si]||{}).segments&&((ep.shots||[])[si].segments||[])[gi];if(!sg)return;normalizeSegMedia(sg);sg.kfHist.push({src:'',grad:1+Math.floor(Math.random()*8),note:'手动添加',manual:true,time:new Date().toLocaleTimeString()});sg.log.push(new Date().toLocaleTimeString()+' 手动添加关键帧参考（本地）');persistPlaylet(p);renderPlayletReview()}
function segAddVideo(si,gi){const p=currentPlaylet();if(!p)return;const ep=currentEpisode(p);const sg=ep&&((ep.shots||[])[si]||{}).segments&&((ep.shots||[])[si].segments||[])[gi];if(!sg)return;normalizeSegMedia(sg);sg.videoHist.push({url:'',grad:1+Math.floor(Math.random()*8),note:'手动添加',manual:true,time:new Date().toLocaleTimeString()});sg.log.push(new Date().toLocaleTimeString()+' 手动添加视频参考（本地）');persistPlaylet(p);renderPlayletReview()}
// ----- segment media history model (V18) -----
// Per segment there is exactly ONE current keyframe and ONE current video.
// Every generation APPENDS a new entry to kfHist / videoHist (never
// overwrites an earlier one); sg.src / sg.videoUrl always mirror the
// selected entry (sg.kfSel / sg.videoSel). Before V18 the current result
// was rendered AND pushed into history, so the strip showed the newest
// image twice — that duplication is what the user reported as "两张".
// normalizeSegMedia backfills the selection index for legacy segments
// (which carry no kfSel/videoSel) without dropping any stored entry.
function normalizeSegMedia(sg){
  if(!sg)return sg;
  sg.kfHist=Array.isArray(sg.kfHist)?sg.kfHist:[];sg.videoHist=Array.isArray(sg.videoHist)?sg.videoHist:[];
  if(!(typeof sg.kfSel==='number'&&sg.kfSel>=0&&sg.kfSel<sg.kfHist.length)){
    if(sg.kfHist.length){
      let idx=-1;for(let i=sg.kfHist.length-1;i>=0;i--){if((sg.kfHist[i].src||'')===(sg.src||'')){idx=i;break}}
      sg.kfSel=idx<0?sg.kfHist.length-1:idx;
    }else if(sg.src){sg.kfHist=[{src:sg.src,grad:1,note:sg.kfNote||'',time:''}];sg.kfSel=0}
    else sg.kfSel=-1;
  }
  if(!(typeof sg.videoSel==='number'&&sg.videoSel>=0&&sg.videoSel<sg.videoHist.length)){
    if(sg.videoHist.length){
      let idx=-1;for(let i=sg.videoHist.length-1;i>=0;i--){if((sg.videoHist[i].url||'')===(sg.videoUrl||'')){idx=i;break}}
      sg.videoSel=idx<0?sg.videoHist.length-1:idx;
    }else if(sg.videoUrl){sg.videoHist=[{url:sg.videoUrl,grad:3,note:sg.videoNote||'',time:''}];sg.videoSel=0}
    else sg.videoSel=-1;
  }
  return sg;
}
function segMediaEntry(si,gi){
  const p=currentPlaylet();if(!p)return null;const ep=currentEpisode(p);
  const sg=ep&&((ep.shots||[])[si]||{}).segments&&((ep.shots||[])[si].segments||[])[gi];
  if(!sg)return null;normalizeSegMedia(sg);return{p,sg};
}
function segSelectKf(si,gi,idx){
  const c=segMediaEntry(si,gi);if(!c)return;const{sg,p}=c;const h=(sg.kfHist||[])[idx];if(!h)return;
  sg.kfSel=idx;sg.src=h.src||'';sg.kfNote=h.note||'';if(!h.manual)sg.kf='已生成';
  sg.log.push(new Date().toLocaleTimeString()+' 切换当前关键帧为历史记录（'+(h.time||'旧记录')+'）');
  persistPlaylet(p);renderPlayletReview();
}
function segSelectVideo(si,gi,idx){
  const c=segMediaEntry(si,gi);if(!c)return;const{sg,p}=c;const h=(sg.videoHist||[])[idx];if(!h)return;
  sg.videoSel=idx;sg.videoUrl=h.url||'';sg.videoNote=h.note||'';if(!h.manual){sg.video='已生成';sg.status='已生成'}
  sg.log.push(new Date().toLocaleTimeString()+' 切换当前视频为历史记录（'+(h.time||'旧记录')+'）');
  persistPlaylet(p);renderPlayletReview();
}
function segDelKf(si,gi,idx){
  const c=segMediaEntry(si,gi);if(!c)return;const{sg,p}=c;if(idx<0||idx>=(sg.kfHist||[]).length)return;
  sg.kfHist.splice(idx,1);
  if(!sg.kfHist.length){sg.kfSel=-1;sg.src='';sg.kf='未生成';sg.kfNote=''}
  else{
    if(idx<sg.kfSel)sg.kfSel--;
    else if(idx===sg.kfSel)sg.kfSel=sg.kfHist.length-1;
    const h=sg.kfHist[sg.kfSel];sg.src=h.src||'';sg.kfNote=h.note||'';
    if(!h.manual)sg.kf='已生成';
    else if(!sg.kfHist.some(x=>!x.manual)&&!h.src)sg.kf='未生成';
  }
  sg.log.push(new Date().toLocaleTimeString()+' 删除一条关键帧历史记录');
  persistPlaylet(p);renderPlayletReview();
}
function segDelVideo(si,gi,idx){
  const c=segMediaEntry(si,gi);if(!c)return;const{sg,p}=c;if(idx<0||idx>=(sg.videoHist||[]).length)return;
  sg.videoHist.splice(idx,1);
  if(!sg.videoHist.length){sg.videoSel=-1;sg.videoUrl='';sg.video='未生成';sg.videoNote='';if(sg.status==='已生成')sg.status='未生成'}
  else{
    if(idx<sg.videoSel)sg.videoSel--;
    else if(idx===sg.videoSel)sg.videoSel=sg.videoHist.length-1;
    const h=sg.videoHist[sg.videoSel];sg.videoUrl=h.url||'';sg.videoNote=h.note||'';
    if(!h.manual){sg.video='已生成';sg.status='已生成'}
    else if(!sg.videoHist.some(x=>!x.manual)&&!h.url){sg.video='未生成';if(sg.status==='已生成')sg.status='未生成'}
  }
  sg.log.push(new Date().toLocaleTimeString()+' 删除一条视频历史记录');
  persistPlaylet(p);renderPlayletReview();
}
// ----- reference anchoring for episode generation (V19) -----
// V17 wired the asset images in, but the model still drifted off them:
// the prompt never said WHICH reference image is whom, and the "@资产-形象"
// chip text went to the model verbatim. V19 anchors every send: references
// are ordered 角色 → 场景 → 道具 (stable by @ref order inside a kind), the
// sent prompt opens with a 【参考图说明】 paragraph mapping each sent image
// to its asset, and @chips in the body are replaced by the plain asset
// name (images) or by <Picture N> (video reference mode, per the official
// Agnes video convention). The STORED prompt is never modified — only the
// sent draft (sendPrompt) is transformed.
function orderRefsByKind(list){
  const rank={'角色':0,'场景':1,'道具':2};
  return (list||[]).map((r,i)=>({r,i})).sort((a,b)=>(((rank[a.r.kind]!==undefined?rank[a.r.kind]:3)-(rank[b.r.kind]!==undefined?rank[b.r.kind]:3))||a.i-b.i)).map(x=>x.r);
}
function refKindLabel(r){return (r.kind||'资产')+'「'+r.name+'」（'+(r.lookName||'基础形象')+'）'}
function stripAtRefs(text){
  return String(text||'').replace(/@([一-龥A-Za-z0-9·]+)(?:\s*-\s*[一-龥A-Za-z0-9·]+)?/g,'$1');
}
const REF_ANCHOR_TAIL='生成画面时必须严格保持参考图中人物的面部、发型、服装与体型一致，场景环境与参考图一致，不得更换人物形象。';
function anchorImagePrompt(text,used){
  const lines=used.map((r,i)=>'第'+(i+1)+'张参考图是'+refKindLabel(r)).join('，');
  return '【参考图说明】'+lines+'。'+REF_ANCHOR_TAIL+'\n'+stripAtRefs(text);
}
function anchorVideoPrompt(text,used){
  let out=String(text||'');
  used.forEach((r,i)=>{
    const escName=r.name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    out=out.replace(new RegExp('@'+escName+'(?:\\s*-\\s*[一-龥A-Za-z0-9·]+)?','g'),'<Picture '+(i+1)+'>');
  });
  out=stripAtRefs(out);
  const lines=used.map((r,i)=>'<Picture '+(i+1)+'>是'+refKindLabel(r)).join('，');
  return '【参考图说明】'+lines+'。'+REF_ANCHOR_TAIL+'\n'+out;
}
function cappedRefNote(used,dropped){
  return '参考：'+used.map(x=>x.name).join('、')+(dropped.length?'（'+dropped.map(x=>x.name).join('、')+'因上限未传入）':'');
}
async function genSegmentCore(p,ep,sh,sg,kind,ctrl){
  const cap=kind==='image'?'image':'video';
  normalizeSegMedia(sg);
  const configured=isConfigured(cap);
  sg.status='正在生成';sg.log.push(new Date().toLocaleTimeString()+' 开始生成'+(kind==='image'?'关键帧':'视频')+'（'+(configured?'真实API':'演示模式')+'）');
  // V22.19.2: an edited shot prompt wins at send time (multi-segment shots
  // keep their per-segment prompts until the user edits the shot); dialogue
  // rides on video prompts so the clip speaks the edited line.
  const basePrompt=(sh.promptEdited&&sh.prompt)?sh.prompt:(sg.prompt||sh.prompt||'');
  const prompt=basePrompt+' '+sg.name+(kind==='video'&&sh.dialogue?'。台词：'+sh.dialogue:'');
  // V22: the project's style rides on every sent keyframe/video prompt.
  const styledPrompt=withStyle(prompt,p);
  // V17: resolve the shot's @refs against the project's asset library and
  // feed the referenced looks' generated images into the request.
  const refs=resolveShotRefs(p,sh,sg);
  const withImg=refs.filter(r=>isRealImageSrc(r.src));
  try{
    let r,note='';
    if(kind==='image'){
      // V19: kind-priority order （角色→场景→道具）, cap 5, dropped are named.
      const ordered=orderRefsByKind(withImg);
      const use=ordered.slice(0,5),dropped=ordered.slice(5);
      const opts={onPoll:()=>ctrl&&ctrl.boost(5),ratio:p.ratio||'9:16',size:'2K'};
      let sendPrompt=stripAtRefs(styledPrompt);
      if(use.length&&configured){opts.refImages=use.map(x=>x.src);sendPrompt=anchorImagePrompt(styledPrompt,use);note=cappedRefNote(use,dropped)}
      else if(use.length){note='演示：参考 '+use.map(x=>x.name).join('、')+(dropped.length?'（'+dropped.map(x=>x.name).join('、')+'因上限未传入）':'')+'（未配置API，未真正发送参考图）'}
      else if(refs.length){note='参考资产尚未生成形象，已按文字生成'+(configured?'':'（演示模式）')}
      if(!configured&&projectStyleText(p))note=note?note+demoStyleSuffix(p):'已选风格「'+projectStyleText(p)+'」（演示模式未真正发送）';
      r=await genMedia(cap,sendPrompt,opts);
      if(r.real&&use.length&&r.refDropped)note='参考图未被接口接受，已按文字生成';
      // V18: append-only — the new result becomes the current entry; every
      // earlier generation stays in kfHist and can be re-selected.
      // V19: the entry also keeps WHICH references were actually sent.
      // V22.10: keyframes share the playlet store, so a data-URI result
      // is compressed before it lands in history; the recorded reference
      // images (display-only thumbnails) are bounded harder still, so a
      // history entry no longer embeds full-size copies of up to five
      // asset images.
      const kfSrc=await compressImageForStore(r.url||'',{maxDim:1280});
      const kfRefs=[];
      if(configured&&use.length&&!r.refDropped){for(const x of use)kfRefs.push({name:x.name,src:await compressImageForStore(x.src,{maxDim:256,budget:IMG_STORE_THUMB_BUDGET_CHARS})})}
      const kfEntry={src:kfSrc,grad:1+Math.floor(Math.random()*8),note,time:new Date().toLocaleTimeString(),refs:kfRefs};
      sg.kfHist=sg.kfHist||[];sg.kfHist.push(kfEntry);sg.kfSel=sg.kfHist.length-1;
      sg.src=kfEntry.src;sg.kf='已生成';sg.kfNote=note;
      if(sg.video!=='已生成')sg.status='未生成';
    }else{
      const opts={onPoll:()=>ctrl&&ctrl.boost(5),ratio:p.ratio||'9:16',duration:sg.duration||shotDuration(sh)||5};
      let sendPrompt=stripAtRefs(styledPrompt),usedRefs=[];
      const agnesVideo=String(getCfg().video.videoSubmitPath||'/videos')==='/videos';
      if(configured&&agnesVideo&&isHttpUrl(sg.src)){opts.firstFrame=sg.src;note='首帧：本片段关键帧'}
      else if(configured&&!agnesVideo&&sg.src){opts.firstFrame=sg.src;note='首帧：本片段关键帧'}
      else if(configured&&agnesVideo){
        // V19: same kind-priority order + cap as images; the sent prompt
        // refers to the pictures as <Picture N> (Agnes reference mode).
        const httpOrdered=orderRefsByKind(withImg.filter(x=>isHttpUrl(x.src)));
        const httpRefs=httpOrdered.slice(0,5),httpDropped=httpOrdered.slice(5);
        if(httpRefs.length){opts.images=httpRefs.map(x=>x.src);usedRefs=httpRefs;sendPrompt=anchorVideoPrompt(styledPrompt,httpRefs);note=cappedRefNote(httpRefs,httpDropped)}
        else if(withImg.length)note='本地图片无法作视频参考，已按文字生成';
        else if(refs.length)note='参考资产尚未生成形象，已按文字生成';
      }
      else if(configured&&(withImg.length||isHttpUrl(sg.src)))note='当前视频接口不支持参考图，已按文字生成';
      else if(!configured){
        if(withImg.length)note='演示：参考 '+withImg.map(x=>x.name).join('、')+'（未配置API，未真正发送参考图）';
        else if(refs.length)note='参考资产尚未生成形象，已按文字生成（演示模式）';
      }
      if(!configured&&projectStyleText(p))note=note?note+demoStyleSuffix(p):'已选风格「'+projectStyleText(p)+'」（演示模式未真正发送）';
      r=await genMedia(cap,sendPrompt,opts);
      const vEntry={url:r.url||'',grad:1+Math.floor(Math.random()*8),note,time:new Date().toLocaleTimeString(),refs:usedRefs.map(x=>({name:x.name,src:x.src}))};
      sg.videoHist=sg.videoHist||[];sg.videoHist.push(vEntry);sg.videoSel=sg.videoHist.length-1;
      sg.videoUrl=vEntry.url;sg.video='已生成';sg.status='已生成';sg.videoNote=note;
    }
    sg.log.push(new Date().toLocaleTimeString()+' '+(kind==='image'?'关键帧':'视频')+'生成完成（'+(r.real?'真实API':'演示模式')+'）'+(note?' · '+note:''));
    return true;
  }catch(e){
    sg.status=sg.video==='已生成'?'已生成':'未生成';
    sg.log.push(new Date().toLocaleTimeString()+' 生成失败：'+e.message+'（已回退）');
    return false;
  }
}
// V20: in-flight guard for single-segment generation. The live test found
// the segment progress bar never appeared: genSegmentUI rendered BEFORE
// sg.status became '正在生成' (that only happened inside genSegmentCore),
// so the bar's DOM node — keyed on that status — never existed, and the
// button stayed enabled, letting a second click start a duplicate run.
const segBusy=new Set();
async function genSegmentUI(si,gi,kind){
  const p=currentPlaylet();if(!p)return;const ep=currentEpisode(p);if(!ep)return;const sh=(ep.shots||[])[si];const sg=sh&&(sh.segments||[])[gi];if(!sg)return;
  const busyKey=p.id+'|'+ep.n+'|'+si+'|'+gi+'|'+kind;
  if(segBusy.has(busyKey))return;
  segBusy.add(busyKey);
  // Mark busy BEFORE rendering so the zone renders its progress bar and its
  // disabled 生成/重新生成 button in the same paint.
  sg.status='正在生成';sg.genKind=kind;
  persistPlaylet(p);renderPlayletReview();
  const ctrl=startGenProgress('seg-'+si+'-'+gi+'-'+kind);
  try{
    const okFlag=await genSegmentCore(p,ep,sh,sg,kind,ctrl);
    ctrl.finish(okFlag);
  }finally{
    segBusy.delete(busyKey);
    sg.genKind=null;
    persistPlaylet(p);renderPlayletReview();
  }
}
// Shared batch runner for episode detail: per-segment bars + one overall bar.
// shotIdxs=null means all shots （批量生成图片/视频）; an array limits to selected shots.
async function runEpisodeBatch(kind,shotIdxs,force){
  const p=currentPlaylet();if(!p)return;const ep=currentEpisode(p);if(!ep)return;
  const tasks=[];
  (ep.shots||[]).forEach((sh,si)=>{if(shotIdxs&&!shotIdxs.includes(si))return;(sh.segments||[]).forEach((sg,gi)=>{if(!force&&kind==='image'&&sg.kf==='已生成')return;if(!force&&kind==='video'&&sg.video==='已生成')return;tasks.push({sh,sg,si,gi})})});
  if(!tasks.length){alert('没有需要生成的片段：所选分镜的'+(kind==='image'?'关键帧':'视频')+'都已生成。');return}
  tasks.forEach(t=>{t.sg.status='正在生成';t.sg.genKind=kind});
  state.epBatchBusy=true;
  persistPlaylet(p);renderPlayletReview();
  const overall=startGenProgress('epbatch',{manual:true});
  let done=0,okN=0,failN=0;
  await runPool(tasks,3,async t=>{
    const ctrl=startGenProgress('seg-'+t.si+'-'+t.gi+'-'+kind);
    // V22.19.2: 一键生成全部视频 on a segment without a keyframe generates
    // the keyframe first, then submits the video with it as first frame.
    let okFlag=true;
    if(kind==='video'&&!(t.sg.kf==='已生成'||t.sg.src))okFlag=await genSegmentCore(p,ep,t.sh,t.sg,'image',ctrl);
    if(okFlag)okFlag=await genSegmentCore(p,ep,t.sh,t.sg,kind,ctrl);
    ctrl.finish(okFlag);
    if(okFlag)okN++;else failN++;
    done++;overall.set(done/tasks.length*90);
  });
  overall.finish(failN===0);
  tasks.forEach(t=>{t.sg.genKind=null});
  state.lastBatchSummary={ok:okN,fail:failN,total:tasks.length};
  state.epBatchBusy=false;
  persistPlaylet(p);renderPlayletReview();
  alert((force?'一键生成全部':'批量生成')+(kind==='image'?'分镜图':'视频')+'完成：成功 '+okN+'、失败 '+failN+'（'+(isConfigured(kind==='image'?'image':'video')?'真实API':'演示模式')+'）。旧图/旧视频保留在历史记录中。');
}
async function batchGenEpisode(kind){await runEpisodeBatch(kind,null,true)}
// V22.19.2 per-shot regeneration: force every segment of the shot (history
// appends, previous results stay selectable). Video requires a keyframe.
async function regenShotMedia(si,kind){
  const p=currentPlaylet();if(!p)return;const ep=currentEpisode(p);if(!ep)return;
  const sh=(ep.shots||[])[si];if(!sh)return;
  if(kind==='video'&&!(sh.segments||[]).some(sg=>sg.kf==='已生成'||sg.src)){alert('先生成分镜图，再生成视频。');return}
  await runEpisodeBatch(kind,[si],true);
}
// ----- episode batch-select (V13) -----
function toggleEpBatch(){state.epBatch=!state.epBatch;if(!state.epBatch)state.epBatchSel=[];renderPlayletReview()}
function toggleEpShotSel(si,on){state.epBatchSel=on?Array.from(new Set(state.epBatchSel.concat(si))):state.epBatchSel.filter(x=>x!==si);renderPlayletReview()}
function epBatchSelectAll(){const p=currentPlaylet();const ep=p&&currentEpisode(p);if(!ep)return;state.epBatchSel=(ep.shots||[]).map((_,i)=>i);renderPlayletReview()}
function epBatchClear(){state.epBatchSel=[];renderPlayletReview()}
async function batchGenSelectedShots(kind){await runEpisodeBatch(kind,state.epBatchSel.slice())}
function segHistory(si,gi){
  const p=currentPlaylet();if(!p)return;const ep=currentEpisode(p);const sh=ep&&(ep.shots||[])[si];const sg=sh&&(sh.segments||[])[gi];if(!sg)return;
  normalizeSegMedia(sg);
  const ent=(kind,h,idx,sel,fn)=>`<p class="muted">${kind} #${idx+1}${idx===sel?'（当前）':''}${h.time?' · '+esc(h.time):''}${h.note?' · '+esc(h.note):''}${isLegacyEntry(h)?' <span class="legacy-tag">早期生成 · 未用参考图</span>':''}${h.refs&&h.refs.length?' · 参考：'+h.refs.map(r=>esc(r.name)).join('、'):''} ${idx===sel?'':`<button onclick="${fn}(${si},${gi},${idx});closeModal()">设为当前</button>`}</p>`;
  const kfList=(sg.kfHist||[]).map((h,i)=>ent('关键帧',h,i,sg.kfSel,'segSelectKf')).join('');
  const vList=(sg.videoHist||[]).map((h,i)=>ent('视频',h,i,sg.videoSel,'segSelectVideo')).join('');
  openModal(`<h3>生成历史 · ${esc(sg.name)}</h3>${kfList?'<h4>关键帧历史</h4>'+kfList:''}${vList?'<h4>视频历史</h4>'+vList:''}${(kfList||vList)?'<h4>记录</h4>':''}${(sg.log||[]).length?sg.log.map(l=>`<p class="muted">${esc(l)}</p>`).join(''):'<p class="muted">暂无生成记录</p>'}<button onclick="closeModal()">关闭</button>`);
}
function addSegment(si){const p=currentPlaylet();if(!p)return;const ep=currentEpisode(p);const sh=ep&&(ep.shots||[])[si];if(!sh)return;sh.segments.push(makeSeg(sh.segments.length+1));persistPlaylet(p);renderPlayletReview()}
function deleteShot(si){const p=currentPlaylet();if(!p)return;const ep=currentEpisode(p);if(!ep)return;if(!confirm('删除分镜'+(si+1)+'？'))return;ep.shots.splice(si,1);if(state.playletShot>=ep.shots.length)state.playletShot=Math.max(0,ep.shots.length-1);persistPlaylet(p);renderPlayletReview()}
function openShotPrompt(si){const p=currentPlaylet();if(!p)return;const ep=currentEpisode(p);const sh=ep&&(ep.shots||[])[si];if(!sh)return;openModal(`<h3>编辑分镜 ${si+1}</h3>
<label>分镜名称</label><input id="plm-shot-name" value="${esc(sh.name||'')}">
<div class="row" style="gap:10px;align-items:flex-end"><span style="flex:1"><label>场景</label><input id="plm-shot-scene" value="${esc(sh.scene||'')}" placeholder="如：隆中"></span><span style="flex:1"><label>出场角色（用、分隔）</label><input id="plm-shot-chars" value="${esc((sh.characters||[]).join('、'))}" placeholder="如：刘备、关羽"></span><span><label>时长（秒）</label><input id="plm-shot-duration" type="number" min="2" max="15" step="1" value="${shotDuration(sh)||6}" style="width:90px"></span></div>
<label>台词</label><textarea id="plm-shot-dialogue" style="min-height:56px" placeholder="如：刘备：“走，凑钱！”">${esc(sh.dialogue||'')}</textarea>
<label>画面提示词</label><textarea id="plm-shot-prompt" style="min-height:100px">${esc(sh.prompt||'')}</textarea>
<p class="muted">保存后点「重新生成分镜图/视频」即按新提示词、台词与时长生成；旧图/旧视频保留在历史记录中。</p>
<div class="row" style="margin-top:12px"><button class="primary" onclick="submitShotPrompt(${si})">保存</button><button onclick="closeModal()">取消</button></div>`)}
function submitShotPrompt(si){
  const p=currentPlaylet();if(!p)return;const ep=currentEpisode(p);const sh=ep&&(ep.shots||[])[si];if(!sh)return;
  const oldPrompt=sh.prompt||'';
  sh.name=($('#plm-shot-name')?.value||'').trim()||sh.name;
  sh.scene=($('#plm-shot-scene')?.value||'').trim();
  sh.characters=($('#plm-shot-chars')?.value||'').split(/[、,，/]/).map(x=>x.trim()).filter(Boolean);
  sh.dialogue=($('#plm-shot-dialogue')?.value||'').trim();
  const dur=Math.max(2,Math.min(15,Math.round(+($('#plm-shot-duration')?.value))||shotDuration(sh)||6));
  sh.duration=dur;
  sh.prompt=($('#plm-shot-prompt')?.value||'');
  sh.promptEdited=sh.prompt!==oldPrompt;
  // Duration redistributes across segments (proportional, last absorbs rounding).
  const segs=sh.segments||[];
  if(segs.length===1)segs[0].duration=dur;
  else if(segs.length>1){const total=segs.reduce((a,s)=>a+(s.duration||0),0)||segs.length;let acc=0;segs.forEach((sg,i)=>{if(i===segs.length-1)sg.duration=Math.max(1,dur-acc);else{sg.duration=Math.max(1,Math.round(dur*(sg.duration||1)/total));acc+=sg.duration}})}
  // Single-segment storyboard shots mirror the shot prompt into the segment;
  // multi-segment shots keep per-segment prompts unless they matched the old
  // shot prompt — the edited shot prompt still wins at send time (promptEdited).
  segs.forEach(sg=>{if(segs.length===1||!sg.prompt||sg.prompt===oldPrompt)sg.prompt=sh.prompt});
  // Refs follow scene/characters that exist in the asset library; prop refs stay.
  const keep=(sh.refs||[]).filter(r=>{const f=findPlayletAsset(p,parseRefLabel(r).name);return f&&f.kind==='道具'});
  const refs=keep.slice();
  sh.characters.concat([sh.scene]).forEach(n=>{if(n&&findPlayletAsset(p,n)&&!refs.some(r=>parseRefLabel(r).name===n))refs.push(n+' - 基础形象')});
  sh.refs=refs;
  persistPlaylet(p);closeModal();renderPlayletReview();
}
function downloadStoryboard(){
  const p=currentPlaylet();if(!p)return;const ep=currentEpisode(p);if(!ep)return;
  const lines=['《'+p.title+'》第'+ep.n+'集 '+ep.title+' — 分镜表','风格：'+(p.style||'未选择')+' / 比例：'+(p.ratio||'9:16'),''];
  (ep.shots||[]).forEach((sh,si)=>{lines.push('分镜'+(si+1)+'：'+sh.name+'（'+shotDuration(sh)+'s'+(sh.scene?' · 场景：'+sh.scene:'')+(sh.characters&&sh.characters.length?' · 出场：'+sh.characters.join('、'):'')+'）');if(sh.dialogue)lines.push('  台词：'+sh.dialogue);lines.push('  提示词：'+(sh.prompt||''));lines.push('  引用：'+(sh.refs||[]).join('、'));(sh.segments||[]).forEach(sg=>lines.push('  '+sg.name+' '+sg.duration+'s 关键帧：'+sg.kf+' 视频：'+sg.video))});
  const blob=new Blob([lines.join('\n')],{type:'text/plain'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=p.title+'-第'+ep.n+'集-分镜表.txt';a.click();URL.revokeObjectURL(a.href);
}
function previewEpisode(){
  const p=currentPlaylet();if(!p)return;const ep=currentEpisode(p);if(!ep)return;
  openModal(`<h3>预览 · 第${ep.n}集 ${esc(ep.title)}</h3>${(ep.shots||[]).map((sh,si)=>`<div class="panel" style="margin:8px 0"><b>分镜${si+1}：${esc(sh.name)}</b>${(sh.segments||[]).map((sg,gi)=>`<div class="player has-cover" style="height:110px;font-size:22px;margin-top:8px">${coverImg(sg.src||poolCover('segv-'+sg.name+'-'+si+'-'+gi),sg.name,'player-img')}<span class="cover-shade"></span><span class="player-label">${icon('play','ic-sm')}${sg.videoUrl?'':' 演示预览'} ${esc(sg.name)}</span></div>`).join('')}</div>`).join('')}<button onclick="closeModal()">关闭</button>`);
}
function finalizeEpisode(){
  const p=currentPlaylet();if(!p)return;const ep=currentEpisode(p);if(!ep)return;
  ep.final=true;ep.status='已完成';persistPlaylet(p);renderPlayletReview();
  alert(isConfigured('video')?'各片段已由视频 API 生成；本版不在云端合成成片，已在本地把本集标记为已完成（演示合成）。':'最终视频已生成（本地演示）：本集已标记为已完成。配置视频 API 后，片段会走真实生成。');
}

// ---------- Login ----------
const LOGIN_SLIDES=[
{t:'Make inspiration a story',s:'AI 视频与图像创作，快速生成，高效便捷',img:KEY_COVERS.drama},
{t:'模板与热门风格',s:'海量视频与图像模板，即取即用，省时省力',img:KEY_COVERS.brand},
{t:'一个应用，玩转无限创意',s:'从灵感输入到作品发布，一站式工作台全流程搞定',img:KEY_COVERS.canvas}];
let slideIdx=0,slideTimer=null,codeTimer=null;
function startLoginCarousel(){renderSlide();clearInterval(slideTimer);slideTimer=setInterval(()=>{slideIdx=(slideIdx+1)%LOGIN_SLIDES.length;renderSlide()},3000)}
function renderSlide(){const el=$('#login-slide');if(!el)return;const s=LOGIN_SLIDES[slideIdx];el.innerHTML=`${coverImg(s.img,s.t,'login-bg')}<span class="login-shade"></span><div class="login-copy"><div style="font-size:28px;font-weight:800">${s.t}</div><div style="font-size:15px;font-weight:400;margin-top:10px">${s.s}</div></div>`;$('#login-dots').innerHTML=LOGIN_SLIDES.map((_,i)=>`<button class="${i===slideIdx?'primary':''}" style="padding:4px 10px" onclick="slideIdx=${i};renderSlide()">${i+1}</button>`).join('')}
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
  const agi=$('#agent-input');if(agi)agi.addEventListener('input',()=>{const v=agi.value;if(/(^|\s)@$/.test(v))openAssetPicker('editor');else if(v==='/')openAgentSkillPicker()});
  $('#ref-file').addEventListener('change',e=>{
    const f=e.target.files[0];if(!f)return;const r=new FileReader();
    r.onload=()=>{$('#ref-preview').innerHTML=`<img class="thumb zoomable" src="${r.result}" onclick="openImagePreview(this.src)"><div class="muted">参考图仅本地预览，并已存入素材库（本机）</div>`;
      const assets=LS.get('pavo_assets',[]);assets.unshift({id:'up'+Date.now(),kind:'image',name:f.name,src:r.result,source:'上传参考图'});LS.set('pavo_assets',assets)};
    r.readAsDataURL(f)});
  const crf=$('#chat-ref-file');if(crf)crf.addEventListener('change',e=>{const f=e.target.files[0];if(f){state.chatAsset=f.name;const chip=$('#chat-asset-chip');if(chip)chip.innerHTML=`<span class="chip">${esc(f.name)}（参考）</span>`}});
  const lb=$('#img-lightbox');if(lb)lb.addEventListener('click',e=>{if(e.target===lb)closeImagePreview()});
  if(!location.hash)location.hash='#/';
  route();
  // V22.10: one-time load-time compaction when the stored playlet data
  // has grown large (bounded re-encode + strip-duplicate drop, in the
  // background; never deletes a current image).
  maybeCompactPlayletStorage();
  startPromoLoop();
  start3DLoop();
  const d3cv=$('#d3-canvas');
  if(d3cv&&d3cv.addEventListener){let drag=null;d3cv.addEventListener('mousedown',e=>{drag={x:e.clientX,y:e.clientY}});d3cv.addEventListener('mousemove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag={x:e.clientX,y:e.clientY};if(d3CanvasDrag(dx,dy))render3DEditor()});d3cv.addEventListener('mouseup',()=>{drag=null});d3cv.addEventListener('click',e=>{const rect=d3cv.getBoundingClientRect?d3cv.getBoundingClientRect():{left:0,top:0};const mx=e.clientX-rect.left,my=e.clientY-rect.top;const items=state.lastScene3D||[];const hit=[...items].reverse().find(it=>Math.hypot(it.sx-mx,it.sy-my)<Math.max(18,it.scalePx/2));if(hit){selectSceneObj(hit.sec,hit.id)}})}
  if(!LS.get('pavo_popup_seen')){$('#activity-popup').classList.add('open')}
});
