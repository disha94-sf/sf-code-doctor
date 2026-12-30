# Changelog

All notable changes to this project are listed here.
This project follows [Semantic Versioning](https://semver.org/).

## [0.7.0] - 2026-12-30

### Added
- `see-all-data` rule (warning): finds Apex tests that use
  `@IsTest(SeeAllData=true)`, on a class or a method.

## [0.6.0] - 2026-12-28

### Added
- `--ignore <pattern>` skips files and folders that match a glob pattern
  (`*`, `**`, `?`). It can be given more than once.
- Settings can be kept in a `.sfcodedoctor.json` file (`ignore`, `rules`,
  `failOn`), or in any file passed with `--config`. Command-line options take
  priority. Unknown settings are reported instead of being silently ignored.

## [0.5.0] - 2026-12-16

### Added
- `retired-api-version` rule: reports API versions 30.0 and older (retired by
  Salesforce in Summer '25) as errors, and 31.0–40.0 (retired from Summer '28)
  as warnings, in `-meta.xml` files and `sfdx-project.json`.
- Rules can now set the severity of each finding.

## [0.4.0] - 2026-11-25

### Added
- `--format sarif` output (SARIF 2.1.0) for GitHub code scanning, with a
  ready-to-use workflow in the README.
- `toSarif()` is exported for use as a library.

## [0.3.0] - 2026-11-23

### Added
- `test-without-assert` rule (warning): finds Apex test methods that never
  assert anything. Supports `@IsTest` (with or without parameters) and the
  older `testMethod` keyword.

## [0.2.0] - 2026-11-23

### Added
- `missing-sharing` rule (warning): finds Apex classes that run queries or DML
  without declaring `with`, `without` or `inherited` sharing.

## [0.1.0] - 2026-11-23

### Added
- `hardcoded-id` rule: finds Salesforce record IDs in Apex and Flows.
- `soql-dml-in-loop` rule: finds queries and DML inside loops.
- Command-line interface with text and JSON output, `--rules`, `--fail-on` and `--list-rules`.
- `// sf-code-doctor-disable-next-line` suppression comments.
