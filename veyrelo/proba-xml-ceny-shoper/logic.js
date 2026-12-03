import { parsePrice } from '../csv/logic.js';

const previewLimit = 75;
const inactiveStatuses = new Set(['expired', 'future', 'no-promotion']);

function isDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function indexBySku(rows) {
  const index = new Map();
  for (const [indexInFile, row] of rows.entries()) {
    const matches = index.get(row.sku) ?? [];
    matches.push({ row, entry: indexInFile + 1 });
    index.set(row.sku, matches);
  }
  return index;
}

function getStatus(regular, promotions, date) {
  if (regular.length > 1) return 'duplicate-regular';
  const regularPrice = regular.length ? parsePrice(regular[0].amount) : null;
  if (!regularPrice?.valid) return 'missing-regular';
  if (!promotions.length) return 'no-promotion';
  if (promotions.some(({ amount, from, until }) =>
    !parsePrice(amount).valid || !isDate(from) || !isDate(until) || from > until
  )) return 'invalid-promotion';

  const active = promotions.filter(({ from, until }) => from <= date && date <= until);
  if (active.length > 1) {
    const amounts = new Set(active.map(({ amount }) => parsePrice(amount).value));
    if (amounts.size > 1) return 'conflict';
    const periods = new Set(active.map(({ from, until }) => `${from}/${until}`));
    return periods.size === 1 ? 'duplicate' : 'overlap';
  }
  if (active.length === 1) {
    return parsePrice(active[0].amount).value < regularPrice.value ? 'ready' : 'promotion-not-lower';
  }
  return promotions.some(({ from }) => from > date) ? 'future' : 'expired';
}

export function comparePromotions(regular, promotions, date) {
  if (!isDate(date)) throw new Error('Wybierz prawidłową datę porównania.');

  const regularIndex = indexBySku(regular);
  const promotionIndex = indexBySku(promotions);
  const skus = new Set([...regularIndex.keys(), ...promotionIndex.keys()]);

  return [...skus].sort().map(sku => {
    const regularEntries = regularIndex.get(sku) ?? [];
    const promotionEntries = promotionIndex.get(sku) ?? [];
    const pricesForSku = regularEntries.map(({ row }) => row);
    const promotionsForSku = promotionEntries.map(({ row }) => row);
    return {
      sku,
      regularPrice: pricesForSku.length === 1 ? pricesForSku[0].amount : '',
      promotions: promotionsForSku,
      status: getStatus(pricesForSku, promotionsForSku, date),
      regularEntries: regularEntries.map(({ row, entry }) => ({ amount: row.amount, entry })),
      promotionEntries: promotionEntries.map(({ entry }) => entry),
    };
  });
}

function statusGroup(status) {
  if (status === 'ready') return 'ready';
  return inactiveStatuses.has(status) ? 'inactive' : 'review';
}

export function summarizePromotions(results) {
  const counts = { ready: 0, review: 0, inactive: 0 };
  for (const { status } of results) counts[statusGroup(status)]++;
  return counts;
}

export function getPromotionPreview(results, filter, search = '') {
  let matches = results;
  if (filter === 'ready' || filter === 'review' || filter === 'inactive') {
    matches = results.filter(({ status }) => statusGroup(status) === filter);
  }
  const query = search.trim().toLowerCase();
  if (query) matches = matches.filter(({ sku }) => sku.toLowerCase().includes(query));
  return { rows: matches.slice(0, previewLimit), count: matches.length };
}
