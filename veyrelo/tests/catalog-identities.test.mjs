import assert from 'node:assert/strict';
import test from 'node:test';
import { LIMITS } from '../csv/logic.js';
import { checkCatalogIdentities } from '../kontrola-identyfikatorow/logic.js';
import { buildCatalogReport } from '../kontrola-identyfikatorow/report.js';

const first = '9521101530001';
const second = '9521101530018';
const third = '9521101530025';
const fourth = '9521101530032';
const fifth = '9521101530049';
const sixth = '9521101530056';
const csv = (...rows) => ['SKU;EAN', ...rows].join('\n');

test('raport do odczytu obejmuje cały arkusz i traktuje zawartość pól jako tekst', () => {
  const input = csv(...Array.from({ length: 31 }, (_, i) => `<towar&${i}>;`));
  const result = checkCatalogIdentities(csv(`0001;${first}`), input);
  const html = buildCatalogReport(result, false);
  assert.match(html, /Arkusz 31 wierszy.*do wyjaśnienia 31/);
  assert.match(html, /&lt;towar&amp;30&gt;/);
  assert.doesNotMatch(html, /<towar|<script|https?:\/\//i);
  assert.equal((html.match(/<th scope="row">/g) ?? []).length, 31);
});

test('ogranicza ślad częstych duplikatów bez gubienia fizycznych linii ani decyzji', () => {
  const entries = Array.from({ length: 60 }, (_, i) =>
    i % 3 === 0 ? `AB;${first}` : i % 3 === 1 ? `AB;${second}` : `OTHER;${first}`);
  const report = checkCatalogIdentities(csv(...entries), csv(`AB;${first}`));
  assert.deepEqual(report.results[0], {
    sku: 'AB', ean: first, status: 'catalog-conflict', incomingLine: 2,
    existingLines: Array.from({ length: 20 }, (_, i) => i + 2), existingLinesTruncated: true,
  });
  assert.deepEqual(report.summary, { existing: 0, newCandidates: 0, review: 1 });
});

test('rozpoznaje ten sam rekord i nowego kandydata w kolejności pliku wejściowego', () => {
  const existing = `\uFEFFsep=;\r\n sku ;eAn;Price\r\n 0001 ;${first};11.00`;
  const incoming = `EAN\tSKU\tDescription\n${second}\t1\tnew\n${first}\t0001\told`;
  assert.deepEqual(checkCatalogIdentities(existing, incoming), {
    existingRows: 1,
    incomingRows: 2,
    summary: { existing: 1, newCandidates: 1, review: 0 },
    results: [
      { sku: '1', ean: second, status: 'new-candidate', incomingLine: 2, existingLines: [] },
      { sku: '0001', ean: first, status: 'existing', incomingLine: 3, existingLines: [3] },
    ],
  });
});

test('wstrzymuje dopasowanie tylko po SKU, tylko po EAN oraz do dwóch różnych rekordów', () => {
  const existing = csv(`A;${first}`, `B;${second}`);
  for (const [incoming, lines] of [[`A;${third}`, [2]], [`C;${second}`, [3]], [`A;${second}`, [2, 3]]]) {
    const report = checkCatalogIdentities(existing, csv(incoming));
    assert.equal(report.results[0].status, 'catalog-conflict');
    assert.deepEqual(report.results[0].existingLines, lines);
    assert.deepEqual(report.summary, { existing: 0, newCandidates: 0, review: 1 });
  }
});

test('powtórzony SKU lub EAN w katalogu wstrzymuje także pojedynczy dokładny rekord', () => {
  const existing = csv(`Sku-A;${first}`, `SKU-A;${second}`, `Sku-B;${first}`, `Clean;${third}`);
  const incoming = csv(`Sku-A;${first}`, `Clean;${third}`);
  const report = checkCatalogIdentities(existing, incoming);
  assert.deepEqual(report.results.map(({ status, existingLines }) => [status, existingLines]), [
    ['catalog-conflict', [2, 3, 4]], ['existing', [5]],
  ]);
});

test('różna wielkość liter i inny zapis tego samego EAN wymagają sprawdzenia', () => {
  const existing = `SKU,EAN\nA,${first}\nB,${second}`;
  const incoming = csv(`a;${first}`, `B;0${second}`);
  const report = checkCatalogIdentities(existing, incoming);
  assert.deepEqual(report.results.map(({ sku, ean, status, existingLines }) => [sku, ean, status, existingLines]), [
    ['a', first, 'catalog-conflict', [2]], ['B', `0${second}`, 'catalog-conflict', [3]],
  ]);
});

test('identyczne rekordy, konflikty wielkości liter i powtórzenie EAN blokują wszystkie powiązane wiersze', () => {
  const incoming = csv(`A;${first}`, `A;${first}`, `b;${second}`, `B;${third}`, `C;${fourth}`, `D;0${fourth}`, `E;${fifth}`);
  const report = checkCatalogIdentities(csv(`A;${first}`), incoming);
  assert.deepEqual(report.results.map(item => item.status), [
    'incoming-duplicate', 'incoming-duplicate', 'incoming-duplicate', 'incoming-duplicate',
    'incoming-duplicate', 'incoming-duplicate', 'new-candidate',
  ]);
  assert.deepEqual(report.results[0].existingLines, [2]);
  assert.deepEqual(report.summary, { existing: 0, newCandidates: 1, review: 6 });
});

test('oznacza brak SKU, format SKU, błędną cyfrę kontrolną oraz zerowy EAN', () => {
  const report = checkCatalogIdentities(csv(), csv(
    ` ;${first}`, `A A;${second}`, 'B;9521101530026', 'C;0000000000000', 'D;', `E;${fifth}`,
  ));
  assert.deepEqual(report.results.map(item => item.status), [
    'invalid-identity', 'invalid-identity', 'invalid-identity', 'invalid-identity', 'invalid-identity', 'new-candidate',
  ]);
});

test('poprawne połowy niepełnych identyfikatorów w obu plikach ujawniają konflikty', () => {
  const existing = csv('A;', `;${second}`);
  const incoming = csv(`A;${first}`, `B;${second}`, 'C;', `C;${third}`, `;${fourth}`, `D;${fourth}`, `E;${sixth}`);
  const report = checkCatalogIdentities(existing, incoming);
  assert.deepEqual(report.results.map(({ status, existingLines }) => [status, existingLines]), [
    ['catalog-conflict', [2]], ['catalog-conflict', [3]], ['invalid-identity', []],
    ['incoming-duplicate', []], ['invalid-identity', []], ['incoming-duplicate', []], ['new-candidate', []],
  ]);
});

test('zwraca fizyczne linie przy dodatkowych kolumnach z wartościami wielowierszowymi', () => {
  const existing = `SKU,EAN,Nazwa\r\nA,${first},"zestaw\r\npróbny"\r\nB,${second},prosty`;
  const incoming = `sep=;\nSKU;EAN;Nazwa\nB;${second};"nazwa\nzłożona"\nC;${third};nowa`;
  const report = checkCatalogIdentities(existing, incoming);
  assert.deepEqual(report.results.map(({ incomingLine, existingLines }) => [incomingLine, existingLines]), [[3, [4]], [5, []]]);
});

test('wymaga po jednym nagłówku ASCII SKU i EAN oraz wskazuje plik przy błędzie składni', () => {
  for (const text of ['SKU;EAN;sku\nA;x;B', 'SKU;EAN\nA;x', 'SKU;Kod\nA;x', 'SKU;EAN;ean\nA;x;y']) {
    assert.throws(() => checkCatalogIdentities(text, csv()), /Katalog istniejący.*SKU.*EAN/);
  }
  assert.throws(() => checkCatalogIdentities(csv(), csv(`A;${first}`, 'B')), /Plik do importu.*linia 3/i);
});

test('stosuje dotychczasowe limity rozmiaru i liczby wierszy CSV', () => {
  const rows = Array.from({ length: LIMITS.records + 1 }, (_, idx) => `${idx};${first}`);
  assert.throws(() => checkCatalogIdentities(csv(...rows), csv()), /Katalog istniejący.*5000/);
  assert.throws(() => checkCatalogIdentities(csv(), csv(`A;${'ą'.repeat(LIMITS.bytes / 2)}`)), /Plik do importu.*2 MiB/);
});
