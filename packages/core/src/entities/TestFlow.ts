import { TestStep } from './TestStep';

export interface TestFlow {
  id: string;
  name: string;
  version: number;
  createdAt: string;
  updatedAt: string;
  baseUrl: string;
  tags: string[];
  steps: TestStep[];
  metadata: {
    recordedBy: 'human' | 'ai';
    healCount: number;
    lastRunAt?: string;
    lastRunResult?: 'passed' | 'failed';
  };
}
