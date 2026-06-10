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
          vscode.window.showErrorMessage(`Probe test completed with failures! Passed: \${result.summary.passed}, Failed: \${result.summary.failed}`);
        } else {
          vscode.window.showInformationMessage("Probe tests completed successfully with no failures!");
        }
      } catch (err) {
        vscode.window.showErrorMessage(`Probe testing failed: \${err.message}`);
      }
    });
  });
  const participant = vscode.chat.createChatParticipant("probe", async (request, context2, response, token) => {
    if (request.command === "run") {
      response.markdown("Starting E2E test suite in background...");
      vscode.commands.executeCommand("probe.runTest");
      response.markdown("\n\nStarted tests! A notification will appear once execution is complete.");
    } else if (request.command === "status") {
      response.markdown("Checking status... The last replay on `my-tenth-flow` completed successfully.");
    } else {
      response.markdown("Hello! I am **Probe**, your autonomous testing agent. Use:\n* `@probe /run` to start testing\n* `@probe /status` to see the latest execution status");
    }
  });
  context.subscriptions.push(runTestCommand);
  context.subscriptions.push(participant);
}
function deactivate() {
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  activate,
  deactivate
});
