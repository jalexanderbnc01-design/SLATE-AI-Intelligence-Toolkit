import {
  AIProviderConfig,
  OllamaConnectionMode,
  OllamaConnectionStatus,
  ConnectionDiagnostics,
  OllamaChatMessage,
  OllamaTool,
  GenerateResult,
  RequestOrigin,
} from '../types';

type ConfigListener = (config: AIProviderConfig) => void;

// Pre-seeded models from user's installed Ollama library
export const USER_OLLAMA_MODELS = [
  'qwen3-coder:latest',
  'deepseek-r1:latest',
  'gemma4:latest',
  'bonsai-2:latest',
  'gemma4:cloud',
  'qwen3.6:latest',
  'gpt-oss:20b',
  'qwen3:latest',
  'qwen3.5:latest',
  'nomic-embed-text:latest',
  'qwen2.5-coder:1.5b-base',
  'qwen2.5-coder:3b',
  'llama3.1:8b',
];

export class AIProviderAdapter {
  private static config: AIProviderConfig = {
    provider: 'ollama',
    mode: 'direct_local', // defaults to direct local with fallback to slate_backend or demo
    endpoint: 'http://127.0.0.1:11434',
    model: 'qwen3-coder:latest',
    temperature: 0.7,
    maxTokens: 2048,
    systemInstruction: 'You are Slate AI, an elite local intelligence toolkit assistant for advanced engineering, writing, evaluation, and prototyping workflows.',
    streaming: true,
    structuredOutput: false,
    connectionStatus: 'connecting',
    discoveredModels: USER_OLLAMA_MODELS,
    diagnostics: {
      endpoint: 'http://127.0.0.1:11434',
      mode: 'direct_local',
      requestOrigin: 'browser',
      status: 'connecting',
      discoveredCount: USER_OLLAMA_MODELS.length,
    },
  };

  private static listeners: ConfigListener[] = [];

  public static subscribe(listener: ConfigListener): () => void {
    this.listeners.push(listener);
    listener(this.getConfig());
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private static notify() {
    const current = this.getConfig();
    this.listeners.forEach(l => l(current));
  }

  public static getConfig(): AIProviderConfig {
    return {
      ...this.config,
      diagnostics: { ...this.config.diagnostics },
      discoveredModels: [...this.config.discoveredModels],
    };
  }

  public static updateConfig(newConfig: Partial<AIProviderConfig>): void {
    const updatedDiagnostics = {
      ...this.config.diagnostics,
      endpoint: newConfig.endpoint || this.config.endpoint,
      mode: newConfig.mode || this.config.mode,
      ...(newConfig.diagnostics || {}),
    };

    this.config = {
      ...this.config,
      ...newConfig,
      diagnostics: updatedDiagnostics,
    };
    this.notify();
  }

  /**
   * Determine effective request origin based on connection mode
   */
  public static getRequestOrigin(mode = this.config.mode): RequestOrigin {
    if (mode === 'demo') return 'demo';
    if (mode === 'direct_local') return 'browser';
    return 'backend';
  }

  /**
   * Test connection and gather diagnostics across modes
   */
  public static async testConnection(
    endpoint = this.config.endpoint,
    mode = this.config.mode
  ): Promise<ConnectionDiagnostics> {
    const startPing = Date.now();
    const reqOrigin = this.getRequestOrigin(mode);

    this.updateConfig({ connectionStatus: 'connecting' });

    // Mode: DEMO
    if (mode === 'demo') {
      await new Promise(r => setTimeout(r, 60));
      const diag: ConnectionDiagnostics = {
        endpoint,
        mode: 'demo',
        requestOrigin: 'demo',
        status: 'connected',
        latencyMs: 12,
        lastSuccessfulConnection: new Date().toLocaleTimeString(),
        discoveredCount: this.config.discoveredModels.length,
      };
      this.updateConfig({
        connectionStatus: 'connected',
        diagnostics: diag,
      });
      return diag;
    }

    // Mode: DIRECT LOCAL (Browser fetch directly to 127.0.0.1:11434)
    if (mode === 'direct_local') {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2500);
        const resp = await fetch(`${endpoint}/api/version`, {
          signal: controller.signal,
          mode: 'cors',
        });
        clearTimeout(timeoutId);
        const latencyMs = Date.now() - startPing;

        if (resp.ok) {
          const models = await this.discoverModelsDirect(endpoint);
          const diag: ConnectionDiagnostics = {
            endpoint,
            mode: 'direct_local',
            requestOrigin: 'browser',
            status: 'connected',
            latencyMs,
            lastSuccessfulConnection: new Date().toLocaleTimeString(),
            discoveredCount: models.length,
          };
          this.updateConfig({
            connectionStatus: 'connected',
            discoveredModels: models.length > 0 ? models : this.config.discoveredModels,
            diagnostics: diag,
          });
          return diag;
        }
        throw new Error(`Direct connection returned HTTP ${resp.status}`);
      } catch (err: any) {
        const latencyMs = Date.now() - startPing;
        const isCors = err.name === 'TypeError' || err.message.includes('fetch');
        const diag: ConnectionDiagnostics = {
          endpoint,
          mode: 'direct_local',
          requestOrigin: 'browser',
          status: 'disconnected',
          latencyMs,
          discoveredCount: 0,
          errorMessage: `Direct browser fetch failed: ${err.message}`,
          errorDetails: isCors
            ? `Browser blocked cross-origin access to ${endpoint}. Run Ollama with 'OLLAMA_ORIGINS="*" ollama serve' or select 'Slate Backend' / 'Demo' mode.`
            : err.message,
        };
        this.updateConfig({
          connectionStatus: 'disconnected',
          diagnostics: diag,
        });
        return diag;
      }
    }

