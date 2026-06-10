import { describe, it, expect } from 'vitest';
import { ToolRegistry } from '../../src/services/ToolRegistry';

describe('ToolRegistry', () => {
  it('should register and retrieve tools', () => {
    const registry = new ToolRegistry();
    const allTools = registry.getAllTools();
    expect(allTools.length).toBeGreaterThan(0);

    const clickTool = registry.getTool('click_element');
    expect(clickTool).toBeDefined();
    expect(clickTool?.name).toBe('click_element');
  });

  it('should map tools to AI specifications', () => {
    const registry = new ToolRegistry();
    const aiTools = registry.getAsAiTools();
    expect(aiTools.length).toBeGreaterThan(0);
    expect(aiTools[0].name).toBeDefined();
    expect(aiTools[0].description).toBeDefined();
    expect(aiTools[0].parameters).toBeDefined();
  });
});
