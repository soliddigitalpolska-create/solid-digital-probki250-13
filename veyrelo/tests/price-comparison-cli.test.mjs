import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rmdir, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createGtinExample } from '../porownanie-cen/logic.js';

const cli = fileURLToPath(new URL('../porownanie-cen/cli.mjs', import.meta.url));

function run(...args) {
  const result = spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8', timeout: 5000 });
  assert.ifError(result.error);
  return result;
}

async function fixture(t, store, supplier, extraPath) {
  const directory = await mkdtemp(join(tmpdir(), 'veyrelo-cli-test-'));
  const storePath = join(directory, 'store sample.csv');
  const supplierPath = join(directory, 'supplier sample.csv');
  await Promise.all([writeFile(storePath, store), writeFile(supplierPath, supplier)]);
  t.after(async () => {
    if (extraPath) {
      await unlink(join(directory, extraPath)).catch(error => {
        if (error.code !== 'ENOENT') throw error;
      });
    }
    await Promise.all([unlink(storePath), unlink(supplierPath)]);
    await rmdir(directory);
  });
  return [storePath, supplierPath];
}

test('writes the GTIN report as JSON and preserves the store identifiers', async t => {
  const { shop, supplier } = createGtinExample();
  const paths = await fixture(t, shop, supplier);
  const result = run('--match', 'gtin', '--lang', 'en', ...paths);
  assert.equal(result.status, 0, result.stderr);
  const report = JSON.parse(result.stdout);
  assert.equal(report.matchBy, 'gtin');
  assert.equal(report.changes[0].sku, '000101');
  assert.equal(report.changes[0].newPrice, '24.90');
  assert.match(report.exceptions[0].reason, /Duplicate GTIN/);
});

test('writes the same native WooCommerce sample as the browser', async t => {
  const { shop, supplier } = createGtinExample();
  const paths = await fixture(t, shop, supplier);
  const result = run(...paths, '--match=gtin', '--format=woo-sample');
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, 'SKU,Regular price\r\n000101,24.90\r\n');
});

test('writes a readable English HTML report to a new UTF-8 output file', async t => {
  const { shop, supplier } = createGtinExample();
  const outputName = 'price comparison.html';
  const paths = await fixture(t, shop, supplier, outputName);
  const output = join(dirname(paths[0]), outputName);
  const result = run('--match=gtin', '--lang=en', '--format=html', '--output', output, ...paths);

  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, '');
  const saved = await readFile(output, 'utf8');
  assert.match(saved, /<html lang="en">/);
  assert.match(saved, /000101<\/th><td>9521101530001<\/td><td>19\.90 PLN<\/td><td>24\.90 PLN/);
  assert.match(saved, /Duplicate GTIN in the supplier list/);
});

test('returns a failure without writing a partial report on unsupported inputs', async t => {
  const paths = await fixture(t, Buffer.from([255]), 'SKU,Regular price\n001,10');
  const invalidFile = run('--lang=en', ...paths);
  assert.notEqual(invalidFile.status, 0);
  assert.equal(invalidFile.stdout, '');
  assert.match(invalidFile.stderr, /Store export.*UTF-8/i);
  const invalidMode = run('--match=barcode', ...paths);
  assert.notEqual(invalidMode.status, 0);
  assert.equal(invalidMode.stdout, '');
  assert.match(invalidMode.stderr, /--match/);
});

test('does not output a WooCommerce sample when there are no changes', async t => {
  const csv = 'SKU,Regular price\n001,10';
  const paths = await fixture(t, csv, csv);
  const result = run('--format=woo-sample', '--lang=en', ...paths);
  assert.notEqual(result.status, 0);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /no changed prices/i);
});

test('writes a new UTF-8 output file safely and never replaces an existing file', async t => {
  const { shop, supplier } = createGtinExample();
  const outputName = 'output sample.csv';
  const paths = await fixture(t, shop, supplier, outputName);
  const output = join(dirname(paths[0]), outputName);
  const result = run('--match=gtin', '--format=woo-sample', '--output', output, ...paths);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, '');
  assert.equal(await readFile(output, 'utf8'), 'SKU,Regular price\r\n000101,24.90\r\n');

  const repeated = run('--output', output, ...paths);
  assert.notEqual(repeated.status, 0);
  assert.equal(await readFile(output, 'utf8'), 'SKU,Regular price\r\n000101,24.90\r\n');
});
