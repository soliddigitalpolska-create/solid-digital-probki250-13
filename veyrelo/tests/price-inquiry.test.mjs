import assert from 'node:assert/strict';
import test from 'node:test';
import { createInquiry } from '../porownanie-cen/inquiry.js';

const result = {
  shopRecords: 12,
  supplierRecords: 11,
  changes: [{ sku: 'FIKCYJNY-SKU', oldPrice: '249.90', newPrice: '269.90' }],
  exceptions: [{ sku: 'INNY-SKU', shopLines: [12], supplierLines: [] }],
};

test('pytanie po lokalnym porównaniu zawiera tylko liczby zbiorcze', () => {
  const message = createInquiry(result);
  assert.match(message, /Eksport sklepu: 12 wierszy/);
  assert.match(message, /Cennik dostawcy: 11 wierszy/);
  assert.match(message, /Ceny do zmiany: 1/);
  assert.match(message, /Pozycje do wyjaśnienia: 1/);
  assert.doesNotMatch(message, /FIKCYJNY-SKU|INNY-SKU|249\.90|269\.90/);
});

test('po fikcyjnym przykładzie pozostawia miejsce na dane własnego katalogu', () => {
  const message = createInquiry();
  assert.match(message, /Platforma sklepu:/);
  assert.match(message, /Liczba pozycji w katalogu:/);
  assert.doesNotMatch(message, /3000|Ceny do zmiany:/);
});
