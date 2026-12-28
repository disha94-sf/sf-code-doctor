import { test } from 'node:test';
import assert from 'node:assert/strict';
import { globToRegExp } from '../src/glob';

const matches = (pattern: string, path: string) => globToRegExp(pattern).test(path);

test('a bare name matches that file or folder at any depth', () => {
  assert.ok(matches('staticresources', 'force-app/main/default/staticresources/lib.js'));
  assert.ok(matches('*.trigger', 'force-app/main/default/triggers/AccountTrigger.trigger'));
  assert.ok(!matches('*.trigger', 'force-app/main/default/classes/Trigger.cls'));
  assert.ok(!matches('static', 'force-app/main/default/staticresources/lib.js'));
});

test('** matches any number of folders, including none', () => {
  assert.ok(matches('force-app/**/test/**', 'force-app/main/test/Foo.cls'));
  assert.ok(matches('force-app/**/test/**', 'force-app/test/Foo.cls'));
  assert.ok(matches('**/fflib_*.cls', 'force-app/main/default/classes/fflib_Application.cls'));
  assert.ok(!matches('force-app/**/test/**', 'other/test/Foo.cls'));
});

test('* and ? do not cross folders', () => {
  assert.ok(matches('force-app/*/Foo.cls', 'force-app/main/Foo.cls'));
  assert.ok(!matches('force-app/*/Foo.cls', 'force-app/main/default/Foo.cls'));
  assert.ok(matches('classes/Fo?.cls', 'classes/Foo.cls'));
  assert.ok(!matches('classes/Fo?.cls', 'classes/Fooo.cls'));
});

test('a path pattern matches the folder and everything inside it', () => {
  assert.ok(matches('vendor', 'vendor'));
  assert.ok(matches('force-app/vendor', 'force-app/vendor/a/b.cls'));
  assert.ok(matches('force-app/vendor/', 'force-app/vendor/a/b.cls'));
  assert.ok(matches('./force-app/vendor', 'force-app/vendor/x.cls'));
  assert.ok(!matches('force-app/vendor', 'force-app/vendors/x.cls'));
});

test('regex characters in patterns are taken literally', () => {
  assert.ok(matches('a+b(1).cls', 'x/a+b(1).cls'));
  assert.ok(!matches('a.cls', 'x/abcls'));
});
