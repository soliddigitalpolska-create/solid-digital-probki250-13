const messagesByLanguage = {
  pl: {
    title: 'Raport kontroli cen po imporcie do WooCommerce · Veyrelo',
    example: 'Dane fikcyjne.',
    scope: 'Eksporty porównano po ID produktu, a plan zmian dopasowano po SKU. Wynik obejmuje wiersze i kolumny z odczytanych eksportów.',
    summary: ({ beforeRows, afterRows, plannedRows, matchedPrices, observedPriceChanges }) =>
      `Liczba wierszy przed importem to ${beforeRows}, po imporcie ${afterRows}, a w planie ${plannedRows}. Liczba cen zgodnych z planem to ${matchedPrices}. Liczba zaobserwowanych zmian cen to ${observedPriceChanges}.`,
    checked: 'Sprawdzone kolumny to',
    noColumns: 'Brak sprawdzonych kolumn.',
    emptyComparison: 'Brak wierszy do porównania.',
    emptyPlan: 'Plan zmian cen jest pusty.',
    noIssues: 'W sprawdzonym zakresie nie wykryto odstępstw.',
    differences: 'Różnice i pozycje do wyjaśnienia',
    issueCount: count => `Wykryte odstępstwa (${count}).`,
    headings: ['Produkt', 'Różnica', 'Pole', 'Oczekiwano', 'Odczytano', 'Linie plików'],
    lineLabels: ['Przed', 'Plan', 'Po'],
    blank: 'Puste pole',
    issues: new Map([
      ['MISSING_PRODUCT', 'Brak produktu w eksporcie po imporcie'],
      ['EXTRA_PRODUCT', 'Dodatkowy produkt w eksporcie po imporcie'],
      ['UNKNOWN_PLAN_SKU', 'SKU z planu nie występuje w eksporcie przed importem'],
      ['AMBIGUOUS_PLAN_SKU', 'SKU z planu nie wskazuje jednego produktu'],
      ['SCOPED_PRICE_MISMATCH', 'Cena po imporcie różni się od planu'],
      ['UNPLANNED_PRICE_CHANGE', 'Zmiana ceny poza planem'],
      ['PROTECTED_FIELD_CHANGE', 'Zmiana pola poza ceną regularną'],
      ['INVALID_REGULAR_PRICE', 'Niejednoznaczna cena regularna'],
    ]),
  },
  en: {
    title: 'WooCommerce post-import price check report · Veyrelo',
    example: 'Fictional data.',
    scope: 'The check matched the exports by product ID and the price plan by SKU. The result applies to the rows and columns in the supplied exports.',
    summary: ({ beforeRows, afterRows, plannedRows, matchedPrices, observedPriceChanges }) =>
      `The row counts are ${beforeRows} before import, ${afterRows} after import, and ${plannedRows} in the plan. Prices matching the plan total ${matchedPrices}. Observed price changes total ${observedPriceChanges}.`,
    checked: 'The check covered',
    noColumns: 'No columns were checked.',
    emptyComparison: 'There are no rows to compare.',
    emptyPlan: 'The price update plan contains no rows.',
    noIssues: 'No issues were found within the checked scope.',
    differences: 'Differences and items to review',
    issueCount: count => `Issues found (${count}).`,
    headings: ['Product', 'Issue', 'Field', 'Expected', 'Actual', 'File lines'],
    lineLabels: ['Before', 'Plan', 'After'],
    blank: 'Empty field',
    issues: new Map([
      ['MISSING_PRODUCT', 'Product missing from the export after import'],
      ['EXTRA_PRODUCT', 'Extra product in the export after import'],
      ['UNKNOWN_PLAN_SKU', 'Planned SKU missing from the export before import'],
      ['AMBIGUOUS_PLAN_SKU', 'Planned SKU matches more than one product'],
      ['SCOPED_PRICE_MISMATCH', 'Price after import differs from the plan'],
      ['UNPLANNED_PRICE_CHANGE', 'Unplanned regular price change'],
      ['PROTECTED_FIELD_CHANGE', 'Change to a field other than regular price'],
      ['INVALID_REGULAR_PRICE', 'Invalid or ambiguous regular price'],
    ]),
  },
};

