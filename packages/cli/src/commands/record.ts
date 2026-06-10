import { createProbe, ProbeConfig } from '@probe/core';
import ora from 'ora';
import * as fs from 'fs';
import * as path from 'path';
import { logSuccess, logError, logInfo } from '../output/terminal.js';

export async function runRecordCommand(options: { url: string; name: string }) {
  const apiKey = process.env.OPENAI_API_KEY || 'dummy-key-for-recording';
  const config: ProbeConfig = {
    targetUrl: options.url,
    apiKey,
    maxSteps: 100,
    headless: false,
    timeout: 30_000,
    retries: 1,
    logLevel: 'info',
    flowsDir: '.probe/flows',
    reportDir: '.probe/reports',
  };

  const spinner = ora('Launching headed browser for recording...').start();
  const probe = createProbe(config);

  try {
    await probe.startRecord(options.url);
    spinner.stop();

    logInfo('Recording started! Perform actions in the browser window.');
    logInfo('Press Enter in this terminal when you are finished recording.');

    await new Promise<void>((resolve) => {
      process.stdin.once('data', () => {
        resolve();
      });
    });

    const flow = await probe.stopRecord(options.name);
    
    const flowsDir = path.resolve(config.flowsDir);
    if (!fs.existsSync(flowsDir)) {
      fs.mkdirSync(flowsDir, { recursive: true });
    }
    
    const flowPath = path.join(flowsDir, `${options.name}.json`);
    fs.writeFileSync(flowPath, JSON.stringify(flow, null, 2), 'utf-8');

    logSuccess(`Recording stopped. Saved test flow to ${flowPath}`);
  } catch (err: any) {
    spinner.stop();
    logError(`Recording failed: ${err.message}`);
    process.exit(1);
  }
}
