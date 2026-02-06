const SPYFU_ACTOR = 'dionysus_way/spyfu-multiple-domains-seo-ppc-and-keyword-insights';
const SIMILARWEB_ACTOR = 'burbn/similarweb-scraper-pro';

async function callApifyActor(actorId, input, token) {
  const url = `https://api.apify.com/v2/acts/${encodeURIComponent(actorId)}/run-sync-get-dataset-items?token=${token}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 160000);

  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
      signal: controller.signal
    });
    if (!resp.ok) {
      const text = await resp.text();
      throw new Error(`Apify ${resp.status}: ${text.slice(0, 200)}`);
    }
    return await resp.json();
  } finally {
    clearTimeout(timeout);
  }
}

export default async function handler(req, res) {
  // Only POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const APIFY_TOKEN = process.env.APIFY_TOKEN;
  if (!APIFY_TOKEN) {
    return res.status(500).json({ error: 'APIFY_TOKEN not configured in Vercel environment variables' });
  }

  const { domain } = req.body || {};
  if (!domain) {
    return res.status(400).json({ error: 'Domain is required' });
  }

  const cleanDomain = domain.replace(/^https?:\/\//, '').replace(/\/+$/, '').replace(/^www\./, '');

  const results = {
    domain: cleanDomain,
    timestamp: new Date().toISOString(),
    spyfu: null,
    similarweb: null,
    errors: []
  };

  // SpyFu
  try {
    const data = await callApifyActor(SPYFU_ACTOR, { domains: [cleanDomain], spyfuCountry: 'us' }, APIFY_TOKEN);
    results.spyfu = data?.[0] || null;
  } catch (e) {
    results.errors.push({ source: 'spyfu', message: e.message });
  }

  // SimilarWeb
  try {
    const data = await callApifyActor(SIMILARWEB_ACTOR, { domains: [cleanDomain] }, APIFY_TOKEN);
    results.similarweb = data?.[0] || null;
  } catch (e) {
    results.errors.push({ source: 'similarweb', message: e.message });
  }

  if (!results.spyfu && !results.similarweb) {
    return res.status(502).json({ error: 'Both data sources failed', details: results.errors });
  }

  res.json(results);
}
