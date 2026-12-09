import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const DEFAULT_OLLAMA_ENDPOINT = process.env.OLLAMA_HOST || 'http://127.0.0.1:11434';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  // ==========================================
  // OLLAMA BACKEND PROXY (SLATE BACKEND MODE)
  // ==========================================

  // Check connection status & measure latency
  app.get('/api/ollama/status', async (req, res) => {
    const endpoint = (req.query.endpoint as string) || DEFAULT_OLLAMA_ENDPOINT;
    const startPing = Date.now();
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);
      const resp = await fetch(`${endpoint}/api/version`, {
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      const latencyMs = Date.now() - startPing;

      if (resp.ok) {
        const data = await resp.json();
        return res.json({
          connected: true,
          endpoint,
          version: data.version || '0.5.x',
          latencyMs,
          status: 'connected',
          requestOrigin: 'backend',
        });
      }
      return res.status(resp.status).json({
        connected: false,
        endpoint,
        latencyMs,
        status: 'disconnected',
        requestOrigin: 'backend',
        error: `Ollama returned HTTP status ${resp.status}`,
      });
    } catch (err: any) {
      const latencyMs = Date.now() - startPing;
      return res.json({
        connected: false,
        endpoint,
        latencyMs,
        status: 'disconnected',
        requestOrigin: 'backend',
        error: `Backend cannot reach Ollama at ${endpoint}: ${err.message}.`,
        details: `Note: The hosted cloud server cannot access your private machine loopback 127.0.0.1. Use 'Direct Local' mode from browser or 'Demo' mode.`,
      });
    }
  });

  // Model discovery (/api/tags)
  app.get('/api/ollama/tags', async (req, res) => {
    const endpoint = (req.query.endpoint as string) || DEFAULT_OLLAMA_ENDPOINT;
    const startPing = Date.now();
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);
      const resp = await fetch(`${endpoint}/api/tags`, {
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      const latencyMs = Date.now() - startPing;

      if (resp.ok) {
        const data = await resp.json();
        return res.json({
          models: data.models || [],
          endpoint,
          latencyMs,
          requestOrigin: 'backend',
        });
      }
      return res.status(resp.status).json({
        models: [],
        endpoint,
        latencyMs,
        error: `Ollama returned HTTP ${resp.status} on /api/tags`,
      });
    } catch (err: any) {
      return res.status(503).json({
        models: [],
        endpoint,
        requestOrigin: 'backend',
        error: `Failed to fetch models from Ollama at ${endpoint}: ${err.message}`,
      });
    }
  });

  // Chat generation (/api/chat)
  app.post('/api/ollama/chat', async (req, res) => {
    const {
      endpoint = DEFAULT_OLLAMA_ENDPOINT,
      model = 'qwen3-coder:latest',
      messages,
      stream = false,
      format,
      options = {},
    } = req.body;

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 60000);

      const resp = await fetch(`${endpoint}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          messages,
          stream,
          format,
          options,
        }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (!resp.ok) {
        const errText = await resp.text();
        return res.status(resp.status).json({
          error: `Ollama /api/chat error (${resp.status}): ${errText}`,
        });
      }

      if (stream && resp.body) {
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');

        const reader = resp.body.getReader();
        const decoder = new TextDecoder();
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value);
          res.write(`data: ${chunk}\n\n`);
        }
        res.write('data: [DONE]\n\n');
        return res.end();
      }

      const data = await resp.json();
      const content = data.message?.content || '';
      return res.json({
        result: content,
        model: data.model,
        total_duration: data.total_duration,
        eval_count: data.eval_count,
        eval_duration: data.eval_duration,
        tokensPerSec: data.eval_count && data.eval_duration ? Number(((data.eval_count / (data.eval_duration / 1e9))).toFixed(1)) : undefined,
        requestOrigin: 'backend',
      });
    } catch (err: any) {
      return res.status(503).json({
        error: `Ollama /api/chat failed at ${endpoint}: ${err.message}`,
      });
    }
  });

  // Generate completion (/api/generate)
  app.post('/api/ollama/generate', async (req, res) => {
    const {
      endpoint = DEFAULT_OLLAMA_ENDPOINT,
      model = 'qwen3-coder:latest',
      prompt,
      system,
      stream = false,
      format,
      options = {},
    } = req.body;

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 60000);

      const ollamaResp = await fetch(`${endpoint}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          prompt,
          system,
          stream,
          format,
          options,
        }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (!ollamaResp.ok) {
        const errText = await ollamaResp.text();
        return res.status(ollamaResp.status).json({
          error: `Ollama error (${ollamaResp.status}): ${errText}`,
        });
      }

      if (stream && ollamaResp.body) {
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');

        const reader = ollamaResp.body.getReader();
        const decoder = new TextDecoder();
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value);
          res.write(`data: ${chunk}\n\n`);
        }
        res.write('data: [DONE]\n\n');
        return res.end();
      }

      const data = await ollamaResp.json();
      return res.json({
        result: data.response,
        model: data.model,
        total_duration: data.total_duration,
        eval_count: data.eval_count,
        eval_duration: data.eval_duration,
        tokensPerSec: data.eval_count && data.eval_duration ? Number(((data.eval_count / (data.eval_duration / 1e9))).toFixed(1)) : undefined,
        requestOrigin: 'backend',
      });
    } catch (err: any) {
      return res.status(503).json({
        error: `Ollama inference failed at ${endpoint}: ${err.message}`,
      });
    }
  });

  // Embeddings (/api/embeddings)
  app.post('/api/ollama/embeddings', async (req, res) => {
    const {
      endpoint = DEFAULT_OLLAMA_ENDPOINT,
      model = 'nomic-embed-text:latest',
      prompt
    } = req.body;

    try {
      const resp = await fetch(`${endpoint}/api/embeddings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, prompt }),
        signal: AbortSignal.timeout(6000)
      });
      if (resp.ok) {
        const data = await resp.json();
        return res.json({ embedding: data.embedding, model, requestOrigin: 'backend' });
      }
      const errText = await resp.text();
      return res.status(resp.status).json({ error: `Ollama embeddings error: ${errText}` });
    } catch (err: any) {
      return res.status(503).json({ error: `Failed to connect to Ollama embeddings at ${endpoint}: ${err.message}` });
    }
  });

  // Health route
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      primaryProvider: 'ollama',
      defaultEndpoint: DEFAULT_OLLAMA_ENDPOINT,
      timestamp: new Date().toISOString()
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Slate AI Intelligence Toolkit running on http://0.0.0.0:${port}`);
    console.log(`Target Ollama Host: ${DEFAULT_OLLAMA_ENDPOINT}`);
  });
}

startServer();
