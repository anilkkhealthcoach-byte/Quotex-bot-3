function maskKey(key) {
  if (!key) return '';
  if (key.length <= 8) return 'configured';
  return `${key.slice(0, 4)}...${key.slice(-4)}`;
}

module.exports = function handler(req, res) {
  const apiKey = process.env.TWELVEDATA_API_KEY || '';
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify({
    configured: !!apiKey,
    masked: maskKey(apiKey),
    source: apiKey ? 'TWELVEDATA_API_KEY server env' : 'missing',
    note: apiKey ? 'Server-side key is configured.' : 'Add TWELVEDATA_API_KEY in Vercel Environment Variables, then Redeploy.'
  }));
};
