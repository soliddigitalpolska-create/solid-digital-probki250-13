function findUniqueColumn(headers, aliases) {
  const matches = headers.flatMap((header, index) => aliases.includes(header) ? [index] : []);
  return matches.length === 1 ? matches[0] : -1;
}

export function detectWooVariantColumns(headers) {
  const normalized = headers.map(header => header.trim().toLowerCase());
  const type = findUniqueColumn(normalized, ['type', 'rodzaj', 'typ']);
  const parent = findUniqueColumn(normalized, ['parent', 'nadrzędny']);
  if (type === -1 || parent === -1) return null;
  return { type, parent, id: findUniqueColumn(normalized, ['id', 'identyfikator']) };
}

export function wooProductType(row, column) {
  return row.values[column].split(',', 1)[0].trim().toLowerCase();
}

function normalizedId(value) {
  return /^\d+$/.test(value) ? value.replace(/^0+/, '') : '';
}

function indexRow(index, key, row) {
  if (!key) return;
  const matches = index.get(key) ?? [];
  matches.push(row);
  index.set(key, matches);
}

export function auditWooVariantParents(records, skuColumn, columns) {
  const bySku = new Map();
  const byId = new Map();
  const issues = [];
  let variants = 0;
  for (const row of records) {
    if (skuColumn !== columns.id) indexRow(bySku, row.values[skuColumn].trim().toLowerCase(), row);
    if (columns.id !== -1) indexRow(byId, normalizedId(row.values[columns.id].trim()), row);
  }

  const addIssue = (row, code, message) => issues.push({
    record: row.number, line: row.line, column: columns.parent + 1, field: 'parent', code, message,
  });
  for (const row of records) {
    if (wooProductType(row, columns.type) !== 'variation') continue;
    variants++;
    const reference = row.values[columns.parent].trim();
    if (!reference) {
      addIssue(row, 'WOO_PARENT_EMPTY', 'Wariant nie ma wskazanego produktu nadrzędnego. Podaj SKU albo ID z prefiksem id:.');
      continue;
    }
    const id = reference.match(/^id:(\d+)$/)?.[1];
    const matches = (id ? byId.get(normalizedId(id)) : bySku.get(reference.toLowerCase())) ?? [];
    if (matches.length === 0) {
      addIssue(row, 'WOO_PARENT_NOT_IN_FILE', 'Brak produktu nadrzędnego w tym pliku. Sprawdź jego SKU lub ID w sklepie docelowym.');
    } else if (matches.length > 1) {
      addIssue(row, 'WOO_PARENT_AMBIGUOUS', 'Kilka wierszy pasuje do wskazanego produktu nadrzędnego, także po pominięciu wielkości liter. Potwierdź jednoznaczne SKU lub ID.');
    } else if (matches[0] === row) {
      addIssue(row, 'WOO_PARENT_SELF', 'Wariant wskazuje na własny wiersz. Podaj odrębny produkt nadrzędny.');
    } else if (wooProductType(matches[0], columns.type) !== 'variable') {
      addIssue(row, 'WOO_PARENT_NOT_VARIABLE', 'Wskazany wiersz nie ma typu variable. Sprawdź typ produktu nadrzędnego.');
    } else if (!id && matches[0].values[skuColumn].trim() !== reference) {
      addIssue(row, 'WOO_PARENT_CASE_DIFFERS', 'Odwołanie różni się wielkością liter od SKU produktu nadrzędnego. Użyj dokładnego zapisu z eksportu sklepu.');
    }
  }
  return { issues, variants };
}
