import { TestResult } from '../entities/TestResult';

export interface IReporter {
  report(result: TestResult): Promise<void>;
}
