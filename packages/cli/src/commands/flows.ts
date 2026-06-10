import * as fs from 'fs';
import * as path from 'path';
import { logSuccess, logError, logInfo } from '../output/terminal.js';

export function runFlowsCommand() {
  const flowsDir = '.probe/flows';
  if (!fs.existsSync(flowsDir)) {
    logInfo('No recorded flows found. Recording directory does not exist.');
    return;
  }

  const files = fs.readdirSync(flowsDir).filter((file) => file.endsWith('.json'));
  if (files.length === 0) {
    logInfo('No recorded flows found.');
    return;
  }

  logSuccess(`Found ${files.length} flow(s):`);
  for (const file of files) {
    const name = path.basename(file, '.json');
    console.log(`  - ${name}`);
  }
}
