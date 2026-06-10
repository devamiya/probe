import { chromium, Browser, BrowserContext, Page } from 'playwright';
import { IBrowserService } from '../interfaces/IBrowserService';
import { ProbeConfig } from '../config/schema';
import * as path from 'path';
import * as fs from 'fs';

export class PlaywrightBrowser implements IBrowserService {
  private browser: Browser | null = null;
  private context: BrowserContext | null = null;
  private page: Page | null = null;

  constructor(private config: ProbeConfig) {}

  async launch(): Promise<void> {
    this.browser = await chromium.launch({
      headless: this.config.headless,
    });
    this.context = await this.browser.newContext();
    this.page = await this.context.newPage();
  }

  async close(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
    }
  }

  async navigateTo(url: string): Promise<void> {
    if (!this.page) throw new Error('Browser not launched');
    try {
      await this.page.goto(url, { waitUntil: 'networkidle', timeout: this.config.timeout });
    } catch (err) {
      // Fallback if networkidle takes too long (e.g. tracking scripts on production sites)
      await this.page.goto(url, { waitUntil: 'load', timeout: this.config.timeout });
    }
  }

  getPage(): Page {
    if (!this.page) throw new Error('Browser not launched');
    return this.page;
  }

  async getPageState(): Promise<string> {
    if (!this.page) throw new Error('Browser not launched');
    
    const pageData = await this.page.evaluate(() => {
      const getSelector = (el: Element): string => {
        if (el.id) return `#${el.id}`;
        if (el.getAttribute('data-testid')) return `[data-testid="${el.getAttribute('data-testid')}"]`;
        
        let selector = el.tagName.toLowerCase();
        const name = el.getAttribute('name');
        const role = el.getAttribute('role');
        const type = el.getAttribute('type');
        
        if (name) selector += `[name="${name}"]`;
        if (role) selector += `[role="${role}"]`;
        if (type) selector += `[type="${type}"]`;
        
        return selector;
      };

      const elements = Array.from(document.querySelectorAll('button, input, select, textarea, a, [role="button"], [role="link"]'));
      return elements.map((el, i) => {
        const htmlEl = el as HTMLElement;
        return {
          id: `elem-${i}`,
          tagName: el.tagName.toLowerCase(),
          role: el.getAttribute('role') || '',
          name: el.getAttribute('name') || htmlEl.innerText?.trim() || el.getAttribute('aria-label') || '',
          text: htmlEl.innerText?.trim() || '',
          selector: getSelector(el),
          placeholder: el.getAttribute('placeholder') || '',
          disabled: (el as any).disabled || false,
        };
      });
    });

    return JSON.stringify({
      url: this.page.url(),
      title: await this.page.title(),
      elements: pageData,
    });
  }

  async takeScreenshot(name: string): Promise<string> {
    if (!this.page) throw new Error('Browser not launched');
    
    if (!fs.existsSync(this.config.reportDir)) {
      fs.mkdirSync(this.config.reportDir, { recursive: true });
    }
    
    const screenshotPath = path.join(this.config.reportDir, `${name}.png`);
    await this.page.screenshot({ path: screenshotPath });
    return screenshotPath;
  }

  async click(selector: string): Promise<void> {
    if (!this.page) throw new Error('Browser not launched');
    await this.page.click(selector, { timeout: this.config.timeout });
  }

  async type(selector: string, text: string): Promise<void> {
    if (!this.page) throw new Error('Browser not launched');

    const isFile = await this.page.evaluate((sel) => {
      const el = document.querySelector(sel);
      return el && el.tagName === 'INPUT' && el.getAttribute('type') === 'file';
    }, selector).catch(() => false);

    if (isFile) {
      let filePath = text;
      if (text.includes('fakepath') || !fs.existsSync(text)) {
        // Change file extension to .csv to trigger the CSV parsing route
        const filename = path.basename(text).replace(/\.[^/.]+$/, "") + ".csv";
        filePath = path.join(this.config.reportDir, filename);
        if (!fs.existsSync(filePath)) {
          const mockCsv = `date,description,amount,type\n2026-06-01,salary,5000,credit\n2026-06-02,rent,1500,debit\n2026-06-03,groceries,200,debit`;
          fs.writeFileSync(filePath, mockCsv, 'utf-8');
        }
      }
      await this.page.setInputFiles(selector, filePath);
    } else {
      await this.page.evaluate(({ sel, val }) => {
        const el = document.querySelector(sel);
        if (el) {
          // React overrides 'value' properties on input prototypes. We extract the native descriptor setter to bypass this tracking.
          const prototype = Object.getPrototypeOf(el);
          const valueSetter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set;
          if (valueSetter) {
            valueSetter.call(el, val);
          } else {
            (el as any).value = val;
          }
          el.dispatchEvent(new Event('input', { bubbles: true }));
          el.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }, { sel: selector, val: text }).catch(async () => {
        // Fallback to standard Playwright fill if DOM query fails
        if (this.page) {
          await this.page.fill(selector, text, { timeout: this.config.timeout });
        }
      });
    }
  }

  async evaluate<T>(fn: () => T | Promise<T>): Promise<T> {
    if (!this.page) throw new Error('Browser not launched');
    return await this.page.evaluate(fn);
  }
}
