import assert from 'node:assert/strict';
import test from 'node:test';
import { createImportCheckExample, verifyImport } from '../kontrola-importu/logic.js';
import { buildImportCheckHtml, formatImportCheckIssue, formatImportCheckSummary } from '../kontrola-importu/report.js';

const { before, plan, after } = createImportCheckExample();
const clean = verifyImport(before, plan, after);

test('formats summaries and issue values in the checker’s two languages', () => {
  assert.equal(formatImportCheckSummary(clean, 'pl'), 'Liczba wierszy przed importem to 3, po imporcie 3, a w planie 2. Liczba cen zgodnych z planem to 2. Liczba zaobserwowanych zmian cen to 2.');
  assert.equal(formatImportCheckSummary(clean, 'en'), 'The row counts are 3 before import, 3 after import, and 2 in the plan. Prices matching the plan total 2. Observed price changes total 2.');

  const issue = { id: '18', sku: '000018', field: 'Stock', expected: '', actual: '0', beforeLine: 3, afterLine: 5, planLine: 2, code: 'PROTECTED_FIELD_CHANGE' };
  assert.deepEqual(formatImportCheckIssue(issue, 'pl'), ['ID 18 · SKU 000018', 'Zmiana pola poza ceną regularną', 'Stock', 'Puste pole', '0', 'Przed 3, Plan 2, Po 5']);
  assert.deepEqual(formatImportCheckIssue(issue, 'en'), ['ID 18 · SKU 000018', 'Change to a field other than regular price', 'Stock', 'Empty field', '0', 'Before 3, Plan 2, After 5']);
  assert.deepEqual(formatImportCheckIssue({ code: 'EXTRA_PRODUCT', afterLine: 8 }, 'pl'), ['—', 'Dodatkowy produkt w eksporcie po imporcie', '—', '—', '—', 'Po 8']);
});

test('states the scope and result for an example without issues and an empty comparison', () => {
  const html = buildImportCheckHtml(clean, 'pl', true);
  assert.match(html, /<html lang="pl">/);
  assert.match(html, /Dane fikcyjne/);
  assert.match(html, /ID · Type · SKU · Regular price · GTIN · Parent · Stock · In stock\?/);
  assert.match(html, /W sprawdzonym zakresie nie wykryto odstępstw/);
  assert.doesNotMatch(html, /<table\b/);

  const empty = { beforeRows: 0, afterRows: 0, plannedRows: 0, matchedPrices: 0, observedPriceChanges: 0, checkedFields: [], issues: [] };
  const english = buildImportCheckHtml(empty, 'en');
  assert.match(english, /<html lang="en">/);
  assert.match(english, /There are no rows to compare/);
  assert.doesNotMatch(english, /no issues were found|Fictional data|<table\b/i);

  const noPlan = verifyImport(before, 'SKU,Regular price', before);
  assert.match(buildImportCheckHtml(noPlan, 'pl'), /Plan zmian cen jest pusty/);
});

test('keeps all 25 differences and their lines in a printable report', () => {
  const issues = Array.from({ length: 25 }, (_, index) => ({
    code: 'SCOPED_PRICE_MISMATCH', id: String(index + 1), sku: String(index + 101).padStart(6, '0'),
    field: 'Regular price', expected: '24.90', actual: '', beforeLine: index + 2, planLine: index + 3, afterLine: index + 4,
  }));
  const html = buildImportCheckHtml({ ...clean, issues }, 'en');

  assert.match(html, /aria-labelledby="issues"[^>]*>\s*<table>\s*<caption id="issues">Differences and items to review<\/caption>/);
  assert.match(html, /@media print/);
  assert.equal((html.match(/<th scope="row">/g) ?? []).length, 25);
  assert.match(html, /ID 25 · SKU 000125<\/th>.*<td>24\.90<\/td><td>Empty field<\/td><td>Before 26, Plan 27, After 28<\/td>/);
});

test('escapes report data and retains full text in the offline HTML', () => {
  const value = `"'<b>&</b>`;
  const escaped = '&quot;&#39;&lt;b&gt;&amp;&lt;/b&gt;';
  const long = 'a'.repeat(160) + value;
  const issue = { code: value, id: value, sku: value, field: value, expected: long, actual: value, beforeLine: value };
  const html = buildImportCheckHtml({ ...clean, checkedFields: [value], issues: [issue] }, 'en');

  assert.ok(html.includes(`ID ${escaped} · SKU ${escaped}`));
  assert.ok(html.includes(`<td>${escaped}</td><td>${escaped}</td><td>${'a'.repeat(160)}${escaped}</td><td>${escaped}</td><td>Before ${escaped}</td>`));
  assert.ok(html.includes(`<strong>${escaped}</strong>`));
  assert.match(html, /Content-Security-Policy[^>]+default-src 'none'/);
  assert.doesNotMatch(html, /<(?:script|b|a|link|img|iframe)\b|\b(?:src|href)=["']/i);
});
