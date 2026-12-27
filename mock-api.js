// Pavo Clone — local mock API server (node stdlib only, NOT loaded by index.html)
// Implements OpenAI-compatible endpoints with CORS so the clone's REAL API path
// can be proven end-to-end without a real vendor key. Also usable as a reference
// for pointing the clone at your own compatible endpoint.
//
// Usage:  node mock-api.js            (listens on PORT env or 8787)
// Then in the clone's API config, set every capability's Base URL to
//   http://localhost:8787/v1   (any API Key, e.g. "test-key")
const http = require('http');

// 1x1 transparent PNG
const PNG_B64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8Xw8AAwMCAO+ip1sAAAAASUVORK5CYII=';
// Minimal bytes with an MP4 ftyp box header — enough for a <video> src probe / download check.
const MP4_BYTES = Buffer.concat([
  Buffer.from([0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d]), // ....ftypisom
  Buffer.from('pavo-clone-mock-video'),
]);

const stats = { models: 0, chat: 0, images: 0, videoSubmit: 0, videoPolls: 0, agnesSubmit: 0, agnesPolls: 0, lastAgnesBody: null, lastAgnesPoll: null, lastImageBody: null, lastImageRef: null, imageBodies: [], imageRefAttempts: 0, lastChatBody: null, chatBodies: [], lastVideoBody: null, videoBodies: [] };
const tasks = new Map();
let taskSeq = 0;

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization,Content-Type');
}
function json(res, code, obj) {
  cors(res);
  res.writeHead(code, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(obj));
}
function readBody(req) {
  return new Promise(resolve => {
    let data = '';
    req.on('data', c => { data += c; });
    req.on('end', () => { try { resolve(JSON.parse(data || '{}')); } catch (e) { resolve({}); } });
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const p = url.pathname;
  if (req.method === 'OPTIONS') { cors(res); res.writeHead(204); return res.end(); }

  if (req.method === 'GET' && p === '/__stats') return json(res, 200, stats);

  if (req.method === 'GET' && p === '/v1/models') {
    stats.models++;
    return json(res, 200, { object: 'list', data: [{ id: 'mock-llm' }, { id: 'mock-image' }, { id: 'mock-video' }] });
  }

  if (req.method === 'POST' && p === '/v1/chat/completions') {
    stats.chat++;
    const body = await readBody(req);
    stats.lastChatBody = body; stats.chatBodies.push(body);
    const prompt = (body.messages && body.messages[0] && body.messages[0].content) || '';
    // V22.19.2 storyboard fixture: a 分镜拆分 request gets structured JSON
    // shots (the clone's LLM storyboard path), everything else stays text.
    if (prompt.includes('拆成分镜')) {
      const shots = [
        { name: '开场入画', duration: 6, scene: '', characters: [], dialogue: '', prompt: '全景交代场景，人物入画，镜头缓推。' },
        { name: '冲突对话', duration: 8, scene: '', characters: [], dialogue: '主角：“这件事，我必须问清楚。”', prompt: '中景双人对话，表情对峙，镜头过肩切换。' },
        { name: '转折特写', duration: 5, scene: '', characters: [], dialogue: '', prompt: '近景特写关键道具与人物反应，悬念拉满。' },
        { name: '抉择行动', duration: 7, scene: '', characters: [], dialogue: '主角：“走，现在就出发。”', prompt: '跟拍人物起身行动，步伐坚定。' },
        { name: '收尾悬念', duration: 6, scene: '', characters: [], dialogue: '', prompt: '拉远收尾，人物背影与场景全貌，留下悬念。' },
      ];
      // Fill scene/characters from the asset names named in the prompt.
      const assetLine = (prompt.match(/(?:^|\n)角色：([^\n]*)/) || [])[1] || '';
      const sceneLine = (prompt.match(/(?:^|\n)场景：([^\n]*)/) || [])[1] || '';
      const chars = assetLine.split('、').map(x => x.trim()).filter(Boolean);
      const scene = sceneLine.split('、').map(x => x.trim()).filter(Boolean)[0] || '';
      shots.forEach(sh => { sh.scene = scene; sh.characters = chars.slice(0, 2); if (chars[0]) sh.dialogue = sh.dialogue.replace('主角', chars[0]); sh.prompt = (chars[0] ? '@' + chars[0] + ' - 基础形象 ' : '') + (scene ? '在@' + scene + ' - 基础形象，' : '') + sh.prompt; });
      return json(res, 200, {
        id: 'chatcmpl-mock', object: 'chat.completion', model: body.model || 'mock-llm',
        choices: [{ index: 0, message: { role: 'assistant', content: JSON.stringify({ shots }) }, finish_reason: 'stop' }],
      });
    }
    return json(res, 200, {
      id: 'chatcmpl-mock', object: 'chat.completion', model: body.model || 'mock-llm',
      choices: [{ index: 0, message: { role: 'assistant', content: 'Mock LLM reply to: ' + prompt }, finish_reason: 'stop' }],
    });
  }

  if (req.method === 'POST' && p === '/v1/images/generations') {
    stats.images++;
    const ibody = await readBody(req);
    stats.lastImageBody = ibody;
    stats.imageBodies.push(ibody);
    // Image-to-image (official Agnes shape): top-level image: string[] reference.
    const refList = Array.isArray(ibody.image) ? ibody.image : (Array.isArray(ibody.images) ? ibody.images : (ibody.image ? [ibody.image] : []));
    const hasRef = refList.length > 0;
    if (hasRef) { stats.imageRefAttempts++; stats.lastImageRef = refList; }
    // Failure fixture: prompts containing __fail__ get an HTTP 500 (batch tests).
    if (String(ibody.prompt || '').includes('__fail__')) {
      return json(res, 500, { error: { message: 'mock image failure (__fail__ fixture)' } });
    }
    // Ref-unsupported fixture: a reference-image field on a __ref_unsupported__
    // prompt gets HTTP 400, so clients must retry text-only (three-view tests).
    if (hasRef && String(ibody.prompt || '').includes('__ref_unsupported__')) {
      return json(res, 400, { error: { message: 'mock: reference image field not supported (__ref_unsupported__ fixture)' } });
    }
    // V22.7 REAL-SHAPE fixtures. The default branch below returns b64_json
    // UNCONDITIONALLY — which is exactly why the V22.5/V22.6 "base64 works"
    // proofs were circular (the mock honors whatever we coded it to honor).
    // These two fixtures model the real provider behaviors the live V22.6
    // failure is consistent with, so the client's diagnostics can be tested
    // against them:
    // - __b64_reject__: the provider REJECTS requests carrying base64
    //   fields (HTTP 400); a plain request succeeds with a URL result.
    //   The client retry ladder drops b64 -> diag.b64Dropped=true.
    // - __url_only__: the provider IGNORES the base64 fields and returns
    //   only a URL -> diag.respShape='url', results stored as URLs.
    const asksB64 = ibody.return_base64 === true || !!ibody.response_format || !!(ibody.extra_body && ibody.extra_body.response_format);
    if (asksB64 && String(ibody.prompt || '').includes('__b64_reject__')) {
      return json(res, 400, { error: { message: 'mock: base64 request fields rejected (__b64_reject__ fixture)' } });
    }
    if (String(ibody.prompt || '').includes('__url_only__') || String(ibody.prompt || '').includes('__b64_reject__')) {
      const origin = 'http://' + req.headers.host;
      return json(res, 200, { created: 1, data: [{ url: origin + '/sample.png' }] });
    }
    return json(res, 200, { created: 1, data: [{ b64_json: PNG_B64 }] });
  }

  if (req.method === 'POST' && p === '/v1/video/generations') {
    stats.videoSubmit++;
    const body = await readBody(req);
    stats.lastVideoBody = body; stats.videoBodies.push(body);
    const id = 'mock-task-' + (++taskSeq);
    tasks.set(id, { id, polls: 0, prompt: body.prompt || '' });
    // Async shape on purpose: NO url yet — clients must poll the status path.
    return json(res, 200, { id, task_id: id, status: 'processing' });
  }

  const pollMatch = p.match(/^\/v1\/video\/generations\/(.+)$/);
  if (req.method === 'GET' && pollMatch) {
    stats.videoPolls++;
    const task = tasks.get(decodeURIComponent(pollMatch[1]));
    if (!task) return json(res, 404, { error: { message: 'task not found' } });
    task.polls++;
    const origin = 'http://' + req.headers.host;
    // Succeed on the first poll (clients poll every ~2s; tests use a shorter interval).
    return json(res, 200, { id: task.id, status: 'succeeded', url: origin + '/sample.mp4', data: [{ url: origin + '/sample.mp4' }] });
  }

  // Agnes-shaped video contract (test fixture): submit at /v1/videos returns
  // only a video_id; status is polled at the host-root /agnesapi endpoint and
  // completion is reported with status "completed" plus a root-level url.
  if (req.method === 'POST' && p === '/v1/videos') {
    stats.agnesSubmit++;
    const body = await readBody(req);
    stats.lastAgnesBody = body;
    const prompt = body.prompt || '';
    if (prompt.includes('__queue_full__')) {
      return json(res, 200, { code: 'video_queue_full', message: 'Video queue is full, please retry later', data: null });
    }
    const id = prompt.includes('__poll_queue_full__') ? 'queue-full' : 'agnes-task-' + (++taskSeq);
    return json(res, 200, { video_id: id, status: 'processing' });
  }

  if (req.method === 'GET' && p === '/agnesapi') {
    stats.agnesPolls++;
    const videoId = url.searchParams.get('video_id') || '';
    stats.lastAgnesPoll = { video_id: videoId, model_name: url.searchParams.get('model_name') || '' };
    if (videoId === 'queue-full') {
      return json(res, 200, { code: 'video_queue_full', message: 'Video queue is full, please retry later', data: null });
    }
    if (videoId === 'no-status') {
      const origin = 'http://' + req.headers.host;
      return json(res, 200, { video_id: videoId, url: origin + '/sample.mp4' });
    }
    if (!videoId) return json(res, 404, { error: { code: 'missing_video_id', message: 'video_id is required' } });
    const origin = 'http://' + req.headers.host;
    return json(res, 200, { video_id: videoId, status: 'completed', url: origin + '/sample.mp4' });
  }

  if (req.method === 'GET' && p === '/sample.png') {
    // Deliberately NO CORS headers — this mimics the real provider's image
    // CDN (the V22.5 reproduction: such an image cannot be drawn to a
    // browser canvas through any loader leg).
    res.writeHead(200, { 'Content-Type': 'image/png', 'Content-Length': Buffer.from(PNG_B64, 'base64').length });
    return res.end(Buffer.from(PNG_B64, 'base64'));
  }

  if (req.method === 'GET' && p === '/sample.mp4') {
    cors(res);
    res.writeHead(200, { 'Content-Type': 'video/mp4', 'Content-Length': MP4_BYTES.length });
    return res.end(MP4_BYTES);
  }

  return json(res, 404, { error: { message: 'not found: ' + p } });
});

if (require.main === module) {
  const port = +(process.env.PORT || 8787);
  server.listen(port, () => console.log('mock-api listening on http://localhost:' + port + '/v1'));
}
module.exports = { server, stats };
