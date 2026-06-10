import { ITool } from '../interfaces/ITool';
import { IBrowserService } from '../interfaces/IBrowserService';

export const getPageState: ITool = {
  name: 'get_page_state',
  description: 'Gets current page URL, title, and interactive DOM elements.',
  parameters: {
    type: 'object',
    properties: {},
  },
  execute: async (args: any, browser: IBrowserService) => {
    try {
      const state = await browser.getPageState();
      return { success: true, state: JSON.parse(state) };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  },
};

export const takeScreenshot: ITool = {
  name: 'take_screenshot',
  description: 'Takes a screenshot of the current viewport.',
  parameters: {
    type: 'object',
    properties: {
      name: { type: 'string', description: 'The filename for the screenshot (without extension).' },
    },
    required: ['name'],
  },
  execute: async (args: { name: string }, browser: IBrowserService) => {
    try {
      const path = await browser.takeScreenshot(args.name);
      return { success: true, path };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  },
};

export const observationTools = [getPageState, takeScreenshot];
