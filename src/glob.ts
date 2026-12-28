/**
 * Turns a glob pattern into a regular expression that matches a whole
 * forward-slash path.
 *
 * - `**` matches any number of folders (including none)
 * - `*` matches anything except `/`
 * - `?` matches one character except `/`
 *
 * A pattern without a `/` matches a file or folder name at any depth,
 * so `node_modules` or `*.trigger` work as you would expect. A pattern
 * ending in `/` matches everything inside that folder.
 */
export function globToRegExp(pattern: string): RegExp {
  let glob = pattern.trim().replace(/\\/g, '/').replace(/^\.\//, '');
  if (glob.endsWith('/')) glob += '**';
  const anyDepth = !glob.includes('/');

  let re = '';
  for (let i = 0; i < glob.length; i++) {
    const ch = glob[i];
    if (ch === '*' && glob[i + 1] === '*') {
      // "**/" may match nothing at all, so "a/**/b" also matches "a/b".
      if (glob[i + 2] === '/') {
        re += '(?:.*/)?';
        i += 2;
      } else {
        re += '.*';
        i += 1;
      }
    } else if (ch === '*') {
      re += '[^/]*';
    } else if (ch === '?') {
      re += '[^/]';
    } else {
      re += ch.replace(/[.+^${}()|[\]\\]/g, '\\$&');
    }
  }

  // A bare name matches that name anywhere, and everything inside it if it is a folder.
  return anyDepth ? new RegExp(`(^|/)${re}(/|$)`) : new RegExp(`^${re}(/.*)?$`);
}

/** True if the forward-slash path matches any of the patterns. */
export function isIgnored(path: string, patterns: RegExp[]): boolean {
  return patterns.some((p) => p.test(path));
}
