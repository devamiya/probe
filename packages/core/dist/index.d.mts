import { Page } from 'playwright';
import { z } from 'zod';

interface IBrowserService {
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

interface AIMessage {
    role: 'user' | 'assistant' | 'system' | 'tool';
    content: string | null;
    name?: string;
    toolCallId?: string;
    toolCalls?: Array<{
        id: string;
        type: 'function';
        function: {
            name: string;
            arguments: string;
        };
    }>;
}
interface AITool {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
}
interface IAIProvider {
    getChatCompletion(messages: AIMessage[], tools?: AITool[], systemInstruction?: string): Promise<{
        message: AIMessage;
        finishReason: string;
    }>;
}

interface StepResult {
    stepId?: string;
    order: number;
    action: string;
    params: Record<string, unknown>;
    success: boolean;
    duration: number;
    screenshot?: string;
    error?: string;
    healed?: boolean;
}
interface Issue {
    severity: 'low' | 'medium' | 'high' | 'critical';
    description: string;
    stepOrder?: number;
    selector?: string;
    screenshot?: string;
}
interface TestResult {
    id: string;
    flowName?: string;
    mode: 'ai' | 'goal' | 'replay';
    startedAt: string;
    completedAt: string;
    duration: number;
    steps: StepResult[];
    summary: {
        total: number;
        passed: number;
        failed: number;
        healed: number;
        skipped: number;
    };
    issues: Issue[];
    screenshots: string[];
    aiReasoning: string[];
}

interface IReporter {
    report(result: TestResult): Promise<void>;
}

interface ITool {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
    execute(args: any, browser: IBrowserService): Promise<{
        success: boolean;
        [key: string]: any;
    }>;
}

interface TestStep {
    id: string;
    order: number;
    action: string;
    params: Record<string, unknown>;
    intent: string;
    element?: {
        role: string;
        name: string;
        testId?: string;
        selector: string;
        healed?: boolean;
        previousSelectors?: string[];
    };
    expectedOutcome?: string;
    screenshot?: string;
}

interface TestFlow {
    id: string;
    name: string;
    version: number;
    createdAt: string;
    updatedAt: string;
    baseUrl: string;
    tags: string[];
    steps: TestStep[];
    metadata: {
        recordedBy: 'human' | 'ai';
        healCount: number;
        lastRunAt?: string;
        lastRunResult?: 'passed' | 'failed';
    };
}

interface InteractiveElement {
    id: string;
    tagName: string;
    role: string;
    name: string;
    text: string;
    selector: string;
    placeholder?: string;
    value?: string;
    attributes: Record<string, string>;
    disabled: boolean;
}
interface PageContext {
    url: string;
    title: string;
    interactiveElements: InteractiveElement[];
    accessibilityTree?: string;
}

declare const ProbeConfigSchema: z.ZodObject<{
    targetUrl: z.ZodString;
    apiKey: z.ZodString;
    maxSteps: z.ZodDefault<z.ZodNumber>;
    headless: z.ZodDefault<z.ZodBoolean>;
    timeout: z.ZodDefault<z.ZodNumber>;
    retries: z.ZodDefault<z.ZodNumber>;
    logLevel: z.ZodDefault<z.ZodEnum<["debug", "info", "warn", "error"]>>;
    flowsDir: z.ZodDefault<z.ZodString>;
    reportDir: z.ZodDefault<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    targetUrl: string;
    apiKey: string;
    maxSteps: number;
    headless: boolean;
    timeout: number;
    retries: number;
    logLevel: "debug" | "info" | "warn" | "error";
    flowsDir: string;
    reportDir: string;
}, {
    targetUrl: string;
    apiKey: string;
    maxSteps?: number | undefined;
    headless?: boolean | undefined;
    timeout?: number | undefined;
    retries?: number | undefined;
    logLevel?: "debug" | "info" | "warn" | "error" | undefined;
    flowsDir?: string | undefined;
    reportDir?: string | undefined;
}>;
type ProbeConfig = z.infer<typeof ProbeConfigSchema>;

declare const DEFAULT_CONFIG: Partial<ProbeConfig>;

declare class ToolRegistry {
    private tools;
    constructor();
    register(tool: ITool): void;
    registerBulk(tools: ITool[]): void;
    getTool(name: string): ITool | undefined;
    getAllTools(): ITool[];
    getAsAiTools(): Array<{
        name: string;
        description: string;
        parameters: Record<string, unknown>;
    }>;
}
declare const defaultToolRegistry: ToolRegistry;

declare class Orchestrator {
    private browser;
    private ai;
    private reporters;
    private registry;
    private config;
    private tester;
    private recorder;
    private player;
    constructor(browser: IBrowserService, ai: IAIProvider, reporters: IReporter[], registry: ToolRegistry, config: ProbeConfig);
    runAutonomousTest(goal?: string): Promise<TestResult>;
    runReplay(flow: TestFlow): Promise<TestResult>;
    startRecord(url: string): Promise<void>;
    stopRecord(name: string): Promise<TestFlow>;
    private saveReport;
}
declare function createProbe(config: ProbeConfig): Orchestrator;

declare class Tester {
    private registry;
    private ai;
    constructor(registry: ToolRegistry, ai: IAIProvider);
    test(url: string, goal: string | undefined, maxSteps: number, browser: IBrowserService): Promise<TestResult>;
}

declare class Recorder {
    private steps;
    private stepCount;
    start(url: string, browser: IBrowserService): Promise<void>;
    stop(name: string, baseUrl: string): TestFlow;
}

declare class Healer {
    private ai;
    constructor(ai: IAIProvider);
    heal(step: TestStep, brokenSelector: string, errorMsg: string, browser: IBrowserService): Promise<{
        success: boolean;
        healedSelector?: string;
        explanation?: string;
    }>;
}

declare class Player {
    private registry;
    private healer;
    constructor(registry: ToolRegistry, healer: Healer);
    play(flow: TestFlow, browser: IBrowserService): Promise<TestResult>;
}

declare class PlaywrightBrowser implements IBrowserService {
    private config;
    private browser;
    private context;
    private page;
    constructor(config: ProbeConfig);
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

declare class OpenAIProvider implements IAIProvider {
    private config;
    private client;
    constructor(config: ProbeConfig);
    getChatCompletion(messages: AIMessage[], tools?: AITool[], systemInstruction?: string): Promise<{
        message: AIMessage;
        finishReason: string;
    }>;
}

declare class HtmlReporter implements IReporter {
    private config;
    constructor(config: ProbeConfig);
    report(result: TestResult): Promise<void>;
}

declare class JsonReporter implements IReporter {
    private config;
    constructor(config: ProbeConfig);
    report(result: TestResult): Promise<void>;
}

export { type AIMessage, type AITool, DEFAULT_CONFIG, Healer, HtmlReporter, type IAIProvider, type IBrowserService, type IReporter, type ITool, type InteractiveElement, type Issue, JsonReporter, OpenAIProvider, Orchestrator, type PageContext, Player, PlaywrightBrowser, type ProbeConfig, ProbeConfigSchema, Recorder, type StepResult, type TestFlow, type TestResult, type TestStep, Tester, ToolRegistry, createProbe, defaultToolRegistry };
