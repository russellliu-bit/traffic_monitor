# 🔍 Domain Traffic & SEO Analyzer

Self-hosted on Vercel. API token secured server-side via Serverless Functions.

## Architecture

```
Browser                     Vercel Serverless            Apify API
┌──────────────┐           ┌──────────────────┐        ┌──────────────┐
│ public/      │──POST───▶│ api/analyze.js   │──API──▶│ SpyFu Actor  │
│ index.html   │           │ (APIFY_TOKEN     │        │ SimilarWeb   │
│ (no secrets) │◀──JSON───│  in env vars)    │◀──────│ Actor        │
└──────────────┘           └──────────────────┘        └──────────────┘
```

## Deploy to Vercel (3 steps)

### Step 1: Push to GitHub

```bash
cd seo-analyzer
git init
git add .
git commit -m "init"
gh repo create seo-analyzer --private --push
```

### Step 2: Deploy on Vercel

1. Go to [vercel.com/new](https://vercel.com/new)
2. Import your `seo-analyzer` repo
3. **Framework Preset**: select `Other`
4. Click **Deploy**

### Step 3: Add Environment Variable

1. In Vercel dashboard → your project → **Settings** → **Environment Variables**
2. Add:
   - **Key**: `APIFY_TOKEN`
   - **Value**: your token from [console.apify.com/account/integrations](https://console.apify.com/account/integrations)
3. Click **Save** → **Redeploy** from Deployments tab

Done! Your app is live at `https://seo-analyzer-xxx.vercel.app`

## ⚠️ Important: Increase Function Timeout

Apify actors can take 30-120 seconds. Vercel's default timeout is 10s (free plan max 60s).

1. Go to **Settings** → **Functions**
2. Set **Max Duration** to **60s** (free) or **300s** (Pro plan)

Or add to `vercel.json`:
```json
{
  "functions": {
    "api/analyze.js": { "maxDuration": 60 }
  }
}
```

> 💡 If you hit timeouts on the free plan, consider upgrading to Vercel Pro ($20/mo) for 300s function duration.

## Project Structure

```
seo-analyzer/
├── api/
│   ├── analyze.js      # Serverless: calls SpyFu + SimilarWeb
│   └── health.js       # Serverless: health check
├── public/
│   └── index.html      # Frontend (no secrets)
├── vercel.json         # Routing config
└── package.json
```

## API

```
POST /api/analyze
{ "domain": "example.com" }
→ { domain, timestamp, spyfu: {...}, similarweb: {...}, errors: [] }

GET /api/health
→ { status, tokenConfigured, timestamp }
```

## Cost per query

| Actor | Cost |
|-------|------|
| SpyFu | ~$0.007 / domain |
| SimilarWeb Pro | ~$0.02 / domain |
| **Total** | **~$0.03 / domain** |
