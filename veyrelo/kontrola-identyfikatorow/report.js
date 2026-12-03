const labels = {
  existing: 'Istniejący produkt',
  'new-candidate': 'Kandydat do dodania',
  'invalid-identity': 'Nieprawidłowy lub brakujący kod',
  'incoming-duplicate': 'Powtórzony kod w arkuszu',
  'catalog-conflict': 'Konflikt z katalogiem',
};

const escaped = { '&': '&amp;', '<': '&lt;', '>': '&gt;' };
const escapeText = value => String(value).replace(/[&<>]/g, character => escaped[character]);

function formatCatalogLines({ existingLines, existingLinesTruncated }) {
  const lines = existingLines.join(', ');
  return existingLinesTruncated ? `${lines}, dalsze…` : lines || '—';
}

export function formatSummary({ existingRows, incomingRows, summary }) {
  return `Katalog ${existingRows} wierszy. Arkusz ${incomingRows} wierszy. Istniejące ${summary.existing}, kandydaci do dodania ${summary.newCandidates}, do wyjaśnienia ${summary.review}.`;
}

export function formatRow(row) {
  return [row.sku || '—', row.ean || '—', labels[row.status], row.incomingLine, formatCatalogLines(row)];
}

export function buildCatalogReport(result, isExample) {
  const rows = result.results.map(row => {
    const [sku, ...fields] = formatRow(row);
    const cells = fields.map(field => `<td>${escapeText(field)}</td>`).join('');
    return `<tr><th scope="row">${escapeText(sku)}</th>${cells}</tr>`;
  }).join('\n');

  return `<!doctype html>
<html lang="pl">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>Kontrola SKU i EAN · Veyrelo</title>
<style>
  body { max-width: 70rem; margin: auto; padding: 1.5rem; color: #172528; font: 1rem/1.5 system-ui, sans-serif; }
  .table-wrap { overflow-x: auto; }
  table { width: 100%; min-width: 32rem; border-collapse: collapse; }
  th, td { padding: .5rem; border: 1px solid #b1bdbb; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
  thead { background: #edf4f2; }
  @media print { body { padding: 0; } .table-wrap { overflow: visible; } tr { break-inside: avoid; } }
</style>
<main>
  <h1>Kontrola SKU i EAN</h1>
  <p>${isExample ? 'Fikcyjna próbka' : 'Porównanie własnych plików'}. ${escapeText(formatSummary(result))}</p>
  <p>Przy wielu dopasowaniach w katalogu podano do 20 pierwszych linii. Kandydat do dodania wymaga potwierdzenia przypisania kodów przed importem.</p>
  <div class="table-wrap" role="region" aria-label="Wszystkie wiersze z arkusza" tabindex="0">
    <table><thead><tr><th scope="col">SKU</th><th scope="col">EAN</th><th scope="col">Decyzja</th><th scope="col">Linia arkusza</th><th scope="col">Linie katalogu</th></tr></thead><tbody>
${rows}
    </tbody></table>
  </div>
</main>
</html>`;
}
