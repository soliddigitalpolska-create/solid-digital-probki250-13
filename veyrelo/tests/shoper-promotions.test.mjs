import assert from 'node:assert/strict';
import test from 'node:test';
import { comparePromotions, getPromotionPreview, summarizePromotions } from '../proba-xml-ceny-shoper/logic.js';
import { buildPromotionReport } from '../proba-xml-ceny-shoper/report.js';

const start = '2026-12-03';
const end = '2026-12-10';
const price = (sku, amount = '199.00') => ({ sku, amount });
const promotion = (sku, amount = '149.00', from = start, until = end) =>
  ({ sku, amount, from, until });

test('pierwszy i ostatni dzień promocji należą do okresu', () => {
  const prices = [price('000101')];
  const promotions = [promotion('000101')];

  for (const [date, expected] of [['2026-12-02', 'future'], [start, 'ready'], [end, 'ready'], ['2026-12-11', 'expired']]) {
    const [row] = comparePromotions(prices, promotions, date);
    assert.equal(row.sku, '000101');
    assert.equal(row.status, expected);
  }
});

test('blokuje aktywną promocję równą cenie regularnej lub od niej wyższą', () => {
  const prices = [price('000101', '19.90'), price('000102', '19.90')];
  const promotions = [promotion('000101', '19,90'), promotion('000102', '20.00')];

  assert.deepEqual(comparePromotions(prices, promotions, start).map(row => [row.sku, row.status]), [
    ['000101', 'promotion-not-lower'],
    ['000102', 'promotion-not-lower'],
  ]);
});

test('akceptuje aktywną promocję poniżej ceny regularnej z kropką lub przecinkiem dziesiętnym', () => {
  const prices = [price('000101', '19.90'), price('000102', '19,90')];
  const promotions = [promotion('000101', '9,99'), promotion('000102', '9.99')];

  assert.deepEqual(comparePromotions(prices, promotions, start).map(row => [row.sku, row.status]), [
    ['000101', 'ready'],
    ['000102', 'ready'],
  ]);
});

test('konflikt znika po końcu jednego promocji, a duplikat jest odrębnym problemem', () => {
  const prices = [price('000106'), price('000105'), price('000108')];
  const promotions = [promotion('000106'), promotion('000106', '139.00', start, '2026-12-08'),
    promotion('000105'), promotion('000105')];
  assert.deepEqual(comparePromotions(prices, promotions, start).map(row => [row.sku, row.status]), [
    ['000105', 'duplicate'], ['000106', 'conflict'], ['000108', 'no-promotion'],
  ]);
  assert.deepEqual(comparePromotions(prices, promotions, '2026-12-09').map(row => row.status),
    ['duplicate', 'ready', 'no-promotion']);
});

test('odróżnia brak ceny regularnej i zachowuje SKU obecne tylko w promocjach', () => {
  const rows = comparePromotions([price('000107', '')], [promotion('000107'), promotion('000109')], start);
  assert.deepEqual(rows.map(row => [row.sku, row.status]), [['000107', 'missing-regular'], ['000109', 'missing-regular']]);
});

test('cenę zero traktuje jako cenę, a odwrócone daty i brak daty blokują pozycję', () => {
  const rows = comparePromotions([price('01'), price('02'), price('03')], [
    promotion('01', '0.00'), promotion('02', '15.00', end, start), promotion('03', '15.00', '', end),
  ], start);
  assert.deepEqual(rows.map(row => row.status), ['ready', 'invalid-promotion', 'invalid-promotion']);
  assert.throws(() => comparePromotions([], [], '2026-02-29'), /datę/);
});

test('filtry pokazują aktywne decyzje nawet poza pierwszymi 75 pozycjami', () => {
  const prices = Array.from({ length: 77 }, (_, i) => price(String(i + 1).padStart(6, '0')));
  const promotions = [
    promotion('000001', '149.00', '2026-12-01', '2026-12-02'),
    promotion('000002', '149.00', '2026-12-04', end),
    promotion('000076'),
    promotion('000077'),
    promotion('000077', '139.00'),
  ];
  const results = comparePromotions(prices, promotions, start);
  assert.equal(getPromotionPreview(results, 'all').rows.length, 75);
  assert.equal(getPromotionPreview(results, 'all').count, 77);
  assert.deepEqual(getPromotionPreview(results, 'ready'), { rows: [results[75]], count: 1 });
  assert.deepEqual(getPromotionPreview(results, 'review'), { rows: [results[76]], count: 1 });
  assert.deepEqual(getPromotionPreview(results, 'inactive'), { rows: results.slice(0, 75), count: 75 });
  assert.deepEqual(getPromotionPreview(results, 'inactive', '000076'), { rows: [], count: 0 });
  assert.deepEqual(summarizePromotions(results), { ready: 1, review: 1, inactive: 75 });
  assert.equal(results.length, 77);
});

test('wyszukiwanie SKU działa przed limitem i łączy się z filtrem decyzji', () => {
  const prices = Array.from({ length: 76 }, (_, i) => price(`DEMO-${String(i + 1).padStart(6, '0')}`));
  const results = comparePromotions(prices, [promotion('DEMO-000076')], start);

  assert.deepEqual(getPromotionPreview(results, 'all', ' demo-000076 '), { rows: [results[75]], count: 1 });
  assert.deepEqual(getPromotionPreview(results, 'ready', '000076'), { rows: [results[75]], count: 1 });
  assert.deepEqual(getPromotionPreview(results, 'review', '000076'), { rows: [], count: 0 });
  assert.deepEqual(getPromotionPreview(results, 'all', 'missing'), { rows: [], count: 0 });
  assert.equal(results.length, 76);
});

test('keeps duplicate regular prices and XML entry positions for review', () => {
  const regular = [price('000001'), price('000002', '99.90'), price('000002', '109.90')];
  const promo = [promotion('000001'), promotion('000002', '85.00')];
  const [, result] = comparePromotions(regular, promo, start);
  assert.equal(result.status, 'duplicate-regular');
  assert.deepEqual(result.regularEntries, [{ amount: '99.90', entry: 2 }, { amount: '109.90', entry: 3 }]);
  assert.deepEqual(result.promotionEntries, [2]);
  assert.equal(result.promotions[0].amount, '85.00');
});

test('prints every record, price and XML entry without exposing active markup or network resources', () => {
  const regular = Array.from({ length: 76 }, (_, i) => price(String(i + 1).padStart(6, '0'), '99.00'));
  regular.push(price('000076', '19.90'));
  const promo = [promotion('000076', '29.90'), promotion('000076', '<obca-tresc>')];
  const results = comparePromotions(regular, promo, start);
  const report = buildPromotionReport(results, start, 'example');
  assert.match(report, /Fikcyjna próbka/);
  assert.match(report, /03\.12\.2026/);
  assert.match(report, /000076/);
  assert.match(report, /99,00 zł/);
  assert.match(report, /19,90 zł/);
  assert.match(report, /&lt;obca-tresc&gt;/);
  assert.doesNotMatch(report, /<obca-tresc|<script|https?:\/\//i);
  assert.equal((report.match(/<th scope="row">/g) ?? []).length, 76);
});
