import * as fs from 'fs';
import * as path from 'path';

export const CONFIG_FILE = '.sfcodedoctor.json';

export interface Config {
  /** Glob patterns of files and folders to skip. */
  ignore?: string[];
  /** Only run these rules. */
  rules?: string[];
  failOn?: 'error' | 'warning' | 'never';
}

const isStringArray = (v: unknown): v is string[] => Array.isArray(v) && v.every((s) => typeof s === 'string');

/**
 * Reads a config file. With no explicit path, looks for .sfcodedoctor.json
 * in `dir` and returns an empty config if there is none.
 */
export function loadConfig(explicitPath: string | undefined, dir: string = process.cwd()): Config {
  const file = explicitPath ?? path.join(dir, CONFIG_FILE);
  if (!fs.existsSync(file)) {
    if (explicitPath) throw new Error(`Config file not found: ${explicitPath}`);
    return {};
  }

  let data: unknown;
  try {
    data = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    throw new Error(`Could not read ${file}: ${(e as Error).message}`);
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    throw new Error(`${file} must contain a JSON object.`);
  }

  const raw = data as Record<string, unknown>;
  const config: Config = {};
  for (const key of Object.keys(raw)) {
    if (key === 'ignore' || key === 'rules') {
      if (!isStringArray(raw[key])) throw new Error(`"${key}" in ${file} must be a list of strings.`);
      config[key] = raw[key] as string[];
    } else if (key === 'failOn') {
      const v = raw[key];
      if (v !== 'error' && v !== 'warning' && v !== 'never') {
        throw new Error(`"failOn" in ${file} must be "error", "warning" or "never".`);
      }
      config.failOn = v;
    } else if (key !== '$schema') {
      throw new Error(`Unknown setting "${key}" in ${file}.`);
    }
  }
  return config;
}
