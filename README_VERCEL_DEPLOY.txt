QUPOTEX VERCEL NO-CRASH UPLOAD READY

This package is structured for Vercel:
- public/index.html, public/styles.css, public/app.js = static frontend
- api/twelvedata.js = secure Twelve Data proxy
- api/key-status.js = checks whether TWELVEDATA_API_KEY is configured
- build copies public files to dist

DEPLOY STEPS:
1) Upload this folder/ZIP to GitHub or Vercel.
2) In Vercel Project Settings -> Environment Variables, add:
   Name: TWELVEDATA_API_KEY
   Value: your NEW Twelve Data API key
   Environments: Production, Preview, Development
3) Save.
4) Redeploy.

IMPORTANT:
- Do NOT use VITE_TWELVEDATA_API_KEY for this package.
- Do NOT paste the key in public frontend code.
- If the page shows Missing API Key inside the app, env var was not added or deployment was not redeployed.
- If Twelve Data dashboard shows credits/minute over limit, use Free Plan Safe Mode ON.

TROUBLESHOOT:
- If you see Vercel 500 root page, ensure Vercel Project Settings -> Build & Development Settings are not overriding this project:
  Build Command: npm run build
  Output Directory: dist
  Install Command: npm install
- Check Vercel -> Project -> Deployments -> latest -> Functions Logs.
