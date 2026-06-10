import { IBrowserService } from '../interfaces/IBrowserService';
import { TestFlow } from '../entities/TestFlow';
import { TestStep } from '../entities/TestStep';
import { logger } from '../utils/logger';

export class Recorder {
  private steps: TestStep[] = [];
  private stepCount = 0;

  async start(url: string, browser: IBrowserService): Promise<void> {
    this.steps = [];
    this.stepCount = 0;
    
    logger.info({ url }, 'Starting recording session');
    await browser.navigateTo(url);
    const page = browser.getPage();

    page.on('console', msg => logger.info({ text: msg.text() }, 'Browser console message'));
    page.on('pageerror', err => logger.error({ err }, 'Browser page error'));

    await page.exposeBinding('probeRecordEvent', async (source, event: { type: string; selector: string; value?: string; tagName: string }) => {
      this.stepCount++;
      const step: TestStep = {
        id: `recorded-${this.stepCount}-${Math.random().toString(36).substring(7)}`,
        order: this.stepCount,
        action: event.type === 'click' ? 'click_element' : 'type_text',
        params: event.type === 'click' ? { selector: event.selector } : { selector: event.selector, text: event.value || '' },
        intent: `${event.type === 'click' ? 'Click' : 'Type into'} ${event.tagName.toLowerCase()} ${event.selector}`,
        element: {
          role: event.type === 'click' ? 'button' : 'textbox',
          name: event.selector,
          selector: event.selector,
        },
      };
      
      this.steps.push(step);
      logger.info({ step }, 'Recorded step');
    });

    await page.addInitScript(() => {
      const getSelector = (el: Element): string => {
        if (el.id) return `#${el.id}`;
        if (el.getAttribute('data-testid')) return `[data-testid="${el.getAttribute('data-testid')}"]`;
        let selector = el.tagName.toLowerCase();
        const name = el.getAttribute('name');
        if (name) selector += `[name="${name}"]`;
        return selector;
      };

      document.addEventListener('click', (e) => {
        const target = e.target as Element;
        if (target) {
          (window as any).probeRecordEvent({
            type: 'click',
            selector: getSelector(target),
            tagName: target.tagName,
          });
        }
      }, true);

      document.addEventListener('change', (e) => {
        const target = e.target as HTMLInputElement;
        if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
          (window as any).probeRecordEvent({
            type: 'type',
            selector: getSelector(target),
            value: target.value,
            tagName: target.tagName,
          });
        }
      }, true);
    });

    await page.reload();
  }

  stop(name: string, baseUrl: string): TestFlow {
    logger.info({ name }, 'Stopping recording session');
    return {
      id: Math.random().toString(36).substring(7),
      name,
      version: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      baseUrl,
      tags: ['recorded'],
      steps: this.steps,
      metadata: {
        recordedBy: 'human',
        healCount: 0,
      },
    };
  }
}
