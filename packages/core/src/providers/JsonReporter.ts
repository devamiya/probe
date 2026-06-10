import { IReporter } from '../interfaces/IReporter';
import { TestResult } from '../entities/TestResult';
import { ProbeConfig } from '../config/schema';
import * as fs from 'fs';
import * as path from 'path';

export class JsonReporter implements IReporter {
  constructor(private config: ProbeConfig) {}

  async report(result: TestResult): Promise<void> {
    if (!fs.existsSync(this.config.reportDir)) {
      fs.mkdirSync(this.config.reportDir, { recursive: true });
    }

    const reportPath = path.join(this.config.reportDir, `report-${result.id}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(result, null, 2), 'utf-8');
  }
}
