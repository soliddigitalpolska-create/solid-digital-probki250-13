import { decodeUTF8, LIMITS } from '../csv/logic.js';
import { checkCatalogIdentities } from './logic.js';

const fields = document.querySelector('#pliki');
const form = document.querySelector('#formularz');
const catalog = document.querySelector('#katalog');
const intake = document.querySelector('#nowe');
const example = document.querySelector('#proba');
const status = document.querySelector('#status');
const resultPanel = document.querySelector('#wynik');
const title = document.querySelector('#nazwa-wyniku');
const summary = document.querySelector('#podsumowanie');
const previewNote = document.querySelector('#limit-tabeli');
const rows = document.querySelector('#pozycje');
const report = document.querySelector('#raport');
const samples = [document.querySelector('#proba-katalog'), document.querySelector('#proba-arkusz')];

const sampleFiles = [
  'SKU;EAN\n000801;9521101530018\nBOARD/OAK;9521101530025\nBASE-03;9521101530032\nBASE-04;9521101530049\n',
  'SKU;EAN\n000801;9521101530018\nNEW-01;9521101530056\nBASE-03;9521101530025\nNEW-DUP;9521101530100\nNEW-DUP;9521101530117\nNO-CODE;\n',
];
const previewLimit = 30;
const labels = {
  existing: 'Istniejący produkt',
  'new-candidate': 'Kandydat do dodania',
  'invalid-identity': 'Nieprawidłowy lub brakujący kod',
  'incoming-duplicate': 'Powtórzony kod w arkuszu',
  'catalog-conflict': 'Konflikt z katalogiem',
};

function resetResult() {
  resultPanel.hidden = true;
  status.textContent = '';
  status.classList.remove('error');
  if (report.hasAttribute('href')) URL.revokeObjectURL(report.href);
  report.removeAttribute('href');
}

function renderResult(result, isExample) {
  const fragment = document.createDocumentFragment();
  for (const { sku, ean, status: state, incomingLine, existingLines, existingLinesTruncated } of result.results.slice(0, previewLimit)) {
    const row = document.createElement('tr');
    const key = document.createElement('th');
    key.scope = 'row';
    key.textContent = sku || '—';
    row.append(key);
    const catalogLines = existingLinesTruncated ? `${existingLines.join(', ')}, dalsze…` : existingLines.join(', ');
    for (const value of [ean || '—', labels[state], incomingLine, catalogLines || '—']) {
      const cell = document.createElement('td');
      cell.textContent = value;
      row.append(cell);
    }
    fragment.append(row);
  }
  rows.replaceChildren(fragment);
  const { existing, newCandidates, review } = result.summary;
  title.textContent = isExample ? 'Wynik fikcyjnej próby' : 'Wynik porównania plików';
  summary.textContent = `Katalog ${result.existingRows} wierszy. Arkusz ${result.incomingRows} wierszy. Istniejące ${existing}, kandydaci do dodania ${newCandidates}, do wyjaśnienia ${review}.`;
  previewNote.hidden = result.results.length <= previewLimit;
  report.href = URL.createObjectURL(new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' }));
  for (const link of samples) link.hidden = !isExample;
  resultPanel.hidden = false;
  title.focus();
}

async function readFile(file, label) {
  if (!file) throw new Error(`Wybierz plik ${label}.`);
  if (file.size > LIMITS.bytes) throw new Error(`Plik ${label} przekracza 2 MiB.`);
  try {
    return decodeUTF8(await file.arrayBuffer());
  } catch (error) {
    throw new Error(`Plik ${label}. ${error.message}`, { cause: error });
  }
}

async function compare(load, isExample = false) {
  resetResult();
  fields.disabled = example.disabled = true;
  status.textContent = 'Sprawdzam identyfikatory…';
  try {
    const [existingText, incomingText] = await load();
    const result = checkCatalogIdentities(existingText, incomingText);
    renderResult(result, isExample);
    status.textContent = 'Porównanie zakończone.';
  } catch (error) {
    status.classList.add('error');
    status.textContent = error.message;
  } finally {
    fields.disabled = example.disabled = false;
  }
}

form.addEventListener('change', resetResult);
form.addEventListener('submit', event => {
  event.preventDefault();
  void compare(() => Promise.all([
    readFile(catalog.files[0], 'katalogu'),
    readFile(intake.files[0], 'arkusza'),
  ]));
});
example.addEventListener('click', () => void compare(() => sampleFiles, true));

for (const [i, link] of samples.entries()) {
  link.href = URL.createObjectURL(new Blob([sampleFiles[i]], { type: 'text/csv;charset=utf-8' }));
}
fields.disabled = example.disabled = false;