const escapedCharacters = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function escapeText(value) {
  return String(value).replace(/[&<>"']/g, character => escapedCharacters[character]);
}

function textFor(language) {
  return messagesByLanguage[language === 'en' ? 'en' : 'pl'];
}

export function formatImportCheckSummary(result, language) {
  return textFor(language).summary(result);
}

export function formatImportCheckIssue(issue, language) {
  const text = textFor(language);
  const { id, sku, field, expected, actual, beforeLine, planLine, afterLine, code } = issue;
  const display = value => value === '' ? text.blank : String(value ?? '—');
  const product = [id == null ? '' : `ID ${display(id)}`, sku == null ? '' : `SKU ${display(sku)}`]
    .filter(Boolean).join(' · ') || '—';
  const lines = [beforeLine, planLine, afterLine]
    .map((line, index) => line == null ? '' : `${text.lineLabels[index]} ${display(line)}`)
    .filter(Boolean).join(', ') || '—';
  return [product, text.issues.get(code) ?? display(code), display(field), display(expected), display(actual), lines];
}

function renderIssueTable(issues, text, language) {
  const columns = text.headings.map(heading => `<th scope="col">${escapeText(heading)}</th>`).join('');
  const rows = issues.map(issue => {
    const [product, ...fields] = formatImportCheckIssue(issue, language).map(escapeText);
    return `<tr><th scope="row">${product}</th>${fields.map(field => `<td>${field}</td>`).join('')}</tr>`;
  }).join('\n');
  return `<p>${escapeText(text.issueCount(issues.length))}</p>
  <div class="table-wrap" role="region" aria-labelledby="issues" tabindex="0">
    <table>
      <caption id="issues">${escapeText(text.differences)}</caption>
      <thead><tr>${columns}</tr></thead>
      <tbody>
${rows}
      </tbody>
    </table>
  </div>`;
}

export function buildImportCheckHtml(result, language, isExample = false) {
  const locale = language === 'en' ? 'en' : 'pl';
  const text = textFor(locale);
  const { beforeRows, afterRows, plannedRows, checkedFields, issues } = result;
  const emptyComparison = beforeRows === 0 && afterRows === 0 && plannedRows === 0;
  const emptyResult = emptyComparison ? text.emptyComparison : text.noIssues;
  const checked = checkedFields.length
    ? `${escapeText(text.checked)} <strong>${escapeText(checkedFields.join(' · '))}</strong>.`
    : escapeText(text.noColumns);
  return `<!doctype html>
<html lang="${locale}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'none'">
  <title>${escapeText(text.title)}</title>
  <style>
    body { max-width: 66rem; margin: auto; padding: 1.5rem; color: #172528; background: #fff; font: 1rem/1.5 system-ui, sans-serif; }
    h1 { font-size: 1.75rem; line-height: 1.25; }
    .table-wrap { margin-block: 1.5rem; overflow-x: auto; }
    .table-wrap:focus-visible { outline: 3px solid #246749; outline-offset: 3px; }
    table { width: 100%; min-width: 40rem; border-collapse: collapse; }
    caption { padding-bottom: .5rem; text-align: left; font-weight: 700; }
    th, td { padding: .5rem; border: 1px solid #b1bdbb; text-align: left; vertical-align: top; overflow-wrap: anywhere; white-space: break-spaces; }
    thead { background: #edf4f2; }
    @page { margin: 12mm; }
    @media print {
      body { padding: 0; font-size: 10pt; }
      .table-wrap { overflow: visible; }
      table { min-width: 0; table-layout: fixed; }
      th, td { padding: .25rem; }
      thead { display: table-header-group; }
      tr { break-inside: avoid; }
    }
  </style>
</head>
<body>
  <main>
    <h1>${escapeText(text.title)}</h1>
    ${isExample ? `<p><strong>${escapeText(text.example)}</strong></p>` : ''}
    <p>${escapeText(text.scope)}</p>
    <p>${escapeText(formatImportCheckSummary(result, locale))}</p>
    <p>${checked}</p>
    ${plannedRows === 0 && !emptyComparison ? `<p>${escapeText(text.emptyPlan)}</p>` : ''}
    ${issues.length ? renderIssueTable(issues, text, locale) : `<p>${escapeText(emptyResult)}</p>`}
  </main>
</body>
</html>`;
}
