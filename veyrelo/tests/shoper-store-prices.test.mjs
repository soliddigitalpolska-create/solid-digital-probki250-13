import assert from 'node:assert/strict';
import test from 'node:test';
import { LIMITS } from '../csv/logic.js';
import { comparePromotions } from '../proba-xml-ceny-shoper/logic.js';
import { buildPromotionReport, formatStoreSummary } from '../proba-xml-ceny-shoper/report.js';
import { compareStorePrices } from '../proba-xml-ceny-shoper/store-prices.js';

const date = '2026-12-03';
const regular = (sku, amount = '19.90') => ({ sku, amount });
const csv = (...rows) => ['product_code;price;currency', ...rows].join('\n');

test('raport HTML podaje oba niezależne wyniki i źródłową linię CSV', () => {
  const xml = comparePromotions([regular('0001')], [], date);
  const result = compareStorePrices(csv('0001;29.90;PLN', 'OTHER;19.90;PLN'), xml);
  assert.equal(formatStoreSummary(result),
    'Ceny bazowe w CSV sklepu. Zgodne 0, różne 1, do wyjaśnienia 0. Kody tylko w eksporcie sklepu 1.');
  const report = buildPromotionReport(xml, date, 'files', result);
  assert.match(report, /Brak promocji w pliku/);
  assert.match(report, /<td>19,90 zł<\/td><td>29,90 zł<\/td><td>2<\/td><td>Różnica ceny bazowej/);
  assert.doesNotMatch(report, /OTHER|https?:\/\//i);
  assert.doesNotMatch(buildPromotionReport(xml, date, 'files'), /porownanie-csv/);
});

test('porównuje dokładne SKU z zerami i białymi znakami na brzegach', () => {
  const xml = comparePromotions([regular('0001'), regular('1'), regular('ABC')], [], date);
  const result = compareStorePrices(csv(' 0001 ;19,9;PLN', '1;29.90; PLN ', 'abc;19.90;PLN'), xml);

  assert.deepEqual(result.results, [
    { sku: '0001', status: 'same', supplierPrice: '19.90', storePrice: '19.90', storeLines: [2] },
    { sku: '1', status: 'different', supplierPrice: '19.90', storePrice: '29.90', storeLines: [3] },
    { sku: 'ABC', status: 'missing-store', supplierPrice: '19.90', storePrice: '', storeLines: [] },
  ]);
  assert.deepEqual(result.summary, {
    same: 1, different: 1, 'missing-store': 1, 'duplicate-store': 0, 'unknown-currency': 0,
    'invalid-store-price': 0, 'missing-regular': 0, outsideScope: 1,
  });
});

test('używa tylko kolumny price przy osobnych polach podatku i promocji', () => {
  const text = 'product_code,price,currency,price_net,price_gross,tax,special_price\nA,123.00,PLN,100.00,124.00,23,99.00';
  const xml = comparePromotions([regular('A', '123.00')], [{ sku: 'A', amount: '99.00', from: date, until: date }], date);
  const result = compareStorePrices(text, xml);

  assert.equal(result.results[0].status, 'same');
  assert.equal(result.results[0].storePrice, '123.00');
  assert.equal(xml[0].status, 'ready');
});

test('zwraca odrębne wyniki dla duplikatu, EUR, braku waluty i błędnej ceny sklepu', () => {
  const xml = comparePromotions(['BAD-PRICE', 'DUP', 'EUR', 'NO-CURRENCY'].map(sku => regular(sku)), [], date);
  const text = csv('DUP;15;PLN', 'EUR;19.90;EUR', 'DUP;19.90;EUR', 'BAD-PRICE;1,234;PLN', 'NO-CURRENCY;19.90;');
  const result = compareStorePrices(text, xml);

  assert.deepEqual(result.results.map(({ sku, status, storePrice, storeLines }) => [sku, status, storePrice, storeLines]), [
    ['BAD-PRICE', 'invalid-store-price', '', [5]],
    ['DUP', 'duplicate-store', '', [2, 4]],
    ['EUR', 'unknown-currency', '', [3]],
    ['NO-CURRENCY', 'unknown-currency', '', [6]],
  ]);
  assert.equal(result.summary['unknown-currency'], 2);
  assert.equal(result.summary['duplicate-store'], 1);
  assert.equal(result.summary['invalid-store-price'], 1);
});

test('zachowuje do wyjaśnienia brak, błąd lub duplikat ceny regularnej w XML', () => {
  const xml = comparePromotions([
    regular('DUP-SUPPLIER'), regular('DUP-SUPPLIER', '89.00'), regular('INVALID-SUPPLIER', 'nieznana'),
  ], [{ sku: 'ONLY-PROMO', amount: '15.00', from: date, until: date }], date);
  const statusBefore = xml.map(row => row.status);
  const result = compareStorePrices(csv('DUP-SUPPLIER;30;PLN', 'DUP-SUPPLIER;31;PLN', 'INVALID-SUPPLIER;40;EUR'), xml);

  assert.deepEqual(result.results.map(({ status, supplierPrice, storeLines }) => [status, supplierPrice, storeLines]), [
    ['missing-regular', '', [2, 3]], ['missing-regular', '', [4]], ['missing-regular', '', []],
  ]);
  assert.deepEqual(xml.map(row => row.status), statusBefore);
  assert.equal(result.summary['missing-regular'], 3);
  assert.equal(result.summary['duplicate-store'], 0);
});

test('liczy wyłącznie unikalne SKU poza zakresem plików XML bez zwracania ich nazw', () => {
  const xml = comparePromotions([regular('XML-SKU')], [], date);
  const result = compareStorePrices(csv('XML-SKU;19.90;PLN', 'STORE-ONLY;90.00;PLN', 'STORE-ONLY;91.00;EUR'), xml);

  assert.equal(result.summary.outsideScope, 1);
  assert.equal(result.summary['duplicate-store'], 0);
  assert.equal(result.results.length, 1);
  assert.doesNotMatch(JSON.stringify(result), /STORE-ONLY/);
});

test('normalizuje dwa miejsca po przecinku bez zlewania sąsiednich groszy', () => {
  const xml = comparePromotions([
    regular('A', '1 234,50'), regular('B', '90071992547409.84'), regular('C', '0'), regular('D', '20'),
  ], [], date);
  const result = compareStorePrices(csv('A;1234.5;pln', 'B;90071992547409.85;PLN', 'C;0,00;PLN', 'D;90071992547409.92;PLN'), xml);

  assert.deepEqual(result.results.map(({ status, storePrice, supplierPrice }) => [status, storePrice, supplierPrice]), [
    ['same', '1234.50', '1234.50'],
    ['different', '90071992547409.85', '90071992547409.84'],
    ['same', '0.00', '0.00'],
    ['invalid-store-price', '', '20.00'],
  ]);
});

test('obsługuje tabulator, BOM, deklarację separatora i fizyczne linie pól wielowierszowych', () => {
  const xml = comparePromotions([regular('A'), regular('B')], [], date);
  const text = '\uFEFFsep=\t\r\nproduct_code\tprice\tcurrency\tname\r\nA\t19,90\tPLN\t"first\r\nsecond"\r\nB\t20\tPLN\tboard';
  const result = compareStorePrices(text, xml);

  assert.deepEqual(result.results.map(({ status, storeLines }) => [status, storeLines]), [
    ['same', [3]], ['different', [5]],
  ]);
  assert.equal(compareStorePrices('\uFEFFproduct_code\tprice\tcurrency\nA\t19,90\tPLN', xml).summary.same, 1);
});

test('odrzuca zlokalizowane i powtórzone nagłówki, wskazując dokładne wymagane nazwy', () => {
  for (const text of [
    'Kod produktu;Cena;Waluta\nA;19.90;PLN',
    'product_code;Price;currency\nA;19.90;PLN',
    'product_code;price;price;currency\nA;19.90;40.00;PLN',
    'product_code;price\nA;19.90',
  ]) {
    assert.throws(() => compareStorePrices(text, []), /product_code.*price.*currency/);
  }
});

test('brak SKU albo brak pola w rekordzie wskazuje fizyczną linię', () => {
  assert.throws(() => compareStorePrices('sep=;\nproduct_code;price;currency\n ;12;PLN', []), /SKU.*3/);
  assert.throws(() => compareStorePrices(csv('A;12;PLN', 'B;20'), []), /liczba pól.*linia 3/i);
});

test('zachowuje limity liczby rekordów i rozmiaru CSV UTF-8', () => {
  const rows = Array.from({ length: LIMITS.records + 1 }, (_, index) => `${index};1;PLN`);
  assert.throws(() => compareStorePrices(csv(...rows), []), /5000/);
  assert.throws(() => compareStorePrices(csv(`A;1;${'ą'.repeat(LIMITS.bytes / 2)}`), []), /2 MiB/);
});
