export function createInquiry(result) {
  const lines = [
    'Dzień dobry, proszę o wycenę diagnozy cenników przed importem do sklepu.',
    '',
    'Platforma sklepu:',
    'Co chcę sprawdzić:',
    'Termin:',
  ];

  if (result) {
    lines.push(
      '',
      'Podsumowanie z lokalnego porównania Veyrelo',
      `Eksport sklepu: ${result.shopRecords} wierszy`,
      `Cennik dostawcy: ${result.supplierRecords} wierszy`,
      `Ceny do zmiany: ${result.changes.length}`,
      `Pozycje do wyjaśnienia: ${result.exceptions.length}`,
    );
  } else {
    lines.push('Liczba pozycji w katalogu:');
  }
  lines.push('', 'Proszę o informację, jak przygotować próbkę do wyceny.');
  return lines.join('\n');
}
