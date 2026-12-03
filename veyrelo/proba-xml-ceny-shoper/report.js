import { summarizePromotions } from './logic.js?v=entry-report-1';

export const statuses = {
  ready: 'Do akceptacji',
  expired: 'Promocja po terminie',
  future: 'Promocja jeszcze nie obowiązuje',
  duplicate: 'Powtórzony wpis promocji',
  conflict: 'Konflikt aktywnych cen promocyjnych',
  overlap: 'Nakładające się okresy promocji',
  'missing-regular': 'Brak prawidłowej ceny regularnej',
  'duplicate-regular': 'Powtórzony SKU w cenach regularnych',
  'invalid-promotion': 'Nieprawidłowa cena lub okres promocji',
  'promotion-not-lower': 'Cena promocyjna jest równa cenie regularnej lub wyższa',
  'no-promotion': 'Brak promocji w pliku',
};

const storeStatuses = {
  same: 'Spójna cena bazowa',
  different: 'Różnica ceny bazowej',
  'missing-store': 'Brak kodu w eksporcie sklepu',
  'duplicate-store': 'Powtórzony kod w eksporcie sklepu',
  'unknown-currency': 'Waluta sklepu inna niż PLN lub nieznana',
  'invalid-store-price': 'Nieprawidłowa cena w eksporcie sklepu',
  'missing-regular': 'Brak jednej prawidłowej ceny regularnej w XML',
};

export function formatPrice(value) {
  return value ? value.replace('.', ',') + ' zł' : '—';
}

export function formatDate(value) {
  return value ? value.split('-').reverse().join('.') : '—';
}

export function formatPromotion({ amount, from, until }) {
  return `${formatPrice(amount)} · ${formatDate(from)}–${formatDate(until)}`;
}

const escaped = { '&': '&amp;', '<': '&lt;', '>': '&gt;' };
const escapeText = value => String(value).replace(/[&<>]/g, character => escaped[character]);

function list(items) {
  return items.length ? `<ul>${items.map(item => `<li>${escapeText(item)}</li>`).join('')}</ul>` : '—';
}

export function formatStoreSummary({ results, summary }) {
  const { same, different, outsideScope } = summary;
  const review = results.length - same - different;
  return `Ceny bazowe w CSV sklepu. Zgodne ${same}, różne ${different}, do wyjaśnienia ${review}. Kody tylko w eksporcie sklepu ${outsideScope}.`;
}

function buildStoreSection(report) {
  const body = report.results.map(({ sku, supplierPrice, storePrice, storeLines, status }) =>
    `<tr><th scope="row">${escapeText(sku)}</th><td>${escapeText(formatPrice(supplierPrice))}</td><td>${escapeText(formatPrice(storePrice))}</td><td>${escapeText(storeLines.join(', ') || '—')}</td><td>${escapeText(storeStatuses[status])}</td></tr>`).join('\n');
  return `<section aria-labelledby="porownanie-csv">
    <h2 id="porownanie-csv">Ceny bazowe w eksporcie sklepu</h2>
    <p>${escapeText(formatStoreSummary(report))}</p>
    <p>Porównanie po kodzie produktu zakłada tę samą podstawę VAT w CSV i w XML.</p>
    <div class="table-wrap" role="region" aria-label="Wszystkie pozycje porównania cen bazowych" tabindex="0">
      <table><thead><tr><th scope="col">SKU</th><th scope="col">Cena w XML</th><th scope="col">Cena w CSV</th><th scope="col">Linie CSV</th><th scope="col">Decyzja</th></tr></thead><tbody>
${body}
      </tbody></table>
    </div>
  </section>`;
}

export function buildPromotionReport(rows, date, source, storeReport) {
  const { ready, review, inactive } = summarizePromotions(rows);
  const title = source === 'example' ? 'Fikcyjna próbka' : 'Własne pliki XML';
  const body = rows.map(({ sku, status, regularEntries, promotionEntries, promotions }) => {
    const regular = regularEntries.map(({ amount, entry }) => `${formatPrice(amount)} · wpis ${entry}`);
    const promo = promotions.map((promotion, i) => `${formatPromotion(promotion)} · wpis ${promotionEntries[i]}`);
    return `<tr><th scope="row">${escapeText(sku)}</th><td>${list(regular)}</td><td>${list(promo)}</td><td>${escapeText(statuses[status])}</td></tr>`;
  }).join('\n');

  return `<!doctype html>
<html lang="pl">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>Porównanie cen XML · Veyrelo</title>
<style>
  body { max-width: 70rem; margin: auto; padding: 1.5rem; color: #172528; font: 1rem/1.5 system-ui, sans-serif; }
  .table-wrap { overflow-x: auto; }
  table { border-collapse: collapse; width: 100%; min-width: 36rem; }
  th, td { padding: .5rem; border: 1px solid #b1bdbb; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
  thead { background: #edf4f2; }
  td ul { margin: 0; padding-left: 1.25rem; }
  @media print { body { padding: 0; } .table-wrap { overflow: visible; } tr { break-inside: avoid; } }
</style>
<main>
  <h1>Porównanie cenników XML</h1>
  <p>${title}. Dzień porównania ${escapeText(formatDate(date))}. Kwoty w PLN.</p>
  <p>Wszystkie pozycje ${rows.length}, do akceptacji ${ready}, do wyjaśnienia ${review}, bez aktywnej promocji ${inactive}.</p>
  <p>Numery wpisów oznaczają kolejność w danym pliku XML. Z tego raportu można odczytać decyzje przed uzgodnieniem osobnego importu do sklepu.</p>
  <div class="table-wrap" role="region" aria-label="Wszystkie pozycje porównania" tabindex="0">
    <table><thead><tr><th scope="col">SKU</th><th scope="col">Wpisy cen regularnych</th><th scope="col">Wpisy promocji i daty</th><th scope="col">Decyzja</th></tr></thead><tbody>
${body}
    </tbody></table>
  </div>
  ${storeReport ? buildStoreSection(storeReport) : ''}
</main>
</html>`;
}