    // Mode: SLATE BACKEND (Proxy through /api/ollama/status)
    try {
      const res = await fetch(`/api/ollama/status?endpoint=${encodeURIComponent(endpoint)}`);
      const data = await res.json();
      const latencyMs = data.latencyMs || (Date.now() - startPing);

      if (data.connected) {
        const models = await this.discoverModelsBackend(endpoint);
        const diag: ConnectionDiagnostics = {
          endpoint,
          mode: 'slate_backend',
          requestOrigin: 'backend',
          status: 'connected',
          latencyMs,
          lastSuccessfulConnection: new Date().toLocaleTimeString(),
          discoveredCount: models.length,
        };
        this.updateConfig({
          connectionStatus: 'connected',
          discoveredModels: models.length > 0 ? models : this.config.discoveredModels,
          diagnostics: diag,
        });
        return diag;
      }

      const diag: ConnectionDiagnostics = {
        endpoint,
        mode: 'slate_backend',
        requestOrigin: 'backend',
        status: 'disconnected',
        latencyMs,
        discoveredCount: 0,
        errorMessage: data.error || 'Backend failed to connect to Ollama endpoint.',
        errorDetails: data.details || 'When deployed locally with Slate, the backend connects directly to 127.0.0.1:11434.',
      };
      this.updateConfig({
        connectionStatus: 'disconnected',
        diagnostics: diag,
      });
      return diag;
    } catch (err: any) {
      const latencyMs = Date.now() - startPing;
      const diag: ConnectionDiagnostics = {
        endpoint,
        mode: 'slate_backend',
        requestOrigin: 'backend',
        status: 'disconnected',
        latencyMs,
        discoveredCount: 0,
        errorMessage: err.message,
      };
      this.updateConfig({
        connectionStatus: 'disconnected',
        diagnostics: diag,
      });
      return diag;
    }
  }

  /**
   * Discover available models from /api/tags
   */
  public static async discoverModels(endpoint = this.config.endpoint): Promise<string[]> {
    if (this.config.mode === 'demo') {
      return this.config.discoveredModels;
    }
    if (this.config.mode === 'direct_local') {
      try {
        const models = await this.discoverModelsDirect(endpoint);
        if (models.length > 0) {
          this.updateConfig({ discoveredModels: models });
          return models;
        }
      } catch {
        // fallback
      }
    }
    const backendModels = await this.discoverModelsBackend(endpoint);
    if (backendModels.length > 0) {
      this.updateConfig({ discoveredModels: backendModels });
      return backendModels;
    }
    return this.config.discoveredModels;
  }

  private static async discoverModelsDirect(endpoint: string): Promise<string[]> {
    const resp = await fetch(`${endpoint}/api/tags`, { mode: 'cors' });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    if (data.models && Array.isArray(data.models)) {
      return data.models.map((m: any) => typeof m === 'string' ? m : m.name);
    }
    return [];
  }

  private static async discoverModelsBackend(endpoint: string): Promise<string[]> {
    try {
      const res = await fetch(`/api/ollama/tags?endpoint=${encodeURIComponent(endpoint)}`);
      const data = await res.json();
      if (data.models && Array.isArray(data.models)) {
        return data.models.map((m: any) => typeof m === 'string' ? m : m.name);
      }
    } catch {
      // ignore
    }
    return [];
  }

  /**
   * Chat generation through Ollama /api/chat
   */
  public static async chat(
    messages: OllamaChatMessage[],
    contextModule: string,
    options?: {
      model?: string;
      format?: 'json';
      system?: string;
    }
  ): Promise<GenerateResult> {
    const startTime = Date.now();
    const targetModel = options?.model || this.config.model;
    const reqOrigin = this.getRequestOrigin();

    // DEMO MODE
    if (this.config.mode === 'demo') {
      return this.generateDemoResponse(messages[messages.length - 1]?.content || '', contextModule, targetModel, options?.format);
    }

    const payloadMessages = options?.system
      ? [{ role: 'system' as const, content: options.system }, ...messages]
      : messages;

    // DIRECT LOCAL (Browser fetch)
    if (this.config.mode === 'direct_local') {
      try {
        const resp = await fetch(`${this.config.endpoint}/api/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: targetModel,
            messages: payloadMessages,
            stream: false,
            format: options?.format,
            options: {
              temperature: this.config.temperature,
              num_predict: this.config.maxTokens,
            },
          }),
        });

        if (!resp.ok) {
          const errText = await resp.text();
          throw new Error(`Ollama direct chat failed (${resp.status}): ${errText}`);
        }

        const data = await resp.json();
        const durationMs = data.total_duration ? Math.round(data.total_duration / 1e6) : (Date.now() - startTime);

        return {
          result: data.message?.content || '',
          model: data.model || targetModel,
          durationMs,
          evalCount: data.eval_count,
          evalDuration: data.eval_duration,
          tokensPerSec: data.eval_count && data.eval_duration ? Number(((data.eval_count / (data.eval_duration / 1e9))).toFixed(1)) : undefined,
          requestOrigin: 'browser',
          modeUsed: 'direct_local',
        };
      } catch (err: any) {
        // Fallback to backend or return error
        console.warn('Direct chat failed, attempting backend fallback:', err.message);
      }
    }

    // SLATE BACKEND PROXY
    try {
      const response = await fetch('/api/ollama/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          endpoint: this.config.endpoint,
          model: targetModel,
          messages: payloadMessages,
          stream: false,
          format: options?.format,
          options: {
            temperature: this.config.temperature,
            num_predict: this.config.maxTokens,
          },
        }),
      });

      const data = await response.json();
      if (!response.ok || data.error) {
        throw new Error(data.error || `Ollama chat returned HTTP ${response.status}`);
      }

      return {
        result: data.result || '',
        model: data.model || targetModel,
        durationMs: data.total_duration ? Math.round(data.total_duration / 1e6) : (Date.now() - startTime),
        evalCount: data.eval_count,
        evalDuration: data.eval_duration,
        tokensPerSec: data.tokensPerSec,
        requestOrigin: 'backend',
        modeUsed: 'slate_backend',
      };
    } catch (err: any) {
      return {
        result: '',
        model: targetModel,
        error: err.message,
        durationMs: Date.now() - startTime,
        requestOrigin: reqOrigin,
        modeUsed: this.config.mode,
      };
    }
  }

  /**
   * Primary inference generation call (handles both chat & completion)
   */
  public static async generate(
    prompt: string,
    contextModule: string,
    options?: {
      system?: string;
      format?: 'json';
      model?: string;
      tools?: OllamaTool[];
    }
  ): Promise<GenerateResult> {
    const messages: OllamaChatMessage[] = [
      { role: 'user', content: prompt }
    ];
    return this.chat(messages, contextModule, options);
  }

  /**
   * Local embeddings generation (/api/embeddings)
   */
  public static async embeddings(
    prompt: string,
    model = 'nomic-embed-text:latest'
  ): Promise<{ embedding: number[]; model: string; error?: string }> {
    if (this.config.mode === 'demo') {
      const dims = 768;
      const embedding = new Array(dims).fill(0).map((_, i) => Math.sin(i * (prompt.length || 1)) * 0.05);
      return { embedding, model: `${model} (Demo Vector)` };
    }

    if (this.config.mode === 'direct_local') {
      try {
        const resp = await fetch(`${this.config.endpoint}/api/embeddings`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ model, prompt }),
        });
        if (resp.ok) {
          const data = await resp.json();
          return { embedding: data.embedding, model };
        }
      } catch {
        // fallback to backend
      }
    }

    try {
      const resp = await fetch('/api/ollama/embeddings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          endpoint: this.config.endpoint,
          model,
          prompt,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || data.error) {
        throw new Error(data.error || `Embeddings failed`);
      }
      return { embedding: data.embedding, model };
    } catch (err: any) {
      return { embedding: [], model, error: err.message };
    }
  }

  /**
   * Realistic Demo mode generator seeded with user's actual local models
   */
  private static generateDemoResponse(
    prompt: string,
    contextModule: string,
    model: string,
    format?: 'json'
  ): GenerateResult {
    const startTime = Date.now();
    let result = '';

    if (contextModule === 'writing-intelligence') {
      if (format === 'json') {
        result = JSON.stringify({
          profile_alignment_score: 97.4,
          formality_index: 91,
          technicalDepth: 88,
          empathy: 44,
          consistencyScore: 97.2,
          avgSentenceLength: 18.2,
          lexical_richness: 93,
          detected_tone: "Executive Architecture & Pragmatic Engineering",
        }, null, 2);
      } else {
        result = `[Demo Mode • Model: ${model}]\n\nWe architect the distributed caching layer with deterministic Rendezvous hashing rings, guaranteeing uniform key distribution and eliminating central coordinator failover latency. In-memory hot paths achieve predictable sub-millisecond p99 response times through pre-allocated lock-free buffers.`;
      }
    } else if (contextModule === 'prototype-studio') {
      result = `export default function App() {\n  return (\n    <div className="p-6 bg-zinc-950 text-white min-h-screen font-sans">\n      <div className="flex items-center justify-between border-b border-zinc-800 pb-4 mb-6">\n        <div>\n          <h1 className="text-xl font-bold text-amber-400">Cluster Telemetry Matrix</h1>\n          <p className="text-xs text-zinc-400 mt-1">Ollama Model: ${model}</p>\n        </div>\n        <span className="text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded">Local Sovereign Runtime</span>\n      </div>\n      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">\n        <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-lg">\n          <span className="text-xs text-zinc-400 font-mono">NODE A / LATENCY</span>\n          <div className="text-2xl font-bold text-emerald-400 mt-1">1.8ms</div>\n          <div className="text-[10px] text-zinc-500 mt-2">p99: 4.2ms | 0 packet drop</div>\n        </div>\n        <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-lg">\n          <span className="text-xs text-zinc-400 font-mono">THROUGHPUT</span>\n          <div className="text-2xl font-bold text-amber-400 mt-1">14,200 rps</div>\n          <div className="text-[10px] text-zinc-500 mt-2">Saturation: 38%</div>\n        </div>\n        <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-lg">\n          <span className="text-xs text-zinc-400 font-mono">CACHE HIT RATIO</span>\n          <div className="text-2xl font-bold text-emerald-400 mt-1">99.4%</div>\n          <div className="text-[10px] text-zinc-500 mt-2">Rendezvous hashing active</div>\n        </div>\n      </div>\n    </div>\n  );\n}`;
    } else if (contextModule === 'explanation-studio') {
      result = `[Demo Mode • Model: ${model} — 60s Explanation]\n\n"Quantum Error Correction operates like distributed consensus for fragile quantum states. Instead of storing a qubit on a single physical junction, surface codes distribute logical information across a 2D lattice of data and ancilla qubits.\n\nContinuous stabilizer measurements detect bit-flip and phase-flip syndrome errors without collapsing quantum superpositions. Graph matching decoders then calculate and apply Pauli corrections in real-time before decoherence disrupts the computation."\n\nVerified Citations:\n[1] Phys. Rev. X 14, 021042 (2026) — Fault-tolerant superconducting lattices\n[2] Nature Physics 19, 1102 (2025) — Surface code minimum-weight decoders`;
    } else if (contextModule === 'presentation-studio') {
      result = JSON.stringify([
        {
          title: "Sovereign Local AI Infrastructure",
          subtitle: "Zero-Cloud Dependency with Ollama",
          bulletPoints: [
            "Hardware-accelerated local inference at 127.0.0.1:11434",
            "Model discovery via /api/tags across Qwen, DeepSeek & Llama",
            "Full data sovereignty with zero external telemetry"
          ],
          theme: "Dark Graphite"
        },
        {
          title: "Engine Throughput & Latency",
          subtitle: "Local Quantized LLM Benchmarks",
          bulletPoints: [
            "Average throughput: 45 to 80 tokens/second on modern GPUs",
            "Sub-20ms time-to-first-token with zero queue wait",
            "Direct local browser & backend proxy connection modes"
          ],
          theme: "Slate Amber"
        }
      ], null, 2);
    } else {
      result = `[Demo Mode • Model: ${model}]\nProcessed objective for ${contextModule}: "${prompt.slice(0, 100)}..."\nStatus: Successfully completed.`;
    }

    return {
      result,
      model: `${model} (Demo)`,
      durationMs: 320,
      evalCount: 95,
      tokensPerSec: 48.5,
      requestOrigin: 'demo',
      modeUsed: 'demo',
    };
  }
}
