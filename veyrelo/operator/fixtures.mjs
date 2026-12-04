import { readFile } from 'node:fs/promises';
import { createImportCheckExample, verifyImport } from '../kontrola-importu/logic.js';
import { buildImportCheckHtml } from '../kontrola-importu/report.js';
import { checkCatalogIdentities } from '../kontrola-identyfikatorow/logic.js';
import { buildCatalogReport } from '../kontrola-identyfikatorow/report.js';
import { comparePromotions, summarizePromotions } from '../proba-xml-ceny-shoper/logic.js';
import { buildPromotionReport } from '../proba-xml-ceny-shoper/report.js';
import { compareStorePrices } from '../proba-xml-ceny-shoper/store-prices.js';

const day = '2026-12-03';
const read = path => readFile(new URL(path, import.meta.url), 'utf8');
const csv = (header, ...rows) => [header, ...rows].join('\n') + '\n';
const wooCsv = (...rows) => csv('ID,SKU,Regular price,Stock', ...rows);
const pricePlan = (...rows) => csv('SKU,Regular price', ...rows);
const baseCsv = (...rows) => csv('SKU;EAN', ...rows);
const storeCsv = (...rows) => csv('product_code;price;currency', ...rows);
const regular = (sku, amount = '100.00') => ({ sku, amount });
const promo = (sku, amount = '79.00', from = day, until = '2026-12-09') => ({ sku, amount, from, until });

function woo(id, title, input, expected, source) {
  return {
    id, kind: 'woo', title, input, expected, source,
    calculate() { return verifyImport(input.before, input.plan, input.after); },
    outcome(report) { return { matched: report.matchedPrices, issues: report.issues.map(({ code, field }) => [code, field ?? null]) }; },
    html(report) { return buildImportCheckHtml(report, 'pl', true); },
  };
}

function shoper(id, title, regular, promos, store, expected) {
  return {
    id, kind: 'shoper', title, input: { regular, promos, day, store }, expected,
    source: 'Fikcyjne wpisy po odczytaniu XML. Funkcje porównania są używane w publicznym narzędziu Shoper.',
    calculate() {
      const results = comparePromotions(regular, promos, day);
      const storeReport = store ? compareStorePrices(store, results) : undefined;
      return { currency: 'PLN', date: day, source: 'example', ready: summarizePromotions(results).ready, results, storeReport };
    },
    outcome(report) { return { xml: report.results.map(row => row.status), csv: report.storeReport?.results.map(row => row.status) ?? [] }; },
    html(report) { return buildPromotionReport(report.results, day, 'example', report.storeReport); },
  };
}

function base(id, title, existing, incoming, expected) {
  return {
    id, kind: 'base', title, input: { existing, incoming }, expected,
    source: 'Fikcyjne pliki zgodne z układem wejść publicznej kontroli Base.',
    calculate() { return checkCatalogIdentities(existing, incoming); },
    outcome(report) { return report.results.map(({ status, incomingLine, existingLines }) => [status, incomingLine, existingLines]); },
    html(report) { return buildCatalogReport(report, true); },
  };
}

