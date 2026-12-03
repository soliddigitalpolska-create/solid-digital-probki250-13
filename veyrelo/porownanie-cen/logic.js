import { detectDelimiter, getDeclaredDelimiter, parseCSV, parsePrice, validateGTIN } from '../csv/logic.js?v=price-checks-1';
import { getMessages } from './messages.js?v=price-checks-2';

const rowLimit = 3000;
const priceHeaders = new Set(['regular price', 'target regular price pln', 'cena regularna', 'cena']);
const gtin8Headers = new Set(['ean-8', 'gtin-8']);
const gtinHeaders = new Set([
  'gtin', 'ean', 'upc', 'gtin, upc, ean, or isbn', 'gtin, upc, ean lub isbn',
  ...gtin8Headers,
]);
const currencyHeaders = new Set(['currency', 'currency code', 'waluta', 'kod waluty']);
const salePriceHeaders = new Set(['sale price', 'cena promocyjna']);
const validSku = /^[A-Za-z0-9][A-Za-z0-9_./-]{0,99}$/;

function columnNames(headers) {
  return headers.map(header => header.trim().toLowerCase());
}

function findColumns(names, accepted) {
  return names.flatMap((name, index) => accepted.has(name) ? [index] : []);
}

function readTable(text, label, messages, matchByGtin = false, isStore = false) {
  let table;
  try {
    const declared = getDeclaredDelimiter(text);
    const { delimiter, candidates } = declared ? { delimiter: declared } : detectDelimiter(text);
    if (delimiter) {
      table = parseCSV(text, delimiter);
    } else {
      const matches = candidates.map(candidate => parseCSV(text, candidate)).filter(({ headers }) => {
        const names = columnNames(headers);
        return new Set(names).size === names.length
          && ((matchByGtin && !isStore) || names.includes('sku'))
          && (!matchByGtin || findColumns(names, gtinHeaders).length === 1)
          && findColumns(names, priceHeaders).length === 1;
      });
      if (matches.length === 1) table = matches[0];
    }
  } catch (error) {
    const message = error.code === 'CSV_STRUCTURE' ? messages.invalidStructure(error.line) : messages.separator;
    throw new Error(`${label}: ${message}`, { cause: error });
  }
  if (!table) throw new Error(`${label}: ${messages.separator}`);
  const { headers, records } = table;
  const names = columnNames(headers);
  if (new Set(names).size !== names.length) {
    throw new Error(`${label}: ${messages.repeatedHeaders}`);
  }
  const priceIndexes = findColumns(names, priceHeaders);
  return { names, records, priceIndexes };
}

function checkRecordCount(records, label, messages) {
  if (!records.length) throw new Error(`${label}: ${messages.emptyRows}`);
  if (records.length > rowLimit) throw new Error(`${label}: ${messages.rowLimit(rowLimit)}`);
}

function addRow(rows, key, row) {
  const matches = rows.get(key) ?? [];
  matches.push(row);
  rows.set(key, matches);
}

function getGtinIdentifier(value, header) {
  // UPC-E is a compressed GTIN-12. Its printed digits can pass an EAN-8 checksum.
  const isGtin8 = gtin8Headers.has(header);
  const ambiguousUpc = /^\d{8}$/.test(value) && (header === 'upc' || (/^[01]/.test(value) && !isGtin8));
  const valid = !ambiguousUpc && (!isGtin8 || value.length === 8)
    && validateGTIN(value).valid && !/^0+$/.test(value);
  return { key: valid ? value.padStart(14, '0') : '', ambiguousUpc };
}

function hasOtherCurrency(values, indexes) {
  return indexes.some(index => {
    const currency = values[index].trim().toUpperCase();
    return currency && currency !== 'PLN';
  });
}

