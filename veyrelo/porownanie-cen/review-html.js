import { getMessages } from './messages.js';

const labels = {
  pl: {
    title: 'Raport porównania cen · Veyrelo',
    changes: 'Ceny do zmiany',
    exceptions: 'Pozycje do wyjaśnienia',
    storePrice: 'Cena sklepu',
    supplierPrice: 'Cena dostawcy',
    reason: 'Powód',
    storeLines: 'Wiersze eksportu',
    supplierLines: 'Wiersze cennika',
    method: 'Dopasowanie po',
    usage: 'Wynik obejmuje ceny regularne w dostarczonych plikach. Do próbnego importu użyj osobnej próbki CSV, a zapisane zmiany sprawdź w świeżym eksporcie sklepu.',
    empty: 'W sprawdzonych plikach nie ma zmian cen ani pozycji do wyjaśnienia.',
  },
  en: {
    title: 'Price comparison report · Veyrelo',
    changes: 'Price changes',
    exceptions: 'Items to review',
    storePrice: 'Store price',
    supplierPrice: 'Supplier price',
    reason: 'Reason',
    storeLines: 'Store export lines',
    supplierLines: 'Price list lines',
    method: 'Matched by',
    usage: 'This report covers regular prices in the files provided. Use the separate CSV sample for a test import, then verify recorded changes in a fresh store export.',
    empty: 'There are no price changes or items to review in these files.',
  },
};

const escapedCharacters = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function escapeText(value) {
  return String(value).replace(/[&<>"']/g, character => escapedCharacters[character]);
}

function table(caption, headers, rows) {
  if (!rows.length) return '';
  const headings = headers.map(header => `<th scope="col">${escapeText(header)}</th>`).join('');
  const body = rows.map(([first, ...cells]) => {
    const data = cells.map(cell => `<td>${escapeText(cell)}</td>`).join('');
    return `<tr><th scope="row">${escapeText(first)}</th>${data}</tr>`;
  }).join('\n');
  return `<div class="table-wrap" role="region" aria-label="${escapeText(caption)}" tabindex="0">
  <table><caption>${escapeText(caption)}</caption><thead><tr>${headings}</tr></thead><tbody>
${body}
  </tbody></table>
</div>`;
}

export function buildPriceReviewHtml(result, language) {
  const locale = language === 'en' ? 'en' : 'pl';
  const text = labels[locale];
  const messages = getMessages(locale);
  const { shopRecords, supplierRecords, changes, unchanged, exceptions } = result;
  const gtinMode = result.matchBy === 'gtin';
  const identifierHeaders = gtinMode ? ['SKU', 'GTIN'] : ['SKU'];
  const showIdentifiers = ({ sku, gtin }) => gtinMode ? [sku || '—', gtin || '—'] : [sku || '—'];
  const showLines = lines => lines.join(', ') || '—';
  const counts = [
    [messages.shop, shopRecords], [messages.supplier, supplierRecords], [messages.change, changes.length],
    [messages.unchanged, unchanged], [messages.exceptions, exceptions.length],
  ].map(([label, count]) => `<li>${escapeText(label)}: <strong>${count}</strong></li>`).join('\n');
  const changeTable = table(text.changes, [...identifierHeaders, text.storePrice, text.supplierPrice], changes.map(row =>
    [...showIdentifiers(row), messages.displayPrice(row.oldPrice), messages.displayPrice(row.newPrice)]));
  const exceptionTable = table(text.exceptions, [...identifierHeaders, text.reason, text.storeLines, text.supplierLines], exceptions.map(row =>
    [...showIdentifiers(row), row.reason, showLines(row.shopLines), showLines(row.supplierLines)]));
  return `<!doctype html>
<html lang="${locale}">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>${text.title}</title>
<style>
  body { max-width: 64rem; margin: auto; padding: 1.5rem; color: #172528; background: #fff; font: 1rem/1.5 system-ui, sans-serif; }
  ul { display: flex; flex-wrap: wrap; gap: .5rem 1.5rem; list-style: none; padding: 0; }
  .table-wrap { margin-block: 1.5rem; overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; table-layout: auto; }
  caption { text-align: left; font-weight: 700; font-size: 1.25rem; padding-bottom: .5rem; }
  th, td { padding: .5rem; border: 1px solid #b1bdbb; text-align: left; overflow-wrap: anywhere; }
  thead { background: #edf4f2; }
  @media print { body { padding: 0; } .table-wrap { overflow: visible; } tr { break-inside: avoid; } }
</style>
<main>
  <h1>${text.title}</h1>
  <p>${text.method} ${gtinMode ? 'GTIN' : 'SKU'}. ${text.usage}</p>
  <ul>${counts}</ul>
  ${changeTable}
  ${exceptionTable}
  ${changes.length || exceptions.length ? '' : `<p>${text.empty}</p>`}
</main>
</html>`;
}
