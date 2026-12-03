import assert from 'node:assert/strict';
import test from 'node:test';
import { buildWooPriceSample, comparePrices, createExample } from '../porownanie-cen/logic.js';

const shop = (...rows) => ['SKU,Regular price', ...rows].join('\n');
const supplier = (...rows) => ['SKU;Target regular price PLN', ...rows].join('\n');

test('powtarza udokumentowany wynik porównania dwóch plików po 3000 wierszy', () => {
  const example = createExample();
  const result = comparePrices(example.shop, example.supplier);

  assert.equal(result.shopRecords, 3000);
  assert.equal(result.supplierRecords, 3000);
  assert.equal(result.unchanged, 2993);
  assert.deepEqual(result.changes, [
    { sku: '000001', oldPrice: '19.90', newPrice: '24.90' },
    { sku: '000007', oldPrice: '19.90', newPrice: '0.01' },
  ]);
  assert.deepEqual(result.exceptions.map(item => item.sku), [
    '000002', '000003', '000004', '002999', '003000', '099999',
  ]);
});

test('nie skleja SKU z zerami i odróżnia cenę zero od pustego pola', () => {
  const result = comparePrices(shop('007,1.00', '7,1.00', '003,1.00'),
    supplier('007;0', '7;', '003;1,0'));

  assert.deepEqual(result.changes, [{ sku: '007', oldPrice: '1.00', newPrice: '0.00' }]);
  assert.equal(result.unchanged, 1);
  assert.deepEqual(result.exceptions[0], {
    sku: '7', reason: 'Brak ceny w cenniku dostawcy', shopLines: [3], supplierLines: [3],
  });
});

test('wstrzymuje duplikaty, inny zapis SKU, spacje i niejednoznaczne ceny', () => {
  const result = comparePrices(shop('AB-1,10.00', 'AB-2,10.00', 'AB-3,10.00', 'AB-4,10.00'),
    supplier('AB-1;12.00', 'ab-1;12.00', 'ab-2;12.00', ' AB-3;12.00', 'AB-4;1,234'));

  assert.deepEqual(result.changes, []);
  assert.deepEqual(result.exceptions.map(item => item.reason), [
    'Powtórzony SKU u dostawcy', 'Różny zapis SKU w obu plikach',
    'Spacje na brzegu SKU', 'Niejednoznaczna cena dostawcy',
  ]);
  assert.deepEqual(result.exceptions[0].supplierLines, [2, 3]);
});

test('rozpoznaje polskie nazwy kolumn i oznacza wiersze z niedozwolonym SKU', () => {
  const result = comparePrices('SKU;Cena regularna\nBA-1;32,00\n=BA;10,00',
    'sku\tCena\nBA-1\t30,00');

  assert.deepEqual(result.changes, [{ sku: 'BA-1', oldPrice: '32.00', newPrice: '30.00' }]);
  assert.deepEqual(result.exceptions[0], {
    sku: '=BA', reason: 'Niedozwolony lub pusty SKU w eksporcie sklepu',
    shopLines: [3], supplierLines: [],
  });
});

test('odrzuca niekompletny plik, powtórzony nagłówek i przekroczony limit', () => {
  const valid = supplier('001;20');
  assert.throws(() => comparePrices('SKU,Nazwa\n001,Przykład', valid),
    /Eksport sklepu.*kolumny/);
  assert.throws(() => comparePrices('SKU,Regular price,sku\n001,20,001', valid),
    /Eksport sklepu.*powtórzone nagłówki/);
  assert.throws(() => comparePrices(shop(), valid), /Eksport sklepu.*Brak wierszy/);

  const manyRows = Array.from({ length: 3001 }, (_, index) => `${index},20`);
  assert.throws(() => comparePrices(shop(...manyRows), valid), /Eksport sklepu.*3000/);
});

test('wstrzymuje wspólny SKU z innym potwierdzonym GTIN i zachowuje zgodne zapisy', () => {
  const stock = 'SKU,"GTIN, UPC, EAN, or ISBN",Regular price\n000101,9521101530001,49.90\n000102,9521101530018,50.00\n000103,,51.00';
  const incoming = 'SKU;EAN;Regular price\n000101;9521101530018;649.90\n000102;09521101530018;52.00\n000103;96385074;53.00';
  const result = comparePrices(stock, incoming);

  assert.deepEqual(result.changes.map(({ sku }) => sku), ['000102', '000103']);
  assert.deepEqual(result.exceptions, [{
    sku: '000101', reason: 'Wspólny SKU ma różne EAN / GTIN w obu plikach',
    shopLines: [2], supplierLines: [2],
  }]);
  assert.doesNotMatch(buildWooPriceSample(result), /000101|649\.90/);
});

