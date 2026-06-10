import { IBrowserService } from '../interfaces/IBrowserService';
import { ToolRegistry } from './ToolRegistry';
import { Healer } from './Healer';
import { TestFlow } from '../entities/TestFlow';
import { TestResult, StepResult, Issue } from '../entities/TestResult';
import { logger } from '../utils/logger';

export class Player {
  constructor(
    private registry: ToolRegistry,
    private healer: Healer
  ) {}

  async play(flow: TestFlow, browser: IBrowserService): Promise<TestResult> {
    const startedAt = new Date().toISOString();
    const startTime = Date.now();
    const stepResults: StepResult[] = [];
    const issues: Issue[] = [];
    const screenshots: string[] = [];
    let healedCount = 0;

    logger.info({ flowId: flow.id, flowName: flow.name }, 'Starting replay of test flow');

    for (const step of flow.steps) {
      const stepStartTime = Date.now();
      let success = false;
      let error: string | undefined;
      let healed = false;
      let screenshot: string | undefined;
      let currentSelector = step.element?.selector;

      logger.info({ order: step.order, action: step.action }, 'Executing step');

      const tool = this.registry.getTool(step.action);
      if (!tool) {
        error = `Tool ${step.action} not found in registry`;
        issues.push({
          severity: 'critical',
          description: error,
          stepOrder: step.order,
        });
      } else {
        const params = { ...step.params };
        if (currentSelector) {
          params.selector = currentSelector;
        }

        try {
          const res = await tool.execute(params, browser);
          if (res.success) {
            success = true;
          } else {
            error = res.error || 'Unknown execution failure';
          }
        } catch (e: any) {
          error = e.message;
        }

        if (!success && currentSelector && error) {
          const screenshotName = `heal-attempt-${flow.id}-${step.order}`;
          screenshot = await browser.takeScreenshot(screenshotName).catch(() => undefined);
          if (screenshot) screenshots.push(screenshot);

          const healResult = await this.healer.heal(step, currentSelector, error, browser);
          if (healResult.success && healResult.healedSelector) {
            healed = true;
            healedCount++;
            currentSelector = healResult.healedSelector;
            if (step.element) {
              step.element.healed = true;
              step.element.previousSelectors = step.element.previousSelectors || [];
              step.element.previousSelectors.push(step.element.selector);
              step.element.selector = healResult.healedSelector;
            }

            params.selector = healResult.healedSelector;
            try {
              const retryRes = await tool.execute(params, browser);
              if (retryRes.success) {
                success = true;
                error = undefined;
              } else {
                error = retryRes.error || 'Failed again after healing';
              }
            } catch (e: any) {
              error = e.message;
            }
          }
        }
      }

      if (!screenshot) {
        const screenshotName = `step-${flow.id}-${step.order}`;
        screenshot = await browser.takeScreenshot(screenshotName).catch(() => undefined);
        if (screenshot) screenshots.push(screenshot);
      }

      const duration = Date.now() - stepStartTime;
      stepResults.push({
        stepId: step.id,
        order: step.order,
        action: step.action,
        params: step.params,
        success,
        duration,
        screenshot,
        error,
        healed,
      });

      if (!success && error) {
        issues.push({
          severity: 'high',
          description: `Step ${step.order} (${step.action}) failed: ${error}`,
          stepOrder: step.order,
          selector: currentSelector,
          screenshot,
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
      flowName: flow.name,
      mode: 'replay',
      startedAt,
      completedAt,
      duration,
      steps: stepResults,
      summary: {
        total: flow.steps.length,
        passed,
        failed,
        healed: healedCount,
        skipped: flow.steps.length - stepResults.length,
      },
      issues,
      screenshots,
      aiReasoning: healedCount > 0 ? [`Self-healed ${healedCount} broken selector(s)`] : [],
    };
  }
}
