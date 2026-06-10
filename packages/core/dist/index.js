"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  DEFAULT_CONFIG: () => DEFAULT_CONFIG,
  Healer: () => Healer,
  HtmlReporter: () => HtmlReporter,
  JsonReporter: () => JsonReporter,
  OpenAIProvider: () => OpenAIProvider,
  Orchestrator: () => Orchestrator,
  Player: () => Player,
  PlaywrightBrowser: () => PlaywrightBrowser,
  ProbeConfigSchema: () => ProbeConfigSchema,
  Recorder: () => Recorder,
  Tester: () => Tester,
  ToolRegistry: () => ToolRegistry,
  createProbe: () => createProbe,
  defaultToolRegistry: () => defaultToolRegistry
});
module.exports = __toCommonJS(index_exports);

// src/config/schema.ts
var import_zod = require("zod");
var ProbeConfigSchema = import_zod.z.object({
  targetUrl: import_zod.z.string().url(),
  apiKey: import_zod.z.string().min(1),
  maxSteps: import_zod.z.number().int().min(1).max(200).default(30),
  headless: import_zod.z.boolean().default(true),
  timeout: import_zod.z.number().default(3e4),
  retries: import_zod.z.number().default(3),
  logLevel: import_zod.z.enum(["debug", "info", "warn", "error"]).default("info"),
  flowsDir: import_zod.z.string().default(".probe/flows"),
  reportDir: import_zod.z.string().default(".probe/reports")
});

// src/config/defaults.ts
var DEFAULT_CONFIG = {
  maxSteps: 30,
  headless: true,
  timeout: 3e4,
  retries: 3,
  logLevel: "info",
  flowsDir: ".probe/flows",
  reportDir: ".probe/reports"
};

