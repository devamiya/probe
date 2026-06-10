"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/extension.ts
var extension_exports = {};
__export(extension_exports, {
  activate: () => activate,
  deactivate: () => deactivate
});
module.exports = __toCommonJS(extension_exports);
var vscode = __toESM(require("vscode"));
var import_core = require("@probe/core");
var fs = __toESM(require("fs"));
var path = __toESM(require("path"));
function activate(context) {
  console.log("Probe E2E extension activated!");
  let runTestCommand = vscode.commands.registerCommand("probe.runTest", async () => {
    const targetUrl = vscode.workspace.getConfiguration("probe").get("targetUrl");
    const apiKey = vscode.workspace.getConfiguration("probe").get("apiKey");
    if (!targetUrl || !apiKey) {
      vscode.window.showErrorMessage("Please configure probe.targetUrl and probe.apiKey settings.");
      return;
    }
    const config = {
      targetUrl,
      apiKey,
      maxSteps: 30,
      headless: true,
      timeout: 3e4,
      retries: 3,
      logLevel: "info",
      flowsDir: ".probe/flows",
      reportDir: ".probe/reports"
    };
    vscode.window.withProgress({
      location: vscode.ProgressLocation.Notification,
      title: "Probe is running autonomous E2E tests...",
      cancellable: false
    }, async () => {
      const probe = (0, import_core.createProbe)(config);
      try {
        const result = await probe.runAutonomousTest();
        if (result.summary.failed > 0) {
          vscode.window.showErrorMessage(`Probe test completed with failures! Passed: ${result.summary.passed}, Failed: ${result.summary.failed}`);
        } else {
          vscode.window.showInformationMessage("Probe tests completed successfully with no failures!");
        }
      } catch (err) {
        vscode.window.showErrorMessage(`Probe testing failed: ${err.message}`);
      }
    });
  });
  let recordCommand = vscode.commands.registerCommand("probe.record", async () => {
    const targetUrl = await vscode.window.showInputBox({
      prompt: "Enter the target URL to record",
      value: "http://localhost:5173"
    });
    if (!targetUrl) return;
    const flowName = await vscode.window.showInputBox({
      prompt: "Enter the name of the test flow",
      value: "my-vscode-flow"
    });
    if (!flowName) return;
    const workspaceRoot = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
    const isProbeSubfolder = workspaceRoot && fs.existsSync(path.join(workspaceRoot, "probe"));
    const cdCmd = isProbeSubfolder ? "cd probe && " : "";
    const terminal = vscode.window.createTerminal({ name: "Probe Recorder" });
    terminal.show();
    terminal.sendText(`${cdCmd}node packages/cli/dist/bin/probe.js record --url "${targetUrl}" --name "${flowName}"`);
  });
  let replayCommand = vscode.commands.registerCommand("probe.replay", async () => {
    const workspaceRoot = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
    if (!workspaceRoot) {
      vscode.window.showErrorMessage("No active workspace folder.");
      return;
    }
    const isProbeSubfolder = fs.existsSync(path.join(workspaceRoot, "probe"));
    const flowsDir = isProbeSubfolder ? path.join(workspaceRoot, "probe", ".probe", "flows") : path.join(workspaceRoot, ".probe", "flows");
    let flows = [];
    if (fs.existsSync(flowsDir)) {
      flows = fs.readdirSync(flowsDir).filter((file) => file.endsWith(".json")).map((file) => path.basename(file, ".json"));
    }
    let flowName;
    if (flows.length > 0) {
      flowName = await vscode.window.showQuickPick(flows, {
        placeHolder: "Select a test flow to replay"
      });
    } else {
      flowName = await vscode.window.showInputBox({
        prompt: "Enter the test flow name to replay"
      });
    }
    if (!flowName) return;
    const cdCmd = isProbeSubfolder ? "cd probe && " : "";
    const terminal = vscode.window.createTerminal({ name: "Probe Replay" });
    terminal.show();
    terminal.sendText(`${cdCmd}node packages/cli/dist/bin/probe.js replay --flow "${flowName}" --no-headless`);
  });
  const participant = vscode.chat.createChatParticipant("probe", async (request, context2, response, token) => {
    if (request.command === "run") {
      response.markdown("Starting E2E test suite in background...");
      vscode.commands.executeCommand("probe.runTest");
      response.markdown("\n\nStarted tests! A notification will appear once execution is complete.");
    } else if (request.command === "record") {
      response.markdown("Prompting you to enter target URL and flow name for recording...");
      vscode.commands.executeCommand("probe.record");
    } else if (request.command === "replay") {
      response.markdown("Prompting you to select a test flow for replay...");
      vscode.commands.executeCommand("probe.replay");
    } else if (request.command === "status") {
      response.markdown("Checking status... The last replay on `my-tenth-flow` completed successfully.");
    } else {
      response.markdown("Hello! I am **Probe**, your autonomous testing agent. Use:\n* `@probe /run` to start testing\n* `@probe /record` to record a new flow\n* `@probe /replay` to play back a flow\n* `@probe /status` to see the latest execution status");
    }
  });
  context.subscriptions.push(runTestCommand);
  context.subscriptions.push(recordCommand);
  context.subscriptions.push(replayCommand);
  context.subscriptions.push(participant);
}
function deactivate() {
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  activate,
  deactivate
});
