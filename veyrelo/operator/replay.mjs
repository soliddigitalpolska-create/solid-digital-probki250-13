import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { parseArgs } from 'node:util';
import { getChecklist, orderChecklist, renderChecklist } from './brief.mjs';
import { makeFixtures } from './fixtures.mjs';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { ollama: { type: 'boolean' }, help: { type: 'boolean' } },
});
if (values.help || positionals.length !== 1) {
  console.log('node veyrelo/operator/replay.mjs [--ollama] NOWY-FOLDER');
  process.exit(values.help ? 0 : 1);
}
const cases = await makeFixtures();
const prepared = cases.map(fixture => {
  const report = fixture.calculate();
  const outcome = fixture.outcome(report);
  assert.deepEqual(outcome, fixture.expected, fixture.id);
  return { fixture, report, outcome, checklist: getChecklist(fixture.kind, report) };
});

const root = resolve(positionals[0]);
await mkdir(root);
const save = (folder, name, data) => writeFile(join(folder, name), data, { encoding: 'utf8', flag: 'wx' });
const json = data => JSON.stringify(data, null, 2) + '\n';
const summary = [];
for (const { fixture, report, outcome, checklist } of prepared) {
  const folder = join(root, fixture.id);
  const result = await orderChecklist(checklist, { enabled: values.ollama });
  const source = fixture.source ?? 'Osobny przypadek na fikcyjnych danych.';
  await mkdir(folder);
  await Promise.all([
    save(folder, 'wejscie.json', json(fixture.input)),
    save(folder, 'raport.json', json(report)),
    save(folder, 'raport.html', fixture.html(report)),
    save(folder, 'ustalenia.md', renderChecklist(checklist, result)),
  ]);
  const sample = {
    id: fixture.id, platform: fixture.kind, title: fixture.title, source,
    expected: fixture.expected, verified: outcome, findings: checklist.total,
    questionGroups: result.items.length, ordering: result.source, modelMilliseconds: result.elapsedMs,
  };
  summary.push(sample);
  console.log(`${fixture.id} OK · ${sample.ordering} · ${sample.modelMilliseconds} ms`);
}
await save(root, 'podsumowanie.json', json(summary));
const links = summary.map(({ id, title }) => `- ${title}. [Raport](./${id}/raport.html) · [Karta ustaleń](./${id}/ustalenia.md)`);
await save(root, 'README.md', ['# Piętnaście prób katalogu Veyrelo', '',
  'Wszystkie przypadki wykorzystują dane fikcyjne. W każdej próbie porównano wynik programu z oczekiwanym wynikiem scenariusza.',
  '', ...links, '', '[Wyniki i czasy](./podsumowanie.json)', ''].join('\n'));
