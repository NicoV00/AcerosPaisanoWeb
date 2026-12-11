import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pagesSeo, absoluteUrl } from '../src/seo/siteSeo.js';
import { catalogueProducts } from '../src/data/catalogueProducts.js';
import { structuredDataFor } from '../src/seo/structuredData.js';
import { legacyRedirects } from '../src/seo/redirects.js';
import { hostingConfig } from './hosting-config.mjs';

const escapeHtml = (value) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const sitemap = fs.readFileSync('dist/sitemap.xml', 'utf8');
const llms = fs.readFileSync('dist/llms.txt', 'utf8');
const hosting = hostingConfig({ staticUpload: true });
assert.deepEqual(JSON.parse(fs.readFileSync('dist/vercel.json', 'utf8')), hosting);
assert.deepEqual(JSON.parse(fs.readFileSync('vercel.json', 'utf8')), hostingConfig());

for (const [route, seo] of Object.entries(pagesSeo)) {
  const filename = route === '/' ? 'dist/index.html' : `dist/_static${route}.html`;
  const html = fs.readFileSync(filename, 'utf8');
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1, `${route}: one H1`);
  assert.ok(html.includes(`<title>${escapeHtml(seo.title)}</title>`), `${route}: title`);
  assert.ok(html.includes(`href="${absoluteUrl(route)}"`), `${route}: canonical`);
  const scripts = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)];
  assert.equal(scripts.length, 1, `${route}: one JSON-LD graph`);
  assert.deepEqual(JSON.parse(scripts[0][1]), structuredDataFor(route), `${route}: server/client schemas match`);
  assert.equal(sitemap.includes(`<loc>${absoluteUrl(route)}</loc>`), !seo.noindex, `${route}: indexing policy`);
  assert.equal(html.includes('content="noindex, follow"'), Boolean(seo.noindex), `${route}: robots`);
  if (route !== '/') {
    assert.ok(!html.includes('HOME:PRELOADS:START'), `${route}: no home preloads`);
    const rule = hosting.routes.find((rule) => rule.dest === `/_static${route}.html`);
    assert.ok(rule && new RegExp(`^(?:${rule.src})$`).test(route), `${route}: hosting serves pre-rendered HTML`);
  }
  for (const match of html.matchAll(/(?:src|href)="(\/(?:images|assets|videos)\/[^"?#]+)"/g)) {
    assert.ok(fs.existsSync(path.join('dist', decodeURI(match[1]))), `${route}: missing ${match[1]}`);
  }
}
const catalogue = fs.readFileSync('dist/_static/productos.html', 'utf8');
for (const product of catalogueProducts) {
  assert.ok(catalogue.includes(escapeHtml(product.title)), `catalogue: ${product.title}`);
  assert.ok(llms.includes(product.title), `llms: ${product.title}`);
}
assert.ok(!llms.includes('mallas-galvanizadas'), 'hidden product must not be promoted');
assert.ok(!fs.readFileSync('dist/index.html', 'utf8').includes('as="video"'), 'no unsupported video preloads');
assert.ok(fs.readFileSync('dist/404.html', 'utf8').includes('noindex, follow'));
assert.equal(hosting.routes.at(-1).status, 404);
for (const [from, to] of Object.entries(legacyRedirects)) {
  assert.ok(pagesSeo[to], `redirect destination exists: ${from}`);
  assert.ok(hosting.routes.some((rule) => rule.status === 301 && rule.headers?.Location === to && new RegExp(`^(?:${rule.src})$`).test(from)));
}

const baseUrl = process.argv[2];
if (baseUrl) {
  for (const [route, seo] of Object.entries(pagesSeo)) {
    const response = await fetch(new URL(route, baseUrl));
    assert.equal(response.status, 200, route);
    const html = await response.text();
    assert.ok(html.includes(`<title>${escapeHtml(seo.title)}</title>`), `${route}: HTTP title`);
  }
  for (const route of ['/no-existe-auditoria', '/productos/no-existe-auditoria', '/images/no-existe-auditoria.webp']) {
    const response = await fetch(new URL(route, baseUrl));
    assert.equal(response.status, 404, route);
  }
  for (const [route, target] of Object.entries(legacyRedirects)) {
    const response = await fetch(new URL(route, baseUrl), { redirect: 'manual' });
    assert.equal(response.status, 301, route);
    assert.equal(new URL(response.headers.get('location'), baseUrl).pathname, target, route);
  }
}
console.log(`Verified ${Object.keys(pagesSeo).length} SEO pages, ${catalogueProducts.length} catalogue products, redirects, assets and 404${baseUrl ? ' over HTTP' : ''}.`);
