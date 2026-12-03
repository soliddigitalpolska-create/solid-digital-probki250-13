import { detectDelimiter, getDeclaredDelimiter, LIMITS, parseCSV, parsePrice } from '../csv/logic.js?v=import-columns-100';

const regularPrice = 'regular price';
const exportColumns = ['id', 'sku', regularPrice];
const planColumns = ['sku', regularPrice];
const exportColumnLimit = 100;
const messagesByLanguage = {
  pl: {
    before: 'Eksport przed importem',
    after: 'Eksport po imporcie',
    plan: 'Plan zmian',
    malformedCsv: error => error.message,
    requiredColumns: (columns, maxColumns) => `sprawdź separator i wymagane kolumny (${columns}). Limit to ${maxColumns} kolumn, ${LIMITS.records} wierszy danych i ${LIMITS.cells} komórek.`,
    invalidHeaders: 'nagłówki muszą być niepuste i jednoznaczne.',
    invalidId: line => `nieprawidłowe ID (linia ${line}).`,
    duplicateId: (id, line) => `powtórzone ID ${id} (linia ${line}).`,
    planColumns: 'użyj tylko kolumny SKU oraz kolumny ceny regularnej.',
    invalidSku: line => `sprawdź zapis SKU (linia ${line}).`,
    invalidPrice: line => `podaj prawidłową cenę regularną (linia ${line}).`,
    duplicateSku: (sku, line) => `powtórzone SKU ${sku} (linia ${line}).`,
    emptyBefore: 'dodaj co najmniej jeden rekord.',
    differentColumns: 'Eksporty przed i po imporcie muszą mieć te same kolumny.',
  },
  en: {
    before: 'Export before import',
    after: 'Export after import',
    plan: 'Price update plan',
    malformedCsv: ({ line }, maxColumns) => Number.isInteger(line)
      ? `could not read line ${line}. Check the separator, quoted fields and CSV limits (${maxColumns} columns, ${LIMITS.records} data rows and ${LIMITS.cells} cells).`
      : 'could not read the CSV. Use a non-empty UTF-8 CSV within the file size limit.',
    requiredColumns: (columns, maxColumns) => `check the separator and required columns (${columns}). The limits are ${maxColumns} columns, ${LIMITS.records} data rows and ${LIMITS.cells} cells.`,
    invalidHeaders: 'use a unique, non-empty name for each column.',
    invalidId: line => `invalid product ID (line ${line}).`,
    duplicateId: (id, line) => `duplicate product ID ${id} (line ${line}).`,
    planColumns: 'include only the SKU and regular price columns.',
    invalidSku: line => `enter a non-empty SKU without leading or trailing spaces (line ${line}).`,
    invalidPrice: line => `enter a valid regular price (line ${line}).`,
    duplicateSku: (sku, line) => `duplicate SKU ${sku} (line ${line}).`,
    emptyBefore: 'include at least one product row.',
    differentColumns: 'The before and after exports must have the same columns.',
  },
};

function columnKey(header) {
  const trimmed = header.trim().toLowerCase();
  return trimmed === 'cena regularna' ? regularPrice : trimmed;
}

function readTable(text, label, required, messages, maxColumns = LIMITS.columns) {
  const options = { maxColumns };
  let candidates;
  try {
    const declared = getDeclaredDelimiter(text);
    const separators = declared ? [declared] : detectDelimiter(text, options).candidates;
    candidates = separators.map(separator => parseCSV(text, separator, options));
  } catch (error) {
    throw new Error(`${label}: ${messages.malformedCsv(error, maxColumns)}`, { cause: error });
  }

  const matches = candidates.filter(({ headers }) => {
    const keys = headers.map(columnKey);
    return required.every(key => keys.includes(key));
  });
  if (matches.length !== 1) {
    throw new Error(`${label}: ${messages.requiredColumns(required.join(', '), maxColumns)}`);
  }

  const { headers, records } = matches[0];
  const columns = new Map(headers.map((header, index) => [columnKey(header), index]));
  if (columns.has('') || columns.size !== headers.length) {
    throw new Error(`${label}: ${messages.invalidHeaders}`);
  }
  return { headers, records, columns };
}

function readExport(text, label, messages) {
  const table = readTable(text, label, exportColumns, messages, exportColumnLimit);
  const rows = new Map();
  for (const { line, values } of table.records) {
    const id = values[table.columns.get('id')];
    if (!/^[1-9]\d*$/.test(id)) throw new Error(`${label}: ${messages.invalidId(line)}`);
    if (rows.has(id)) throw new Error(`${label}: ${messages.duplicateId(id, line)}`);
    rows.set(id, { line, values, sku: values[table.columns.get('sku')] });
  }
  return { ...table, rows };
}

function priceKey(text, fromNativeExport = false) {
  const value = text.trim();
  if (!value) return '';
  const valid = fromNativeExport ? /^\d+(?:[.,]\d+)?$/.test(value) : parsePrice(value).valid;
  if (!valid) return null;
  const [whole, fraction = ''] = value.replace(/[ \u00a0\u202f]/g, '').replace(',', '.').split('.');
  const decimal = fraction.replace(/0+$/, '').padEnd(2, '0');
  return `${whole.replace(/^0+(?=\d)/, '')}.${decimal}`;
}

