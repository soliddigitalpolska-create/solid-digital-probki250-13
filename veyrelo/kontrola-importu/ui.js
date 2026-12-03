import { decodeUTF8, LIMITS } from '../csv/logic.js';
import { createImportCheckExample, verifyImport } from './logic.js?v=price-precision-1';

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
const issueLabels = new Map([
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
  if (value === '') return 'Puste pole';
  if (value == null) return '—';
  const text = String(value);
  return text.length > cellLimit ? `${text.slice(0, cellLimit)}…` : text;
}

function renderIssues(issues) {
  issuePreview.hidden = issues.length === 0;
  previewLimitNote.hidden = issues.length <= previewLimit;
  previewLimitNote.textContent = `Podgląd obejmuje pierwsze ${previewLimit} pozycji. Pełna lista jest w raporcie JSON.`;
  const fragment = document.createDocumentFragment();
  for (const { id, sku, field, expected, actual, beforeLine, planLine, afterLine, code } of issues.slice(0, previewLimit)) {
    const row = document.createElement('tr');
    const product = document.createElement('th');
    product.scope = 'row';
    product.textContent = [id == null ? '' : `ID ${displayValue(id)}`, sku == null ? '' : `SKU ${displayValue(sku)}`]
      .filter(Boolean).join(' · ') || '—';
    row.append(product);
    const lines = [['Przed', beforeLine], ['Plan', planLine], ['Po', afterLine]]
      .filter(([, line]) => line != null).map(([label, line]) => `${label} ${displayValue(line)}`).join(', ');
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
  const { beforeRows, afterRows, plannedRows, matchedPrices, observedPriceChanges, issues } = result;
  heading.textContent = label;
  verdict.textContent = issues.length ? `Wykryte odstępstwa (${issues.length}).` : 'Zgodność w sprawdzonym zakresie.';
  summary.textContent = `Liczba wierszy przed importem to ${beforeRows}, po imporcie ${afterRows}, a w planie ${plannedRows}. Liczba cen zgodnych z planem to ${matchedPrices}. Liczba zaobserwowanych zmian cen to ${observedPriceChanges}.`;
  checkedFields.textContent = result.checkedFields.join(' · ');
  renderIssues(issues);
  reportUrl = URL.createObjectURL(new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' }));
  report.href = reportUrl;
  report.download = example ? 'veyrelo-kontrola-importu-przyklad.json' : 'veyrelo-kontrola-importu.json';
  resultPanel.hidden = false;
  heading.focus();
}

async function readFile(file, label) {
  if (!file) throw new Error(`Dodaj plik „${label}”.`);
  if (file.size > LIMITS.bytes) throw new Error(`Plik „${label}” przekracza limit 2 MiB.`);
  try {
    return decodeUTF8(await file.arrayBuffer());
  } catch (error) {
    throw new Error(`Plik „${label}”. ${error.message}`, { cause: error });
  }
}

async function runCheck(readInputs, label, example = false) {
  clearResult();
  setBusy(true);
  progress.textContent = 'Sprawdzam pliki…';
  try {
    const { before, plan, after } = await readInputs();
    showResult(verifyImport(before, plan, after), label, example);
    progress.textContent = 'Kontrola zakończona.';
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
      readFile(beforeFile.files[0], 'Eksport przed importem'),
      readFile(planFile.files[0], 'Plan aktualizacji cen'),
      readFile(afterFile.files[0], 'Eksport po imporcie'),
    ]);
    return { before, plan, after };
  }, 'Wynik kontroli własnych plików');
});

exampleOk.addEventListener('click', () => {
  void runCheck(createImportCheckExample, 'Fikcyjny przykład zgodny z planem', true);
});
exampleDrift.addEventListener('click', () => {
  void runCheck(() => createImportCheckExample({ drift: true }), 'Fikcyjny przykład z różnicami', true);
});

setBusy(false);
