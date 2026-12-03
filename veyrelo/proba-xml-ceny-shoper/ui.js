import { comparePromotions, getPromotionPreview, summarizePromotions } from './logic.js?v=status-summary-1';
import { parsePriceFeed, readPriceFeed } from './feed.js';

const form = document.querySelector('#data-proby');
const formFields = document.querySelector('#pola-proby');
const source = document.querySelector('#zrodlo-proby');
const fileFields = document.querySelector('#pliki-proby');
const regularFile = document.querySelector('#plik-regularny');
const promoFile = document.querySelector('#plik-promocyjny');
const date = document.querySelector('#dzien-proby');
const table = document.querySelector('#tabela-proby');
const rows = document.querySelector('#porownanie-xml');
const previewControls = document.querySelector('#filtry-podgladu');
const previewFilter = document.querySelector('#filtr-wynikow');
const previewSearch = document.querySelector('#szukaj-sku');
const previewFeedback = document.querySelector('#status-podgladu');
const feedback = document.querySelector('#status-proby');
const resultTitle = document.querySelector('#nazwa-wyniku');
const report = document.querySelector('#raport-proby');
const contactMail = document.querySelector('#mail-xml');
const contactInfo = document.querySelector('#mail-xml-info');
const originalMail = contactMail.getAttribute('href');
const periodLimit = 6;
let reportUrl;
let comparisonResults = [];
const statuses = {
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

function readSample(sourceId, kind) {
  return parsePriceFeed(document.getElementById(sourceId).textContent, kind);
}

function resetResult() {
  table.hidden = true;
  report.hidden = true;
  previewControls.hidden = true;
  previewFilter.value = 'all';
  if (previewSearch) previewSearch.value = '';
  previewFeedback.textContent = '';
  comparisonResults = [];
  if (reportUrl) URL.revokeObjectURL(reportUrl);
  reportUrl = undefined;
  report.removeAttribute('href');
  contactMail.href = originalMail;
  contactInfo.hidden = true;
  feedback.classList.remove('error');
  feedback.textContent = '';
  resultTitle.textContent = 'Wynik porównania';
}

function formatPrice(value) {
  return value ? value.replace('.', ',') + ' zł' : '—';
}

function formatDate(value) {
  return value ? value.split('-').reverse().join('.') : '—';
}

function renderRows(results) {
  const fragment = document.createDocumentFragment();
  for (const result of results) {
    const row = document.createElement('tr');
    const sku = document.createElement('th');
    sku.scope = 'row';
    sku.textContent = result.sku;
    row.append(sku);

    const periods = result.promotions.slice(0, periodLimit).map(({ amount, from, until }) =>
      `${formatPrice(amount)} · ${formatDate(from)}–${formatDate(until)}`);
    if (result.promotions.length > periodLimit) {
      periods.push(`+${result.promotions.length - periodLimit} w raporcie`);
    }
    for (const value of [
      formatPrice(result.regularPrice),
      periods.join(' / ') || '—',
      statuses[result.status],
    ]) {
      const cell = document.createElement('td');
      cell.textContent = value;
      row.append(cell);
    }
    fragment.append(row);
  }
  rows.replaceChildren(fragment);
}

function renderPreview() {
  const { rows: visibleRows, count } = getPromotionPreview(comparisonResults, previewFilter.value, previewSearch?.value);
  renderRows(visibleRows);
  table.hidden = visibleRows.length === 0;
  previewFeedback.textContent = count
    ? `Pokazano ${visibleRows.length} z ${count} pozycji w wybranym widoku.`
    : 'Brak pozycji w wybranym widoku.';
}

previewFilter.addEventListener('change', renderPreview);
previewSearch?.addEventListener('input', renderPreview);

form.addEventListener('change', event => {
  resetResult();
  if (event.target === source) {
    const useExample = source.value === 'example';
    fileFields.hidden = useExample;
    fileFields.disabled = useExample;
    date.value = useExample ? date.defaultValue : new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Warsaw' });
  }
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  resetResult();
  formFields.disabled = true;
  feedback.textContent = 'Porównuję cenniki…';
  try {
    const useExample = source.value === 'example';
    const selectedDate = date.value;
    const regular = useExample ? readSample('xml-regularny', 'regular')
      : await readPriceFeed(regularFile.files[0], 'regular');
    const promotions = useExample ? readSample('xml-promocyjny', 'promo')
      : await readPriceFeed(promoFile.files[0], 'promo');
    const results = comparePromotions(regular, promotions, selectedDate);
    resultTitle.textContent = `${useExample ? 'Fikcyjna próbka' : 'Własne pliki'} na ${formatDate(selectedDate)}`;
    const { ready, review, inactive } = summarizePromotions(results);
    const summaryText = `Sprawdzono ${results.length} pozycji. Do akceptacji ${ready}, do wyjaśnienia ${review}, bez aktywnej promocji ${inactive}.`;
    feedback.textContent = summaryText;
    const content = JSON.stringify({ currency: 'PLN', date: selectedDate, source: source.value, ready, results }, null, 2);
    reportUrl = URL.createObjectURL(new Blob([content], { type: 'application/json' }));
    report.href = reportUrl;
    report.hidden = false;
    comparisonResults = results;
    previewControls.hidden = false;
    renderPreview();
    if (!useExample) {
      const summary = [
        '',
        `Data porównania: ${formatDate(selectedDate)}`,
        `Cennik regularny: ${regular.length} wpisów`,
        `Cennik promocyjny: ${promotions.length} wpisów`,
        summaryText,
      ].join('\r\n');
      contactMail.href = originalMail + encodeURIComponent(summary);
      contactInfo.hidden = false;
    }
  } catch (error) {
    feedback.classList.add('error');
    feedback.textContent = error.message;
  } finally {
    formFields.disabled = false;
  }
});

form.hidden = false;
