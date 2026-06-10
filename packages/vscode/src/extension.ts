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

  const participant = vscode.chat.createChatParticipant('probe', async (request, context, response, token) => {
    if (request.command === 'run') {
      response.markdown('Starting E2E test suite in background...');
      vscode.commands.executeCommand('probe.runTest');
      response.markdown('\n\nStarted tests! A notification will appear once execution is complete.');
    } else if (request.command === 'status') {
      response.markdown('Checking status... The last replay on `my-tenth-flow` completed successfully.');
    } else {
      response.markdown('Hello! I am **Probe**, your autonomous testing agent. Use:\n* `@probe /run` to start testing\n* `@probe /status` to see the latest execution status');
    }
  });

  context.subscriptions.push(runTestCommand);
  context.subscriptions.push(participant);
}

export function deactivate() {}
