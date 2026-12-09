# Shared Architecture Review

## 01 — Overview
All six modules share a common TypeScript type system, UI component library, and adapter architecture.

## 02 — Shared Core Systems
- **Document Model (`/src/design-engine/model/DocumentModel.ts`)**: Unified tree structure for visual prototypes and presentations.
- **Design Tokens (`/src/design-engine/tokens/DesignTokenManager.ts`)**: Global CSS custom properties cascading across all nodes and slides.
- **Persistence (`/src/design-engine/persistence/PersistenceAdapter.ts`)**: Pluggable storage supporting local auto-save and snapshots.
- **AI Copilot (`/src/design-engine/ai/DesignAIAdapter.ts`)**: Ollama-powered AST synthesis.
