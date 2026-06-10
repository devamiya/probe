import { createProbe, ProbeConfig } from '@probe/core';
import ora from 'ora';
import { logSuccess, logError, logInfo, logWarning } from '../output/terminal.js';

export async function runTestCommand(options: { url: string; goal?: string; maxSteps?: number; headless?: boolean }) {
  const apiKey = process.env.OPENAI_API_KEY || 'mock-key';
  if (apiKey === 'mock-key') {
    logWarning('OPENAI_API_KEY environment variable is not set. Running in Mock Mode.');
  }

  const config: ProbeConfig = {
    targetUrl: options.url,
    apiKey,
    maxSteps: Number(options.maxSteps) || 30,
    headless: options.headless !== undefined ? options.headless : true,
    timeout: 30_000,
    retries: 3,
    logLevel: 'info',
    flowsDir: '.probe/flows',
    reportDir: '.probe/reports',
  };

  const spinner = ora('Initializing Probe AI testing agent...').start();
  const probe = createProbe(config);
  
  spinner.text = 'Running autonomous test...';
  try {
    const result = await probe.runAutonomousTest(options.goal);
    spinner.stop();

    logSuccess(`Test run completed in ${result.duration}ms.`);
    logInfo(`Summary: Passed: ${result.summary.passed}, Failed: ${result.summary.failed}, Healed: ${result.summary.healed}`);
    
    if (result.issues.length > 0) {
      logError(`Found ${result.issues.length} issue(s):`);
      for (const issue of result.issues) {
        console.log(`  - [${issue.severity.toUpperCase()}] ${issue.description}`);
      }
    } else {
      logSuccess('No issues detected!');
    }
  } catch (err: any) {
    spinner.stop();
    logError(`Execution failed: ${err.message}`);
    process.exit(1);
  }
}
