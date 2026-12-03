import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { createImportCheckExample, verifyImport } from '../kontrola-importu/logic.js';

function checkExample(drift = false) {
  const { before, plan, after } = createImportCheckExample({ drift });
  return verifyImport(before, plan, after);
}

test('the published WooCommerce exports show five matching prices and four cleared sale prices', async () => {
  const base = '../aktualizacja-cen-po-ean/przyklady/woo-promocja-';
  const load = part => readFile(new URL(base + part, import.meta.url), 'utf8');
  const [before, plan, after, report] = await Promise.all(['przed.csv', 'plan.csv', 'po.csv', 'kontrola.json'].map(load));
  const result = verifyImport(before, plan, after);
  assert.equal(result.matchedPrices, 5);
  assert.deepEqual(result.issues.map(({ sku }) => sku), ['SALE-079', 'SALE-075', 'FUTURE-075', 'EXPIRED-075']);
  for (const { code, field, expected, actual } of result.issues) {
    assert.deepEqual([code, field, expected, actual], ['PROTECTED_FIELD_CHANGE', 'Sale price', '79.00', '']);
  }
  assert.deepEqual(result, JSON.parse(report));
});

test('checks prices and checked fields by product ID regardless of row and column order', () => {
  const before = 'sep=;\nID;Type;SKU;Regular price;Parent;Stock\n10;variable;PARENT;;;\n11;variation;000701;19,90;PARENT;4\n12;variation;000702;22.90;PARENT;5';
  const plan = 'SKU,Regular price\n000701,24.90';
  const after = 'Regular price,ID,SKU,Type,Stock,Parent\n22.9,12,000702,variation,5,PARENT\n,10,PARENT,variable,,\n24.90,11,000701,variation,4,PARENT';
  assert.deepEqual(verifyImport(before, plan, after), {
    beforeRows: 3, afterRows: 3, plannedRows: 1, matchedPrices: 1, observedPriceChanges: 1,
    checkedFields: ['ID', 'Type', 'SKU', 'Regular price', 'Parent', 'Stock'], issues: [],
  });
});

test('finds a missing planned price, an unplanned change and changed identifiers or stock', () => {
  const before = 'ID,SKU,Regular price,GTIN,In stock?,Stock\n11,000701,19.90,9521101530001,1,7\n12,000702,22.90,9521101530018,1,5';
  const plan = 'SKU,Regular price\n000701,24.90';
  const after = 'ID,SKU,Regular price,GTIN,In stock?,Stock\n11,000701,19.90,9521101530001,1,7\n12,702,0,9521101530018,0,';
  const result = verifyImport(before, plan, after);
  assert.equal(result.matchedPrices, 0);
  assert.equal(result.observedPriceChanges, 1);
  assert.deepEqual(result.issues.map(({ code, field }) => [code, field]), [
    ['SCOPED_PRICE_MISMATCH', 'Regular price'],
    ['UNPLANNED_PRICE_CHANGE', 'Regular price'],
    ['PROTECTED_FIELD_CHANGE', 'SKU'],
    ['PROTECTED_FIELD_CHANGE', 'In stock?'],
    ['PROTECTED_FIELD_CHANGE', 'Stock'],
  ]);
  assert.deepEqual(result.issues[0], {
    code: 'SCOPED_PRICE_MISMATCH', id: '11', sku: '000701', field: 'Regular price',
    beforeLine: 2, planLine: 2, afterLine: 2, expected: '24.90', actual: '19.90',
  });
  assert.equal(result.issues.at(-1).actual, '');
});

test('reports new and missing IDs and does not infer a target from the after file', () => {
  const before = 'ID,SKU,Regular price\n10,000801,1.90\n11,000802,5.90';
  const after = 'ID,SKU,Regular price\n12,000801,2.50\n11,000802,5.90';
  const plan = 'SKU,Regular price\n000801,2.50\nMISSING,7.90';
  const result = verifyImport(before, plan, after);
  assert.equal(result.matchedPrices, 0);
  assert.deepEqual(result.issues.map(({ code, id }) => [code, id]), [
    ['UNKNOWN_PLAN_SKU', undefined], ['MISSING_PRODUCT', '10'], ['EXTRA_PRODUCT', '12'],
  ]);
});

test('rejects duplicate IDs, duplicate planned SKU, and a mismatched export schema', () => {
  const baseline = 'ID,SKU,Regular price,Stock\n10,000801,1.90,0\n11,000802,2.90,';
  const plan = 'SKU,Regular price\n000801,2.50';
  assert.throws(() => verifyImport(baseline, plan, baseline+'\n11,000803,2.90,0'), /ID 11.*linia 4/);
  assert.throws(() => verifyImport(baseline, plan+'\n000801,2.99', baseline), /SKU 000801.*linia 3/);
  assert.throws(() => verifyImport(baseline, plan, 'ID,SKU,Regular price\n10,000801,2.50'), /te same kolumny/);
  assert.throws(() => verifyImport(baseline, 'SKU,Regular price,Stock\n000801,2.50,0', baseline), /tylko kolumny/);
});

