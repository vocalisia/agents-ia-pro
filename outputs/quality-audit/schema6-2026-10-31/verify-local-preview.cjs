const fs = require('fs');
const http = require('http');
const path = require('path');

const root = path.resolve(__dirname, '../../..');
const slugs = [
  'agent-ia-crm-permissions-journaux',
  'agent-ia-emails-trier-proposer-escalader',
  'agent-ia-support-preparer-connaissances',
  'choisir-agent-ia-metier-pme',
  'comparer-agents-ia-demo-reelle',
  'deployer-agent-ia-commercial-garde-fous',
  'ia-agentique-donnees-personnelles-pme',
  'marketplace-agents-ia-criteres-selection',
  'mesurer-agent-ia-support-qualite',
  'piloter-pilote-agent-ia-pme',
];
const mime = { '.css': 'text/css', '.html': 'text/html', '.png': 'image/png' };
function sendFile(request, response) {
  const raw = decodeURIComponent((request.url || '/').split('?')[0]);
  const requestPath = raw === '/' ? '/index.html' : raw;
  const candidate = path.resolve(root, `.${path.extname(requestPath) ? requestPath : `${requestPath}.html`}`);
  if (!candidate.startsWith(`${root}${path.sep}`)) { response.writeHead(400); response.end(); return; }
  fs.readFile(candidate, (error, data) => {
    if (error) { response.writeHead(error.code === 'ENOENT' ? 404 : 500); response.end(); return; }
    response.writeHead(200, { 'content-type': mime[path.extname(candidate)] || 'application/octet-stream', 'cache-control': 'no-store' });
    response.end(data);
  });
}
function fetch(port, requestPath) {
  return new Promise((resolve) => http.get({ hostname: '127.0.0.1', port, path: requestPath }, (response) => {
    const chunks = [];
    response.on('data', (chunk) => chunks.push(chunk));
    response.on('end', () => resolve({ status: response.statusCode, text: Buffer.concat(chunks).toString('utf8') }));
  }).on('error', (error) => resolve({ status: 0, text: '', error: error.message })));
}
const server = http.createServer(sendFile);
server.listen(0, '127.0.0.1', async () => {
  const port = server.address().port;
  const results = [];
  for (const slug of slugs) {
    const articlePath = `/blog/${slug}`;
    const page = await fetch(port, articlePath);
    const image = (page.text.match(/<img class="portfolio-article-cover" src="([^"]+)"/) || [])[1];
    const css = (page.text.match(/<link rel="stylesheet" href="([^"]*css\/style\.css)"/) || [])[1];
    const imageResponse = image ? await fetch(port, image) : { status: 0 };
    const cssResponse = css ? await fetch(port, css) : { status: 0 };
    results.push({
      slug,
      url: `http://127.0.0.1:${port}${articlePath}`,
      page_http: page.status,
      h1: (page.text.match(/<h1(?:\s|>)/g) || []).length,
      noindex: page.text.includes('noindex,nofollow,noarchive'),
      canonical: page.text.includes(`<link rel="canonical" href="https://agents-ia.pro/blog/${slug}">`),
      article_schema: page.text.includes('"@type":"Article"'),
      faq_schema: page.text.includes('"@type":"FAQPage"'),
      css_http: cssResponse.status,
      image_http: imageResponse.status,
    });
  }
  process.stdout.write(JSON.stringify({ checked_at: new Date().toISOString(), results }, null, 2));
  server.close();
});
