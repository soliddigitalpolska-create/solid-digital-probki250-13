import { decodeUTF8, LIMITS } from '../csv/logic.js';
import { createImportCheckExample, verifyImport } from './logic.js?v=import-check-en-1';

const form = document.querySelector('#file-form');
const fileControls = document.querySelector('#file-controls');
const beforeFile = document.querySelector('#before-file');
const planFile = document.querySelector('#plan-file');
const afterFile = document.querySelector('#after-file');
const exampleOk = document.querySelector('#example-ok');
const exampleDrift = document.querySelector('#example-drift');
const progress = document.querySelector('#progress');
const resultPanel = document.querySelector('#result');
const heading = document.querySelector('#result-title');
const verdict = document.querySelector('#verdict');
const summary = document.querySelector('#summary');
const checkedFields = document.querySelector('#checked-fields');
const issuePreview = document.querySelector('#issue-preview');
const previewLimitNote = document.querySelector('#preview-limit');
const issueRows = document.querySelector('#issues');
const report = document.querySelector('#report');

const previewLimit = 20;
const cellLimit = 120;
const language = document.documentElement.lang === 'en' ? 'en' : 'pl';
const messages = language === 'en' ? {
  before: 'Export before import',
  plan: 'Price update plan',
  after: 'Export after import',
  lineLabels: ['Before', 'Plan', 'After'],
  blank: 'Empty field',
  previewLimit: count => `The preview shows the first ${count} issues. Download the JSON report for the full list.`,
  differences: count => `Issues found (${count}).`,
  noDifferences: 'The result matches the plan within the checked scope.',
  summary: ({ beforeRows, afterRows, plannedRows, matchedPrices, observedPriceChanges }) =>
    `The row counts are ${beforeRows} before import, ${afterRows} after import, and ${plannedRows} in the plan. Prices matching the plan total ${matchedPrices}. Observed price changes total ${observedPriceChanges}.`,
  download: 'veyrelo-import-check.json',
  sampleDownload: 'veyrelo-import-check-example.json',
  missingFile: label => `Choose the file for “${label}”.`,
  oversizedFile: label => `The file for “${label}” exceeds the 2 MiB limit.`,
  unreadableFile: label => `Could not read the file for “${label}”. Choose a valid UTF-8 CSV.`,
  loading: 'Checking files…',
  finished: 'Check complete.',
  userResult: 'Check results for your files',
  cleanExample: 'Fictional example matching the plan',
  driftExample: 'Fictional example with issues',
} : {
  before: 'Eksport przed importem',
  plan: 'Plan aktualizacji cen',
  after: 'Eksport po imporcie',
  lineLabels: ['Przed', 'Plan', 'Po'],
  blank: 'Puste pole',
  previewLimit: count => `Podgląd obejmuje pierwsze ${count} pozycji. Pełna lista jest w raporcie JSON.`,
  differences: count => `Wykryte odstępstwa (${count}).`,
  noDifferences: 'Zgodność w sprawdzonym zakresie.',
  summary: ({ beforeRows, afterRows, plannedRows, matchedPrices, observedPriceChanges }) =>
    `Liczba wierszy przed importem to ${beforeRows}, po imporcie ${afterRows}, a w planie ${plannedRows}. Liczba cen zgodnych z planem to ${matchedPrices}. Liczba zaobserwowanych zmian cen to ${observedPriceChanges}.`,
  download: 'veyrelo-kontrola-importu.json',
  sampleDownload: 'veyrelo-kontrola-importu-przyklad.json',
  missingFile: label => `Dodaj plik „${label}”.`,
  oversizedFile: label => `Plik „${label}” przekracza limit 2 MiB.`,
  unreadableFile: (label, error) => `Plik „${label}”. ${error.message}`,
  loading: 'Sprawdzam pliki…',
  finished: 'Kontrola zakończona.',
  userResult: 'Wynik kontroli własnych plików',
  cleanExample: 'Fikcyjny przykład zgodny z planem',
  driftExample: 'Fikcyjny przykład z różnicami',
};
const issueLabels = new Map(language === 'en' ? [
  ['MISSING_PRODUCT', 'Product missing from the export after import'],
  ['EXTRA_PRODUCT', 'Extra product in the export after import'],
  ['UNKNOWN_PLAN_SKU', 'Planned SKU missing from the export before import'],
  ['AMBIGUOUS_PLAN_SKU', 'Planned SKU matches more than one product'],
  ['SCOPED_PRICE_MISMATCH', 'Price after import differs from the plan'],
  ['UNPLANNED_PRICE_CHANGE', 'Unplanned regular price change'],
  ['PROTECTED_FIELD_CHANGE', 'Change to a field other than regular price'],
  ['INVALID_REGULAR_PRICE', 'Invalid or ambiguous regular price'],
] : [
  ['MISSING_PRODUCT', 'Brak produktu w eksporcie po imporcie'],
  ['EXTRA_PRODUCT', 'Dodatkowy produkt w eksporcie po imporcie'],
  ['UNKNOWN_PLAN_SKU', 'SKU z planu nie występuje w eksporcie przed importem'],
  ['AMBIGUOUS_PLAN_SKU', 'SKU z planu nie wskazuje jednego produktu'],
  ['SCOPED_PRICE_MISMATCH', 'Cena po imporcie różni się od planu'],
  ['UNPLANNED_PRICE_CHANGE', 'Zmiana ceny poza planem'],
  ['PROTECTED_FIELD_CHANGE', 'Zmiana pola poza ceną regularną'],
  ['INVALID_REGULAR_PRICE', 'Niejednoznaczna cena regularna'],
]);
let reportUrl;

