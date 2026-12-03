import { comparePromotions, getPromotionPreview, summarizePromotions } from './logic.js?v=entry-report-1';
import { parsePriceFeed, readPriceFeed } from './feed.js';
import { buildPromotionReport, formatDate, formatPrice, formatPromotion, formatStoreSummary, statuses } from './report.js?v=store-export-1';
import { decodeUTF8, LIMITS } from '../csv/logic.js';
import { compareStorePrices } from './store-prices.js';

const form = document.querySelector('#data-proby');
const formFields = document.querySelector('#pola-proby');
const source = document.querySelector('#zrodlo-proby');
const fileFields = document.querySelector('#pliki-proby');
const regularFile = document.querySelector('#plik-regularny');
const promoFile = document.querySelector('#plik-promocyjny');
const storeFile = document.querySelector('#plik-sklepu');
const date = document.querySelector('#dzien-proby');
const table = document.querySelector('#tabela-proby');
const rows = document.querySelector('#porownanie-xml');
const previewControls = document.querySelector('#filtry-podgladu');
const previewFilter = document.querySelector('#filtr-wynikow');
const previewSearch = document.querySelector('#szukaj-sku');
const previewFeedback = document.querySelector('#status-podgladu');
const feedback = document.querySelector('#status-proby');
const storeFeedback = document.querySelector('#status-sklepu');
const resultTitle = document.querySelector('#nazwa-wyniku');
const report = document.querySelector('#raport-proby');
const htmlReport = document.querySelector('#raport-proby-html');
const downloads = [report, htmlReport];
const contactMail = document.querySelector('#mail-xml');
const contactInfo = document.querySelector('#mail-xml-info');
const contactDetails = document.querySelector('#szkic-xml');
const contactDraft = document.querySelector('#tekst-xml');
const copyDraft = document.querySelector('#kopiuj-xml');
const draftFeedback = document.querySelector('#status-szkicu');
const originalMail = contactMail.getAttribute('href');
const originalDraft = new URL(contactMail.href).searchParams.get('body');
const periodLimit = 6;
let comparisonResults = [];

function readSample(sourceId, kind) {
  return parsePriceFeed(document.getElementById(sourceId).textContent, kind);
}

async function readStoreCsv(file) {
  if (!file) return null;
  if (file.size > LIMITS.bytes) throw new Error('Eksport sklepu przekracza 2 MiB.');
  return decodeUTF8(await file.arrayBuffer());
}

function updateContact(summary = '') {
  contactMail.href = originalMail + encodeURIComponent(summary);
  contactDraft.value = originalDraft + summary;
  contactInfo.hidden = !summary;
  draftFeedback.textContent = '';
}

function resetResult() {
  table.hidden = true;
  for (const link of downloads) {
    link.hidden = true;
    if (link.hasAttribute('href')) URL.revokeObjectURL(link.href);
    link.removeAttribute('href');
  }
  previewControls.hidden = true;
  previewFilter.value = 'all';
  if (previewSearch) previewSearch.value = '';
  previewFeedback.textContent = '';
  comparisonResults = [];
  updateContact();
  feedback.classList.remove('error');
  feedback.textContent = '';
  storeFeedback.textContent = '';
  storeFeedback.hidden = true;
  resultTitle.textContent = 'Wynik porównania';
}

function renderRows(results) {
  const fragment = document.createDocumentFragment();
  for (const result of results) {
    const row = document.createElement('tr');
    const sku = document.createElement('th');
    sku.scope = 'row';
    sku.textContent = result.sku;
    row.append(sku);

    const periods = result.promotions.slice(0, periodLimit).map(formatPromotion);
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
copyDraft.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(contactDraft.value);
    draftFeedback.textContent = 'Szkic skopiowany. Możesz go wkleić do wiadomości.';
  } catch {
    contactDraft.focus();
    contactDraft.select();
    draftFeedback.textContent = 'Szkic zaznaczony. Skopiuj go w swojej przeglądarce.';
  }
});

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
    const storeText = useExample ? document.getElementById('csv-sklep').textContent : await readStoreCsv(storeFile.files[0]);
    const storeReport = storeText === null ? undefined : compareStorePrices(storeText, results);
    resultTitle.textContent = `${useExample ? 'Fikcyjna próbka' : 'Własne pliki'} na ${formatDate(selectedDate)}`;
    const { ready, review, inactive } = summarizePromotions(results);
    const summaryText = `Sprawdzono ${results.length} pozycji. Do akceptacji ${ready}, do wyjaśnienia ${review}, bez aktywnej promocji ${inactive}.`;
    feedback.textContent = summaryText;
    if (storeReport) {
      storeFeedback.textContent = formatStoreSummary(storeReport);
      storeFeedback.hidden = false;
    }
    const content = JSON.stringify({ currency: 'PLN', date: selectedDate, source: source.value, ready, results, storeReport }, null, 2);
    const html = buildPromotionReport(results, selectedDate, source.value, storeReport);
    report.href = URL.createObjectURL(new Blob([content], { type: 'application/json' }));
    htmlReport.href = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
    for (const link of downloads) link.hidden = false;
    comparisonResults = results;
    previewControls.hidden = false;
    renderPreview();
    if (!useExample) {
      const summaryLines = [
        '',
        `Data porównania: ${formatDate(selectedDate)}`,
        `Cennik regularny: ${regular.length} wpisów`,
        `Cennik promocyjny: ${promotions.length} wpisów`,
        summaryText,
      ];
      if (storeReport) summaryLines.push(formatStoreSummary(storeReport));
      updateContact(summaryLines.join('\r\n'));
    }
  } catch (error) {
    feedback.classList.add('error');
    feedback.textContent = error.message;
  } finally {
    formFields.disabled = false;
  }
});

updateContact();
contactDetails.hidden = false;
form.hidden = false;
