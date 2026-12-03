import { detectDelimiter, getDeclaredDelimiter, parseCSV, validateGTIN } from '../csv/logic.js';

const skuHeader = /^sku$/i;
const eanHeader = /^ean$/i;
const validSku = /^[A-Za-z0-9][A-Za-z0-9_./-]{0,99}$/;
const headerError = 'Wymagany jest dokładnie jeden nagłówek SKU i jeden EAN w pliku CSV.';
const catalogLineLimit = 20;

function identityColumns(headers, pattern) {
  return headers.flatMap((header, index) => pattern.test(header.trim()) ? [index] : []);
}

function identityDelimiter(text) {
  const declared = getDeclaredDelimiter(text);
  if (declared) return declared;

  const detected = detectDelimiter(text);
  if (detected.delimiter) return detected.delimiter;

  // Recover the intended delimiter from a valid header when a later row is malformed.
  const header = text.split(/\r\n|[\r\n]/, 1)[0];
  const source = detected.ambiguous ? text : header;
  const candidates = detected.ambiguous ? detected.candidates : detectDelimiter(header).candidates;
  const matching = candidates.filter(delimiter => {
    const { headers } = parseCSV(source, delimiter);
    return identityColumns(headers, skuHeader).length && identityColumns(headers, eanHeader).length;
  });
  if (matching.length === 1) return matching[0];
  throw new Error(headerError);
}

function readIdentities(text, label) {
  try {
    const { headers, records } = parseCSV(text, identityDelimiter(text));
    const skus = identityColumns(headers, skuHeader);
    const eans = identityColumns(headers, eanHeader);
    if (skus.length !== 1 || eans.length !== 1) throw new Error(headerError);
    return records.map(({ line, values }) => {
      const sku = values[skus[0]].trim();
      const ean = values[eans[0]].trim();
      // Canonical keys expose collisions. Exact matching uses the original trimmed values.
      const skuKey = validSku.test(sku) ? sku.toLowerCase() : '';
      const eanKey = validateGTIN(ean).valid && !/^0+$/.test(ean) ? ean.padStart(14, '0') : '';
      return { sku, ean, line, skuKey, eanKey };
    });
  } catch (error) {
    throw new Error(`${label}. ${error.message}`, { cause: error });
  }
}

function groupBy(rows, key) {
  const groups = new Map();
  for (const row of rows) {
    const value = row[key];
    if (!value) continue;
    const matches = groups.get(value) ?? [];
    matches.push(row);
    groups.set(value, matches);
  }
  return groups;
}

function catalogMatchesByLine(skuMatches, eanMatches) {
  const matches = [];
  let skuIndex = 0;
  let eanIndex = 0;
  while (matches.length <= catalogLineLimit && (skuIndex < skuMatches.length || eanIndex < eanMatches.length)) {
    const sku = skuMatches[skuIndex];
    const ean = eanMatches[eanIndex];
    if (!ean || (sku && sku.line <= ean.line)) {
      matches.push(sku);
      skuIndex++;
      if (sku === ean) eanIndex++;
    } else {
      matches.push(ean);
      eanIndex++;
    }
  }
  return matches;
}

function identityStatus(row, catalogMatches, repeatedIncoming) {
  if (!row.skuKey || !row.eanKey) return 'invalid-identity';
  if (repeatedIncoming) return 'incoming-duplicate';
  if (!catalogMatches.length) return 'new-candidate';
  const [candidate] = catalogMatches;
  if (catalogMatches.length === 1 && row.sku === candidate.sku && row.ean === candidate.ean) return 'existing';
  return 'catalog-conflict';
}

export function checkCatalogIdentities(existingText, incomingText) {
  const existing = readIdentities(existingText, 'Katalog istniejący');
  const incoming = readIdentities(incomingText, 'Plik do importu');
  const existingSkus = groupBy(existing, 'skuKey');
  const existingEans = groupBy(existing, 'eanKey');
  const incomingSkus = groupBy(incoming, 'skuKey');
  const incomingEans = groupBy(incoming, 'eanKey');
  const summary = { existing: 0, newCandidates: 0, review: 0 };

  const results = incoming.map(row => {
    const { sku, ean, line, skuKey, eanKey } = row;
    const catalogMatches = catalogMatchesByLine(existingSkus.get(skuKey) ?? [], existingEans.get(eanKey) ?? []);
    const repeatedIncoming = (incomingSkus.get(skuKey)?.length ?? 0) > 1 || (incomingEans.get(eanKey)?.length ?? 0) > 1;
    const status = identityStatus(row, catalogMatches, repeatedIncoming);
    if (status === 'existing') summary.existing++;
    else if (status === 'new-candidate') summary.newCandidates++;
    else summary.review++;
    const existingLines = catalogMatches.slice(0, catalogLineLimit).map(match => match.line);
    const existingLinesTruncated = catalogMatches.length > catalogLineLimit;
    return { sku, ean, status, incomingLine: line, existingLines, ...(existingLinesTruncated && { existingLinesTruncated }) };
  });

  return { existingRows: existing.length, incomingRows: incoming.length, summary, results };
}
