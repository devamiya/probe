export interface StepResult {
  stepId?: string;
  order: number;
  action: string;
  params: Record<string, unknown>;
  success: boolean;
  duration: number;
  screenshot?: string;
  error?: string;
  healed?: boolean;
}

export interface Issue {
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  stepOrder?: number;
  selector?: string;
  screenshot?: string;
}

export interface TestResult {
  id: string;
  flowName?: string;
  mode: 'ai' | 'goal' | 'replay';
  startedAt: string;
  completedAt: string;
  duration: number;
  steps: StepResult[];
  summary: {
    total: number;
    passed: number;
    failed: number;
    healed: number;
    skipped: number;
  };
  issues: Issue[];
  screenshots: string[];
  aiReasoning: string[];
}
