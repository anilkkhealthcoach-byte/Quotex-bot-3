module.exports = function handler(req, res) {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify({
    ok: false,
    message: 'Online Vercel version cannot save keys from browser. Add TWELVEDATA_API_KEY in Vercel Environment Variables.'
  }));
};