function readPriceRows(text, label, messages, isStore) {
  const { names, records, priceIndexes } = readTable(text, label, messages);
  const skuIndex = names.indexOf('sku');
  if (skuIndex === -1 || priceIndexes.length !== 1) {
    throw new Error(`${label}: ${messages.requiredColumns}`);
  }
  checkRecordCount(records, label, messages);
  const gtinIndexes = findColumns(names, gtinHeaders);
  const gtinIndex = gtinIndexes.length === 1 ? gtinIndexes[0] : -1;
  const currencyIndexes = findColumns(names, currencyHeaders);
  const salePriceIndexes = isStore ? findColumns(names, salePriceHeaders) : [];

  const rows = new Map();
  const exceptions = [];
  for (const { line, values } of records) {
    const rawSku = values[skuIndex];
    const sku = rawSku.trim();
    if (!validSku.test(sku)) {
      exceptions.push({
        sku,
        reason: isStore ? messages.invalidShopSku : messages.invalidSupplierSku,
        shopLines: isStore ? [line] : [],
        supplierLines: isStore ? [] : [line],
      });
      continue;
    }

    addRow(rows, sku.toLowerCase(), {
      line, sku, padded: sku !== rawSku, price: values[priceIndexes[0]].trim(),
      gtinKey: gtinIndex === -1 ? '' : getGtinIdentifier(values[gtinIndex].trim(), names[gtinIndex]).key,
      otherCurrency: hasOtherCurrency(values, currencyIndexes),
      salePrices: salePriceIndexes.map(index => values[index].trim()),
    });
  }
  return { rows, exceptions, recordCount: records.length };
}

function readGtinPriceRows(text, label, messages, isStore) {
  const { names, records, priceIndexes } = readTable(text, label, messages, true, isStore);
  const skuIndex = names.indexOf('sku');
  const gtinIndexes = findColumns(names, gtinHeaders);
  if (gtinIndexes.length !== 1 || priceIndexes.length !== 1 || (isStore && skuIndex === -1)) {
    throw new Error(`${label}: ${isStore ? messages.gtinShopColumns : messages.gtinSupplierColumns}`);
  }
  checkRecordCount(records, label, messages);
  const gtinIndex = gtinIndexes[0];
  const gtinHeader = names[gtinIndex];
  const currencyIndexes = findColumns(names, currencyHeaders);
  const salePriceIndexes = isStore ? findColumns(names, salePriceHeaders) : [];

  const rows = new Map();
  const skuCounts = new Map();
  const exceptions = [];
  for (const { line, values } of records) {
    const rawSku = isStore ? values[skuIndex] : '';
    const sku = rawSku.trim();
    const skuKey = sku.toLowerCase();
    const gtin = values[gtinIndex].trim();
    if (isStore && validSku.test(sku)) {
      skuCounts.set(skuKey, (skuCounts.get(skuKey) ?? 0) + 1);
    }

    const { key, ambiguousUpc } = getGtinIdentifier(gtin, gtinHeader);
    if (!key) {
      exceptions.push({
        sku,
        gtin,
        reason: ambiguousUpc ? messages.ambiguousUpc
          : (isStore ? messages.invalidShopGtin : messages.invalidSupplierGtin),
        shopLines: isStore ? [line] : [],
        supplierLines: isStore ? [] : [line],
      });
      continue;
    }

    addRow(rows, key, {
      line, sku, gtin, padded: sku !== rawSku, price: values[priceIndexes[0]].trim(),
      otherCurrency: hasOtherCurrency(values, currencyIndexes),
      salePrices: salePriceIndexes.map(index => values[index].trim()),
    });
  }
  return { rows, skuCounts, exceptions, recordCount: records.length };
}

function readPrice(text) {
  if (!text) return { error: 'empty' };
  const parsed = parsePrice(text);
  if (!parsed.valid) return { error: parsed.code };
  const [whole, cents = ''] = text.replace(/[ \u00a0\u202f]/g, '').replace(',', '.').split('.');
  return { amount: `${whole.replace(/^0+(?=\d)/, '')}.${cents.padEnd(2, '0')}` };
}

function skuMatchError(shopRows, supplierRows, messages) {
  const [shop] = shopRows;
  const [supplier] = supplierRows;
  if (shopRows.length > 1) return messages.duplicateShop;
  if (supplierRows.length > 1) return messages.duplicateSupplier;
  if (shop?.padded || supplier?.padded) return messages.paddedSku;
  if (!shop) return messages.onlySupplier;
  if (!supplier) return messages.missingSupplier;
  if (shop.sku !== supplier.sku) return messages.differentSku;
  if (shop.gtinKey && supplier.gtinKey && shop.gtinKey !== supplier.gtinKey) return messages.conflictingGtin;
  return null;
}

