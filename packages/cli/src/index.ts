import { Command } from 'commander';
import { runTestCommand } from './commands/test.js';
import { runRecordCommand } from './commands/record.js';
import { runReplayCommand } from './commands/replay.js';
import { runFlowsCommand } from './commands/flows.js';
import dotenv from 'dotenv';

dotenv.config();

export function setupCli() {
  const program = new Command();

  program
    .name('probe')
    .description('Probe: Enterprise-Grade AI E2E Testing Agent')
    .version('0.1.0');

  program
    .command('test')
    .description('Run autonomous AI E2E tests on target URL')
    .requiredOption('--url <url>', 'The target web application URL to test')
    .option('--goal <goal>', 'Specific testing goal or flow to explore')
    .option('--max-steps <steps>', 'Max steps for AI testing agent to take', '30')
    .option('--no-headless', 'Watch tests live in a visible headed browser')
    .action(async (options) => {
      await runTestCommand(options);
    });

  program
    .command('record')
    .description('Start headed browser to record test flow steps')
    .requiredOption('--url <url>', 'The target web application URL')
    .requiredOption('--name <name>', 'Name of the flow to save')
    .action(async (options) => {
      await runRecordCommand(options);
    });

  program
    .command('replay')
    .description('Replay a previously recorded test flow')
    .requiredOption('--flow <flowName>', 'Name of the recorded test flow to replay')
    .option('--no-headless', 'Watch replay live in a visible headed browser')
    .action(async (options) => {
      await runReplayCommand(options);
    });

  program
    .command('flows')
    .description('List all available recorded test flows')
    .action(() => {
      runFlowsCommand();
    });

  return program;
}
