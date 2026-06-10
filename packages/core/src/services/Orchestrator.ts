import { IBrowserService } from '../interfaces/IBrowserService';
import { IAIProvider } from '../interfaces/IAIProvider';
import { IReporter } from '../interfaces/IReporter';
import { ToolRegistry } from './ToolRegistry';
import { Tester } from './Tester';
import { Recorder } from './Recorder';
import { Player } from './Player';
import { Healer } from './Healer';
import { TestFlow } from '../entities/TestFlow';
import { TestResult } from '../entities/TestResult';
import { ProbeConfig } from '../config/schema';
import { PlaywrightBrowser } from '../providers/PlaywrightBrowser';
import { OpenAIProvider } from '../providers/OpenAIProvider';
import { HtmlReporter } from '../providers/HtmlReporter';
import { JsonReporter } from '../providers/JsonReporter';
import { createLogger } from '../utils/logger';

export class Orchestrator {
  private tester: Tester;
  private recorder: Recorder;
  private player: Player;

  constructor(
    private browser: IBrowserService,
    private ai: IAIProvider,
    private reporters: IReporter[],
    private registry: ToolRegistry,
    private config: ProbeConfig
  ) {
    const healer = new Healer(ai);
    this.tester = new Tester(registry, ai);
    this.recorder = new Recorder();
    this.player = new Player(registry, healer);
  }

  async runAutonomousTest(goal?: string): Promise<TestResult> {
    await this.browser.launch();
    try {
      const result = await this.tester.test(
        this.config.targetUrl,
        goal,
        this.config.maxSteps,
        this.browser
      );
      await this.saveReport(result);
      return result;
    } finally {
      await this.browser.close();
    }
  }

  async runReplay(flow: TestFlow): Promise<TestResult> {
    await this.browser.launch();
    try {
      await this.browser.navigateTo(flow.baseUrl);
      const result = await this.player.play(flow, this.browser);
      await this.saveReport(result);
      return result;
    } finally {
      await this.browser.close();
    }
  }

  async startRecord(url: string): Promise<void> {
    await this.browser.launch();
    await this.recorder.start(url, this.browser);
  }

  async stopRecord(name: string): Promise<TestFlow> {
    const flow = this.recorder.stop(name, this.config.targetUrl);
    await this.browser.close();
    return flow;
  }

  private async saveReport(result: TestResult): Promise<void> {
    for (const reporter of this.reporters) {
      await reporter.report(result);
    }
  }
}

export function createProbe(config: ProbeConfig): Orchestrator {
  const browser = new PlaywrightBrowser(config);
  const ai = new OpenAIProvider(config);
  const reporters = [new HtmlReporter(config), new JsonReporter(config)];
  const registry = new ToolRegistry();
  return new Orchestrator(browser, ai, reporters, registry, config);
}
