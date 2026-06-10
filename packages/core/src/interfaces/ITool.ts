import { IBrowserService } from './IBrowserService';

export interface ITool {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
  execute(args: any, browser: IBrowserService): Promise<{ success: boolean; [key: string]: any }>;
}
