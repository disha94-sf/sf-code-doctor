import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { CONFIG_FILE, loadConfig } from '../src/config';

const dirWith = (content?: string) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sfcd-config-'));
  if (content !== undefined) fs.writeFileSync(path.join(dir, CONFIG_FILE), content);
  return dir;
};

test('returns an empty config when there is no file', () => {
  assert.deepEqual(loadConfig(undefined, dirWith()), {});
});

test('reads ignore, rules and failOn', () => {
  const dir = dirWith('{ "ignore": ["vendor"], "rules": ["hardcoded-id"], "failOn": "warning" }');
  assert.deepEqual(loadConfig(undefined, dir), { ignore: ['vendor'], rules: ['hardcoded-id'], failOn: 'warning' });
});

test('rejects invalid files with a clear message', () => {
  assert.throws(() => loadConfig(undefined, dirWith('{ not json')), /Could not read/);
  assert.throws(() => loadConfig(undefined, dirWith('[]')), /JSON object/);
  assert.throws(() => loadConfig(undefined, dirWith('{ "ignore": "vendor" }')), /list of strings/);
  assert.throws(() => loadConfig(undefined, dirWith('{ "failOn": "always" }')), /failOn/);
  assert.throws(() => loadConfig(undefined, dirWith('{ "ignores": [] }')), /Unknown setting "ignores"/);
});

test('an explicit path must exist', () => {
  assert.throws(() => loadConfig('/nope/config.json'), /Config file not found/);
});
