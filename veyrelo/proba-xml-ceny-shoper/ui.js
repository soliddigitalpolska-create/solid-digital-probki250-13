import { comparePromotions } from './logic.js';

const form = document.querySelector('#data-proby');
const date = document.querySelector('#dzien-proby');
const rows = document.querySelector('#porownanie-xml');
const feedback = document.querySelector('#status-proby');
const resultTitle = document.querySelector('#nazwa-wyniku');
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
  'no-promotion': 'Brak promocji w pliku',
};

function readSample(sourceId, rootName, itemName) {
  const source = document.getElementById(sourceId).textContent;
  const xml = new DOMParser().parseFromString(source, 'application/xml');
  if (xml.querySelector('parsererror') || xml.documentElement.localName !== rootName) {
    throw new Error('Nie udało się odczytać przykładowego cennika XML.');
  }
  return [...xml.documentElement.children]
    .filter(item => item.localName === itemName)
    .map(item => ({
      sku: item.getAttribute('sku'),
      amount: item.querySelector('cena')?.textContent.trim() ?? '',
      from: item.getAttribute('od'),
      until: item.getAttribute('do'),
    }));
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

    const periods = result.promotions.map(({ amount, from, until }) =>
      `${formatPrice(amount)} · ${formatDate(from)}–${formatDate(until)}`);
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

form.addEventListener('submit', event => {
  event.preventDefault();
  try {
    const regular = readSample('xml-regularny', 'cenyRegularne', 'produkt');
    const promotions = readSample('xml-promocyjny', 'cenyPromocyjne', 'promocja');
    const results = comparePromotions(regular, promotions, date.value);
    renderRows(results);
    resultTitle.textContent = `Wynik na ${formatDate(date.value)}`;
    const ready = results.filter(({ status }) => status === 'ready').length;
    feedback.textContent = `Do akceptacji: ${ready} z ${results.length} pozycji.`;
  } catch (error) {
    feedback.textContent = error.message;
  }
});

form.hidden = false;
