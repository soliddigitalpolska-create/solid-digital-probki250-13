import { decodeUTF8, LIMITS } from '../csv/logic.js?v=price-checks-1';
import { buildWooPriceSample, comparePrices, createExample, createGtinExample } from './logic.js?v=price-checks-2';
import { createInquiry } from './inquiry.js';
import { getMessages } from './messages.js?v=price-checks-2';
import { buildPriceReviewHtml } from './review-html.js?v=price-checks-2';

const exampleButton = document.querySelector('#example');
const gtinExampleButton = document.querySelector('#gtin-example');
const form = document.querySelector('#file-form');
const fileControls = document.querySelector('#file-controls');
const matchKey = document.querySelector('#match-key');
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
const changeIdentifier = document.querySelector('#change-identifier');
const exceptionIdentifier = document.querySelector('#exception-identifier');
const report = document.querySelector('#report');
const reviewReport = document.querySelector('#review-report');
const wooSamplePanel = document.querySelector('#woo-sample');
const wooSampleDownload = document.querySelector('#woo-sample-download');
const inquiry = document.querySelector('#inquiry-draft');
const inquiryCopy = document.querySelector('#inquiry-copy');
const inquiryMail = document.querySelector('#inquiry-mail');
const inquiryStatus = document.querySelector('#inquiry-status');
const previewLimit = 20;
const language = document.documentElement.lang;
const messages = getMessages(language);
const emailAddress = inquiryMail.getAttribute('href');
const number = new Intl.NumberFormat(language === 'en' ? 'en-GB' : 'pl-PL');
let reportUrl;
let reviewReportUrl;
let wooSampleUrl;

function resetResult() {
  resultPanel.hidden = true;
  progress.classList.remove('error');
  progress.textContent = '';
  if (reportUrl) URL.revokeObjectURL(reportUrl);
  reportUrl = undefined;
  report.removeAttribute('href');
  if (reviewReportUrl) URL.revokeObjectURL(reviewReportUrl);
  reviewReportUrl = undefined;
  reviewReport.removeAttribute('href');
  if (wooSampleUrl) URL.revokeObjectURL(wooSampleUrl);
  wooSampleUrl = undefined;
  wooSampleDownload.removeAttribute('href');
  wooSamplePanel.hidden = true;
  inquiry.value = '';
  inquiryMail.href = emailAddress;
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

function identifierText({ sku, gtin }) {
  const identifier = [sku, gtin].filter(Boolean).join(' / ');
  return identifier.length > 120 ? `${identifier.slice(0, 120)}…` : identifier;
}

function showResult(result, label, example) {
  const { changes, exceptions, unchanged, shopRecords, supplierRecords } = result;
  heading.textContent = label;
  summary.textContent = [
    [messages.shop, shopRecords], [messages.supplier, supplierRecords],
    [messages.change, changes.length], [messages.unchanged, unchanged],
    [messages.exceptions, exceptions.length],
  ].map(([name, count]) => `${name}: ${number.format(count)}.`).join(' ');
  if (changes.length > previewLimit || exceptions.length > previewLimit) {
    summary.textContent += ` ${messages.previewLimit(previewLimit)}`;
  }
  changePreview.hidden = !changes.length;
  exceptionPreview.hidden = !exceptions.length;
  const identifierLabel = result.matchBy === 'gtin' ? messages.skuAndGtin : 'SKU';
  changeIdentifier.textContent = identifierLabel;
  exceptionIdentifier.textContent = identifierLabel;
  fillRows(changeRows, changes.slice(0, previewLimit).map(row =>
    [identifierText(row), messages.displayPrice(row.oldPrice), messages.displayPrice(row.newPrice)]));
  fillRows(exceptionRows, exceptions.slice(0, previewLimit)
    .map(row => [identifierText(row), row.reason, previewLines(row.shopLines), previewLines(row.supplierLines)]));
  reportUrl = URL.createObjectURL(new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' }));
  report.href = reportUrl;
  reviewReportUrl = URL.createObjectURL(new Blob([buildPriceReviewHtml(result, language)], { type: 'text/html;charset=utf-8' }));
  reviewReport.href = reviewReportUrl;
  const wooSample = buildWooPriceSample(result);
  if (wooSample) {
    wooSampleUrl = URL.createObjectURL(new Blob([wooSample], { type: 'text/csv;charset=utf-8' }));
    wooSampleDownload.href = wooSampleUrl;
    wooSampleDownload.download = example ? 'veyrelo-woo-example.csv' : 'veyrelo-woo-price-sample.csv';
    wooSamplePanel.hidden = false;
  }
  inquiry.value = createInquiry(example ? undefined : result, language);
  updateInquiryMail();
  resultPanel.hidden = false;
  heading.focus();
}

async function readFile(file, label) {
  if (!file) throw new Error(`${messages.missingFile} ${label}.`);
  if (file.size > LIMITS.bytes) throw new Error(`${label}: ${messages.fileTooLarge}`);
  try {
    return decodeUTF8(await file.arrayBuffer());
  } catch (error) {
    const description = language === 'en' ? messages.decodeError : error.message;
    throw new Error(`${label}: ${description}`, { cause: error });
  }
}

async function runComparison(readInputs, label, matchBy, example = false) {
  resetResult();
  fileControls.disabled = true;
  exampleButton.disabled = true;
  gtinExampleButton.disabled = true;
  progress.textContent = messages.loading;
  try {
    const { shop, supplier } = await readInputs();
    showResult(comparePrices(shop, supplier, language, matchBy), label, example);
    progress.textContent = messages.ready;
  } catch (error) {
    progress.classList.add('error');
    progress.textContent = error.message;
  } finally {
    fileControls.disabled = false;
    exampleButton.disabled = false;
    gtinExampleButton.disabled = false;
  }
}

exampleButton.addEventListener('click', () => {
  form.reset();
  void runComparison(createExample, messages.exampleResult, 'sku', true);
});

gtinExampleButton.addEventListener('click', () => {
  form.reset();
  matchKey.value = 'gtin';
  void runComparison(createGtinExample, messages.gtinExampleResult, 'gtin', true);
});

inquiry.addEventListener('input', () => {
  inquiryStatus.textContent = '';
  updateInquiryMail();
});

function updateInquiryMail() {
  const subject = encodeURIComponent(messages.inquirySubject);
  const body = encodeURIComponent(inquiry.value.replace(/\r?\n/g, '\r\n'));
  inquiryMail.href = `${emailAddress}?subject=${subject}&body=${body}`;
}

inquiryCopy.addEventListener('click', async () => {
  const draft = inquiry.value.trim();
  if (!draft) return;
  try {
    await navigator.clipboard.writeText(draft);
    if (inquiry.value.trim() === draft) inquiryStatus.textContent = messages.copied;
  } catch {
    if (inquiry.value.trim() !== draft) return;
    inquiry.focus();
    inquiry.select();
    inquiryStatus.textContent = messages.copyFallback;
  }
});

form.addEventListener('change', resetResult);
form.addEventListener('submit', event => {
  event.preventDefault();
  void runComparison(async () => ({
    shop: await readFile(shopFile.files[0], messages.shop),
    supplier: await readFile(supplierFile.files[0], messages.supplier),
  }), messages.actualResult, matchKey.value);
});

fileControls.disabled = false;
exampleButton.disabled = false;
gtinExampleButton.disabled = false;
