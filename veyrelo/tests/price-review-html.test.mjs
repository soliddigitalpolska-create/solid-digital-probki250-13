import assert from 'node:assert/strict';
import test from 'node:test';
import { comparePrices, createGtinExample } from '../porownanie-cen/logic.js';
import { buildPriceReviewHtml } from '../porownanie-cen/review-html.js';

test('writes all GTIN differences and issues with original identifiers and row numbers', () => {
  const { shop, supplier } = createGtinExample();
  const result = comparePrices(shop, supplier, 'pl', 'gtin');
  const html = buildPriceReviewHtml(result, 'pl');

  assert.match(html, /<html lang="pl">/);
  assert.match(html, /<th scope="row">000101<\/th><td>9521101530001<\/td><td>19,90 zł<\/td><td>24,90 zł<\/td>/);
  assert.match(html, /Powtórzony EAN \/ GTIN u dostawcy<\/td><td>4<\/td><td>4, 5<\/td>/);
  for (const { gtin } of result.exceptions) assert.ok(html.includes(gtin));
  assert.match(html, /Bez zmiany: <strong>1<\/strong>/);
  assert.match(html, /<caption>Ceny do zmiany<\/caption>/);
});

test('keeps the full table beyond the browser preview without an extra GTIN column in SKU mode', () => {
  const skus = Array.from({ length: 25 }, (_, index) => String(index + 1).padStart(6, '0'));
  const makeFile = price => ['SKU,Regular price', ...skus.map(sku => `${sku},${price}`)].join('\n');
  const result = comparePrices(makeFile('19.90'), makeFile('24.90'), 'en');
  const html = buildPriceReviewHtml(result, 'en');

  assert.match(html, /<html lang="en">/);
  assert.equal((html.match(/<th scope="row">/g) ?? []).length, 25);
  assert.match(html, /<th scope="row">000025<\/th><td>19\.90 PLN<\/td><td>24\.90 PLN<\/td>/);
  assert.doesNotMatch(html, /<th scope="col">GTIN<\/th>/);
});

test('renders rejected identifiers as text in a self-contained report', () => {
  const badSku = `'=1;<script>alert("x")</script>&`;
  const shop = `SKU;Regular price\n"${badSku.replaceAll('"', '""')}";19.90`;
  const result = comparePrices(shop, 'SKU;Regular price\nGOOD;20.00', 'en');
  const html = buildPriceReviewHtml(result, 'en');

  assert.match(html, /&#39;=1;&lt;script&gt;alert\(&quot;x&quot;\)&lt;\/script&gt;&amp;/);
  assert.doesNotMatch(html, /<script\b|\b(?:src|href)="https?:/i);
  assert.match(html, /Content-Security-Policy[^>]+default-src 'none'/);
});

test('records an unchanged-only comparison without empty tables', () => {
  const contents = 'SKU,Regular price\n000123,19.90';
  const result = comparePrices(contents, contents, 'en');
  const html = buildPriceReviewHtml(result, 'en');

  assert.match(html, /Unchanged: <strong>1<\/strong>/);
  assert.doesNotMatch(html, /<table>/);
});
