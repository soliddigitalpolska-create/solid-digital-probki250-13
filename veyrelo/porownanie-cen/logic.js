import { detectDelimiter, parseCSV, parsePrice } from '../csv/logic.js';

const rowLimit = 3000;
const priceHeaders = new Set(['regular price', 'target regular price pln', 'cena regularna', 'cena']);

function readPriceRows(text, label) {
  const { delimiter } = detectDelimiter(text);
  if (!delimiter) {
    throw new Error(`${label}: sprawdź kolumny i separator w poprawnym pliku CSV.`);
  }
  const { headers, records } = parseCSV(text, delimiter);
  const names = headers.map(header => header.trim().toLowerCase());
  if (new Set(names).size !== names.length) {
    throw new Error(`${label}: plik ma powtórzone nagłówki.`);
  }
  const skuIndex = names.indexOf('sku');
  const priceIndexes = names.flatMap((name, index) => priceHeaders.has(name) ? [index] : []);
  if (skuIndex === -1 || priceIndexes.length !== 1) {
    throw new Error(`${label}: wymagane są kolumny SKU oraz jedna kolumna z ceną regularną.`);
  }
  if (!records.length) throw new Error(`${label}: Brak wierszy danych.`);
  if (records.length > rowLimit) throw new Error(`${label}: limit wynosi ${rowLimit} wierszy.`);

  const rows = new Map();
  const invalidSkus = [];
  for (const { line, values } of records) {
    const rawSku = values[skuIndex];
    const sku = rawSku.trim();
    if (!/^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/.test(sku)) {
      invalidSkus.push({ line, sku });
      continue;
    }

    const key = sku.toLowerCase();
    const matches = rows.get(key) ?? [];
    matches.push({ line, sku, padded: sku !== rawSku, price: values[priceIndexes[0]].trim() });
    rows.set(key, matches);
  }
  return { rows, invalidSkus, recordCount: records.length };
}

function readPrice(text) {
  if (!text) return { error: 'empty' };
  const parsed = parsePrice(text);
  if (!parsed.valid) return { error: parsed.code };
  const [whole, cents = ''] = text.replace(/[ \u00a0\u202f]/g, '').replace(',', '.').split('.');
  return { amount: `${whole.replace(/^0+(?=\d)/, '')}.${cents.padEnd(2, '0')}` };
}

function blockReason(shopRows, supplierRows, oldPrice, newPrice) {
  const [shop] = shopRows;
  const [supplier] = supplierRows;
  if (shopRows.length > 1) return 'Powtórzony SKU w sklepie';
  if (supplierRows.length > 1) return 'Powtórzony SKU u dostawcy';
  if (shop?.padded || supplier?.padded) return 'Spacje na brzegu SKU';
  if (!shop) return 'SKU występuje tylko u dostawcy';
  if (!supplier) return 'Brak SKU w cenniku dostawcy';
  if (shop.sku !== supplier.sku) return 'Różny zapis SKU w obu plikach';
  if (oldPrice.error) return 'Cena sklepu wymaga sprawdzenia';
  if (newPrice.error === 'empty') return 'Brak ceny w cenniku dostawcy';
  if (newPrice.error === 'PRICE_AMBIGUOUS') return 'Niejednoznaczna cena dostawcy';
  if (newPrice.error) return 'Cena dostawcy wymaga sprawdzenia';
  return null;
}

export function comparePrices(shopText, supplierText) {
  const shop = readPriceRows(shopText, 'Eksport sklepu');
  const supplier = readPriceRows(supplierText, 'Cennik dostawcy');
  const result = {
    currency: 'PLN',
    shopRecords: shop.recordCount,
    supplierRecords: supplier.recordCount,
    changes: [],
    exceptions: [],
    unchanged: 0,
  };
  const keys = new Set([...shop.rows.keys(), ...supplier.rows.keys()]);
  for (const key of [...keys].sort()) {
    const shopRows = shop.rows.get(key) ?? [];
    const supplierRows = supplier.rows.get(key) ?? [];
    const sku = (shopRows[0] ?? supplierRows[0]).sku;
    const oldPrice = readPrice(shopRows[0]?.price);
    const newPrice = readPrice(supplierRows[0]?.price);
    const reason = blockReason(shopRows, supplierRows, oldPrice, newPrice);

    if (reason) {
      const shopLines = shopRows.map(row => row.line);
      const supplierLines = supplierRows.map(row => row.line);
      result.exceptions.push({ sku, reason, shopLines, supplierLines });
    } else if (oldPrice.amount !== newPrice.amount) {
      result.changes.push({ sku, oldPrice: oldPrice.amount, newPrice: newPrice.amount });
    } else {
      result.unchanged++;
    }
  }

  for (const { sku, line } of shop.invalidSkus) {
    result.exceptions.push({ sku, reason: 'Niedozwolony lub pusty SKU w eksporcie sklepu',
      shopLines: [line], supplierLines: [] });
  }
  for (const { sku, line } of supplier.invalidSkus) {
    result.exceptions.push({ sku, reason: 'Niedozwolony lub pusty SKU w cenniku dostawcy',
      shopLines: [], supplierLines: [line] });
  }
  return result;
}

export function createExample() {
  const skus = Array.from({ length: rowLimit }, (_, index) => String(index + 1).padStart(6, '0'));
  const overrides = new Map([
    ['000001', '24,90'], ['000002', '99.00'], ['000003', '1,234'], ['000004', ''],
    ['000005', '19.9'], ['000007', '0.01'],
  ]);
  const shop = skus.map(sku => `${sku},19.90`);
  const supplier = skus.slice(0, -2).map(sku => `${sku};${overrides.get(sku) ?? '19.90'}`);
  supplier.push('000002;1.00', '099999;18.90');
  return {
    shop: ['SKU,Regular price', ...shop].join('\n'),
    supplier: ['SKU;Target regular price PLN', ...supplier].join('\n'),
  };
}
