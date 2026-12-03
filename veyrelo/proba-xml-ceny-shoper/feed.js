import { decodeUTF8 } from '../csv/logic.js';

const rowLimit = 3000;
const fileLimit = 2 * 1024 * 1024;
const skuPattern = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/;
const feeds = {
  regular: { label: 'Cennik regularny', root: 'cenyRegularne', item: 'produkt', attributes: ['sku'] },
  promo: { label: 'Cennik promocyjny', root: 'cenyPromocyjne', item: 'promocja', attributes: ['sku', 'od', 'do'] },
};

function isElement(element, name) {
  return element?.tagName === name && !element.namespaceURI;
}

function hasUnexpectedAttributes(element, allowed) {
  return [...element.attributes].some(({ name }) => !allowed.includes(name));
}

function hasUnexpectedText(element) {
  return [...element.childNodes].some(node => (
    (node.nodeType === Node.TEXT_NODE || node.nodeType === Node.CDATA_SECTION_NODE) && node.textContent.trim()
  ));
}

export function parsePriceFeed(source, kind) {
  const { label, root: rootName, item: itemName, attributes } = feeds[kind];
  if (/<!\s*(DOCTYPE|ENTITY)\b/i.test(source)) {
    throw new Error(`${label}. Usuń deklarację DTD lub encji i zapisz zwykły XML UTF-8.`);
  }
  const xml = new DOMParser().parseFromString(source, 'application/xml');
  if (xml.querySelector('parsererror')) {
    throw new Error(`${label}. Sprawdź składnię pliku XML.`);
  }
  const root = xml.documentElement;
  if (!isElement(root, rootName) || root.getAttribute('waluta') !== 'PLN'
      || hasUnexpectedAttributes(root, ['waluta']) || hasUnexpectedText(root)) {
    throw new Error(`${label}. Użyj struktury <${rootName} waluta="PLN"> z przykładu.`);
  }
  if (root.childElementCount > rowLimit) {
    throw new Error(`${label}. Maksymalnie ${rowLimit} wpisów w jednym pliku.`);
  }
  if (!root.childElementCount && kind === 'regular') {
    throw new Error(`${label}. Dodaj co najmniej jeden element <${itemName}>.`);
  }
  return Array.from(root.children, (item, index) => {
    const sku = item.getAttribute('sku') ?? '';
    const price = item.firstElementChild;
    if (!isElement(item, itemName) || !skuPattern.test(sku)
        || hasUnexpectedAttributes(item, attributes) || hasUnexpectedText(item)
        || item.childElementCount !== 1 || !isElement(price, 'cena')
        || price.childElementCount || price.attributes.length || price.textContent.length > 40) {
      throw new Error(`${label}. Wpis ${index + 1} ma nieprawidłową strukturę lub SKU.`);
    }
    return {
      sku,
      amount: price.textContent.trim(),
      from: item.getAttribute('od'),
      until: item.getAttribute('do'),
    };
  });
}

export async function readPriceFeed(file, kind) {
  const { label } = feeds[kind];
  if (!file) throw new Error(`${label}. Wybierz plik XML.`);
  if (file.size > fileLimit) throw new Error(`${label}. Plik przekracza 2 MiB.`);
  let source;
  try {
    source = decodeUTF8(await file.arrayBuffer());
  } catch (error) {
    throw new Error(`${label}. Plik musi być zapisany jako XML UTF-8.`, { cause: error });
  }
  return parsePriceFeed(source, kind);
}
