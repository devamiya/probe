import { Page } from 'playwright';

export interface IBrowserService {
  launch(): Promise<void>;
  close(): Promise<void>;
  navigateTo(url: string): Promise<void>;
  getPage(): Page;
  getPageState(): Promise<string>;
  takeScreenshot(name: string): Promise<string>;
  click(selector: string): Promise<void>;
  type(selector: string, text: string): Promise<void>;
  evaluate<T>(fn: () => T | Promise<T>): Promise<T>;
}
