const prompts = {
  pl: {
    greeting: 'Dzień dobry, proszę o wycenę diagnozy cenników przed importem do sklepu.',
    platform: 'Platforma sklepu:',
    problem: 'Co chcę sprawdzić:',
    deadline: 'Termin:',
    count: 'Liczba pozycji w katalogu:',
    summary: 'Podsumowanie z lokalnego porównania Veyrelo',
    shop: 'Eksport sklepu',
    supplier: 'Cennik dostawcy',
    rows: 'wierszy',
    changes: 'Ceny do zmiany',
    exceptions: 'Pozycje do wyjaśnienia',
    next: 'Proszę o informację, jak przygotować próbkę do wyceny.',
  },
  en: {
    greeting: 'Hello, I would like a quote for reviewing two price lists before importing them into my store.',
    platform: 'Store platform:',
    problem: 'What I need checked:',
    deadline: 'Deadline:',
    count: 'Products in the catalog:',
    summary: 'Summary from the local Veyrelo comparison',
    shop: 'Store export',
    supplier: 'Supplier price list',
    rows: 'rows',
    changes: 'Prices to update',
    exceptions: 'Items needing review',
    next: 'Please let me know how to prepare a sample for the quote.',
  },
};

export function createInquiry(result, language) {
  const { greeting, platform, problem, deadline, count, summary,
    shop, supplier, rows, changes, exceptions, next } = language === 'en' ? prompts.en : prompts.pl;
  const lines = [greeting, '', platform, problem, deadline];

  if (result) {
    lines.push(
      '',
      summary,
      `${shop}: ${result.shopRecords} ${rows}`,
      `${supplier}: ${result.supplierRecords} ${rows}`,
      `${changes}: ${result.changes.length}`,
      `${exceptions}: ${result.exceptions.length}`,
    );
  } else {
    lines.push(count);
  }
  lines.push('', next);
  return lines.join('\n');
}
