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

const stats = { models: 0, chat: 0, images: 0, videoSubmit: 0, videoPolls: 0 };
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
    const prompt = (body.messages && body.messages[0] && body.messages[0].content) || '';
    return json(res, 200, {
      id: 'chatcmpl-mock', object: 'chat.completion', model: body.model || 'mock-llm',
      choices: [{ index: 0, message: { role: 'assistant', content: 'Mock LLM reply to: ' + prompt }, finish_reason: 'stop' }],
    });
  }

  if (req.method === 'POST' && p === '/v1/images/generations') {
    stats.images++;
    await readBody(req);
    return json(res, 200, { created: 1, data: [{ b64_json: PNG_B64 }] });
  }

  if (req.method === 'POST' && p === '/v1/video/generations') {
    stats.videoSubmit++;
    const body = await readBody(req);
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
