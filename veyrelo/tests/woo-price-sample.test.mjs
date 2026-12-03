import assert from 'node:assert/strict';
import test from 'node:test';
import { buildWooPriceSample, comparePrices, createGtinExample } from '../porownanie-cen/logic.js';

test('exports a native WooCommerce sample with only the store SKU and changed price', () => {
  const { shop, supplier } = createGtinExample();
  const result = comparePrices(shop, supplier, 'en', 'gtin');
  assert.equal(buildWooPriceSample(result), 'SKU,Regular price\r\n000101,24.90\r\n');
});

test('limits the sample to five changes and keeps leading zeroes', () => {
  const shop = ['SKU,Regular price', '0001,10', '0002,10', '0003,10',
    '0004,10', '0005,10', '0006,10'].join('\n');
  const supplier = shop.replaceAll(',10', ',11');
  const result = comparePrices(shop, supplier);
  assert.equal(buildWooPriceSample(result), [
    'SKU,Regular price', '0001,11.00', '0002,11.00', '0003,11.00',
    '0004,11.00', '0005,11.00', '',
  ].join('\r\n'));
});

test('returns no downloadable sample when the changes list is empty', () => {
  const csv = 'SKU,Regular price\n001,10';
  assert.equal(buildWooPriceSample(comparePrices(csv, csv)), null);
});
