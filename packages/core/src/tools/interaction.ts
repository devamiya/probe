import { ITool } from '../interfaces/ITool';
import { IBrowserService } from '../interfaces/IBrowserService';

export const clickElement: ITool = {
  name: 'click_element',
  description: 'Clicks an element on the page based on a CSS selector or descriptor.',
  parameters: {
    type: 'object',
    properties: {
      selector: { type: 'string', description: 'The CSS selector of the element to click.' },
    },
    required: ['selector'],
  },
  execute: async (args: { selector: string }, browser: IBrowserService) => {
    try {
      await browser.click(args.selector);
      return { success: true, selector: args.selector };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  },
};

export const typeText: ITool = {
  name: 'type_text',
  description: 'Types text into an input field matching the CSS selector.',
  parameters: {
    type: 'object',
    properties: {
      selector: { type: 'string', description: 'The CSS selector of the input field.' },
      text: { type: 'string', description: 'The text to type.' },
    },
    required: ['selector', 'text'],
  },
  execute: async (args: { selector: string; text: string }, browser: IBrowserService) => {
    try {
      await browser.type(args.selector, args.text);
      return { success: true, selector: args.selector, text: args.text };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  },
};

export const pressKey: ITool = {
  name: 'press_key',
  description: 'Presses a key on the keyboard (e.g. Enter, Escape, Backspace).',
  parameters: {
    type: 'object',
    properties: {
      key: { type: 'string', description: 'The key name to press.' },
    },
    required: ['key'],
  },
  execute: async (args: { key: string }, browser: IBrowserService) => {
    try {
      const page = browser.getPage();
      await page.keyboard.press(args.key);
      return { success: true, key: args.key };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  },
};

export const interactionTools = [clickElement, typeText, pressKey];