export async function makeFixtures() {
  const prefix = '../aktualizacja-cen-po-ean/przyklady/woo-warianty-promocja/';
  const [before, plan, after] = await Promise.all(['przed.csv', 'plan.csv', 'po.csv'].map(name => read(prefix + name)));
  const a = '9521101530001';
  const b = '9521101530018';
  const c = '9521101530025';
  const catalog = baseCsv(`0001;${a}`, `0002;${b}`);
  return [
    woo('woo-01', 'Zgodny import zachowuje stan',
      createImportCheckExample(), { matched: 2, issues: [] }, 'Wbudowany przykład publicznej kontroli.'),
    woo('woo-02', 'Cena zgodna, stan zmieniony z 7 na 0',
      { before: wooCsv('11,0001,19.90,7'), plan: pricePlan('0001,24.90'), after: wooCsv('11,0001,24.90,0') },
      { matched: 1, issues: [['PROTECTED_FIELD_CHANGE', 'Stock']] }),
    woo('woo-03', 'Import trzech istniejących wariantów wyczyścił dwie promocje',
      { before, plan, after }, { matched: 3, issues: Array.from({ length: 2 }, () => ['PROTECTED_FIELD_CHANGE', 'Sale price']) },
      'Natywne eksporty z własnej testowej instancji WooCommerce 11.3.1, fikcyjne warianty.'),
    woo('woo-04', 'Zniknął stary ID i pojawił się inny ID dla tego SKU',
      { before: wooCsv('11,0001,19.90,7'), plan: pricePlan('0001,24.90'), after: wooCsv('12,0001,24.90,7') },
      { matched: 0, issues: [['MISSING_PRODUCT', null], ['EXTRA_PRODUCT', null]] }),
    woo('woo-05', 'Nieznany SKU z planu i inna cena rzeczywista dla znanego SKU',
      { before: wooCsv('11,0001,19.90,7'), plan: pricePlan('0001,24.90', 'BRAK,19.90'), after: wooCsv('11,0001,20.90,7') },
      { matched: 0, issues: [['UNKNOWN_PLAN_SKU', null], ['SCOPED_PRICE_MISMATCH', 'Regular price']] }),
    shoper('shoper-01', 'Promocja aktywna i zaplanowana na później', [regular('A'), regular('B')],
      [promo('A'), promo('B', '79.00', '2026-12-04')], null, { xml: ['ready', 'future'], csv: [] }),
    shoper('shoper-02', 'Dwie aktywne kwoty i brak ceny regularnej', [regular('A')],
      [promo('A'), promo('A', '69.00'), promo('B')], null, { xml: ['conflict', 'missing-regular'], csv: [] }),
    shoper('shoper-03', 'Błędny okres oraz promocja równa cenie regularnej', [regular('A'), regular('B')],
      [promo('A', '79.00', '2026-12-10', day), promo('B', '100.00')], null,
      { xml: ['invalid-promotion', 'promotion-not-lower'], csv: [] }),
    shoper('shoper-04', 'Cennik dostawcy i sklep różnią się kwotą oraz walutą', [regular('A'), regular('B')], [],
      storeCsv('A;99.00;PLN', 'B;100.00;EUR'), { xml: ['no-promotion', 'no-promotion'], csv: ['different', 'unknown-currency'] }),
    shoper('shoper-05', 'Stara promocja oraz duplikat i brak kodu po stronie sklepu', [regular('A'), regular('B')],
      [promo('A', '79.00', '2026-12-01', '2026-12-02')], storeCsv('A;100.00;PLN', 'A;100.00;PLN'),
      { xml: ['expired', 'no-promotion'], csv: ['duplicate-store', 'missing-store'] }),
    base('base-01', 'Istniejąca pozycja i nowy kandydat z zachowaniem zer', catalog, baseCsv(`0001;${a}`, `1;${c}`),
      [['existing', 2, [2]], ['new-candidate', 3, []]]),
    base('base-02', 'SKU i EAN ze wskazaniem dwóch różnych wierszy', catalog, baseCsv(`0001;${b}`),
      [['catalog-conflict', 2, [2, 3]]]),
    base('base-03', 'Powtórzony EAN w dwóch wierszach arkusza oraz niepełny kod', catalog, baseCsv(`NEW-A;${c}`, `NEW-B;${c}`, 'BRAK;'),
      [['incoming-duplicate', 2, []], ['incoming-duplicate', 3, []], ['invalid-identity', 4, []]]),
    base('base-04', 'Błędna cyfra kontrolna EAN oraz warianty wielkości liter', baseCsv(`ABC;${a}`), baseCsv('NEW-X;9521101530009', `abc;${a}`),
      [['invalid-identity', 2, []], ['catalog-conflict', 3, [2]]]),
    base('base-05', 'Dwa wpisy z tym samym SKU po stronie katalogu', baseCsv(`OLD;${a}`, `OLD;${b}`), baseCsv(`OLD;${a}`, `NEW;${c}`),
      [['catalog-conflict', 2, [2, 3]], ['new-candidate', 3, []]]),
  ];
}
