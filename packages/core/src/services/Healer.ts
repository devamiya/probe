import { IAIProvider, AIMessage } from '../interfaces/IAIProvider';
import { IBrowserService } from '../interfaces/IBrowserService';
import { TestStep } from '../entities/TestStep';
import { logger } from '../utils/logger';

export class Healer {
  constructor(private ai: IAIProvider) {}

  async heal(
    step: TestStep,
    brokenSelector: string,
    errorMsg: string,
    browser: IBrowserService
  ): Promise<{ success: boolean; healedSelector?: string; explanation?: string }> {
    logger.warn({ stepId: step.id, brokenSelector }, 'Attempting selector self-healing');

    const pageStateStr = await browser.getPageState();
    const pageState = JSON.parse(pageStateStr);

    const systemInstruction = `You are a self-healing E2E test assistant. 
An automated test step failed because a selector was not found on the page. 
Analyze the current page elements, identify the element the test intended to interact with, and suggest a new, robust CSS selector.
Return your response as a valid JSON object with the following fields:
- healedSelector: The new CSS selector to use.
- explanation: A brief explanation of why this element matches the original intent.`;

    const userMessage: AIMessage = {
      role: 'user',
      content: `The test step failed.
Action: ${step.action}
Broken Selector: ${brokenSelector}
Error Message: ${errorMsg}
Intent: ${step.intent}
Element Metadata: ${JSON.stringify(step.element || {})}

Current Page Title: ${pageState.title}
Current Page URL: ${pageState.url}
Available Interactive Elements on Page:
${JSON.stringify(pageState.elements, null, 2)}

Please suggest a healed selector.`,
    };

    try {
      const response = await this.ai.getChatCompletion([userMessage], [], systemInstruction);
      if (!response.message.content) {
        return { success: false };
      }

      const content = response.message.content.trim();
      const jsonStart = content.indexOf('{');
      const jsonEnd = content.lastIndexOf('}') + 1;
      if (jsonStart === -1 || jsonEnd === -1) {
        return { success: false };
      }
      
      const data = JSON.parse(content.slice(jsonStart, jsonEnd));
      const healedSelector = data.healedSelector;

      // Validate the healed selector exists in the page
      const count = await browser.getPage().locator(healedSelector).count();
      const exists = count > 0;

      if (exists) {
        logger.info({ healedSelector }, 'Selector self-healing succeeded');
        return {
          success: true,
          healedSelector,
          explanation: data.explanation,
        };
      } else {
        logger.warn({ healedSelector }, 'Suggested selector was not found in browser');
        return { success: false };
      }
    } catch (err: any) {
      logger.error({ err }, 'Healer failed to suggest a selector');
      return { success: false };
    }
  }
}
