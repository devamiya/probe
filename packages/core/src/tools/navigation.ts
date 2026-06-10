import { ITool } from '../interfaces/ITool';
import { IBrowserService } from '../interfaces/IBrowserService';

export const navigateTo: ITool = {
  name: 'navigate_to',
  description: 'Navigate the browser to a specific URL.',
  parameters: {
    type: 'object',
    properties: {
      url: { type: 'string', description: 'The absolute URL to navigate to.' },
    },
    required: ['url'],
  },
  execute: async (args: { url: string }, browser: IBrowserService) => {
    try {
      await browser.navigateTo(args.url);
      return { success: true, url: args.url };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  },
};

export const scrollPage: ITool = {
  name: 'scroll_page',
  description: 'Scrolls the page in a specific direction.',
  parameters: {
    type: 'object',
    properties: {
      direction: { type: 'string', enum: ['up', 'down'], description: 'The direction to scroll.' },
    },
    required: ['direction'],
  },
  execute: async (args: { direction: 'up' | 'down' }, browser: IBrowserService) => {
    try {
      await browser.evaluate(() => {
        const distance = window.innerHeight * 0.8;
        window.scrollBy(0, args.direction === 'down' ? distance : -distance);
      });
      return { success: true };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  },
};

export const navigationTools = [navigateTo, scrollPage];
