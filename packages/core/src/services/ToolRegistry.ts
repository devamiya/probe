import { ITool } from '../interfaces/ITool';
import { navigationTools } from '../tools/navigation';
import { interactionTools } from '../tools/interaction';
import { assertionTools } from '../tools/assertion';
import { observationTools } from '../tools/observation';

export class ToolRegistry {
  private tools: Map<string, ITool> = new Map();

  constructor() {
    this.registerBulk(navigationTools);
    this.registerBulk(interactionTools);
    this.registerBulk(assertionTools);
    this.registerBulk(observationTools);
  }

  register(tool: ITool) {
    this.tools.set(tool.name, tool);
  }

  registerBulk(tools: ITool[]) {
    for (const tool of tools) {
      this.register(tool);
    }
  }

  getTool(name: string): ITool | undefined {
    return this.tools.get(name);
  }

  getAllTools(): ITool[] {
    return Array.from(this.tools.values());
  }

  getAsAiTools(): Array<{ name: string; description: string; parameters: Record<string, unknown> }> {
    return this.getAllTools().map((t) => ({
      name: t.name,
      description: t.description,
      parameters: t.parameters,
    }));
  }
}

export const defaultToolRegistry = new ToolRegistry();
