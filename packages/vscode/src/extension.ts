import * as vscode from 'vscode';
import { createProbe, ProbeConfig } from '@probe/core';

export function activate(context: vscode.ExtensionContext) {
  console.log('Probe E2E extension activated!');

  let runTestCommand = vscode.commands.registerCommand('probe.runTest', async () => {
    const targetUrl = vscode.workspace.getConfiguration('probe').get<string>('targetUrl');
    const apiKey = vscode.workspace.getConfiguration('probe').get<string>('apiKey');

    if (!targetUrl || !apiKey) {
      vscode.window.showErrorMessage('Please configure probe.targetUrl and probe.apiKey settings.');
      return;
    }

    const config: ProbeConfig = {
      targetUrl,
      apiKey,
      maxSteps: 30,
      headless: true,
      timeout: 30_000,
      retries: 3,
      logLevel: 'info',
      flowsDir: '.probe/flows',
      reportDir: '.probe/reports',
    };

    vscode.window.withProgress({
      location: vscode.ProgressLocation.Notification,
      title: "Probe is running autonomous E2E tests...",
      cancellable: false
    }, async () => {
      const probe = createProbe(config);
      try {
        const result = await probe.runAutonomousTest();
        if (result.summary.failed > 0) {
          vscode.window.showErrorMessage(`Probe test completed with failures! Passed: \${result.summary.passed}, Failed: \${result.summary.failed}`);
        } else {
          vscode.window.showInformationMessage('Probe tests completed successfully with no failures!');
        }
      } catch (err: any) {
        vscode.window.showErrorMessage(`Probe testing failed: \${err.message}`);
      }
    });
  });

  context.subscriptions.push(runTestCommand);
}

export function deactivate() {}
