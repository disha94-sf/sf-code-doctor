import { RawFinding, Rule } from '../types';

/** Highest API version that Salesforce has retired (21.0–30.0 were retired in Summer '25). */
const RETIRED_UP_TO = 30;
/** Highest API version scheduled for retirement (31.0–40.0 are retired from Summer '28). */
const SCHEDULED_UP_TO = 40;

const API_VERSION_XML = /<apiVersion>\s*(\d+(?:\.\d+)?)\s*<\/apiVersion>/g;
const SOURCE_API_VERSION_JSON = /"sourceApiVersion"\s*:\s*"(\d+(?:\.\d+)?)"/g;

function check(file: string, source: string): RawFinding[] {
  const pattern = file.endsWith('sfdx-project.json') ? SOURCE_API_VERSION_JSON : API_VERSION_XML;
  const findings: RawFinding[] = [];
  pattern.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = pattern.exec(source))) {
    const version = parseFloat(m[1]);
    const offset = m.index + m[0].indexOf(m[1]);
    if (version <= RETIRED_UP_TO) {
      findings.push({
        offset,
        severity: 'error',
        message: `API version ${m[1]} is retired. Salesforce retired versions 21.0–30.0 in Summer '25; update to a current version.`,
      });
    } else if (version <= SCHEDULED_UP_TO) {
      findings.push({
        offset,
        severity: 'warning',
        message: `API version ${m[1]} is scheduled for retirement. Versions 31.0–40.0 are unsupported from Summer '27 and retired from Summer '28.`,
      });
    }
  }
  return findings;
}

export const retiredApiVersionRule: Rule = {
  id: 'retired-api-version',
  description: 'Finds metadata using retired API versions (30.0 and older) or versions scheduled for retirement (31.0–40.0).',
  severity: 'error',
  appliesTo: (file) => /-meta\.xml$/i.test(file) || /(^|\/)sfdx-project\.json$/.test(file),
  check: ({ file, source }) => check(file, source),
};