function setBusy(busy) {
  fileControls.disabled = busy;
  exampleOk.disabled = busy;
  exampleDrift.disabled = busy;
}

function clearResult() {
  resultPanel.hidden = true;
  issueRows.replaceChildren();
  progress.classList.remove('error');
  progress.textContent = '';
  if (reportUrl) URL.revokeObjectURL(reportUrl);
  reportUrl = undefined;
  report.removeAttribute('href');
}

function displayValue(value) {
  if (value === '') return messages.blank;
  if (value == null) return '—';
  const text = String(value);
  return text.length > cellLimit ? `${text.slice(0, cellLimit)}…` : text;
}

function renderIssues(issues) {
  issuePreview.hidden = issues.length === 0;
  previewLimitNote.hidden = issues.length <= previewLimit;
  previewLimitNote.textContent = messages.previewLimit(previewLimit);
  const fragment = document.createDocumentFragment();
  for (const { id, sku, field, expected, actual, beforeLine, planLine, afterLine, code } of issues.slice(0, previewLimit)) {
    const row = document.createElement('tr');
    const product = document.createElement('th');
    product.scope = 'row';
    product.textContent = [id == null ? '' : `ID ${displayValue(id)}`, sku == null ? '' : `SKU ${displayValue(sku)}`]
      .filter(Boolean).join(' · ') || '—';
    row.append(product);
    const lines = [beforeLine, planLine, afterLine]
      .map((line, index) => line == null ? '' : `${messages.lineLabels[index]} ${displayValue(line)}`)
      .filter(Boolean).join(', ');
    for (const value of [issueLabels.get(code) ?? displayValue(code), displayValue(field), displayValue(expected), displayValue(actual), lines || '—']) {
      const cell = document.createElement('td');
      cell.textContent = value;
      row.append(cell);
    }
    fragment.append(row);
  }
  issueRows.replaceChildren(fragment);
}

function showResult(result, label, example) {
  const { issues } = result;
  heading.textContent = label;
  verdict.textContent = issues.length ? messages.differences(issues.length) : messages.noDifferences;
  summary.textContent = messages.summary(result);
  checkedFields.textContent = result.checkedFields.join(' · ');
  renderIssues(issues);
  reportUrl = URL.createObjectURL(new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' }));
  report.href = reportUrl;
  report.download = example ? messages.sampleDownload : messages.download;
  resultPanel.hidden = false;
  heading.focus();
}

async function readFile(file, label) {
  if (!file) throw new Error(messages.missingFile(label));
  if (file.size > LIMITS.bytes) throw new Error(messages.oversizedFile(label));
  try {
    return decodeUTF8(await file.arrayBuffer());
  } catch (error) {
    throw new Error(messages.unreadableFile(label, error), { cause: error });
  }
}

async function runCheck(readInputs, label, example = false) {
  clearResult();
  setBusy(true);
  progress.textContent = messages.loading;
  try {
    const { before, plan, after } = await readInputs();
    showResult(verifyImport(before, plan, after, language), label, example);
    progress.textContent = messages.finished;
  } catch (error) {
    progress.classList.add('error');
    progress.textContent = error.message;
  } finally {
    setBusy(false);
  }
}

form.addEventListener('change', clearResult);
form.addEventListener('submit', event => {
  event.preventDefault();
  void runCheck(async () => {
    const [before, plan, after] = await Promise.all([
      readFile(beforeFile.files[0], messages.before),
      readFile(planFile.files[0], messages.plan),
      readFile(afterFile.files[0], messages.after),
    ]);
    return { before, plan, after };
  }, messages.userResult);
});

exampleOk.addEventListener('click', () => {
  void runCheck(createImportCheckExample, messages.cleanExample, true);
});
exampleDrift.addEventListener('click', () => {
  void runCheck(() => createImportCheckExample({ drift: true }), messages.driftExample, true);
});

setBusy(false);
