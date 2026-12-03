import { detectDelimiter, getDeclaredDelimiter, parseCSV, parsePrice } from '../csv/logic.js';

const requiredColumns = ['product_code', 'price', 'currency'];
const headerError = 'Eksport CSV sklepu musi mieć dokładnie po jednym nagłówku product_code, price i currency. Użyj technicznych nazw kolumn.';

function storeDelimiter(text) {
  const declared = getDeclaredDelimiter(text);
  if (declared) return declared;

  const detected = detectDelimiter(text);
  if (detected.delimiter) return detected.delimiter;

  // Use the header to identify the format of a malformed file and recover the physical line from parseCSV.
  const header = text.split(/\r\n|[\r\n]/, 1)[0];
  const source = detected.ambiguous ? text : header;
  const candidates = detected.ambiguous ? detected.candidates : detectDelimiter(header).candidates;
  const matching = candidates.filter(delimiter => {
    const { headers } = parseCSV(source, delimiter);
    return requiredColumns.every(name => headers.includes(name));
  });
  if (matching.length === 1) return matching[0];
  throw new Error(headerError);
}

function readStorePrices(text) {
  const { headers, records } = parseCSV(text, storeDelimiter(text));
  const columns = requiredColumns.map(name => headers.indexOf(name));
  if (columns.some((index, position) => index < 0 || index !== headers.lastIndexOf(requiredColumns[position]))) {
    throw new Error(headerError);
  }

  const [skuColumn, priceColumn, currencyColumn] = columns;
  const bySku = new Map();
  for (const { line, values } of records) {
    const sku = values[skuColumn].trim();
    if (!sku) throw new Error(`Brak SKU w kolumnie product_code na linii ${line}.`);
    const matches = bySku.get(sku) ?? [];
    matches.push({ line, price: values[priceColumn], currency: values[currencyColumn].trim().toUpperCase() });
    bySku.set(sku, matches);
  }
  return bySku;
}

function normalPrice(value) {
  if (!parsePrice(value).valid) return '';
  const [whole, cents = ''] = value.trim().replace(/[ \u00a0\u202f]/g, '').replace(',', '.').split('.');
  return `${whole.replace(/^0+(?=\d)/, '')}.${cents.padEnd(2, '0')}`;
}

function priceStatus(supplierPrice, storeRows, storePrice) {
  if (!supplierPrice) return 'missing-regular';
  if (!storeRows.length) return 'missing-store';
  if (storeRows.length > 1) return 'duplicate-store';
  if (storeRows[0].currency !== 'PLN') return 'unknown-currency';
  if (!storePrice) return 'invalid-store-price';
  return supplierPrice === storePrice ? 'same' : 'different';
}

export function compareStorePrices(text, xmlResults) {
  const storeBySku = readStorePrices(text);
  const xmlSkus = new Set();
  const summary = {
    same: 0, different: 0, 'missing-store': 0, 'duplicate-store': 0, 'unknown-currency': 0,
    'invalid-store-price': 0, 'missing-regular': 0, outsideScope: 0,
  };

  const results = xmlResults.map(row => {
    const sku = row.sku.trim();
    xmlSkus.add(sku);
    const storeRows = storeBySku.get(sku) ?? [];
    const supplierPrice = row.status === 'missing-regular' || row.status === 'duplicate-regular'
      ? '' : normalPrice(row.regularPrice);
    const storePrice = storeRows.length === 1 && storeRows[0].currency === 'PLN' ? normalPrice(storeRows[0].price) : '';
    const status = priceStatus(supplierPrice, storeRows, storePrice);
    summary[status]++;
    return { sku, status, supplierPrice, storePrice, storeLines: storeRows.map(({ line }) => line) };
  });

  for (const sku of storeBySku.keys()) {
    if (!xmlSkus.has(sku)) summary.outsideScope++;
  }
  return { results, summary };
}
