import assert from 'node:assert/strict';
import test from 'node:test';
import { comparePrices } from '../porownanie-cen/logic.js';

const shop = (...rows) => ['SKU,GTIN,Regular price', ...rows].join('\n');
const supplier = (...rows) => ['GTIN;Target regular price PLN', ...rows].join('\n');
const compareByGtin = (shopText, supplierText) => comparePrices(shopText, supplierText, 'en', 'gtin');

function assertException(result, lineKey, line) {
  const exception = result.exceptions.find(item => item[lineKey].includes(line));
  assert.ok(exception, `missing exception for ${lineKey} line ${line}`);
  assert.ok(Object.hasOwn(exception, 'sku'));
  assert.ok(Object.hasOwn(exception, 'gtin'));
  assert.equal(typeof exception.reason, 'string');
  assert.ok(exception.reason.length > 0);
  assert.ok(Array.isArray(exception.shopLines));
  assert.ok(Array.isArray(exception.supplierLines));
  return exception;
}

test('matches equivalent GTIN-8, UPC, EAN and GTIN-14 forms and preserves store identifiers', () => {
  const result = compareByGtin(
    'SKU,"GTIN, UPC, EAN, or ISBN",Regular price\n007,012345678905,10\n008,96385074,11\n009,4006381333931,13.50',
    'EAN;Target regular price PLN\n0012345678905;12,50\n00000096385074;0\n04006381333931;13,50',
  );

  assert.equal(result.matchBy, 'gtin');
  assert.deepEqual(result.changes.slice().sort((a, b) => a.sku.localeCompare(b.sku)), [
    { sku: '007', gtin: '012345678905', oldPrice: '10.00', newPrice: '12.50' },
    { sku: '008', gtin: '96385074', oldPrice: '11.00', newPrice: '0.00' },
  ]);
  assert.equal(result.unchanged, 1);
  assert.deepEqual(result.exceptions, []);
});

test('matches by the GTIN even if supplier SKUs are padded, reused or missing', () => {
  const result = compareByGtin(
    shop('A,012345678905,10', 'B,4006381333931,20', 'C,96385074,30'),
    ['GTIN;SKU;Regular price', '0012345678905; A ;12', '4006381333931; A ;21', '96385074;;31'].join('\n'),
  );

  assert.deepEqual(result.changes.map(item => item.sku).sort(), ['A', 'B', 'C']);
  assert.deepEqual(result.exceptions, []);
});

test('requires one GTIN and one regular price column for each file and a store SKU column', () => {
  const validShop = shop('A,012345678905,10');
  const validSupplier = 'GTIN;SKU;Regular price\n012345678905;A;12';
  const cases = [
    ['SKU,Regular price\nA,10', validSupplier],
    ['GTIN,Regular price\n012345678905,10', validSupplier],
    ['SKU,EAN,GTIN,Regular price\nA,012345678905,012345678905,10', validSupplier],
    [validShop, 'SKU;Regular price\nA;12'],
    [validShop, 'GTIN;UPC;SKU;Regular price\n012345678905;012345678905;A;12'],
    [validShop, 'GTIN;SKU;Regular price;Cena regularna\n012345678905;A;12;12'],
  ];

  for (const [shopText, supplierText] of cases) {
    assert.throws(() => compareByGtin(shopText, supplierText), Error);
  }
});

test('blocks a duplicate GTIN within the store after zero padding', () => {
  const result = compareByGtin(
    shop('A,012345678905,10', 'B,0012345678905,20', 'C,96385074,30'),
    supplier('00012345678905;12', '96385074;31'),
  );

  assert.deepEqual(result.changes.map(item => item.sku), ['C']);
  assertException(result, 'shopLines', 2);
  assertException(result, 'shopLines', 3);
});

test('blocks a duplicate GTIN within the price list after zero padding', () => {
  const result = compareByGtin(
    shop('A,012345678905,10', 'B,96385074,20'),
    supplier('0012345678905;12', '00012345678905;13', '96385074;21'),
  );

  assert.deepEqual(result.changes.map(item => item.sku), ['B']);
  assertException(result, 'supplierLines', 2);
  assertException(result, 'supplierLines', 3);
});

