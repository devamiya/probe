import OpenAI from 'openai';
import { IAIProvider, AIMessage, AITool } from '../interfaces/IAIProvider';
import { ProbeConfig } from '../config/schema';

export class OpenAIProvider implements IAIProvider {
  private client: OpenAI | null = null;

  constructor(private config: ProbeConfig) {
    if (this.config.apiKey !== 'mock-key') {
      this.client = new OpenAI({
        apiKey: this.config.apiKey,
      });
    }
  }

  async getChatCompletion(
    messages: AIMessage[],
    tools?: AITool[],
    systemInstruction?: string
  ): Promise<{
    message: AIMessage;
    finishReason: string;
  }> {
    if (this.config.apiKey === 'mock-key' || !this.client) {
      // Simulate mock completion for self-healing or generic answers
      return {
        message: {
          role: 'assistant',
          content: JSON.stringify({
            healedSelector: '#submit-btn',
            explanation: 'Simulated successful self-healing selector.'
          }),
        },
        finishReason: 'stop',
      };
    }

    const openAiMessages: any[] = [];
    if (systemInstruction) {
      openAiMessages.push({
        role: 'system',
        content: systemInstruction,
      });
    }

    for (const msg of messages) {
      const formatted: any = {
        role: msg.role,
        content: msg.content,
      };
      if (msg.name) formatted.name = msg.name;
      if (msg.toolCallId) formatted.tool_call_id = msg.toolCallId;
      if (msg.toolCalls) {
        formatted.tool_calls = msg.toolCalls.map((tc) => ({
          id: tc.id,
          type: 'function',
          function: {
            name: tc.function.name,
            arguments: tc.function.arguments,
          },
        }));
      }
      openAiMessages.push(formatted);
    }

    const openAiTools = tools?.map((t) => ({
      type: 'function' as const,
      function: {
        name: t.name,
        description: t.description,
        parameters: t.parameters,
      },
    }));

    const response = await this.client.chat.completions.create({
      model: 'gpt-4o',
      messages: openAiMessages,
      tools: openAiTools && openAiTools.length > 0 ? openAiTools : undefined,
    });

    const choice = response.choices[0];
    const assistantMessage = choice.message;

    const returnMessage: AIMessage = {
      role: 'assistant',
      content: assistantMessage.content || null,
      toolCalls: assistantMessage.tool_calls?.map((tc) => ({
        id: tc.id,
        type: 'function',
        function: {
          name: tc.function.name,
          arguments: tc.function.arguments,
        },
      })),
    };

    return {
      message: returnMessage,
      finishReason: choice.finish_reason || 'stop',
    };
  }
}
