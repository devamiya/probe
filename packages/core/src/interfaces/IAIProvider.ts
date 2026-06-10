export interface AIMessage {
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

export interface AITool {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
}

export interface IAIProvider {
  getChatCompletion(
    messages: AIMessage[],
    tools?: AITool[],
    systemInstruction?: string
  ): Promise<{
    message: AIMessage;
    finishReason: string;
  }>;
}
