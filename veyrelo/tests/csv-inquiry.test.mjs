import assert from 'node:assert/strict';
import test from 'node:test';
import { auditTable, inferMapping, parseCSV } from '../csv/logic.js';
import { buildAuditInquiry } from '../csv/inquiry.js';

test('builds a quote draft with counts and no product data from a WooCommerce audit', () => {
  const contents = 'SKU;Name;Regular price;Type;Parent\n001700;Synthetic parent;;variable;\n001701;Private product;19,90;variation;SUP-PARENT';
  const table = parseCSV(contents, ';');
  const result = auditTable(table, inferMapping(table.headers), { checkWooVariants: true });
  const draft = buildAuditInquiry(result);

  assert.match(draft, /Rekordy: 2\. Zgłoszenia: 1\. Rekordy do sprawdzenia: 1\./);
  assert.match(draft, /Sprawdzone powiązania wariantów WooCommerce: 1\. Zgłoszenia powiązań: 1\./);
  assert.doesNotMatch(draft, /001701|Private product|19,90|SUP-PARENT|WOO_PARENT/);
});

test('leaves room for platform and deadline and omits the Woo summary if it was not run', () => {
  const draft = buildAuditInquiry({ records: 5, issues: [], affectedRecords: 0 });

  assert.match(draft, /Platforma sklepu i format pliku:/);
  assert.match(draft, /Oczekiwany termin:/);
  assert.match(draft, /Rekordy: 5\. Zgłoszenia: 0\./);
  assert.doesNotMatch(draft, /powiązania wariantów WooCommerce/);
});
