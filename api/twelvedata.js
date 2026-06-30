const https = require('https');

function send(res, code, body) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 's-maxage=20, stale-while-revalidate=40');
  res.end(JSON.stringify(body));
}

function getJson(url, timeoutMs = 12000) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { timeout: timeoutMs }, (resp) => {
      let data = '';
      resp.on('data', (chunk) => { data += chunk; });
      resp.on('end', () => {
        try {
          resolve({ statusCode: resp.statusCode || 500, body: JSON.parse(data || '{}') });
        } catch (err) {
          resolve({ statusCode: resp.statusCode || 500, body: { status: 'error', message: 'Invalid JSON from Twelve Data.' } });
        }
      });
    });
    req.on('timeout', () => {
      req.destroy(new Error('Twelve Data request timed out.'));
    });
    req.on('error', reject);
  });
}

module.exports = async function handler(req, res) {
  try {
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET');
      return send(res, 405, { status: 'error', message: 'Method not allowed. Use GET.' });
    }

    const apiKey = process.env.TWELVEDATA_API_KEY || '';
    const symbol = String(req.query.symbol || '').trim();
    const interval = String(req.query.interval || '1min').trim();
    const outputsize = String(req.query.outputsize || '90').trim();

    if (!apiKey || apiKey.length < 8) {
      return send(res, 200, {
        status: 'error',
        code: 'MISSING_TWELVEDATA_API_KEY',
        message: 'TWELVEDATA_API_KEY is missing in Vercel Environment Variables. Add it, then Redeploy.'
      });
    }

    if (!symbol) {
      return send(res, 200, { status: 'error', code: 'MISSING_SYMBOL', message: 'Missing symbol.' });
    }

    const url = new URL('https://api.twelvedata.com/time_series');
    url.searchParams.set('symbol', symbol);
    url.searchParams.set('interval', interval);
    url.searchParams.set('outputsize', outputsize);
    url.searchParams.set('format', 'JSON');
    url.searchParams.set('apikey', apiKey);

    const upstream = await getJson(url.toString(), 12000);
    const data = upstream.body || {};

    if (data.status === 'error' || data.code || !data.values) {
      return send(res, 200, {
        status: 'error',
        code: data.code || 'TWELVEDATA_ERROR',
        message: data.message || data.error || `Twelve Data returned no candles. HTTP ${upstream.statusCode}`,
        provider: data
      });
    }

    return send(res, 200, data);
  } catch (error) {
    return send(res, 200, {
      status: 'error',
      code: 'PROXY_CAUGHT_ERROR',
      message: error && error.message ? error.message : 'Serverless proxy error was caught safely.'
    });
  }
};
