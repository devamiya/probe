import { z } from 'zod';

export const ProbeConfigSchema = z.object({
  targetUrl: z.string().url(),
  apiKey: z.string().min(1),
  maxSteps: z.number().int().min(1).max(200).default(30),
  headless: z.boolean().default(true),
  timeout: z.number().default(30_000),
  retries: z.number().default(3),
  logLevel: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  flowsDir: z.string().default('.probe/flows'),
  reportDir: z.string().default('.probe/reports'),
});

export type ProbeConfig = z.infer<typeof ProbeConfigSchema>;