test('blocks a repeated store SKU across valid GTINs and when another row has an invalid GTIN', () => {
  const result = compareByGtin(
    shop('A,012345678905,10', 'A,4006381333931,20', 'B,96385074,30', 'B,4006381333930,40', 'C,14006381333938,50'),
    supplier('012345678905;12', '4006381333931;21', '96385074;31', '14006381333938;51'),
  );

  assert.deepEqual(result.changes.map(item => item.sku), ['C']);
  for (const line of [2, 3, 4, 5]) assertException(result, 'shopLines', line);
});

test('blocks all-zero and invalid-checksum GTINs in both files', () => {
  const result = compareByGtin(
    shop('A,00000000000000,10', 'B,4006381333930,20', 'C,012345678905,30'),
    supplier('00000000000000;12', '4006381333930;21', '012345678905;31'),
  );

  assert.deepEqual(result.changes.map(item => item.sku), ['C']);
  for (const line of [2, 3]) {
    assertException(result, 'shopLines', line);
    assertException(result, 'supplierLines', line);
  }
});

test('blocks missing, invalid and whitespace-padded store SKUs even with a valid GTIN', () => {
  const result = compareByGtin(
    shop(',012345678905,10', '=INVALID,4006381333931,20', ' PADDED ,96385074,30'),
    supplier('012345678905;12', '4006381333931;21', '96385074;31'),
  );

  assert.deepEqual(result.changes, []);
  for (const line of [2, 3, 4]) assertException(result, 'shopLines', line);
});

test('keeps the GTIN-14 packaging indicator significant', () => {
  const result = compareByGtin(
    shop('CASED,14006381333938,10', 'UNIT,4006381333931,20'),
    supplier('4006381333931;21'),
  );

  assert.deepEqual(result.changes, [
    { sku: 'UNIT', gtin: '4006381333931', oldPrice: '20.00', newPrice: '21.00' },
  ]);
  const except = assertException(result, 'shopLines', 2);
  assert.equal(except.sku, 'CASED');
  assert.deepEqual(except.supplierLines, []);
});

test('default SKU mode retains its existing public result shape', () => {
  const result = comparePrices(shop('A,012345678905,10'), 'SKU;Regular price\nA;12', 'en');

  assert.ok(!Object.hasOwn(result, 'matchBy'));
  assert.deepEqual(result.changes, [{ sku: 'A', oldPrice: '10.00', newPrice: '12.00' }]);
});

test('does not use a compressed UPC-E as an EAN-8, even with a valid check digit', () => {
  for (const header of ['UPC', 'EAN', 'GTIN', '"GTIN, UPC, EAN, or ISBN"']) {
    const result = compareByGtin(
      shop('CORRECT,012345000058,19.90', 'UNRELATED,00000001234558,99.00'),
      `${header},Regular price\n01234558,24.90`,
    );
    assert.deepEqual(result.changes, []);
    assert.match(assertException(result, 'supplierLines', 2).reason, /UPC-E/);
  }
});

test('matches an explicitly identified EAN-8 to a zero-padded GTIN', () => {
  const result = compareByGtin(
    shop('A,00000095200002,19.90'),
    'EAN-8,Regular price\n95200002,24.90',
  );
  assert.deepEqual(result.changes, [
    { sku: 'A', gtin: '00000095200002', oldPrice: '19.90', newPrice: '24.90' },
  ]);
});

test('reads the native Polish WooCommerce GTIN and regular price column names', () => {
  const result = compareByGtin(
    'SKU,"GTIN, UPC, EAN lub ISBN",Cena\n000101,9521101530001,"19,90"',
    'EAN;Cena\n09521101530001;24,90',
  );
  assert.deepEqual(result.changes, [
    { sku: '000101', gtin: '9521101530001', oldPrice: '19.90', newPrice: '24.90' },
  ]);
  assert.deepEqual(result.exceptions, []);
});

test('chooses the separator that yields the expected columns when other cells contain commas', () => {
  const result = compareByGtin(
    'SKU;GTIN;Cena;Name, variant\n000101;9521101530001;19.90;Cup, small',
    'EAN;Cena\n09521101530001;24,90',
  );
  assert.deepEqual(result.changes, [
    { sku: '000101', gtin: '9521101530001', oldPrice: '19.90', newPrice: '24.90' },
  ]);
});

test('rejects a separator ambiguity when both parses contain the required columns', () => {
  const ambiguous = 'A;SKU;Regular price;B,SKU,Regular price,C\nx;000101;19.90;x,000102,18.90,x';
  assert.throws(() => comparePrices(ambiguous, 'SKU,Regular price\n000101,24.90', 'en'), /delimiter/i);
});
