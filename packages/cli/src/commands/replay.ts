import { createProbe, ProbeConfig, TestFlow } from '@probe/core';
import ora from 'ora';
import * as fs from 'fs';
import * as path from 'path';
import { logSuccess, logError, logInfo, logWarning } from '../output/terminal.js';

export async function runReplayCommand(options: { flow: string; headless?: boolean }) {
  const apiKey = process.env.OPENAI_API_KEY || 'mock-key';
  if (apiKey === 'mock-key') {
    logWarning('OPENAI_API_KEY environment variable is not set. Running in Mock Mode.');
  }

  const flowsDir = '.probe/flows';
  const flowPath = path.resolve(flowsDir, `${options.flow}.json`);
  if (!fs.existsSync(flowPath)) {
    logError(`Flow file not found: ${flowPath}`);
    process.exit(1);
  }

  let flow: TestFlow;
  try {
    flow = JSON.parse(fs.readFileSync(flowPath, 'utf-8'));
  } catch (err: any) {
    logError(`Failed to parse flow file: ${err.message}`);
    process.exit(1);
  }

  const config: ProbeConfig = {
    targetUrl: flow.baseUrl,
    apiKey,
    maxSteps: flow.steps.length + 10,
    headless: options.headless !== undefined ? options.headless : true,
    timeout: 30_000,
    retries: 3,
    logLevel: 'info',
    flowsDir,
    reportDir: '.probe/reports',
  };

  const spinner = ora(`Replaying test flow "${options.flow}"...`).start();
  const probe = createProbe(config);

  try {
    const result = await probe.runReplay(flow);
    spinner.stop();

    logSuccess(`Replay completed in ${result.duration}ms.`);
    logInfo(`Summary: Passed: ${result.summary.passed}, Failed: ${result.summary.failed}, Healed: ${result.summary.healed}`);
    
    if (result.summary.healed > 0) {
      logSuccess(`Self-healing applied! Saving updated selectors back to ${flowPath}`);
      fs.writeFileSync(flowPath, JSON.stringify(flow, null, 2), 'utf-8');
    }

    if (result.issues.length > 0) {
      logError(`Replay failed with issues:`);
      for (const issue of result.issues) {
        console.log(`  - [${issue.severity.toUpperCase()}] ${issue.description}`);
      }
      process.exit(1);
    } else {
      logSuccess('All steps replayed successfully!');
    }
  } catch (err: any) {
    spinner.stop();
    logError(`Replay failed: ${err.message}`);
    process.exit(1);
  }
}