test('keeps a variable parent with blank fields and distinguishes blank regular price and zero', () => {
  const before = 'ID,SKU,Cena regularna,Rodzaj,Stan magazynowy\n10,,,variable,\n11,000801,,variation,parent';
  const after = 'ID,SKU,Cena regularna,Rodzaj,Stan magazynowy\n10,,,variable,\n11,000801,0,variation,0';
  const result = verifyImport(before, 'SKU;Cena regularna\n000801;0', after);
  assert.equal(result.matchedPrices, 1);
  assert.equal(result.observedPriceChanges, 1);
  assert.deepEqual(result.issues.map(({ code, expected, actual }) => [code, expected, actual]), [
    ['PROTECTED_FIELD_CHANGE', 'parent', '0'],
  ]);
});

test('does not guess at ambiguous SKU case or an invalid price', () => {
  const before = 'ID,SKU,Regular price\n10,Oak/Board,1.90\n11,OAK/BOARD,2.90\n12,000803,3.90';
  const after = 'ID,SKU,Regular price\n10,Oak/Board,1.90\n11,OAK/BOARD,2.90\n12,000803,"1,234.50"';
  const plan = 'SKU,Regular price\nOak/Board,2.50';
  const result = verifyImport(before, plan, after);
  assert.equal(result.matchedPrices, 0);
  assert.deepEqual(result.issues.map(({ code }) => code), ['AMBIGUOUS_PLAN_SKU', 'INVALID_REGULAR_PRICE']);
  assert.throws(() => verifyImport(before, 'SKU;Cena regularna\n000803;1,234', after), /cen.*2/);
});

test('the built-in clean example passes and the drift example shows an issue', () => {
  const clean = checkExample();
  const drift = checkExample(true);
  assert.ok(clean.plannedRows >= 1);
  assert.equal(clean.matchedPrices, clean.plannedRows);
  assert.deepEqual(clean.issues, []);
  assert.ok(drift.issues.some(({ code }) => code === 'PROTECTED_FIELD_CHANGE'));
});

test('treats a WooCommerce decimal with trailing zeros as the same amount in an unedited export', () => {
  const before = 'ID;SKU;Regular price\n10;000801;19,990';
  const plan = 'SKU,Regular price\n000801,24.90';
  const after = 'ID;SKU;Regular price\n10;000801;24,900';
  const result = verifyImport(before, plan, after);
  assert.equal(result.matchedPrices, 1);
  assert.equal(result.observedPriceChanges, 1);
  assert.deepEqual(result.issues, []);
  const later = verifyImport(before, plan, after.replace('24,900', '24,901'));
  assert.equal(later.issues[0].code, 'SCOPED_PRICE_MISMATCH');
});

function wideExport(columns, price = '19.99') {
  const headers = ['ID', 'SKU', 'Regular price', ...Array.from({ length: columns - 3 }, (_, index) => `Column ${index}`)];
  const values = ['10', '000801', price, ...Array(columns - 3).fill('value')];
  return `${headers.join(',')}\n${values.join(',')}`;
}

test('checks native exports with 51 to 100 columns and catches changes in wide fields', () => {
  const plan = 'SKU,Regular price\n000801,24.90';
  for (const columns of [51, 100]) {
    const report = verifyImport(wideExport(columns), plan, wideExport(columns, '24.90'));
    assert.equal(report.checkedFields.length, columns);
    assert.equal(report.matchedPrices, 1);
    assert.deepEqual(report.issues, []);
  }
  const drift = verifyImport(wideExport(100), plan, wideExport(100, '24.90').replace(/value$/, 'changed'));
  assert.deepEqual(drift.issues.map(({ code, field }) => [code, field]), [['PROTECTED_FIELD_CHANGE', 'Column 96']]);
});

test('explains the 100-column export limit in either language and keeps the lower plan limit', () => {
  const data = wideExport(101);
  const plan = 'SKU,Regular price\n000801,24.90';
  assert.throws(() => verifyImport(data, plan, data), /Eksport przed importem.*100 kolumn/);
  assert.throws(() => verifyImport(wideExport(51), plan, data, 'en'), /Export after import.*100 columns/);
  assert.throws(() => verifyImport(`sep=,\n${data}`, plan, data, 'en'), /Export before import.*100 columns/);
  const widePlan = wideExport(52).replace(/^ID,/, '').replace(/\n10,/, '\n');
  assert.throws(() => verifyImport(wideExport(51), widePlan, wideExport(51)), /Plan zmian.*50 kolumn/);
});

test('English verification preserves the JSON report and localizes input errors', () => {
  const { before, plan, after } = createImportCheckExample({ drift: true });
  assert.deepEqual(verifyImport(before, plan, after, 'en'), verifyImport(before, plan, after));

  assert.throws(() => verifyImport('wrong;headers\nA;B', plan, after, 'en'), /Export before import.*required columns/);
  assert.throws(() => verifyImport('sep=,\nID,SKU,Regular price\n10,"SKU,4.99', plan, after, 'en'), /Export before import.*line 3/);
  assert.throws(() => verifyImport(before, 'SKU,Regular price\n000802,invalid', after, 'en'), /Price update plan.*valid regular price.*line 2/);
  assert.throws(() => verifyImport(before, plan, 'ID,SKU,Regular price\n10,000802,16.50', 'en'), /same columns/);
});
