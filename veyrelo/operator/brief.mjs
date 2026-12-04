const platforms = new Map([
  ['woo', 'WooCommerce'], ['shoper', 'Shoper'], ['base', 'Base'],
]);

const questions = new Map([
  ['sale-price', 'Czy zachować zapisaną cenę promocyjną i jej okres?'],
  ['price-outcome', 'Która cena regularna jest zatwierdzona dla wskazanego SKU?'],
  ['product-id', 'Czy oba eksporty obejmują ten sam katalog i te same identyfikatory produktów?'],
  ['plan-sku', 'Który rekord w eksporcie odpowiada SKU z planu?'],
  ['other-field', 'Które pola poza ceną mogły zmienić się podczas próby i kto potwierdzi zmianę?'],
  ['promo-overlap', 'Która kwota i który okres promocji obowiązują dla konfliktu w raporcie?'],
  ['source-price', 'Który wpis cennika jest właściwą ceną regularną?'],
  ['invalid-promo', 'Czy dostawca potwierdza kwotę niższą od ceny regularnej i poprawne daty promocji?'],
  ['store-price', 'Która cena bazowa jest obowiązująca i czy obie strony porównały tę samą podstawę podatku?'],
  ['store-code', 'Jaki kod w eksporcie sklepu odpowiada pozycji w cenniku dostawcy?'],
  ['store-currency', 'Czy ceny w eksporcie sklepu są w PLN?'],
  ['catalog-code', 'Czy SKU i EAN mają wskazywać ten sam rekord w katalogu?'],
  ['sheet-duplicate', 'Który powtórzony wiersz z arkusza zachować po potwierdzeniu danych źródłowych?'],
  ['missing-code', 'Jaki prawidłowy SKU i EAN powinny znaleźć się w tym wierszu?'],
]);

const wooCodes = new Map([
  ['MISSING_PRODUCT', 'product-id'], ['EXTRA_PRODUCT', 'product-id'],
  ['UNKNOWN_PLAN_SKU', 'plan-sku'], ['AMBIGUOUS_PLAN_SKU', 'plan-sku'],
  ['SCOPED_PRICE_MISMATCH', 'price-outcome'], ['UNPLANNED_PRICE_CHANGE', 'price-outcome'],
  ['INVALID_REGULAR_PRICE', 'price-outcome'], ['PROTECTED_FIELD_CHANGE', 'other-field'],
]);
const baseCodes = new Map([
  ['catalog-conflict', 'catalog-code'], ['incoming-duplicate', 'sheet-duplicate'],
  ['invalid-identity', 'missing-code'], ['existing', null], ['new-candidate', null],
]);
const promoCodes = new Map([
  ['conflict', 'promo-overlap'], ['overlap', 'promo-overlap'], ['duplicate', 'promo-overlap'],
  ['missing-regular', 'source-price'], ['duplicate-regular', 'source-price'],
  ['invalid-promotion', 'invalid-promo'], ['promotion-not-lower', 'invalid-promo'],
  ['ready', null], ['expired', null], ['future', null], ['no-promotion', null],
]);
const storeCodes = new Map([
  ['same', null], ['different', 'store-price'], ['invalid-store-price', 'store-price'],
  ['missing-store', 'store-code'], ['duplicate-store', 'store-code'],
  ['unknown-currency', 'store-currency'], ['missing-regular', 'source-price'],
]);

function count(value) {
  if (!Number.isSafeInteger(value) || value < 0) throw new Error('Raport zawiera nieprawidłowy licznik.');
  return value;
}

function mappedCode(codes, status) {
  if (!codes.has(status)) throw new Error('Raport zawiera nierozpoznany kod wyniku.');
  return codes.get(status);
}

function tally(rows, codes) {
  if (!Array.isArray(rows)) throw new Error('Raport wymaga listy wyników.');
  const statuses = new Map();
  const decisions = rows.map(({ status }) => {
    const code = mappedCode(codes, status);
    statuses.set(status, (statuses.get(status) ?? 0) + 1);
    return code;
  });
  return { decisions, statuses };
}

function wooBrief(report) {
  const { beforeRows, afterRows, plannedRows, matchedPrices, issues } = report;
  [beforeRows, afterRows, plannedRows, matchedPrices].forEach(count);
  if (matchedPrices > plannedRows) throw new Error('Niespójny licznik cen zgodnych z planem.');
  if (!Array.isArray(issues)) throw new Error('Raport WooCommerce wymaga listy odstępstw.');
  return {
    summary: `Wiersze przed ${beforeRows}, po ${afterRows}, w planie ${plannedRows}, zgodne ceny ${matchedPrices}, odstępstwa ${issues.length}.`,
    decisions: issues.map(({ code, field }) => code === 'PROTECTED_FIELD_CHANGE' && field === 'Sale price'
      ? 'sale-price' : mappedCode(wooCodes, code)),
  };
}

function baseBrief(report) {
  const { existingRows, incomingRows, summary, results } = report;
  [existingRows, incomingRows, summary?.existing, summary?.newCandidates, summary?.review].forEach(count);
  const { decisions, statuses } = tally(results, baseCodes);
  if (incomingRows !== results.length || summary.existing !== (statuses.get('existing') ?? 0)
      || summary.newCandidates !== (statuses.get('new-candidate') ?? 0) || summary.review !== decisions.filter(Boolean).length) {
    throw new Error('Licznik wierszy w raporcie Base jest niespójny.');
  }
  return {
    summary: `Katalog ${existingRows}, arkusz ${incomingRows}, istniejące ${summary.existing}, kandydaci ${summary.newCandidates}, do wyjaśnienia ${summary.review}.`,
    decisions,
  };
}

