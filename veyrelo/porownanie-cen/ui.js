import { decodeUTF8, LIMITS } from '../csv/logic.js';
import { comparePrices, createExample } from './logic.js';
import { createInquiry } from './inquiry.js';

const exampleButton = document.querySelector('#example');
const form = document.querySelector('#file-form');
const fileControls = document.querySelector('#file-controls');
const shopFile = document.querySelector('#shop-file');
const supplierFile = document.querySelector('#supplier-file');
const progress = document.querySelector('#progress');
const resultPanel = document.querySelector('#result');
const heading = document.querySelector('#result-title');
const summary = document.querySelector('#summary');
const changePreview = document.querySelector('#change-preview');
const exceptionPreview = document.querySelector('#exception-preview');
const changeRows = document.querySelector('#changes');
const exceptionRows = document.querySelector('#exceptions');
const report = document.querySelector('#report');
const inquiry = document.querySelector('#inquiry-draft');
const inquiryCopy = document.querySelector('#inquiry-copy');
const inquiryStatus = document.querySelector('#inquiry-status');
const previewLimit = 20;
const number = new Intl.NumberFormat('pl-PL');
let reportUrl;

function resetResult() {
  resultPanel.hidden = true;
  progress.classList.remove('error');
  progress.textContent = '';
  if (reportUrl) URL.revokeObjectURL(reportUrl);
  reportUrl = undefined;
  report.removeAttribute('href');
  inquiry.value = '';
  inquiryStatus.textContent = '';
}

function fillRows(body, rows) {
  const fragment = document.createDocumentFragment();
  for (const [sku, ...values] of rows) {
    const row = document.createElement('tr');
    const rowHeader = document.createElement('th');
    rowHeader.scope = 'row';
    rowHeader.textContent = sku || '—';
    row.append(rowHeader);
    for (const value of values) {
      const cell = document.createElement('td');
      cell.textContent = value;
      row.append(cell);
    }
    fragment.append(row);
  }
  body.replaceChildren(fragment);
}

function previewLines(lines) {
  if (!lines.length) return '—';
  const firstLines = lines.slice(0, 6).join(', ');
  return lines.length > 6 ? `${firstLines}…` : firstLines;
}

function showResult(result, label, example) {
  const { changes, exceptions, unchanged, shopRecords, supplierRecords } = result;
  heading.textContent = label;
  summary.textContent = `Eksport sklepu: ${number.format(shopRecords)}. Cennik dostawcy: ${number.format(supplierRecords)}. Do zmiany: ${number.format(changes.length)}. Bez zmiany: ${number.format(unchanged)}. Do wyjaśnienia: ${number.format(exceptions.length)}.`;
  if (changes.length > previewLimit || exceptions.length > previewLimit) {
    summary.textContent += ` Podgląd pokazuje do ${previewLimit} pozycji z każdej listy. Raport JSON zawiera pełny wynik.`;
  }
  changePreview.hidden = !changes.length;
  exceptionPreview.hidden = !exceptions.length;
  fillRows(changeRows, changes.slice(0, previewLimit).map(({ sku, oldPrice, newPrice }) =>
    [sku, `${oldPrice.replace('.', ',')} zł`, `${newPrice.replace('.', ',')} zł`]));
  fillRows(exceptionRows, exceptions.slice(0, previewLimit)
    .map(({ sku, reason, shopLines, supplierLines }) =>
      [sku.length > 100 ? `${sku.slice(0, 100)}…` : sku, reason,
        previewLines(shopLines), previewLines(supplierLines)]));
  reportUrl = URL.createObjectURL(new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' }));
  report.href = reportUrl;
  inquiry.value = createInquiry(example ? undefined : result);
  resultPanel.hidden = false;
  heading.focus();
}

async function readFile(file, label) {
  if (!file) throw new Error(`Wybierz plik. ${label}.`);
  if (file.size > LIMITS.bytes) throw new Error(`${label}: plik przekracza 2 MiB.`);
  try {
    return decodeUTF8(await file.arrayBuffer());
  } catch (error) {
    throw new Error(`${label}: ${error.message}`, { cause: error });
  }
}

async function runComparison(readInputs, label, example = false) {
  resetResult();
  fileControls.disabled = true;
  exampleButton.disabled = true;
  progress.textContent = 'Porównuję ceny…';
  try {
    const { shop, supplier } = await readInputs();
    showResult(comparePrices(shop, supplier), label, example);
    progress.textContent = 'Porównanie gotowe.';
  } catch (error) {
    progress.classList.add('error');
    progress.textContent = error.message;
  } finally {
    fileControls.disabled = false;
    exampleButton.disabled = false;
  }
}

exampleButton.addEventListener('click', () => {
  form.reset();
  void runComparison(createExample, 'Wynik fikcyjnego przykładu', true);
});

inquiry.addEventListener('input', () => {
  inquiryStatus.textContent = '';
});

inquiryCopy.addEventListener('click', async () => {
  const draft = inquiry.value.trim();
  if (!draft) return;
  try {
    await navigator.clipboard.writeText(draft);
    if (inquiry.value.trim() === draft) inquiryStatus.textContent = 'Skopiowano zapytanie.';
  } catch {
    if (inquiry.value.trim() !== draft) return;
    inquiry.focus();
    inquiry.select();
    inquiryStatus.textContent = 'Tekst zaznaczono. Użyj polecenia Kopiuj.';
  }
});

form.addEventListener('change', resetResult);
form.addEventListener('submit', event => {
  event.preventDefault();
  void runComparison(async () => ({
    shop: await readFile(shopFile.files[0], 'Eksport sklepu'),
    supplier: await readFile(supplierFile.files[0], 'Cennik dostawcy'),
  }), 'Wynik porównania plików');
});

fileControls.disabled = false;
exampleButton.disabled = false;
