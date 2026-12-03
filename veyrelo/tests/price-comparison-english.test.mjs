import assert from 'node:assert/strict';
import test from 'node:test';
import { comparePrices, createExample } from '../porownanie-cen/logic.js';
import { createInquiry } from '../porownanie-cen/inquiry.js';

test('English reports preserve prices and counts and translate exception reasons', () => {
  const { shop, supplier } = createExample();
  const local = comparePrices(shop, supplier);
  const english = comparePrices(shop, supplier, 'en');
  assert.deepEqual(english.changes, local.changes);
  assert.equal(english.unchanged, 2993);
  assert.deepEqual(english.exceptions.map(({ sku }) => sku), local.exceptions.map(({ sku }) => sku));
  assert.deepEqual(english.exceptions.slice(0, 3).map(({ reason }) => reason), [
    'Duplicate SKU in the supplier list', 'Ambiguous supplier price', 'Missing supplier price',
  ]);
});

test('English input errors identify the file with a missing column', () => {
  assert.throws(() => comparePrices('SKU,Name\n001,Example', 'SKU;Price\n001;10', 'en'),
    /Store export.*one regular price column/);
});

test('English quote drafts exclude product information and sample counts', () => {
  assert.match(createInquiry(undefined, 'en'), /Products in the catalog:/);
  const draft = createInquiry({ shopRecords: 3, supplierRecords: 4, changes: [{ sku: 'MY-UNIQUE-SKU' }], exceptions: [] }, 'en');
  assert.match(draft, /Store export: 3 rows/);
  assert.doesNotMatch(draft, /MY-UNIQUE-SKU|3000/);
});
