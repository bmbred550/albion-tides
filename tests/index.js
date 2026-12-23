/** `node --test tests/` starts here: runs every *.test.mjs in this folder, so a new file of tests needs no entry. */
import { readdirSync } from 'node:fs';
for (const f of readdirSync(new URL('.', import.meta.url)).filter((x) => x.endsWith('.test.mjs')).sort()) await import(`./${f}`);
