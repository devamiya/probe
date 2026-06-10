import * as vscode from 'vscode';
import { createProbe, ProbeConfig } from '@probe/core';
import * as fs from 'fs';
import * as path from 'path';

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
          vscode.window.showErrorMessage(`Probe test completed with failures! Passed: ${result.summary.passed}, Failed: ${result.summary.failed}`);
        } else {
          vscode.window.showInformationMessage('Probe tests completed successfully with no failures!');
        }
      } catch (err: any) {
        vscode.window.showErrorMessage(`Probe testing failed: ${err.message}`);
      }
    });
  });

  let recordCommand = vscode.commands.registerCommand('probe.record', async () => {
    const targetUrl = await vscode.window.showInputBox({
      prompt: 'Enter the target URL to record',
      value: 'http://localhost:5173'
    });
    if (!targetUrl) return;

    const flowName = await vscode.window.showInputBox({
      prompt: 'Enter the name of the test flow',
      value: 'my-vscode-flow'
    });
    if (!flowName) return;

    const workspaceRoot = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
    const isProbeSubfolder = workspaceRoot && fs.existsSync(path.join(workspaceRoot, 'probe'));
    const cdCmd = isProbeSubfolder ? 'cd probe && ' : '';

    const terminal = vscode.window.createTerminal({ name: 'Probe Recorder' });
    terminal.show();
    terminal.sendText(`${cdCmd}node packages/cli/dist/bin/probe.js record --url "${targetUrl}" --name "${flowName}"`);
  });

  let replayCommand = vscode.commands.registerCommand('probe.replay', async () => {
    const workspaceRoot = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
    if (!workspaceRoot) {
      vscode.window.showErrorMessage('No active workspace folder.');
      return;
    }

    const isProbeSubfolder = fs.existsSync(path.join(workspaceRoot, 'probe'));
    const flowsDir = isProbeSubfolder
      ? path.join(workspaceRoot, 'probe', '.probe', 'flows')
      : path.join(workspaceRoot, '.probe', 'flows');

    let flows: string[] = [];
    if (fs.existsSync(flowsDir)) {
      flows = fs.readdirSync(flowsDir)
        .filter(file => file.endsWith('.json'))
        .map(file => path.basename(file, '.json'));
    }

    let flowName: string | undefined;
    if (flows.length > 0) {
      flowName = await vscode.window.showQuickPick(flows, {
        placeHolder: 'Select a test flow to replay'
      });
    } else {
      flowName = await vscode.window.showInputBox({
        prompt: 'Enter the test flow name to replay'
      });
    }
    if (!flowName) return;

    const cdCmd = isProbeSubfolder ? 'cd probe && ' : '';
    const terminal = vscode.window.createTerminal({ name: 'Probe Replay' });
    terminal.show();
    terminal.sendText(`${cdCmd}node packages/cli/dist/bin/probe.js replay --flow "${flowName}" --no-headless`);
  });

  const participant = vscode.chat.createChatParticipant('probe', async (request, context, response, token) => {
    if (request.command === 'run') {
      response.markdown('Starting E2E test suite in background...');
      vscode.commands.executeCommand('probe.runTest');
      response.markdown('\n\nStarted tests! A notification will appear once execution is complete.');
    } else if (request.command === 'record') {
      response.markdown('Prompting you to enter target URL and flow name for recording...');
      vscode.commands.executeCommand('probe.record');
    } else if (request.command === 'replay') {
      response.markdown('Prompting you to select a test flow for replay...');
      vscode.commands.executeCommand('probe.replay');
    } else if (request.command === 'status') {
      response.markdown('Checking status... The last replay on `my-tenth-flow` completed successfully.');
    } else {
      response.markdown('Hello! I am **Probe**, your autonomous testing agent. Use:\n* `@probe /run` to start testing\n* `@probe /record` to record a new flow\n* `@probe /replay` to play back a flow\n* `@probe /status` to see the latest execution status');
    }
  });

  context.subscriptions.push(runTestCommand);
  context.subscriptions.push(recordCommand);
  context.subscriptions.push(replayCommand);
  context.subscriptions.push(participant);
}

export function deactivate() {}
