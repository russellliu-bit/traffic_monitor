export default function handler(req, res) {
  res.json({
    status: 'ok',
    tokenConfigured: !!process.env.APIFY_TOKEN,
    timestamp: new Date().toISOString()
  });
}