function readPlan(text, messages) {
  const label = messages.plan;
  const table = readTable(text, label, planColumns, messages);
  if (table.columns.size !== planColumns.length) {
    throw new Error(`${label}: ${messages.planColumns}`);
  }
  const planned = new Map();
  for (const { line, values } of table.records) {
    const sku = values[table.columns.get('sku')];
    const price = priceKey(values[table.columns.get(regularPrice)]);
    if (!sku.trim() || sku !== sku.trim()) throw new Error(`${label}: ${messages.invalidSku(line)}`);
    if (!price) throw new Error(`${label}: ${messages.invalidPrice(line)}`);
    const key = sku.toLowerCase();
    if (planned.has(key)) throw new Error(`${label}: ${messages.duplicateSku(sku, line)}`);
    planned.set(key, { line, sku, price });
  }
  return planned;
}

function associatePlan(beforeRows, planned, issues) {
  const idsBySku = new Map();
  for (const [id, { sku }] of beforeRows) {
    if (!sku) continue;
    const key = sku.toLowerCase();
    const ids = idsBySku.get(key) ?? [];
    ids.push(id);
    idsBySku.set(key, ids);
  }

  const targets = new Map();
  for (const [key, plan] of planned) {
    const ids = idsBySku.get(key) ?? [];
    const [id] = ids;
    if (ids.length > 1) {
      issues.push({ code: 'AMBIGUOUS_PLAN_SKU', sku: plan.sku, planLine: plan.line });
    } else if (beforeRows.get(id)?.sku !== plan.sku) {
      issues.push({ code: 'UNKNOWN_PLAN_SKU', sku: plan.sku, planLine: plan.line });
    } else {
      targets.set(id, plan);
    }
  }
  return targets;
}

export function verifyImport(beforeText, planText, afterText, language = 'pl') {
  const messages = language === 'en' ? messagesByLanguage.en : messagesByLanguage.pl;
  const before = readExport(beforeText, messages.before, messages);
  const after = readExport(afterText, messages.after, messages);
  const planned = readPlan(planText, messages);
  if (!before.rows.size) throw new Error(`${messages.before}: ${messages.emptyBefore}`);
  if (before.columns.size !== after.columns.size || [...before.columns.keys()].some(key => !after.columns.has(key))) {
    throw new Error(messages.differentColumns);
  }

  const issues = [];
  const targets = associatePlan(before.rows, planned, issues);
  const protectedColumns = [...before.columns].filter(([key]) => key !== 'id' && key !== regularPrice);
  const beforePriceIndex = before.columns.get(regularPrice);
  const afterPriceIndex = after.columns.get(regularPrice);
  let matchedPrices = 0;
  let observedPriceChanges = 0;

  for (const [id, original] of before.rows) {
    const updated = after.rows.get(id);
    const target = targets.get(id);
    const row = { id, sku: original.sku, beforeLine: original.line, ...(target && { planLine: target.line }) };
    if (!updated) {
      issues.push({ code: 'MISSING_PRODUCT', ...row });
      continue;
    }
    row.afterLine = updated.line;

    const originalPrice = original.values[beforePriceIndex];
    const updatedPrice = updated.values[afterPriceIndex];
    const beforeKey = priceKey(originalPrice, true);
    const afterKey = priceKey(updatedPrice, true);
    const priceCheck = { ...row, field: before.headers[beforePriceIndex], expected: target?.price ?? originalPrice, actual: updatedPrice };
    if (beforeKey === null || afterKey === null) {
      issues.push({ code: 'INVALID_REGULAR_PRICE', ...priceCheck });
    } else {
      if (beforeKey !== afterKey) observedPriceChanges++;
      if (target) {
        if (target.price === afterKey) matchedPrices++;
        else issues.push({ code: 'SCOPED_PRICE_MISMATCH', ...priceCheck });
      } else if (beforeKey !== afterKey) {
        issues.push({ code: 'UNPLANNED_PRICE_CHANGE', ...priceCheck });
      }
    }

    for (const [key, index] of protectedColumns) {
      const expected = original.values[index];
      const actual = updated.values[after.columns.get(key)];
      if (expected !== actual) {
        issues.push({ code: 'PROTECTED_FIELD_CHANGE', ...row, field: before.headers[index], expected, actual });
      }
    }
  }
  for (const [id, { sku, line }] of after.rows) {
    if (!before.rows.has(id)) issues.push({ code: 'EXTRA_PRODUCT', id, sku, afterLine: line });
  }
  return {
    beforeRows: before.rows.size, afterRows: after.rows.size, plannedRows: planned.size, matchedPrices, observedPriceChanges,
    checkedFields: before.headers, issues,
  };
}

export function createImportCheckExample({ drift = false } = {}) {
  const header = 'ID;Type;SKU;Regular price;GTIN;Parent;Stock;In stock?';
  const parent = '801;variable;DESKA;;;;;1';
  const original = '802;variation;000802;15,00;9521101530025;DESKA;7;1';
  const other = '803;variation;BOARD/OAK;49,90;9521101530032;DESKA;4;1';
  const updated = `802;variation;000802;16,50;9521101530025;DESKA;${drift ? 0 : 7};1`;
  const otherAfter = `803;variation;BOARD/OAK;${drift ? '49,90' : '54,90'};9521101530032;DESKA;4;1`;
  return {
    before: [header, parent, original, other].join('\n'),
    plan: 'SKU,Regular price\n000802,16.50\nBOARD/OAK,54.90',
    after: [header, parent, updated, otherAfter].join('\n'),
  };
}