function gtinMatchError(shopRows, supplierRows, messages, skuCounts) {
  const [shop] = shopRows;
  if (shopRows.length > 1) return messages.duplicateShopGtin;
  if (supplierRows.length > 1) return messages.duplicateSupplierGtin;
  if (!shop) return messages.gtinOnlySupplier;
  if (!supplierRows.length) return messages.gtinMissingSupplier;
  if (!validSku.test(shop.sku)) return messages.invalidShopSku;
  if (shop.padded) return messages.paddedSku;
  if (skuCounts.get(shop.sku.toLowerCase()) > 1) return messages.duplicateShop;
  return null;
}

function priceError(shop, supplier, oldPrice, newPrice, messages) {
  if (shop.otherCurrency) return messages.shopCurrency;
  if (supplier.otherCurrency) return messages.supplierCurrency;
  if (oldPrice.error) return messages.invalidStorePrice;
  if (newPrice.error === 'empty') return messages.emptySupplierPrice;
  if (newPrice.error === 'PRICE_AMBIGUOUS') return messages.ambiguousSupplierPrice;
  if (newPrice.error) return messages.invalidSupplierPrice;
  if (oldPrice.amount === newPrice.amount) return null;
  const nextCents = BigInt(newPrice.amount.replace('.', ''));
  for (const storedPrice of shop.salePrices) {
    if (!storedPrice) continue;
    const sale = readPrice(storedPrice);
    if (sale.error) return messages.invalidStoredSalePrice;
    if (BigInt(sale.amount.replace('.', '')) >= nextCents) return messages.risksClearingSalePrice;
  }
  return null;
}

export function comparePrices(shopText, supplierText, language, matchBy = 'sku') {
  const messages = getMessages(language);
  const matchByGtin = matchBy === 'gtin';
  const readRows = matchByGtin ? readGtinPriceRows : readPriceRows;
  const shop = readRows(shopText, messages.shop, messages, true);
  const supplier = readRows(supplierText, messages.supplier, messages, false);
  const result = {
    currency: 'PLN',
    shopRecords: shop.recordCount,
    supplierRecords: supplier.recordCount,
    changes: [],
    exceptions: [],
    unchanged: 0,
  };
  if (matchByGtin) result.matchBy = 'gtin';
  const keys = new Set([...shop.rows.keys(), ...supplier.rows.keys()]);
  for (const key of [...keys].sort()) {
    const shopRows = shop.rows.get(key) ?? [];
    const supplierRows = supplier.rows.get(key) ?? [];
    const firstRow = shopRows[0] ?? supplierRows[0];
    const product = matchByGtin ? { sku: firstRow.sku, gtin: firstRow.gtin } : { sku: firstRow.sku };
    const oldPrice = readPrice(shopRows[0]?.price);
    const newPrice = readPrice(supplierRows[0]?.price);
    const matchError = matchByGtin
      ? gtinMatchError(shopRows, supplierRows, messages, shop.skuCounts)
      : skuMatchError(shopRows, supplierRows, messages);
    const reason = matchError ?? priceError(shopRows[0], supplierRows[0], oldPrice, newPrice, messages);

    if (reason) {
      const shopLines = shopRows.map(row => row.line);
      const supplierLines = supplierRows.map(row => row.line);
      result.exceptions.push({ ...product, reason, shopLines, supplierLines });
    } else if (oldPrice.amount !== newPrice.amount) {
      result.changes.push({ ...product, oldPrice: oldPrice.amount, newPrice: newPrice.amount });
    } else {
      result.unchanged++;
    }
  }

  result.exceptions.push(...shop.exceptions, ...supplier.exceptions);
  return result;
}

export function buildWooPriceSample({ changes }) {
  if (!changes.length) return null;
  const rows = changes.slice(0, 5).map(({ sku, newPrice }) => `${sku},${newPrice}`);
  return ['SKU,Regular price', ...rows, ''].join('\r\n');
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

export function createGtinExample() {
  return {
    shop: [
      'SKU,"GTIN, UPC, EAN, or ISBN",Regular price',
      '000101,9521101530001,19.90',
      '000102,9521101530018,29.90',
      '000103,9521101530025,39.90',
      '000104,9521101530032,49.90',
    ].join('\n'),
    supplier: [
      'EAN;Regular price',
      '09521101530001;24,90',
      '9521101530018;29,90',
      '9521101530025;35,90',
      '09521101530025;37,90',
      '9521101530049;79,90',
    ].join('\n'),
  };
}
