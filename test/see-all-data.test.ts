import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scanSource } from '../src/scanner';

const run = (source: string) => scanSource('ATest.cls', source).filter((f) => f.ruleId === 'see-all-data');

test('reports SeeAllData=true on a class and on a method', () => {
  const src = [
    '@IsTest(SeeAllData=true)',
    'private class ATest {',
    '  @isTest(seeAllData = TRUE)',
    '  static void usesOrgData() {}',
    '}',
  ].join('\n');
  const findings = run(src);
  assert.deepEqual(
    findings.map((f) => [f.line, f.column]),
    [
      [1, 9],
      [3, 11],
    ],
  );
  assert.equal(findings[0].severity, 'warning');
});

test('finds it next to other annotation parameters', () => {
  assert.equal(run('@IsTest(isParallel=false SeeAllData=true)\nprivate class ATest {}').length, 1);
});

test('ignores SeeAllData=false, plain @IsTest, comments and strings', () => {
  const src = [
    '@IsTest(SeeAllData=false)',
    'private class ATest {',
    '  // @IsTest(SeeAllData=true) was removed',
    "  static String note = '@IsTest(SeeAllData=true)';",
    '  @IsTest',
    '  static void ok() {}',
    '}',
  ].join('\n');
  assert.equal(run(src).length, 0);
});

test('can be turned off for one test', () => {
  const src = [
    '// sf-code-doctor-disable-next-line see-all-data',
    '@IsTest(SeeAllData=true)',
    'private class PricebookTest {}',
  ].join('\n');
  assert.equal(run(src).length, 0);
});
