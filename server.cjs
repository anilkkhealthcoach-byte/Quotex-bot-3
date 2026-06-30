const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

const PORT = Number(process.env.PORT || 5177);
const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');
const KEY_FILE = path.join(ROOT, 'TWELVEDATA_API_KEY.txt');

function readSavedTwelveDataKey() {
  try {
    if (!fs.existsSync(KEY_FILE)) return '';
    const raw = fs.readFileSync(KEY_FILE, 'utf8').trim();
    if (!raw || raw.includes('PASTE_YOUR_TWELVEDATA_API_KEY_HERE')) return '';
    return raw;
  } catch (_) {
    return '';
  }
}

function maskKey(key) {
  if (!key) return '';
  if (key.length <= 8) return 'configured';
  return `${key.slice(0, 4)}...${key.slice(-4)}`;
}

function send(res, status, body, headers = {}) {
  res.writeHead(status, {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    ...headers,
  });
  res.end(body);
}

function sendJson(res, status, obj) {
  send(res, status, JSON.stringify(obj), { 'Content-Type': 'application/json; charset=utf-8' });
}

function contentType(file) {
  if (file.endsWith('.html')) return 'text/html; charset=utf-8';
  if (file.endsWith('.js')) return 'application/javascript; charset=utf-8';
  if (file.endsWith('.css')) return 'text/css; charset=utf-8';
  if (file.endsWith('.json')) return 'application/json; charset=utf-8';
  if (file.endsWith('.svg')) return 'image/svg+xml';
  if (file.endsWith('.ico')) return 'image/x-icon';
  return 'application/octet-stream';
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 1024 * 32) {
        reject(new Error('Request too large.'));
        req.destroy();
      }
    });
    req.on('end', () => resolve(body));
    req.on('error', reject);
  });
}

async function saveKey(req, res) {
  try {
    const body = await readBody(req);
    const data = body ? JSON.parse(body) : {};
    const key = String(data.key || '').trim();
    if (!key || key.length < 8) return sendJson(res, 400, { ok: false, message: 'Invalid Twelve Data API key.' });
    fs.writeFileSync(KEY_FILE, key + '\n', 'utf8');
    return sendJson(res, 200, { ok: true, masked: maskKey(key) });
  } catch (err) {
    return sendJson(res, 500, { ok: false, message: err.message || 'Could not save key.' });
  }
}

function clearKey(_req, res) {
  try {
    fs.writeFileSync(KEY_FILE, 'PASTE_YOUR_TWELVEDATA_API_KEY_HERE\n', 'utf8');
    return sendJson(res, 200, { ok: true });
  } catch (err) {
    return sendJson(res, 500, { ok: false, message: err.message || 'Could not clear key.' });
  }
}

function proxyTwelveData(reqUrl, res) {
  const apiKey = reqUrl.searchParams.get('apikey') || readSavedTwelveDataKey();
  const symbol = reqUrl.searchParams.get('symbol') || 'EUR/USD';
  const interval = reqUrl.searchParams.get('interval') || '1min';
  const outputsize = reqUrl.searchParams.get('outputsize') || '90';

  if (!apiKey || apiKey.length < 8) {
    return sendJson(res, 400, {
      status: 'error',
      message: 'Missing Twelve Data API key. Use SET_TWELVE_DATA_KEY.bat, TWELVEDATA_API_KEY.txt, or paste key in the app.'
    });
  }

  const target = new URL('https://api.twelvedata.com/time_series');
  target.searchParams.set('symbol', symbol);
  target.searchParams.set('interval', interval);
  target.searchParams.set('outputsize', outputsize);
  target.searchParams.set('format', 'JSON');
  target.searchParams.set('apikey', apiKey);

  const request = https.get(target, (apiRes) => {
    let data = '';
    apiRes.on('data', (chunk) => { data += chunk; });
    apiRes.on('end', () => {
      send(res, apiRes.statusCode || 200, data, { 'Content-Type': 'application/json; charset=utf-8' });
    });
  });

  request.setTimeout(15000, () => request.destroy(new Error('Twelve Data request timed out.')));
  request.on('error', (err) => sendJson(res, 502, { status: 'error', message: err.message || 'Could not reach Twelve Data.' }));
}

const server = http.createServer((req, res) => {
  if (req.method === 'OPTIONS') return send(res, 204, '');
  const reqUrl = new URL(req.url, `http://${req.headers.host}`);

  if (reqUrl.pathname === '/api/key-status') {
    const saved = readSavedTwelveDataKey();
    return sendJson(res, 200, { configured: !!saved, masked: maskKey(saved) });
  }
  if (reqUrl.pathname === '/api/save-key' && req.method === 'POST') return saveKey(req, res);
  if (reqUrl.pathname === '/api/clear-key' && req.method === 'POST') return clearKey(req, res);
  if (reqUrl.pathname === '/api/twelvedata') return proxyTwelveData(reqUrl, res);
  if (reqUrl.pathname === '/health') return sendJson(res, 200, { ok: true, app: 'QUPOTEX_PRO_ACTIVE_SIGNAL_SCANNER_FINAL_READY' });

  let requested = decodeURIComponent(reqUrl.pathname);
  if (requested === '/' || requested === '') requested = '/index.html';
  const filePath = path.join(DIST, requested);
  if (!filePath.startsWith(DIST)) return send(res, 403, 'Forbidden');

  fs.readFile(filePath, (err, file) => {
    if (err) {
      return fs.readFile(path.join(DIST, 'index.html'), (fallbackErr, html) => {
        if (fallbackErr) return send(res, 404, 'App file not found.');
        send(res, 200, html, { 'Content-Type': 'text/html; charset=utf-8' });
      });
    }
    send(res, 200, file, { 'Content-Type': contentType(filePath) });
  });
});

server.listen(PORT, '127.0.0.1', () => {
  const saved = readSavedTwelveDataKey();
  console.log('====================================================');
  console.log(' QUPOTEX AI SIGNAL GENERATOR PRO - FINAL SCANNER');
  console.log(` Running at: http://127.0.0.1:${PORT}`);
  console.log(` Twelve Data key: ${saved ? `configured (${maskKey(saved)})` : 'not configured'}`);
  console.log(' Manual signal assistant only. No auto Quotex trading.');
  console.log(' Keep this window open.');
  console.log('====================================================');
});