test('zachowuje ukośnik w SKU sklepu w obu trybach dopasowania', () => {
  const stock = 'SKU,GTIN,Regular price\nBOARD/OAK,9521101530001,49.90';
  const incoming = 'SKU;EAN;Regular price\nBOARD/OAK;9521101530001;54.90';
  for (const matchBy of ['sku', 'gtin']) {
    const result = comparePrices(stock, incoming, 'en', matchBy);
    assert.deepEqual(result.exceptions, []);
    assert.match(buildWooPriceSample(result), /^BOARD\/OAK,54\.90\r?$/m);
  }
});

test('wskazuje fizyczną linię uszkodzonego wiersza przy zadeklarowanym separatorze', () => {
  const malformed = '\uFEFFsep=,\r\nSKU,Regular price,Name\r\n000101,49.90,Board\r\n000102,59.90';
  for (const [language, message] of [['pl', /Eksport sklepu.*linii 4/], ['en', /Store export.*line 4/]]) {
    assert.throws(() => comparePrices(malformed, supplier('000101;54.90'), language), message);
  }
});

test('wstrzymuje jawne waluty inne niż PLN przed eksportem ceny', () => {
  const stock = 'SKU,GTIN,Regular price,Currency\n000101,9521101530001,49.90,PLN\n000102,9521101530018,50.00,EUR\n000103,9521101530025,60.00,pln';
  const incoming = 'SKU;EAN;Regular price;Waluta\n000101;9521101530001;54.90;EUR\n000102;9521101530018;55.00;PLN\n000103;9521101530025;65.00;PLN';
  for (const matchBy of ['sku', 'gtin']) {
    const result = comparePrices(stock, incoming, 'en', matchBy);
    assert.deepEqual(result.changes.map(({ sku }) => sku), ['000103']);
    assert.deepEqual(result.exceptions.map(({ sku, reason }) => [sku, reason]), [
      ['000101', 'The supplier currency is not PLN'], ['000102', 'The store currency is not PLN'],
    ]);
  }
});

test('odkłada obniżkę, która mogłaby usunąć zapisaną cenę promocyjną', () => {
  const stock = [
    'SKU;EAN;Cena regularna;Cena promocyjna;Date sale price ends',
    'ABOVE;9521101530001;100,00;79,00;2026-12-10',
    'EQUAL;9521101530018;100,00;79,00;2026-12-10',
    'BELOW;9521101530025;100,00;79,00;2026-12-10',
    'EXPIRED;9521101530032;100,00;79,00;2026-11-29',
    'NO-SALE;9521101530049;100,00;;',
    'AMBIGUOUS;9521101530056;100,00;1,234;2026-12-10',
  ].join('\n');
  const incoming = [
    'SKU;EAN;Regular price', 'ABOVE;9521101530001;120.00', 'EQUAL;9521101530018;79.00',
    'BELOW;9521101530025;75.00', 'EXPIRED;9521101530032;75.00', 'NO-SALE;9521101530049;75.00',
    'AMBIGUOUS;9521101530056;75.00',
  ].join('\n');
  for (const matchBy of ['sku', 'gtin']) {
    const result = comparePrices(stock, incoming, 'en', matchBy);
    assert.deepEqual(result.changes.map(({ sku }) => sku).sort(), ['ABOVE', 'NO-SALE']);
    assert.deepEqual(result.exceptions.map(({ sku, reason }) => [sku, reason]).sort(), [
      ['AMBIGUOUS', 'The stored sale price needs review'],
      ['BELOW', 'The new regular price could clear the stored sale price'],
      ['EQUAL', 'The new regular price could clear the stored sale price'],
      ['EXPIRED', 'The new regular price could clear the stored sale price'],
    ]);
    assert.doesNotMatch(buildWooPriceSample(result), /EQUAL|BELOW|EXPIRED|AMBIGUOUS/);
  }
});

test('pozostawia bez zmiany cenę równą cenie aktualnej nawet przy zapisanej promocji', () => {
  const result = comparePrices('SKU,Regular price,Sale price\nKEEP,79.90,80.00', supplier('KEEP;79,90'));
  assert.equal(result.unchanged, 1);
  assert.deepEqual(result.changes, []);
  assert.deepEqual(result.exceptions, []);
});
