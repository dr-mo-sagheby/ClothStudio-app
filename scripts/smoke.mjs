// آزمون دود: برنامه را در مرورگر بی‌سر بار می‌کند و خطاهای واقعی را گزارش می‌دهد
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
};

const server = http.createServer((req, res) => {
  let pathname = '/';
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
  } catch (err) {
    res.writeHead(400).end();
    return;
  }
  if (pathname === '/' || pathname.endsWith('/')) pathname += 'index.html';
  const file = path.join(ROOT, path.normalize(pathname).replace(/^([./\\])+/, ''));
  if (!file.startsWith(ROOT)) {
    res.writeHead(403).end();
    return;
  }
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404).end('not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    res.end(data);
  });
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const problems = [];

page.on('console', (msg) => {
  if (msg.type() === 'error') problems.push('console: ' + msg.text());
});
page.on('pageerror', (err) => problems.push('pageerror: ' + err.message));
page.on('requestfailed', (req) => problems.push('requestfailed: ' + req.url()));

const response = await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: 'load' });
await page.waitForTimeout(2500);

const state = await page.evaluate(() => {
  const boot = document.getElementById('boot-error');
  return {
    httpOk: true,
    title: document.title,
    tabs: document.querySelectorAll('#tabs .tab').length,
    activeTab: document.querySelectorAll('#tabs .tab.active').length,
    panelText: (document.getElementById('panel') || {}).textContent
      ? document.getElementById('panel').textContent.slice(0, 120) : '',
    pieceCards: document.querySelectorAll('.piece-card').length,
    checkItems: document.querySelectorAll('.check-item').length,
    status: (document.getElementById('status') || {}).textContent || '',
    bootErrorVisible: !!(boot && !boot.hidden),
    bootErrorText: boot && !boot.hidden
      ? (document.getElementById('boot-error-detail') || {}).textContent : '',
    mounted: !!window.__clothstudio,
  };
});

await page.screenshot({ path: 'smoke-desktop.png', fullPage: false });
await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(500);
await page.screenshot({ path: 'smoke-phone.png', fullPage: true });

await browser.close();
server.close();

console.log('HTTP status:', response ? response.status() : 'no response');
console.log('Page state:', JSON.stringify(state, null, 2));
console.log('Problems (' + problems.length + '):');
for (const p of problems) console.log(' - ' + p);

const failed = problems.length > 0
  || !state.mounted
  || state.tabs === 0
  || state.bootErrorVisible;

if (failed) {
  console.error('SMOKE FAILED');
  process.exit(1);
}
console.log('SMOKE OK');
