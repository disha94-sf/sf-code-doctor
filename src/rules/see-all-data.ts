import { maskCommentsAndStrings } from '../apex';
import { RawFinding, Rule } from '../types';

// @IsTest(SeeAllData=true), alone or next to other parameters such as isParallel.
const ANNOTATION = /@\s*isTest\s*\(([^)]*)\)/gi;
const SEE_ALL_DATA = /\bSeeAllData\s*=\s*true\b/i;

function check(source: string): RawFinding[] {
  const code = maskCommentsAndStrings(source);
  const findings: RawFinding[] = [];
  ANNOTATION.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = ANNOTATION.exec(code))) {
    const param = m[1].match(SEE_ALL_DATA);
    if (!param) continue;
    findings.push({
      offset: m.index + m[0].indexOf('(') + 1 + param.index!,
      message:
        'SeeAllData=true makes the test read the org\'s real records, so it can pass in one org and fail in another. ' +
        'Create the data the test needs in the test (or a @TestSetup method) instead.',
    });
  }
  return findings;
}

export const seeAllDataRule: Rule = {
  id: 'see-all-data',
  description: 'Finds Apex tests that use @IsTest(SeeAllData=true).',
  severity: 'warning',
  appliesTo: (file) => /\.cls$/i.test(file),
  check: ({ source }) => check(source),
};
