// Runs every *.test.mjs file in a folder with Node's built-in test runner.
// (Passing the files explicitly behaves the same on Node 18, 20 and 22, and on Windows.)
//
//   node tools/run-tests.mjs tests
//   node tools/run-tests.mjs tests/browser

import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';

const dir = path.resolve(process.argv[2] ?? 'tests');
const files = readdirSync(dir)
  .filter((f) => f.endsWith('.test.mjs'))
  .sort()
  .map((f) => path.join(dir, f));

if (!files.length) {
  console.error(`No test files found in ${dir}`);
  process.exit(1);
}

const result = spawnSync(process.execPath, ['--test', ...files], { stdio: 'inherit' });
process.exit(result.status ?? 1);
