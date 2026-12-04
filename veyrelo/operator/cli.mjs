import { constants } from 'node:fs';
import { open } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { getChecklist, orderChecklist, renderChecklist } from './brief.mjs';

const usage = 'node veyrelo/operator/cli.mjs [--ollama] [--json] woo|shoper|base RAPORT.json';
const maxBytes = 16 * 1024 * 1024;

async function readReport(path) {
  const file = await open(path, constants.O_RDONLY | constants.O_NONBLOCK);
  try {
    const info = await file.stat();
    if (!info.isFile() || info.size > maxBytes) throw new Error('Wymagany jest zwykły plik JSON do 16 MiB.');
    const buffer = Buffer.alloc(info.size + 1);
    let offset = 0;
    while (offset < buffer.length) {
      const { bytesRead } = await file.read(buffer, offset, buffer.length - offset, offset);
      if (!bytesRead) break;
      offset += bytesRead;
    }
    if (offset !== info.size || (await file.stat()).mtimeMs !== info.mtimeMs) throw new Error('Plik zmienił się w trakcie odczytu.');
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(buffer.subarray(0, offset)));
  } finally {
    await file.close();
  }
}

async function main() {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: { help: { type: 'boolean', short: 'h' }, ollama: { type: 'boolean' }, json: { type: 'boolean' } },
  });
  if (values.help) return console.log(usage);
  if (positionals.length !== 2) throw new Error(usage);
  const [kind, path] = positionals;
  const checklist = getChecklist(kind, await readReport(path));
  const result = await orderChecklist(checklist, { enabled: values.ollama });
  process.stdout.write(values.json ? JSON.stringify({ ...checklist, ...result }, null, 2) + '\n' : renderChecklist(checklist, result));
}

main().catch(error => {
  console.error(error instanceof SyntaxError ? 'Plik nie jest poprawnym JSON.' : error.message);
  process.exitCode = 1;
});