function shoperBrief(report) {
  if (report.currency !== 'PLN') throw new Error('Raport Shoper wymaga waluty PLN.');
  const xml = tally(report.results, promoCodes);
  if (count(report.ready) !== (xml.statuses.get('ready') ?? 0)) throw new Error('Niespójny licznik promocji do akceptacji.');
  const review = xml.decisions.filter(Boolean).length;
  const summary = `XML do akceptacji ${report.ready}, do wyjaśnienia ${review}, nieaktywne ${report.results.length - report.ready - review}.`;
  if (report.storeReport == null) return { summary, decisions: xml.decisions };
  const store = tally(report.storeReport.results, storeCodes);
  const totals = report.storeReport.summary;
  const outside = count(totals?.outsideScope);
  for (const status of storeCodes.keys()) {
    if (count(totals[status] ?? 0) !== (store.statuses.get(status) ?? 0)) throw new Error('Niespójny licznik cen sklepu.');
  }
  if (store.decisions.length !== xml.decisions.length) throw new Error('Niespójny licznik wierszy XML i CSV.');
  return {
    summary: `${summary} CSV zgodne ${totals.same ?? 0}, różne ${totals.different ?? 0}, do wyjaśnienia ${store.decisions.length - (totals.same ?? 0) - (totals.different ?? 0)}, poza zakresem XML ${outside}.`,
    decisions: [...xml.decisions, ...store.decisions],
  };
}

export function getChecklist(kind, report) {
  if (!report || typeof report !== 'object' || Array.isArray(report)) throw new Error('Wymagany jest raport JSON.');
  const prepare = { woo: wooBrief, shoper: shoperBrief, base: baseBrief };
  if (!platforms.has(kind)) throw new Error('Wybierz typ raportu woo, shoper albo base.');
  const { summary, decisions } = prepare[kind](report);
  const counts = new Map();
  for (const code of decisions.filter(Boolean)) counts.set(code, (counts.get(code) ?? 0) + 1);
  const items = [...counts].map(([code, count]) => ({ code, count }));
  return { kind, summary, items, total: items.reduce((total, item) => total + item.count, 0) };
}

export async function orderChecklist(checklist, { enabled = false, request = fetch } = {}) {
  const { kind, items } = checklist;
  if (!enabled || items.length < 2) return { items, source: 'rules', elapsedMs: 0 };
  const started = performance.now();
  const elapsed = () => Math.round(performance.now() - started);
  const expected = new Map(items.map(item => [item.code, item]));
  const schema = {
    type: 'object', additionalProperties: false, required: ['order'],
    properties: { order: { type: 'array', items: { type: 'string', enum: [...expected.keys()] }, minItems: items.length, maxItems: items.length } },
  };
  try {
    const response = await request('http://127.0.0.1:11434/api/chat', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(90_000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'qwen2.5:14b', stream: false, keep_alive: '5m', format: schema,
        options: { num_ctx: 2048, num_predict: 220, temperature: 0 },
        messages: [{ role: 'system', content: 'Order the supplied decision codes by what a catalog operator should confirm first to prevent wrong prices or matching to the wrong product. Include each code exactly once. Return only the specified JSON.' },
          { role: 'user', content: JSON.stringify({ platform: kind, decisions: items.map(({ code, count }) => ({ code, count, question: questions.get(code) })) }) }],
      }),
    });
    if (!response.ok) throw new Error('Ollama nie odpowiada.');
    const model = await response.json();
    const result = JSON.parse(model.message.content);
    if (model.done_reason !== 'stop' || Object.keys(result).length !== 1 || !Array.isArray(result.order)
        || result.order.length !== items.length || new Set(result.order).size !== items.length
        || !result.order.every(code => expected.has(code))) throw new Error('Nieprawidłowa kolejność.');
    return { items: result.order.map(code => expected.get(code)), source: 'ollama', elapsedMs: elapsed() };
  } catch {
    return { items, source: 'fallback', elapsedMs: elapsed() };
  }
}

export function renderChecklist(checklist, { items, source }) {
  const lead = [`# Karta ustaleń · ${platforms.get(checklist.kind)}`, '', checklist.summary, ''];
  const notes = new Map([
    ['rules', 'Kolejność z raportu.'],
    ['ollama', 'Kolejność zaproponował lokalny model. Sprawdź ją przed użyciem.'],
    ['fallback', 'Ollama nie zwróciła poprawnej kolejności. Użyto kolejności z raportu.'],
  ]);
  const action = items.length ? items.map(({ code, count }) => `- [ ] ${questions.get(code)} Pozycje w raporcie: ${count}.`)
    : ['Brak pytań dla wykrytych kategorii rozbieżności. Sprawdź zakres raportu przed podjęciem decyzji.'];
  return [...lead, notes.get(source), '', '## Ustalenia do potwierdzenia', '', ...action, '',
    'Szczegóły pozycji i linie źródłowe są w raporcie wejściowym.', ''].join('\n');
}
