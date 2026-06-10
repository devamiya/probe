import { ProbeConfig } from './schema';

export const DEFAULT_CONFIG: Partial<ProbeConfig> = {
  maxSteps: 30,
  headless: true,
  timeout: 30_000,
  retries: 3,
  logLevel: 'info',
  flowsDir: '.probe/flows',
  reportDir: '.probe/reports',
};
