import { Rule } from '../types';
import { hardcodedIdRule } from './hardcoded-id';
import { missingSharingRule } from './missing-sharing';
import { retiredApiVersionRule } from './retired-api-version';
import { soqlDmlInLoopRule } from './soql-dml-in-loop';
import { testWithoutAssertRule } from './test-without-assert';

/** Every rule the scanner knows about. Add new rules here. */
export const allRules: Rule[] = [hardcodedIdRule, soqlDmlInLoopRule, missingSharingRule, testWithoutAssertRule, retiredApiVersionRule];
