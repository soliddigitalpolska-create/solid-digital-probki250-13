export function buildAuditInquiry({ records, issues, affectedRecords, wooVariants }) {
  const lines = [
    'Dzień dobry, proszę o wycenę audytu CSV przed importem do sklepu.',
    '',
    'Platforma sklepu i format pliku:',
    'Co chcę sprawdzić:',
    'Oczekiwany termin:',
    '',
    `Rekordy: ${records}. Zgłoszenia: ${issues.length}. Rekordy do sprawdzenia: ${affectedRecords}.`,
  ];
  if (wooVariants) {
    lines.push(`Sprawdzone powiązania wariantów WooCommerce: ${wooVariants.variants}. Zgłoszenia powiązań: ${wooVariants.issues}.`);
  }
  lines.push('', 'Proszę o informację, jak przygotować próbkę.');
  return lines.join('\r\n');
}
