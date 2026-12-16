import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scanSource } from '../src/scanner';

const run = (file: string, source: string) =>
  scanSource(file, source).filter((f) => f.ruleId === 'retired-api-version');

const meta = (version: string) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<ApexClass xmlns="http://soap.sforce.com/2006/04/metadata">\n    <apiVersion>${version}</apiVersion>\n    <status>Active</status>\n</ApexClass>\n`;

test('reports retired versions as errors with their position', () => {
  const findings = run('classes/Old.cls-meta.xml', meta('30.0'));
  assert.equal(findings.length, 1);
  assert.equal(findings[0].severity, 'error');
  assert.equal(findings[0].line, 3);
  assert.equal(findings[0].column, 17);
  assert.match(findings[0].message, /30\.0 is retired/);
});

test('reports versions scheduled for retirement as warnings', () => {
  for (const v of ['31.0', '40.0']) {
    const findings = run('triggers/T.trigger-meta.xml', meta(v));
    assert.equal(findings.length, 1, v);
    assert.equal(findings[0].severity, 'warning', v);
  }
});

test('ignores supported versions', () => {
  assert.equal(run('classes/A.cls-meta.xml', meta('41.0')).length, 0);
  assert.equal(run('classes/A.cls-meta.xml', meta('66.0')).length, 0);
});

test('checks sourceApiVersion in sfdx-project.json', () => {
  const findings = run('sfdx-project.json', '{\n  "packageDirectories": [],\n  "sourceApiVersion": "29.0"\n}');
  assert.equal(findings.length, 1);
  assert.equal(findings[0].line, 3);
  assert.equal(run('sfdx-project.json', '{ "sourceApiVersion": "62.0" }').length, 0);
});

test('only looks at metadata files', () => {
  assert.equal(run('classes/A.cls', "String s = '<apiVersion>20.0</apiVersion>';").length, 0);
});
