import { IBrowserService } from '../interfaces/IBrowserService';
import { IAIProvider, AIMessage } from '../interfaces/IAIProvider';
import { ToolRegistry } from './ToolRegistry';
import { TestResult, StepResult, Issue } from '../entities/TestResult';
import { logger } from '../utils/logger';

export class Tester {
  constructor(
    private registry: ToolRegistry,
    private ai: IAIProvider
  ) {}

  async test(
    url: string,
    goal: string | undefined,
    maxSteps: number,
    browser: IBrowserService
  ): Promise<TestResult> {
    const startedAt = new Date().toISOString();
    const startTime = Date.now();
    const stepResults: StepResult[] = [];
    const issues: Issue[] = [];
    const screenshots: string[] = [];
    const aiReasoning: string[] = [];

    logger.info({ url, goal }, 'Starting autonomous AI testing session');
    
    await browser.navigateTo(url);

    const systemInstruction = `You are Probe, an autonomous E2E testing agent. 
Your goal is to test the web application at the current URL.
${goal ? `Target goal: "${goal}"` : 'Your goal is to explore the application, test form entries, clicks, navigation, and discover any bugs, visual defects, console errors or broken flows.'}

You have a set of tools you can call. You must inspect the page, choose the next logical testing step, and execute it. 
Continue the loop until you've successfully verified the functionality or found critical issues. 
Always explain your reasoning before making a tool call.`;

    const chatHistory: AIMessage[] = [];

    for (let stepOrder = 1; stepOrder <= maxSteps; stepOrder++) {
      logger.info({ stepOrder }, 'AI loop step started');

      const pageStateStr = await browser.getPageState();
      const pageState = JSON.parse(pageStateStr);

      const screenshotName = `auto-step-${stepOrder}`;
      const screenshot = await browser.takeScreenshot(screenshotName).catch(() => undefined);
      if (screenshot) screenshots.push(screenshot);

      chatHistory.push({
        role: 'user',
        content: `Current Page State:
Title: ${pageState.title}
URL: ${pageState.url}
Interactive Elements: ${JSON.stringify(pageState.elements, null, 2)}
Please decide the next action.`,
      });

      try {
        const response = await this.ai.getChatCompletion(
          chatHistory,
          this.registry.getAsAiTools(),
          systemInstruction
        );

        const aiMsg = response.message;
        chatHistory.push(aiMsg);

        if (aiMsg.content) {
          aiReasoning.push(`Step ${stepOrder}: ${aiMsg.content}`);
          logger.info({ content: aiMsg.content }, 'AI thought');
        }

        if (aiMsg.toolCalls && aiMsg.toolCalls.length > 0) {
          const tc = aiMsg.toolCalls[0];
          logger.info({ tool: tc.function.name, args: tc.function.arguments }, 'AI requested tool execution');

          const tool = this.registry.getTool(tc.function.name);
          let success = false;
          let error: string | undefined;
          let resultData: any = null;

          const toolStartTime = Date.now();
          if (!tool) {
            error = `Tool ${tc.function.name} not found`;
          } else {
            try {
              const args = JSON.parse(tc.function.arguments);
              const res = await tool.execute(args, browser);
              success = res.success;
              error = res.error;
              resultData = res;
            } catch (err: any) {
              error = err.message;
            }
          }

          const duration = Date.now() - toolStartTime;
          stepResults.push({
            order: stepOrder,
            action: tc.function.name,
            params: JSON.parse(tc.function.arguments),
            success,
            duration,
            screenshot,
            error,
          });

          chatHistory.push({
            role: 'tool',
            name: tc.function.name,
            toolCallId: tc.id,
            content: JSON.stringify({
              success,
              error,
              data: resultData,
            }),
          });

          if (!success && error) {
            issues.push({
              severity: 'medium',
              description: `Tool ${tc.function.name} failed: ${error}`,
              stepOrder,
              screenshot,
            });
          }
        } else {
          logger.info('AI decided to finish testing');
          break;
        }

      } catch (err: any) {
        logger.error({ err }, 'AI completion loop encountered error');
        issues.push({
          severity: 'critical',
          description: `AI loop error: ${err.message}`,
          stepOrder,
        });
        break;
      }
    }

    const completedAt = new Date().toISOString();
    const duration = Date.now() - startTime;
    const passed = stepResults.filter((s) => s.success).length;
    const failed = stepResults.filter((s) => !s.success).length;

    return {
      id: Math.random().toString(36).substring(7),
      flowName: goal ? `Goal: ${goal}` : 'Autonomous Exploration',
      mode: goal ? 'goal' : 'ai',
      startedAt,
      completedAt,
      duration,
      steps: stepResults,
      summary: {
        total: stepResults.length,
        passed,
        failed,
        healed: 0,
        skipped: 0,
      },
      issues,
      screenshots,
      aiReasoning,
    };
  }
}
