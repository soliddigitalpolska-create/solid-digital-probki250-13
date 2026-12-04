import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { getChecklist, orderChecklist, renderChecklist } from '../operator/brief.mjs';

const woo = {
  beforeRows: 3, afterRows: 3, plannedRows: 2, matchedPrices: 1,
  issues: [
    { code: 'PROTECTED_FIELD_CHANGE', field: 'Sale price', sku: 'PRIVATE-SKU', actual: '19.99' },
    { code: 'SCOPED_PRICE_MISMATCH', field: 'Regular price', expected: '123.45' },
    { code: 'PROTECTED_FIELD_CHANGE', field: 'Sale price', sku: 'PRIVATE-02' },
  ],
};

test('przygotowuje kartę z samych liczników, kodów i gotowych pytań', () => {
  const checklist = getChecklist('woo', woo);
  assert.deepEqual(checklist.items, [{ code: 'sale-price', count: 2 }, { code: 'price-outcome', count: 1 }]);
  assert.equal(checklist.total, 3);
  const markdown = renderChecklist(checklist, { items: checklist.items, source: 'rules' });
  assert.match(markdown, /zgodne ceny 1.*odstępstwa 3/);
  assert.match(markdown, /Czy zachować zapisaną cenę promocyjną/);
  assert.doesNotMatch(JSON.stringify(checklist) + markdown, /PRIVATE|123\.45|19\.99/);
});

test('bierze tylko format i statusy raportu, wykrywa niespójny licznik', () => {
  const base = {
    existingRows: 2, incomingRows: 3, summary: { existing: 1, newCandidates: 1, review: 1 },
    results: [{ status: 'existing' }, { status: 'new-candidate' }, { status: 'catalog-conflict' }],
  };
  assert.deepEqual(getChecklist('base', base).items, [{ code: 'catalog-code', count: 1 }]);
  assert.throws(() => getChecklist('base', { ...base, incomingRows: 4 }), /licznik/i);
  assert.throws(() => getChecklist('woo', { ...woo, issues: [{ code: 'unknown' }] }), /kod/i);
  assert.throws(() => getChecklist('woo', { ...woo, matchedPrices: 3 }), /licznik/i);
});

test('liczy XML i CSV sklepu osobno i używa bezpiecznych pytań dla obu wyników', () => {
  const report = {
    currency: 'PLN', ready: 1,
    results: [{ status: 'ready' }, { status: 'conflict' }, { status: 'future' }],
    storeReport: {
      results: [{ status: 'same' }, { status: 'different' }, { status: 'unknown-currency' }],
      summary: { same: 1, different: 1, 'unknown-currency': 1, outsideScope: 0 },
    },
  };
  assert.deepEqual(getChecklist('shoper', report).items, [
    { code: 'promo-overlap', count: 1 }, { code: 'store-price', count: 1 }, { code: 'store-currency', count: 1 },
  ]);
  assert.throws(() => getChecklist('shoper', { ...report, ready: 0 }), /licznik/i);
});

test('model może zmienić wyłącznie kolejność, z lokalnym adresem i bez identyfikatorów', async () => {
  let request;
  const checklist = getChecklist('woo', woo);
  const result = await orderChecklist(checklist, { enabled: true, request: async (url, opts) => {
    request = { url, opts };
    return new Response(JSON.stringify({ done_reason: 'stop', message: { content: '{"order":["price-outcome","sale-price"]}' } }));
  } });
  assert.equal(request.url, 'http://127.0.0.1:11434/api/chat');
  assert.equal(request.opts.redirect, 'error');
  assert.doesNotMatch(request.opts.body, /PRIVATE|123\.45|19\.99/);
  assert.equal(result.source, 'ollama');
  assert.deepEqual(result.items.map(item => item.code), ['price-outcome', 'sale-price']);
  assert.deepEqual(result.items.map(item => item.count), [1, 2]);
});

test('odrzucona lub przerwana odpowiedź zostawia pełną kartę reguł', async () => {
  const checklist = getChecklist('woo', woo);
  for (const payload of [
    { done_reason: 'stop', message: { content: '{"order":["sale-price","sale-price"]}' } },
    { done_reason: 'stop', message: { content: '{"order":["other","sale-price"]}' } },
    { done_reason: 'stop', message: { content: '{"order":["sale-price","price-outcome"],"price":150}' } },
    { done_reason: 'length', message: { content: '{"order":["sale-price","price-outcome"]}' } },
  ]) {
    const result = await orderChecklist(checklist, { enabled: true, request: async () => new Response(JSON.stringify(payload)) });
    assert.equal(result.source, 'fallback');
    assert.deepEqual(result.items, checklist.items);
  }
  const result = await orderChecklist(checklist, { enabled: true, request: async () => { throw new TypeError('offline'); } });
  assert.deepEqual(result.items, checklist.items);
  assert.equal(result.source, 'fallback');
  assert.ok(result.elapsedMs >= 0);
});

test('dla jednej decyzji i przy wyłączonej opcji pozostaje lokalna karta reguł', async () => {
  const checklist = getChecklist('woo', { ...woo, issues: woo.issues.slice(0, 1) });
  const fail = async () => assert.fail('API wywołane bez potrzeby');
  assert.equal((await orderChecklist(checklist, { enabled: true, request: fail })).source, 'rules');
  assert.equal((await orderChecklist(getChecklist('woo', woo), { request: fail })).source, 'rules');
});

test('polecenie czyta opublikowany JSON i przy błędnym typie nie wypisuje karty', () => {
  const cli = fileURLToPath(new URL('../operator/cli.mjs', import.meta.url));
  const input = fileURLToPath(new URL('../aktualizacja-cen-po-ean/przyklady/woo-warianty-promocja/kontrola.json', import.meta.url));
  const output = execFileSync(process.execPath, [cli, 'woo', input, '--json'], { encoding: 'utf8' });
  assert.deepEqual(JSON.parse(output).items, [{ code: 'sale-price', count: 2 }]);
  const failed = spawnSync(process.execPath, [cli, 'base', input], { encoding: 'utf8' });
  assert.equal(failed.status, 1);
  assert.equal(failed.stdout, '');
  assert.match(failed.stderr, /licznik/i);
});
