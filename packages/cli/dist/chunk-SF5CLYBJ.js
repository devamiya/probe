// src/index.ts
import { Command } from "commander";

// src/commands/test.ts
import { createProbe } from "@probe/core";
import ora from "ora";

// src/output/terminal.ts
import chalk from "chalk";
var logSuccess = (msg) => {
  console.log(`${chalk.green("\u2714")} ${msg}`);
};
var logError = (msg) => {
  console.error(`${chalk.red("\u2716")} ${msg}`);
};
var logInfo = (msg) => {
  console.log(`${chalk.blue("\u2139")} ${msg}`);
};
var logWarning = (msg) => {
  console.log(`${chalk.yellow("\u26A0")} ${msg}`);
};

// src/commands/test.ts
async function runTestCommand(options) {
  const apiKey = process.env.OPENAI_API_KEY || "mock-key";
  if (apiKey === "mock-key") {
    logWarning("OPENAI_API_KEY environment variable is not set. Running in Mock Mode.");
  }
  const config = {
    targetUrl: options.url,
    apiKey,
    maxSteps: Number(options.maxSteps) || 30,
    headless: options.headless !== void 0 ? options.headless : true,
    timeout: 3e4,
    retries: 3,
    logLevel: "info",
    flowsDir: ".probe/flows",
    reportDir: ".probe/reports"
  };
  const spinner = ora("Initializing Probe AI testing agent...").start();
  const probe = createProbe(config);
  spinner.text = "Running autonomous test...";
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
      logSuccess("No issues detected!");
    }
  } catch (err) {
    spinner.stop();
    logError(`Execution failed: ${err.message}`);
    process.exit(1);
  }
}

// src/commands/record.ts
import { createProbe as createProbe2 } from "@probe/core";
import ora2 from "ora";
import * as fs from "fs";
import * as path from "path";
async function runRecordCommand(options) {
  const apiKey = process.env.OPENAI_API_KEY || "dummy-key-for-recording";
  const config = {
    targetUrl: options.url,
    apiKey,
    maxSteps: 100,
    headless: false,
    timeout: 3e4,
    retries: 1,
    logLevel: "info",
    flowsDir: ".probe/flows",
    reportDir: ".probe/reports"
  };
  const spinner = ora2("Launching headed browser for recording...").start();
  const probe = createProbe2(config);
  try {
    await probe.startRecord(options.url);
    spinner.stop();
    logInfo("Recording started! Perform actions in the browser window.");
    logInfo("Press Enter in this terminal when you are finished recording.");
    await new Promise((resolve3) => {
      process.stdin.once("data", () => {
        resolve3();
      });
    });
    const flow = await probe.stopRecord(options.name);
    const flowsDir = path.resolve(config.flowsDir);
    if (!fs.existsSync(flowsDir)) {
      fs.mkdirSync(flowsDir, { recursive: true });
    }
    const flowPath = path.join(flowsDir, `${options.name}.json`);
    fs.writeFileSync(flowPath, JSON.stringify(flow, null, 2), "utf-8");
    logSuccess(`Recording stopped. Saved test flow to ${flowPath}`);
  } catch (err) {
    spinner.stop();
    logError(`Recording failed: ${err.message}`);
    process.exit(1);
  }
}

// src/commands/replay.ts
import { createProbe as createProbe3 } from "@probe/core";
import ora3 from "ora";
import * as fs2 from "fs";
import * as path2 from "path";
async function runReplayCommand(options) {
  const apiKey = process.env.OPENAI_API_KEY || "mock-key";
  if (apiKey === "mock-key") {
    logWarning("OPENAI_API_KEY environment variable is not set. Running in Mock Mode.");
  }
  const flowsDir = ".probe/flows";
  const flowPath = path2.resolve(flowsDir, `${options.flow}.json`);
  if (!fs2.existsSync(flowPath)) {
    logError(`Flow file not found: ${flowPath}`);
    process.exit(1);
  }
  let flow;
  try {
    flow = JSON.parse(fs2.readFileSync(flowPath, "utf-8"));
  } catch (err) {
    logError(`Failed to parse flow file: ${err.message}`);
    process.exit(1);
  }
  const config = {
    targetUrl: flow.baseUrl,
    apiKey,
    maxSteps: flow.steps.length + 10,
    headless: options.headless !== void 0 ? options.headless : true,
    timeout: 3e4,
    retries: 3,
    logLevel: "info",
    flowsDir,
    reportDir: ".probe/reports"
  };
  const spinner = ora3(`Replaying test flow "${options.flow}"...`).start();
  const probe = createProbe3(config);
  try {
    const result = await probe.runReplay(flow);
    spinner.stop();
    logSuccess(`Replay completed in ${result.duration}ms.`);
    logInfo(`Summary: Passed: ${result.summary.passed}, Failed: ${result.summary.failed}, Healed: ${result.summary.healed}`);
    if (result.summary.healed > 0) {
      logSuccess(`Self-healing applied! Saving updated selectors back to ${flowPath}`);
      fs2.writeFileSync(flowPath, JSON.stringify(flow, null, 2), "utf-8");
    }
    if (result.issues.length > 0) {
      logError(`Replay failed with issues:`);
      for (const issue of result.issues) {
        console.log(`  - [${issue.severity.toUpperCase()}] ${issue.description}`);
      }
      process.exit(1);
    } else {
      logSuccess("All steps replayed successfully!");
    }
  } catch (err) {
    spinner.stop();
    logError(`Replay failed: ${err.message}`);
    process.exit(1);
  }
}

// src/commands/flows.ts
import * as fs3 from "fs";
import * as path3 from "path";
function runFlowsCommand() {
  const flowsDir = ".probe/flows";
  if (!fs3.existsSync(flowsDir)) {
    logInfo("No recorded flows found. Recording directory does not exist.");
    return;
  }
  const files = fs3.readdirSync(flowsDir).filter((file) => file.endsWith(".json"));
  if (files.length === 0) {
    logInfo("No recorded flows found.");
    return;
  }
  logSuccess(`Found ${files.length} flow(s):`);
  for (const file of files) {
    const name = path3.basename(file, ".json");
    console.log(`  - ${name}`);
  }
}

// src/index.ts
import dotenv from "dotenv";
dotenv.config();
function setupCli() {
  const program = new Command();
  program.name("probe").description("Probe: Enterprise-Grade AI E2E Testing Agent").version("0.1.0");
  program.command("test").description("Run autonomous AI E2E tests on target URL").requiredOption("--url <url>", "The target web application URL to test").option("--goal <goal>", "Specific testing goal or flow to explore").option("--max-steps <steps>", "Max steps for AI testing agent to take", "30").option("--no-headless", "Watch tests live in a visible headed browser").action(async (options) => {
    await runTestCommand(options);
  });
  program.command("record").description("Start headed browser to record test flow steps").requiredOption("--url <url>", "The target web application URL").requiredOption("--name <name>", "Name of the flow to save").action(async (options) => {
    await runRecordCommand(options);
  });
  program.command("replay").description("Replay a previously recorded test flow").requiredOption("--flow <flowName>", "Name of the recorded test flow to replay").option("--no-headless", "Watch replay live in a visible headed browser").action(async (options) => {
    await runReplayCommand(options);
  });
  program.command("flows").description("List all available recorded test flows").action(() => {
    runFlowsCommand();
  });
  return program;
}

export {
  setupCli
};
