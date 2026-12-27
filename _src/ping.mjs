// Tells Bing, Yandex and other IndexNow search engines which pages changed. A run started by hand sends every page.
import fs from 'node:fs';
const d = import.meta.dirname, s = JSON.parse(fs.readFileSync(d + '/site.json')), all = process.env.GITHUB_EVENT_NAME === 'workflow_dispatch';
const u = all ? [...fs.readFileSync(d + '/../sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)/g)].map(m => m[1]) : JSON.parse(fs.readFileSync(d + '/changed.json'));
if (u.length) {
  const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: new URL(s.url).host, key: s.indexnow, keyLocation: s.url + s.indexnow + '.txt', urlList: u }) });
  console.log('search engines answered', r.status, await r.text(), 'for', u.length, 'pages');
} else console.log('nothing changed today');
