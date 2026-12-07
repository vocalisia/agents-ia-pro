const allowedTargets = new Set([
  '/agent-chatbot',
  '/agent-commercial',
  '/agent-design',
  '/agent-dev',
  '/agent-email',
  '/agent-finance',
  '/agent-juridique',
  '/agent-marketing',
  '/agent-rh',
  '/agent-seo',
  '/agent-support',
  '/categories',
  '/contact',
  '/vocalis-pro',
]);

export default function handler(req, res) {
  const host = req.headers.host || 'agents-ia.pro';
  const url = new URL(req.url || '/', `https://${host}`);
  const target = url.searchParams.get('target') || '/';
  const location = allowedTargets.has(target) ? target : '/';

  res.statusCode = 301;
  res.setHeader('Location', location);
  res.end();
}