// src/tools/navigation.ts
var navigateTo = {
  name: "navigate_to",
  description: "Navigate the browser to a specific URL.",
  parameters: {
    type: "object",
    properties: {
      url: { type: "string", description: "The absolute URL to navigate to." }
    },
    required: ["url"]
  },
  execute: async (args, browser) => {
    try {
      await browser.navigateTo(args.url);
      return { success: true, url: args.url };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }
};
var scrollPage = {
  name: "scroll_page",
  description: "Scrolls the page in a specific direction.",
  parameters: {
    type: "object",
    properties: {
      direction: { type: "string", enum: ["up", "down"], description: "The direction to scroll." }
    },
    required: ["direction"]
  },
  execute: async (args, browser) => {
    try {
      await browser.evaluate(() => {
        const distance = window.innerHeight * 0.8;
        window.scrollBy(0, args.direction === "down" ? distance : -distance);
      });
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }
};
var navigationTools = [navigateTo, scrollPage];

// src/tools/interaction.ts
var clickElement = {
  name: "click_element",
  description: "Clicks an element on the page based on a CSS selector or descriptor.",
  parameters: {
    type: "object",
    properties: {
      selector: { type: "string", description: "The CSS selector of the element to click." }
    },
    required: ["selector"]
  },
  execute: async (args, browser) => {
    try {
      await browser.click(args.selector);
      return { success: true, selector: args.selector };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }
};
var typeText = {
  name: "type_text",
  description: "Types text into an input field matching the CSS selector.",
  parameters: {
    type: "object",
    properties: {
      selector: { type: "string", description: "The CSS selector of the input field." },
      text: { type: "string", description: "The text to type." }
    },
    required: ["selector", "text"]
  },
  execute: async (args, browser) => {
    try {
      await browser.type(args.selector, args.text);
      return { success: true, selector: args.selector, text: args.text };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }
};
var pressKey = {
  name: "press_key",
  description: "Presses a key on the keyboard (e.g. Enter, Escape, Backspace).",
  parameters: {
    type: "object",
    properties: {
      key: { type: "string", description: "The key name to press." }
    },
    required: ["key"]
  },
  execute: async (args, browser) => {
    try {
      const page = browser.getPage();
      await page.keyboard.press(args.key);
      return { success: true, key: args.key };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }
};
var interactionTools = [clickElement, typeText, pressKey];

// src/tools/assertion.ts
var assertVisible = {
  name: "assert_visible",
  description: "Assert that an element is visible on the page.",
  parameters: {
    type: "object",
    properties: {
      selector: { type: "string", description: "The CSS selector to verify." }
    },
    required: ["selector"]
  },
  execute: async (args, browser) => {
    try {
      const page = browser.getPage();
      const visible = await page.isVisible(args.selector);
      return { success: visible, message: visible ? "Element is visible" : "Element is not visible" };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }
};
var assertText = {
  name: "assert_text",
  description: "Assert that an element contains a specific text value.",
  parameters: {
    type: "object",
    properties: {
      selector: { type: "string", description: "The CSS selector of the element." },
      text: { type: "string", description: "The text value to check for." }
    },
    required: ["selector", "text"]
  },
  execute: async (args, browser) => {
    try {
      const page = browser.getPage();
      const content = await page.textContent(args.selector);
      const matches = content?.includes(args.text) || false;
      return { success: matches, message: matches ? "Text matches" : `Text does not match. Expected to contain "${args.text}", got "${content?.trim()}"` };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }
};
var assertUrl = {
  name: "assert_url",
  description: "Assert that the current page URL matches or contains the expected string.",
  parameters: {
    type: "object",
    properties: {
      url: { type: "string", description: "The expected URL or substring of it." }
    },
    required: ["url"]
  },
  execute: async (args, browser) => {
    try {
      const page = browser.getPage();
      const currentUrl = page.url();
      const matches = currentUrl.includes(args.url);
      return { success: matches, message: matches ? "URL matches" : `URL does not match. Current: "${currentUrl}", Expected: "${args.url}"` };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }
};
var assertionTools = [assertVisible, assertText, assertUrl];

// src/tools/observation.ts
var getPageState = {
  name: "get_page_state",
  description: "Gets current page URL, title, and interactive DOM elements.",
  parameters: {
    type: "object",
    properties: {}
  },
  execute: async (args, browser) => {
    try {
      const state = await browser.getPageState();
      return { success: true, state: JSON.parse(state) };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }
};
var takeScreenshot = {
  name: "take_screenshot",
  description: "Takes a screenshot of the current viewport.",
  parameters: {
    type: "object",
    properties: {
      name: { type: "string", description: "The filename for the screenshot (without extension)." }
    },
    required: ["name"]
  },
  execute: async (args, browser) => {
    try {
      const path4 = await browser.takeScreenshot(args.name);
      return { success: true, path: path4 };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }
};
var observationTools = [getPageState, takeScreenshot];

// src/services/ToolRegistry.ts
var ToolRegistry = class {
  tools = /* @__PURE__ */ new Map();
  constructor() {
    this.registerBulk(navigationTools);
    this.registerBulk(interactionTools);
    this.registerBulk(assertionTools);
    this.registerBulk(observationTools);
  }
  register(tool) {
    this.tools.set(tool.name, tool);
  }
  registerBulk(tools) {
    for (const tool of tools) {
      this.register(tool);
    }
  }
  getTool(name) {
    return this.tools.get(name);
  }
  getAllTools() {
    return Array.from(this.tools.values());
  }
  getAsAiTools() {
    return this.getAllTools().map((t) => ({
      name: t.name,
      description: t.description,
      parameters: t.parameters
    }));
  }
};
var defaultToolRegistry = new ToolRegistry();

// src/utils/logger.ts
var import_pino = __toESM(require("pino"));
var createLogger = (level = "info") => {
  return (0, import_pino.default)({
    level
  });
};
var logger = createLogger("info");

// src/services/Tester.ts
var Tester = class {
  constructor(registry, ai) {
    this.registry = registry;
    this.ai = ai;
  }
  registry;
  ai;
  async test(url, goal, maxSteps, browser) {
    const startedAt = (/* @__PURE__ */ new Date()).toISOString();
    const startTime = Date.now();
    const stepResults = [];
    const issues = [];
    const screenshots = [];
    const aiReasoning = [];
    logger.info({ url, goal }, "Starting autonomous AI testing session");
    await browser.navigateTo(url);
    const systemInstruction = `You are Probe, an autonomous E2E testing agent. 
Your goal is to test the web application at the current URL.
${goal ? `Target goal: "${goal}"` : "Your goal is to explore the application, test form entries, clicks, navigation, and discover any bugs, visual defects, console errors or broken flows."}

You have a set of tools you can call. You must inspect the page, choose the next logical testing step, and execute it. 
Continue the loop until you've successfully verified the functionality or found critical issues. 
Always explain your reasoning before making a tool call.`;
    const chatHistory = [];
    for (let stepOrder = 1; stepOrder <= maxSteps; stepOrder++) {
      logger.info({ stepOrder }, "AI loop step started");
      const pageStateStr = await browser.getPageState();
      const pageState = JSON.parse(pageStateStr);
      const screenshotName = `auto-step-${stepOrder}`;
      const screenshot = await browser.takeScreenshot(screenshotName).catch(() => void 0);
      if (screenshot) screenshots.push(screenshot);
      chatHistory.push({
        role: "user",
        content: `Current Page State:
Title: ${pageState.title}
URL: ${pageState.url}
Interactive Elements: ${JSON.stringify(pageState.elements, null, 2)}
Please decide the next action.`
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
          logger.info({ content: aiMsg.content }, "AI thought");
        }
        if (aiMsg.toolCalls && aiMsg.toolCalls.length > 0) {
          const tc = aiMsg.toolCalls[0];
          logger.info({ tool: tc.function.name, args: tc.function.arguments }, "AI requested tool execution");
          const tool = this.registry.getTool(tc.function.name);
          let success = false;
          let error;
          let resultData = null;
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
            } catch (err) {
              error = err.message;
            }
          }
          const duration2 = Date.now() - toolStartTime;
          stepResults.push({
            order: stepOrder,
            action: tc.function.name,
            params: JSON.parse(tc.function.arguments),
            success,
            duration: duration2,
            screenshot,
            error
          });
          chatHistory.push({
            role: "tool",
            name: tc.function.name,
            toolCallId: tc.id,
            content: JSON.stringify({
              success,
              error,
              data: resultData
            })
          });
          if (!success && error) {
            issues.push({
              severity: "medium",
              description: `Tool ${tc.function.name} failed: ${error}`,
              stepOrder,
              screenshot
            });
          }
        } else {
          logger.info("AI decided to finish testing");
          break;
        }
      } catch (err) {
        logger.error({ err }, "AI completion loop encountered error");
        issues.push({
          severity: "critical",
          description: `AI loop error: ${err.message}`,
          stepOrder
        });
        break;
      }
    }
    const completedAt = (/* @__PURE__ */ new Date()).toISOString();
    const duration = Date.now() - startTime;
    const passed = stepResults.filter((s) => s.success).length;
    const failed = stepResults.filter((s) => !s.success).length;
    return {
      id: Math.random().toString(36).substring(7),
      flowName: goal ? `Goal: ${goal}` : "Autonomous Exploration",
      mode: goal ? "goal" : "ai",
      startedAt,
      completedAt,
      duration,
      steps: stepResults,
      summary: {
        total: stepResults.length,
        passed,
        failed,
        healed: 0,
        skipped: 0
      },
      issues,
      screenshots,
      aiReasoning
    };
  }
};

// src/services/Recorder.ts
var Recorder = class {
  steps = [];
  stepCount = 0;
  async start(url, browser) {
    this.steps = [];
    this.stepCount = 0;
    logger.info({ url }, "Starting recording session");
    await browser.navigateTo(url);
    const page = browser.getPage();
    page.on("console", (msg) => logger.info({ text: msg.text() }, "Browser console message"));
    page.on("pageerror", (err) => logger.error({ err }, "Browser page error"));
    await page.exposeBinding("probeRecordEvent", async (source, event) => {
      this.stepCount++;
      const step = {
        id: `recorded-${this.stepCount}-${Math.random().toString(36).substring(7)}`,
        order: this.stepCount,
        action: event.type === "click" ? "click_element" : "type_text",
        params: event.type === "click" ? { selector: event.selector } : { selector: event.selector, text: event.value || "" },
        intent: `${event.type === "click" ? "Click" : "Type into"} ${event.tagName.toLowerCase()} ${event.selector}`,
        element: {
          role: event.type === "click" ? "button" : "textbox",
          name: event.selector,
          selector: event.selector
        }
      };
      this.steps.push(step);
      logger.info({ step }, "Recorded step");
    });
    await page.addInitScript(() => {
      const getSelector = (el) => {
        if (el.id) return `#${el.id}`;
        if (el.getAttribute("data-testid")) return `[data-testid="${el.getAttribute("data-testid")}"]`;
        let selector = el.tagName.toLowerCase();
        const name = el.getAttribute("name");
        if (name) selector += `[name="${name}"]`;
        return selector;
      };
      document.addEventListener("click", (e) => {
        const target = e.target;
        if (target) {
          window.probeRecordEvent({
            type: "click",
            selector: getSelector(target),
            tagName: target.tagName
          });
        }
      }, true);
      document.addEventListener("change", (e) => {
        const target = e.target;
        if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT")) {
          window.probeRecordEvent({
            type: "type",
            selector: getSelector(target),
            value: target.value,
            tagName: target.tagName
          });
        }
      }, true);
    });
    await page.reload();
  }
  stop(name, baseUrl) {
    logger.info({ name }, "Stopping recording session");
    return {
      id: Math.random().toString(36).substring(7),
      name,
      version: 1,
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
      baseUrl,
      tags: ["recorded"],
      steps: this.steps,
      metadata: {
        recordedBy: "human",
        healCount: 0
      }
    };
  }
};

// src/services/Player.ts
var Player = class {
  constructor(registry, healer) {
    this.registry = registry;
    this.healer = healer;
  }
  registry;
  healer;
  async play(flow, browser) {
    const startedAt = (/* @__PURE__ */ new Date()).toISOString();
    const startTime = Date.now();
    const stepResults = [];
    const issues = [];
    const screenshots = [];
    let healedCount = 0;
    logger.info({ flowId: flow.id, flowName: flow.name }, "Starting replay of test flow");
    for (const step of flow.steps) {
      const stepStartTime = Date.now();
      let success = false;
      let error;
      let healed = false;
      let screenshot;
      let currentSelector = step.element?.selector;
      logger.info({ order: step.order, action: step.action }, "Executing step");
      const tool = this.registry.getTool(step.action);
      if (!tool) {
        error = `Tool ${step.action} not found in registry`;
        issues.push({
          severity: "critical",
          description: error,
          stepOrder: step.order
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
            error = res.error || "Unknown execution failure";
          }
        } catch (e) {
          error = e.message;
        }
        if (!success && currentSelector && error) {
          const screenshotName = `heal-attempt-${flow.id}-${step.order}`;
          screenshot = await browser.takeScreenshot(screenshotName).catch(() => void 0);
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
                error = void 0;
              } else {
                error = retryRes.error || "Failed again after healing";
              }
            } catch (e) {
              error = e.message;
            }
          }
        }
      }
      if (!screenshot) {
        const screenshotName = `step-${flow.id}-${step.order}`;
        screenshot = await browser.takeScreenshot(screenshotName).catch(() => void 0);
        if (screenshot) screenshots.push(screenshot);
      }
      const duration2 = Date.now() - stepStartTime;
      stepResults.push({
        stepId: step.id,
        order: step.order,
        action: step.action,
        params: step.params,
        success,
        duration: duration2,
        screenshot,
        error,
        healed
      });
      if (!success && error) {
        issues.push({
          severity: "high",
          description: `Step ${step.order} (${step.action}) failed: ${error}`,
          stepOrder: step.order,
          selector: currentSelector,
          screenshot
        });
        break;
      }
    }
    const completedAt = (/* @__PURE__ */ new Date()).toISOString();
    const duration = Date.now() - startTime;
    const passed = stepResults.filter((s) => s.success).length;
    const failed = stepResults.filter((s) => !s.success).length;
    return {
      id: Math.random().toString(36).substring(7),
      flowName: flow.name,
      mode: "replay",
      startedAt,
      completedAt,
      duration,
      steps: stepResults,
      summary: {
        total: flow.steps.length,
        passed,
        failed,
        healed: healedCount,
        skipped: flow.steps.length - stepResults.length
      },
      issues,
      screenshots,
      aiReasoning: healedCount > 0 ? [`Self-healed ${healedCount} broken selector(s)`] : []
    };
  }
};

// src/services/Healer.ts
var Healer = class {
  constructor(ai) {
    this.ai = ai;
  }
  ai;
  async heal(step, brokenSelector, errorMsg, browser) {
    logger.warn({ stepId: step.id, brokenSelector }, "Attempting selector self-healing");
    const pageStateStr = await browser.getPageState();
    const pageState = JSON.parse(pageStateStr);
    const systemInstruction = `You are a self-healing E2E test assistant. 
An automated test step failed because a selector was not found on the page. 
Analyze the current page elements, identify the element the test intended to interact with, and suggest a new, robust CSS selector.
Return your response as a valid JSON object with the following fields:
- healedSelector: The new CSS selector to use.
- explanation: A brief explanation of why this element matches the original intent.`;
    const userMessage = {
      role: "user",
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

Please suggest a healed selector.`
    };
    try {
      const response = await this.ai.getChatCompletion([userMessage], [], systemInstruction);
      if (!response.message.content) {
        return { success: false };
      }
      const content = response.message.content.trim();
      const jsonStart = content.indexOf("{");
      const jsonEnd = content.lastIndexOf("}") + 1;
      if (jsonStart === -1 || jsonEnd === -1) {
        return { success: false };
      }
      const data = JSON.parse(content.slice(jsonStart, jsonEnd));
      const healedSelector = data.healedSelector;
      const count = await browser.getPage().locator(healedSelector).count();
      const exists = count > 0;
      if (exists) {
        logger.info({ healedSelector }, "Selector self-healing succeeded");
        return {
          success: true,
          healedSelector,
          explanation: data.explanation
        };
      } else {
        logger.warn({ healedSelector }, "Suggested selector was not found in browser");
        return { success: false };
      }
    } catch (err) {
      logger.error({ err }, "Healer failed to suggest a selector");
      return { success: false };
    }
  }
};

// src/providers/PlaywrightBrowser.ts
var import_playwright = require("playwright");
var path = __toESM(require("path"));
var fs = __toESM(require("fs"));
var PlaywrightBrowser = class {
  constructor(config) {
    this.config = config;
  }
  config;
  browser = null;
  context = null;
  page = null;
  async launch() {
    this.browser = await import_playwright.chromium.launch({
      headless: this.config.headless
    });
    this.context = await this.browser.newContext();
    this.page = await this.context.newPage();
  }
  async close() {
    if (this.browser) {
      await this.browser.close();
    }
  }
  async navigateTo(url) {
    if (!this.page) throw new Error("Browser not launched");
    try {
      await this.page.goto(url, { waitUntil: "networkidle", timeout: this.config.timeout });
    } catch (err) {
      await this.page.goto(url, { waitUntil: "load", timeout: this.config.timeout });
    }
  }
  getPage() {
    if (!this.page) throw new Error("Browser not launched");
    return this.page;
  }
  async getPageState() {
    if (!this.page) throw new Error("Browser not launched");
    const pageData = await this.page.evaluate(() => {
      const getSelector = (el) => {
        if (el.id) return `#${el.id}`;
        if (el.getAttribute("data-testid")) return `[data-testid="${el.getAttribute("data-testid")}"]`;
        let selector = el.tagName.toLowerCase();
        const name = el.getAttribute("name");
        const role = el.getAttribute("role");
        const type = el.getAttribute("type");
        if (name) selector += `[name="${name}"]`;
        if (role) selector += `[role="${role}"]`;
        if (type) selector += `[type="${type}"]`;
        return selector;
      };
      const elements = Array.from(document.querySelectorAll('button, input, select, textarea, a, [role="button"], [role="link"]'));
      return elements.map((el, i) => {
        const htmlEl = el;
        return {
          id: `elem-${i}`,
          tagName: el.tagName.toLowerCase(),
          role: el.getAttribute("role") || "",
          name: el.getAttribute("name") || htmlEl.innerText?.trim() || el.getAttribute("aria-label") || "",
          text: htmlEl.innerText?.trim() || "",
          selector: getSelector(el),
          placeholder: el.getAttribute("placeholder") || "",
          disabled: el.disabled || false
        };
      });
    });
    return JSON.stringify({
      url: this.page.url(),
      title: await this.page.title(),
      elements: pageData
    });
  }
  async takeScreenshot(name) {
    if (!this.page) throw new Error("Browser not launched");
    if (!fs.existsSync(this.config.reportDir)) {
      fs.mkdirSync(this.config.reportDir, { recursive: true });
    }
    const screenshotPath = path.join(this.config.reportDir, `${name}.png`);
    await this.page.screenshot({ path: screenshotPath });
    return screenshotPath;
  }
  async click(selector) {
    if (!this.page) throw new Error("Browser not launched");
    await this.page.click(selector, { timeout: this.config.timeout });
  }
  async type(selector, text) {
    if (!this.page) throw new Error("Browser not launched");
    const isFile = await this.page.evaluate((sel) => {
      const el = document.querySelector(sel);
      return el && el.tagName === "INPUT" && el.getAttribute("type") === "file";
    }, selector).catch(() => false);
    if (isFile) {
      let filePath = text;
      if (text.includes("fakepath") || !fs.existsSync(text)) {
        const filename = path.basename(text).replace(/\.[^/.]+$/, "") + ".csv";
        filePath = path.join(this.config.reportDir, filename);
        if (!fs.existsSync(filePath)) {
          const mockCsv = `date,description,amount,type
2026-06-01,salary,5000,credit
2026-06-02,rent,1500,debit
2026-06-03,groceries,200,debit`;
          fs.writeFileSync(filePath, mockCsv, "utf-8");
        }
      }
      await this.page.setInputFiles(selector, filePath);
    } else {
      await this.page.evaluate(({ sel, val }) => {
        const el = document.querySelector(sel);
        if (el) {
          const prototype = Object.getPrototypeOf(el);
          const valueSetter = Object.getOwnPropertyDescriptor(prototype, "value")?.set;
          if (valueSetter) {
            valueSetter.call(el, val);
          } else {
            el.value = val;
          }
          el.dispatchEvent(new Event("input", { bubbles: true }));
          el.dispatchEvent(new Event("change", { bubbles: true }));
        }
      }, { sel: selector, val: text }).catch(async () => {
        if (this.page) {
          await this.page.fill(selector, text, { timeout: this.config.timeout });
        }
      });
    }
  }
  async evaluate(fn) {
    if (!this.page) throw new Error("Browser not launched");
    return await this.page.evaluate(fn);
  }
};

// src/providers/OpenAIProvider.ts
var import_openai = __toESM(require("openai"));
var OpenAIProvider = class {
  constructor(config) {
    this.config = config;
    if (this.config.apiKey !== "mock-key") {
      this.client = new import_openai.default({
        apiKey: this.config.apiKey
      });
    }
  }
  config;
  client = null;
  async getChatCompletion(messages, tools, systemInstruction) {
    if (this.config.apiKey === "mock-key" || !this.client) {
      return {
        message: {
          role: "assistant",
          content: JSON.stringify({
            healedSelector: "#submit-btn",
            explanation: "Simulated successful self-healing selector."
          })
        },
        finishReason: "stop"
      };
    }
    const openAiMessages = [];
    if (systemInstruction) {
      openAiMessages.push({
        role: "system",
        content: systemInstruction
      });
    }
    for (const msg of messages) {
      const formatted = {
        role: msg.role,
        content: msg.content
      };
      if (msg.name) formatted.name = msg.name;
      if (msg.toolCallId) formatted.tool_call_id = msg.toolCallId;
      if (msg.toolCalls) {
        formatted.tool_calls = msg.toolCalls.map((tc) => ({
          id: tc.id,
          type: "function",
          function: {
            name: tc.function.name,
            arguments: tc.function.arguments
          }
        }));
      }
      openAiMessages.push(formatted);
    }
    const openAiTools = tools?.map((t) => ({
      type: "function",
      function: {
        name: t.name,
        description: t.description,
        parameters: t.parameters
      }
    }));
    const response = await this.client.chat.completions.create({
      model: "gpt-4o",
      messages: openAiMessages,
      tools: openAiTools && openAiTools.length > 0 ? openAiTools : void 0
    });
    const choice = response.choices[0];
    const assistantMessage = choice.message;
    const returnMessage = {
      role: "assistant",
      content: assistantMessage.content || null,
      toolCalls: assistantMessage.tool_calls?.map((tc) => ({
        id: tc.id,
        type: "function",
        function: {
          name: tc.function.name,
          arguments: tc.function.arguments
        }
      }))
    };
    return {
      message: returnMessage,
      finishReason: choice.finish_reason || "stop"
    };
  }
};

// src/providers/HtmlReporter.ts
var fs2 = __toESM(require("fs"));
var path2 = __toESM(require("path"));
var HtmlReporter = class {
  constructor(config) {
    this.config = config;
  }
  config;
  async report(result) {
    if (!fs2.existsSync(this.config.reportDir)) {
      fs2.mkdirSync(this.config.reportDir, { recursive: true });
    }
    const reportPath = path2.join(this.config.reportDir, `report-${result.id}.html`);
    const stepsHtml = result.steps.map((step, index) => {
      const statusClass = step.success ? "step-pass" : "step-fail";
      const screenshotHtml = step.screenshot ? `<div class="step-screenshot" onclick="openModal('${path2.basename(step.screenshot)}')">
             <img src="${path2.basename(step.screenshot)}" alt="Step Screenshot" />
             <div class="screenshot-overlay">Click to Enlarge</div>
           </div>` : "";
      return `
        <div class="step-card ${statusClass}">
          <div class="step-header">
            <span class="step-badge">${index + 1}</span>
            <span class="step-action">${step.action}</span>
            <span class="step-duration">${step.duration}ms</span>
          </div>
          <div class="step-body">
            <p><strong>Parameters:</strong> <code>${JSON.stringify(step.params)}</code></p>
            ${step.error ? `<p class="step-error"><strong>Error:</strong> ${step.error}</p>` : ""}
            ${step.healed ? `<p class="step-healed">\u2728 Selector auto-healed successfully!</p>` : ""}
            ${screenshotHtml}
          </div>
        </div>
      `;
    }).join("");
    const issuesHtml = result.issues.map((issue) => {
      return `
        <div class="issue-card severity-${issue.severity}">
          <div class="issue-header">
            <span class="issue-severity-badge">${issue.severity.toUpperCase()}</span>
            <span class="issue-step">Step ${issue.stepOrder || "N/A"}</span>
          </div>
          <div class="issue-body">
            <p>${issue.description}</p>
            ${issue.selector ? `<p><strong>Selector:</strong> <code>${issue.selector}</code></p>` : ""}
          </div>
        </div>
      `;
    }).join("");
    const aiInsightsHtml = result.aiReasoning.map((insight) => {
      return `<li>${insight}</li>`;
    }).join("");
    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Probe Test Report \u2014 ${result.flowName || "Autonomous Run"}</title>
  <style>
    :root {
      --bg-dark: #0f172a;
      --card-bg: rgba(30, 41, 59, 0.7);
      --border-color: rgba(255, 255, 255, 0.08);
      --text-main: #f8fafc;
      --text-sub: #94a3b8;
      --success: #10b981;
      --fail: #ef4444;
      --warn: #f59e0b;
      --primary: #6366f1;
    }
    
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    
    body {
      background-color: var(--bg-dark);
      color: var(--text-main);
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      padding: 2rem;
      min-height: 100vh;
    }
    
    header {
      backdrop-filter: blur(12px);
      background: var(--card-bg);
      border: 1px solid var(--border-color);
      border-radius: 16px;
      padding: 2rem;
      margin-bottom: 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    h1 {
      font-size: 1.8rem;
      font-weight: 700;
      background: linear-gradient(to right, #818cf8, #c084fc);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin-bottom: 0.5rem;
    }
    
    .status-summary {
      display: flex;
      gap: 1.5rem;
    }
    
    .summary-card {
      background: rgba(15, 23, 42, 0.6);
      border: 1px solid var(--border-color);
      border-radius: 12px;
      padding: 1rem 1.5rem;
      text-align: center;
      min-width: 100px;
    }
    
    .summary-card .value {
      font-size: 1.8rem;
      font-weight: 700;
    }
    
    .summary-card.passed .value { color: var(--success); }
    .summary-card.failed .value { color: var(--fail); }
    .summary-card.healed .value { color: var(--warn); }
    
    .dashboard-grid {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 2rem;
    }
    
    @media (max-width: 1024px) {
      .dashboard-grid {
        grid-template-columns: 1fr;
      }
    }
    
    section {
      background: var(--card-bg);
      border: 1px solid var(--border-color);
      border-radius: 16px;
      padding: 2rem;
      margin-bottom: 2rem;
    }
    
    h2 {
      font-size: 1.3rem;
      margin-bottom: 1.5rem;
      border-bottom: 1px solid var(--border-color);
      padding-bottom: 0.5rem;
    }
    
    .step-card {
      background: rgba(15, 23, 42, 0.4);
      border-left: 4px solid var(--primary);
      border-top: 1px solid var(--border-color);
      border-right: 1px solid var(--border-color);
      border-bottom: 1px solid var(--border-color);
      border-radius: 8px;
      padding: 1.2rem;
      margin-bottom: 1rem;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    
    .step-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
    }
    
    .step-card.step-pass { border-left-color: var(--success); }
    .step-card.step-fail { border-left-color: var(--fail); }
    
    .step-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.8rem;
    }
    
    .step-badge {
      background: var(--primary);
      color: #fff;
      font-weight: 700;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.8rem;
    }
    
    .step-pass .step-badge { background: var(--success); }
    .step-fail .step-badge { background: var(--fail); }
    
    .step-action {
      font-weight: 600;
      margin-left: 0.8rem;
      flex-grow: 1;
    }
    
    .step-duration {
      font-size: 0.85rem;
      color: var(--text-sub);
    }
    
    .step-body code {
      background: rgba(0, 0, 0, 0.3);
      padding: 0.2rem 0.4rem;
      border-radius: 4px;
      font-family: monospace;
      font-size: 0.9rem;
    }
    
    .step-error {
      color: var(--fail);
      margin-top: 0.5rem;
      font-size: 0.9rem;
    }
    
    .step-healed {
      color: var(--warn);
      margin-top: 0.5rem;
      font-size: 0.9rem;
    }
    
    .step-screenshot {
      margin-top: 1rem;
      position: relative;
      max-width: 300px;
      border-radius: 8px;
      overflow: hidden;
      cursor: pointer;
      border: 1px solid var(--border-color);
    }
    
    .step-screenshot img {
      width: 100%;
      display: block;
    }
    
    .screenshot-overlay {
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      transition: opacity 0.2s;
      color: #fff;
      font-weight: 600;
    }
    
    .step-screenshot:hover .screenshot-overlay {
      opacity: 1;
    }
    
    .issue-card {
      background: rgba(15, 23, 42, 0.4);
      border-left: 4px solid var(--warn);
      border-radius: 8px;
      padding: 1rem;
      margin-bottom: 1rem;
    }
    
    .issue-card.severity-critical { border-left-color: var(--fail); }
    .issue-card.severity-high { border-left-color: var(--fail); }
    .issue-card.severity-low { border-left-color: var(--primary); }
    
    .issue-header {
      display: flex;
      justify-content: space-between;
      margin-bottom: 0.5rem;
      font-size: 0.85rem;
    }
    
    .issue-severity-badge {
      font-weight: 700;
    }
    
    ul {
      list-style-position: inside;
      line-height: 1.6;
    }
    
    .modal {
      display: none;
      position: fixed;
      z-index: 1000;
      top: 0; left: 0; width: 100%; height: 100%;
      background: rgba(0, 0, 0, 0.9);
      align-items: center;
      justify-content: center;
    }
    
    .modal-content {
      max-width: 90%;
      max-height: 90%;
      border-radius: 12px;
      border: 1px solid var(--border-color);
    }
    
    .close-modal {
      position: absolute;
      top: 20px; right: 30px;
      color: #fff;
      font-size: 2rem;
      cursor: pointer;
    }
  </style>
</head>
<body>

  <header>
    <div>
      <h1>Probe Test Report</h1>
      <p style="color: var(--text-sub);">Run ID: \${result.id} | Mode: <strong>\${result.mode.toUpperCase()}</strong></p>
    </div>
    <div class="status-summary">
      <div class="summary-card passed">
        <div class="value">\${result.summary.passed}</div>
        <div class="label" style="color: var(--text-sub);">Passed</div>
      </div>
      <div class="summary-card failed">
        <div class="value">\${result.summary.failed}</div>
        <div class="label" style="color: var(--text-sub);">Failed</div>
      </div>
      <div class="summary-card healed">
        <div class="value">\${result.summary.healed}</div>
        <div class="label" style="color: var(--text-sub);">Healed</div>
      </div>
    </div>
  </header>

  <div class="dashboard-grid">
    <main>
      <section>
        <h2>Execution Steps</h2>
        <div class="steps-container">
          \${stepsHtml || '<p style="color: var(--text-sub);">No steps recorded.</p>'}
        </div>
      </section>
    </main>

    <aside>
      <section>
        <h2>Detected Issues</h2>
        <div class="issues-container">
          \${issuesHtml || '<p style="color: var(--success);">\u2728 No issues detected!</p>'}
        </div>
      </section>

      <section>
        <h2>AI Insights & Reasoning</h2>
        <ul>
          \${aiInsightsHtml || '<p style="color: var(--text-sub);">No insights generated.</p>'}
        </ul>
      </section>
    </aside>
  </div>

  <div id="imageModal" class="modal" onclick="closeModal()">
    <span class="close-modal">&times;</span>
    <img class="modal-content" id="modalImg">
  </div>

  <script>
    function openModal(src) {
      document.getElementById('imageModal').style.display = 'flex';
      document.getElementById('modalImg').src = src;
    }
    
    function closeModal() {
      document.getElementById('imageModal').style.display = 'none';
    }
  </script>
</body>
</html>
    `;
    fs2.writeFileSync(reportPath, htmlContent, "utf-8");
  }
};

// src/providers/JsonReporter.ts
var fs3 = __toESM(require("fs"));
var path3 = __toESM(require("path"));
var JsonReporter = class {
  constructor(config) {
    this.config = config;
  }
  config;
  async report(result) {
    if (!fs3.existsSync(this.config.reportDir)) {
      fs3.mkdirSync(this.config.reportDir, { recursive: true });
    }
    const reportPath = path3.join(this.config.reportDir, `report-${result.id}.json`);
    fs3.writeFileSync(reportPath, JSON.stringify(result, null, 2), "utf-8");
  }
};

// src/services/Orchestrator.ts
var Orchestrator = class {
  constructor(browser, ai, reporters, registry, config) {
    this.browser = browser;
    this.ai = ai;
    this.reporters = reporters;
    this.registry = registry;
    this.config = config;
    const healer = new Healer(ai);
    this.tester = new Tester(registry, ai);
    this.recorder = new Recorder();
    this.player = new Player(registry, healer);
  }
  browser;
  ai;
  reporters;
  registry;
  config;
  tester;
  recorder;
  player;
  async runAutonomousTest(goal) {
    await this.browser.launch();
    try {
      const result = await this.tester.test(
        this.config.targetUrl,
        goal,
        this.config.maxSteps,
        this.browser
      );
      await this.saveReport(result);
      return result;
    } finally {
      await this.browser.close();
    }
  }
  async runReplay(flow) {
    await this.browser.launch();
    try {
      await this.browser.navigateTo(flow.baseUrl);
      const result = await this.player.play(flow, this.browser);
      await this.saveReport(result);
      return result;
    } finally {
      await this.browser.close();
    }
  }
  async startRecord(url) {
    await this.browser.launch();
    await this.recorder.start(url, this.browser);
  }
  async stopRecord(name) {
    const flow = this.recorder.stop(name, this.config.targetUrl);
    await this.browser.close();
    return flow;
  }
  async saveReport(result) {
    for (const reporter of this.reporters) {
      await reporter.report(result);
    }
  }
};
function createProbe(config) {
  const browser = new PlaywrightBrowser(config);
  const ai = new OpenAIProvider(config);
  const reporters = [new HtmlReporter(config), new JsonReporter(config)];
  const registry = new ToolRegistry();
  return new Orchestrator(browser, ai, reporters, registry, config);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  DEFAULT_CONFIG,
  Healer,
  HtmlReporter,
  JsonReporter,
  OpenAIProvider,
  Orchestrator,
  Player,
  PlaywrightBrowser,
  ProbeConfigSchema,
  Recorder,
  Tester,
  ToolRegistry,
  createProbe,
  defaultToolRegistry
});
