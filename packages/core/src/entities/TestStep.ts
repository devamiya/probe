export interface TestStep {
  id: string;
  order: number;
  action: string;
  params: Record<string, unknown>;
  intent: string;                    // Human-readable description
  element?: {
    role: string;
    name: string;
    testId?: string;
    selector: string;
    healed?: boolean;                // Was this selector auto-healed?
    previousSelectors?: string[];    // History of healed selectors
  };
  expectedOutcome?: string;
  screenshot?: string;
}
