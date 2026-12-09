import { AIProviderAdapter } from './AIProviderAdapter';
import { ExecutionEvent, OllamaTool, GenerateResult, OllamaChatMessage, OllamaConnectionMode } from '../types';

type EventListener = (event: ExecutionEvent) => void;

export const SlateAdapter = {
  ai: {
    generate: async (
      prompt: string,
      contextModule: string,
      options?: {
        system?: string;
        format?: 'json';
        model?: string;
        tools?: OllamaTool[];
      }
    ): Promise<GenerateResult> => {
      const startTime = Date.now();
      const res = await AIProviderAdapter.generate(prompt, contextModule, options);
      const duration = Date.now() - startTime;
      
      const config = AIProviderAdapter.getConfig();

      if (res.error) {
        SlateAdapter.events.emit({
          id: 'evt_' + Math.random().toString(36).substr(2, 9),
          timestamp: new Date().toLocaleTimeString(),
          type: 'error',
          module: contextModule as any,
          title: `Ollama Generation Failed (${contextModule})`,
          detail: `${res.error} [Mode: ${config.mode}]`,
          durationMs: res.durationMs || duration,
          status: 'failed',
          meta: {
            endpoint: config.endpoint,
            model: res.model,
            mode: config.mode,
            error: res.error,
          }
        });
      } else {
        SlateAdapter.events.emit({
          id: 'evt_' + Math.random().toString(36).substr(2, 9),
          timestamp: new Date().toLocaleTimeString(),
          type: res.modeUsed === 'demo' ? 'warning' : 'success',
          module: contextModule as any,
          title: `Ollama Local Inference (${contextModule})`,
          detail: `${res.model} [${config.mode}] @ ${config.endpoint} ${res.tokensPerSec ? `| ${res.tokensPerSec} t/s` : ''}`,
          durationMs: res.durationMs || duration,
          tokens: res.evalCount,
          status: 'completed',
          meta: {
            endpoint: config.endpoint,
            model: res.model,
            mode: config.mode,
            requestOrigin: res.requestOrigin,
            toolCalls: res.toolCalls
          }
        });
      }

      return res;
    },

    chat: async (
      messages: OllamaChatMessage[],
      contextModule: string,
      options?: {
        system?: string;
        format?: 'json';
        model?: string;
      }
    ): Promise<GenerateResult> => {
      return await AIProviderAdapter.chat(messages, contextModule, options);
    },

    embeddings: async (prompt: string, model?: string) => {
      return await AIProviderAdapter.embeddings(prompt, model);
    },

    discoverModels: async (endpoint?: string) => {
      return await AIProviderAdapter.discoverModels(endpoint);
    },

    testConnection: async (endpoint?: string, mode?: OllamaConnectionMode) => {
      return await AIProviderAdapter.testConnection(endpoint, mode);
    }
  },

  context: {
    search: async (query: string): Promise<string[]> => {
      return [
        `slate://workspace/core/architecture.md`,
        `slate://modules/${query}/specification.json`,
        `slate://HANDSHAKE_RESOURCES/reports/challenge_spec.pdf`
      ];
    }
  },

  files: {
    read: async (path: string): Promise<string> => {
      const saved = localStorage.getItem(`slate_file_${path}`);
      if (saved) return saved;
      return `// Default content for ${path}\n// Slate Intelligence Toolkit File`;
    },
    write: async (path: string, content: string): Promise<boolean> => {
      localStorage.setItem(`slate_file_${path}`, content);
      SlateAdapter.events.emit({
        id: 'evt_' + Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toLocaleTimeString(),
        type: 'info',
        module: 'prototype-studio',
        title: `File Write: ${path}`,
        detail: `Successfully updated ${content.length} characters`,
        status: 'completed'
      });
      return true;
    }
  },

  tasks: {
    create: (title: string, module: string) => {
      return { id: 'task_' + Math.random().toString(36).substr(2, 9), title, module, status: 'in_progress' };
    }
  },

  tools: {
    invoke: async (toolName: string, args: Record<string, any>) => {
      const start = Date.now();
      await new Promise(r => setTimeout(r, 200));
      const duration = Date.now() - start;
      
      SlateAdapter.events.emit({
        id: 'evt_' + Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toLocaleTimeString(),
        type: 'tool_call',
        module: 'execution-inspector',
        title: `Tool Call: ${toolName}`,
        detail: JSON.stringify(args),
        durationMs: duration,
        status: 'completed'
      });
      return { success: true, tool: toolName, executedAt: new Date().toISOString() };
    }
  },

  approvals: {
    request: async (actionTitle: string): Promise<boolean> => {
      return window.confirm(`[Slate Permission Manager] Authorize tool execution: "${actionTitle}"?`);
    }
  },

  events: {
    listeners: [] as EventListener[],
    subscribe: (callback: EventListener) => {
      SlateAdapter.events.listeners.push(callback);
      return () => {
        SlateAdapter.events.listeners = SlateAdapter.events.listeners.filter(l => l !== callback);
      };
    },
    emit: (event: ExecutionEvent) => {
      SlateAdapter.events.listeners.forEach(cb => cb(event));
    }
  },

  artifacts: {
    save: (name: string, content: any) => {
      localStorage.setItem(`slate_artifact_${name}`, JSON.stringify(content));
      return true;
    },
    get: (name: string) => {
      const data = localStorage.getItem(`slate_artifact_${name}`);
      return data ? JSON.parse(data) : null;
    }
  }
};
