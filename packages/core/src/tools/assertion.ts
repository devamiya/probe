import { ITool } from '../interfaces/ITool';
import { IBrowserService } from '../interfaces/IBrowserService';

export const assertVisible: ITool = {
  name: 'assert_visible',
  description: 'Assert that an element is visible on the page.',
  parameters: {
    type: 'object',
    properties: {
      selector: { type: 'string', description: 'The CSS selector to verify.' },
    },
    required: ['selector'],
  },
  execute: async (args: { selector: string }, browser: IBrowserService) => {
    try {
      const page = browser.getPage();
      const visible = await page.isVisible(args.selector);
      return { success: visible, message: visible ? 'Element is visible' : 'Element is not visible' };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  },
};

export const assertText: ITool = {
  name: 'assert_text',
  description: 'Assert that an element contains a specific text value.',
  parameters: {
    type: 'object',
    properties: {
      selector: { type: 'string', description: 'The CSS selector of the element.' },
      text: { type: 'string', description: 'The text value to check for.' },
    },
    required: ['selector', 'text'],
  },
  execute: async (args: { selector: string; text: string }, browser: IBrowserService) => {
    try {
      const page = browser.getPage();
      const content = await page.textContent(args.selector);
      const matches = content?.includes(args.text) || false;
      return { success: matches, message: matches ? 'Text matches' : `Text does not match. Expected to contain "${args.text}", got "${content?.trim()}"` };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  },
};

export const assertUrl: ITool = {
  name: 'assert_url',
  description: 'Assert that the current page URL matches or contains the expected string.',
  parameters: {
    type: 'object',
    properties: {
      url: { type: 'string', description: 'The expected URL or substring of it.' },
    },
    required: ['url'],
  },
  execute: async (args: { url: string }, browser: IBrowserService) => {
    try {
      const page = browser.getPage();
      const currentUrl = page.url();
      const matches = currentUrl.includes(args.url);
      return { success: matches, message: matches ? 'URL matches' : `URL does not match. Current: "${currentUrl}", Expected: "${args.url}"` };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  },
};

export const assertionTools = [assertVisible, assertText, assertUrl];
