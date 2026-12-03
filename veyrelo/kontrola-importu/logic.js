import { detectDelimiter, getDeclaredDelimiter, LIMITS, parseCSV, parsePrice } from '../csv/logic.js';

const regularPrice = 'regular price';
const exportColumns = ['id', 'sku', regularPrice];
const planColumns = ['sku', regularPrice];

function columnKey(header) {
  const trimmed = header.trim().toLowerCase();
  return trimmed === 'cena regularna' ? regularPrice : trimmed;
}

function readTable(text, label, required) {
  let candidates;
  try {
    const declared = getDeclaredDelimiter(text);
    const separators = declared ? [declared] : detectDelimiter(text).candidates;
    candidates = separators.map(separator => parseCSV(text, separator));
  } catch (error) {
    throw new Error(`${label}: ${error.message}`, { cause: error });
  }

  const matches = candidates.filter(({ headers }) => {
    const keys = headers.map(columnKey);
    return required.every(key => keys.includes(key));
  });
  if (matches.length !== 1) {
    throw new Error(`${label}: sprawdź separator i wymagane kolumny (${required.join(', ')}). Limit to ${LIMITS.columns} kolumn, ${LIMITS.records} wierszy danych i ${LIMITS.cells} komórek.`);
  }

  const { headers, records } = matches[0];
  const columns = new Map(headers.map((header, index) => [columnKey(header), index]));
  if (columns.has('') || columns.size !== headers.length) {
    throw new Error(`${label}: nagłówki muszą być niepuste i jednoznaczne.`);
  }
  return { headers, records, columns };
}

function readExport(text, label) {
  const table = readTable(text, label, exportColumns);
  const rows = new Map();
  for (const { line, values } of table.records) {
    const id = values[table.columns.get('id')];
    if (!/^[1-9]\d*$/.test(id)) throw new Error(`${label}: nieprawidłowe ID (linia ${line}).`);
    if (rows.has(id)) throw new Error(`${label}: powtórzone ID ${id} (linia ${line}).`);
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

function readPlan(text) {
  const label = 'Plan zmian';
  const table = readTable(text, label, planColumns);
  if (table.columns.size !== planColumns.length) {
    throw new Error(`${label}: użyj tylko kolumny SKU oraz kolumny ceny regularnej.`);
  }
  const planned = new Map();
  for (const { line, values } of table.records) {
    const sku = values[table.columns.get('sku')];
    const price = priceKey(values[table.columns.get(regularPrice)]);
    if (!sku.trim() || sku !== sku.trim()) throw new Error(`${label}: sprawdź zapis SKU (linia ${line}).`);
    if (!price) throw new Error(`${label}: podaj prawidłową cenę regularną (linia ${line}).`);
    const key = sku.toLowerCase();
    if (planned.has(key)) throw new Error(`${label}: powtórzone SKU ${sku} (linia ${line}).`);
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

export function verifyImport(beforeText, planText, afterText) {
  const before = readExport(beforeText, 'Eksport przed importem');
  const after = readExport(afterText, 'Eksport po imporcie');
  const planned = readPlan(planText);
  if (!before.rows.size) throw new Error('Eksport przed importem: dodaj co najmniej jeden rekord.');
  if (before.columns.size !== after.columns.size || [...before.columns.keys()].some(key => !after.columns.has(key))) {
    throw new Error('Eksporty przed i po imporcie muszą mieć te same kolumny.');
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
