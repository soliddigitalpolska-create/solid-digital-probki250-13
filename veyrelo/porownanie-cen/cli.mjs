import { open, unlink } from 'node:fs/promises';
import { constants } from 'node:fs';
import { parseArgs } from 'node:util';
import { decodeUTF8, LIMITS } from '../csv/logic.js';
import { buildWooPriceSample, comparePrices } from './logic.js';
import { getMessages } from './messages.js';
import { buildPriceReviewHtml } from './review-html.js';

const formats = ['json', 'html', 'woo-sample'];
const usage = `node veyrelo/porownanie-cen/cli.mjs [--match sku|gtin] [--lang pl|en] [--format ${formats.join('|')}] [--output FILE] SHOP.csv SUPPLIER.csv`;

async function readInput(path, label, messages) {
  let file;
  try {
    file = await open(path, constants.O_RDONLY | constants.O_NONBLOCK);
    const info = await file.stat();
    if (!info.isFile()) throw new Error(messages.notRegularFile);
    if (info.size > LIMITS.bytes) throw new Error(messages.fileTooLarge);
    const buffer = Buffer.alloc(info.size + 1);
    let bytesRead = 0;
    while (bytesRead < buffer.length) {
      const read = await file.read(buffer, bytesRead, buffer.length - bytesRead, bytesRead);
      if (!read.bytesRead) break;
      bytesRead += read.bytesRead;
    }
    if (bytesRead !== info.size || (await file.stat()).mtimeMs !== info.mtimeMs) {
      throw new Error(messages.changedWhileReading);
    }
    try {
      return decodeUTF8(buffer.subarray(0, bytesRead));
    } catch (error) {
      throw new Error(messages.decodeError, { cause: error });
    }
  } catch (error) {
    throw new Error(`${label}: ${error.message}`, { cause: error });
  } finally {
    await file?.close();
  }
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      help: { type: 'boolean', short: 'h' },
      match: { type: 'string', default: 'sku' },
      lang: { type: 'string', default: 'pl' },
      format: { type: 'string', default: 'json' },
      output: { type: 'string' },
    },
  });
  if (values.help) {
    console.log(usage);
    return;
  }
  if (!['sku', 'gtin'].includes(values.match)) throw new Error('--match: sku | gtin');
  if (!['pl', 'en'].includes(values.lang)) throw new Error('--lang: pl | en');
  if (!formats.includes(values.format)) throw new Error(`--format: ${formats.join(' | ')}`);
  if (positionals.length !== 2) throw new Error(usage);

  const messages = getMessages(values.lang);
  const [shop, supplier] = await Promise.all([
    readInput(positionals[0], messages.shop, messages),
    readInput(positionals[1], messages.supplier, messages),
  ]);
  const result = comparePrices(shop, supplier, values.lang, values.match);
  let content;
  switch (values.format) {
    case 'html':
      content = buildPriceReviewHtml(result, values.lang) + '\n';
      break;
    case 'woo-sample':
      content = buildWooPriceSample(result);
      break;
    default:
      content = JSON.stringify(result, null, 2) + '\n';
      break;
  }
  if (!content) throw new Error(messages.noChangedPrices);
  if (!values.output) {
    process.stdout.write(content);
    return;
  }
  await writeNewFile(values.output, content);
}

async function writeNewFile(path, content) {
  const file = await open(path, 'wx');
  try {
    await file.writeFile(content, 'utf8');
  } catch (error) {
    await file.close();
    await unlink(path);
    throw error;
  }
  await file.close();
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
