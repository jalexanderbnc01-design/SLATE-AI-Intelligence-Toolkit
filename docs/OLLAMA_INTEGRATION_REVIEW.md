# Ollama Integration Review

## 01 — Overview
The application uses local Ollama (`http://127.0.0.1:11434`) as its primary AI provider, completely avoiding Gemini dependencies.

## 02 — Key Capabilities
- **Three Connection Modes**: Direct Local, Slate Backend Proxy, and Demonstration Mode.
- **Model Discovery**: Queries `/api/tags` to populate available models.
- **Inference**: Supports `/api/chat` and `/api/generate` with streaming, JSON formatting, embeddings (`nomic-embed-text`), and tool calling.
- **Diagnostics**: Real-time latency measurement and request origin tracking.
