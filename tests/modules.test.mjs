/** Two seas that shared a helper once exported it twice, and the game did not start. No other test saw it: they do not load the drawing code. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

test('no file exports a name twice', () => {
  const root = new URL('../js/', import.meta.url), files = readdirSync(root, { recursive: true }).map(String).filter((f) => f.endsWith('.js'));
  assert.ok(files.length > 100);
  for (const f of files) {
    const text = readFileSync(new URL(f.replaceAll('\\', '/'), root), 'utf8'), names = [];
    for (const m of text.matchAll(/^export (?:async )?(?:const|let|function\*?|class) ([\w$]+)/gm)) names.push(m[1]);
    for (const m of text.matchAll(/^export \{([^}]*)\}/gm)) names.push(...m[1].split(',').map((n) => n.trim().split(/\s+as\s+/).pop()).filter(Boolean));
    assert.deepEqual(names.filter((n, i) => names.indexOf(n) !== i), [], `${f} exports a name twice`);
  }
});
