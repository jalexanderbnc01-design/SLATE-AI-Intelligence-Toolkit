import React, { useState } from 'react';
import { X, BookOpen, Layers, Code, Cpu, Shield, FileText, Server, Terminal, CheckCircle2, Bookmark } from 'lucide-react';

interface DocumentationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DocumentationModal: React.FC<DocumentationModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'design-engine' | 'story' | 'ollama' | 'guide' | 'registry' | 'contracts' | 'components'>('design-engine');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#18181b] border border-[#27272a] w-full max-w-4xl h-[85vh] rounded-lg flex flex-col shadow-2xl overflow-hidden">
        <div className="p-4 border-b border-[#27272a] flex items-center justify-between bg-[#141417]">
          <div className="flex items-center space-x-2">
            <Bookmark className="w-5 h-5 text-amber-400" />
            <h2 className="text-sm font-semibold text-zinc-100">
              Slate AI — Story Intelligence & Notion Integration Specifications
            </h2>
          </div>
          <button onClick={onClose} className="text-zinc-400 hover:text-zinc-200 p-1 rounded hover:bg-zinc-800 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex border-b border-[#27272a] bg-[#141417] px-4 space-x-4 text-xs font-medium overflow-x-auto">
          <button
            onClick={() => setActiveTab('design-engine')}
            className={`py-3 border-b-2 whitespace-nowrap transition-colors cursor-pointer ${activeTab === 'design-engine' ? 'border-amber-500 text-amber-400 font-bold' : 'border-transparent text-zinc-400 hover:text-zinc-200'}`}
          >
            DESIGN_ENGINE_ARCHITECTURE.md
          </button>
          <button
            onClick={() => setActiveTab('story')}
            className={`py-3 border-b-2 whitespace-nowrap transition-colors cursor-pointer ${activeTab === 'story' ? 'border-amber-500 text-amber-400 font-bold' : 'border-transparent text-zinc-400 hover:text-zinc-200'}`}
          >
            NOTION_STORY_INTEGRATION.md
          </button>
          <button
            onClick={() => setActiveTab('ollama')}
            className={`py-3 border-b-2 whitespace-nowrap transition-colors cursor-pointer ${activeTab === 'ollama' ? 'border-amber-500 text-amber-400 font-bold' : 'border-transparent text-zinc-400 hover:text-zinc-200'}`}
          >
            OLLAMA_INTEGRATION.md
          </button>
          <button
            onClick={() => setActiveTab('guide')}
            className={`py-3 border-b-2 whitespace-nowrap transition-colors cursor-pointer ${activeTab === 'guide' ? 'border-amber-500 text-amber-400 font-bold' : 'border-transparent text-zinc-400 hover:text-zinc-200'}`}
          >
            SLATE_INTEGRATION_GUIDE.md
          </button>
          <button
            onClick={() => setActiveTab('registry')}
            className={`py-3 border-b-2 whitespace-nowrap transition-colors cursor-pointer ${activeTab === 'registry' ? 'border-amber-500 text-amber-400 font-bold' : 'border-transparent text-zinc-400 hover:text-zinc-200'}`}
          >
            MODULE_REGISTRY.json
          </button>
          <button
            onClick={() => setActiveTab('contracts')}
            className={`py-3 border-b-2 whitespace-nowrap transition-colors cursor-pointer ${activeTab === 'contracts' ? 'border-amber-500 text-amber-400 font-bold' : 'border-transparent text-zinc-400 hover:text-zinc-200'}`}
          >
            API_CONTRACTS.md
          </button>
          <button
            onClick={() => setActiveTab('components')}
            className={`py-3 border-b-2 whitespace-nowrap transition-colors cursor-pointer ${activeTab === 'components' ? 'border-amber-500 text-amber-400 font-bold' : 'border-transparent text-zinc-400 hover:text-zinc-200'}`}
          >
            COMPONENT_MAP.md
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 font-mono text-xs text-zinc-300 leading-relaxed space-y-4 bg-[#121214]">
          {activeTab === 'design-engine' && (
            <div className="space-y-4">
              <h3 className="text-amber-400 font-bold text-sm">DESIGN_ENGINE_ARCHITECTURE.md — Slate Shared Design Engine</h3>
              <p className="text-zinc-300">
                Powers both <strong>Handshake Challenge #06 (Working Prototype)</strong> and <strong>Challenge #39 (Ten-Slide Pitch)</strong> via a single mountable engine (<code className="text-amber-300">&lt;SlateDesignEngine /&gt;</code>) with zero dependency on the prototype shell.
              </p>

              <div className="bg-[#18181b] border border-[#27272a] p-4 rounded space-y-2">
                <h4 className="text-zinc-100 font-semibold">Decoupled Subsystems (src/design-engine/):</h4>
                <ul className="list-disc list-inside text-zinc-400 space-y-1 text-[11px]">
                  <li><strong className="text-zinc-200">DocumentModel:</strong> Shared AST tree, undo/redo history, grouping, duplication, presets, 10-slide pitch deck.</li>
                  <li><strong className="text-zinc-200">DesignTokenManager:</strong> Colors, typography, spacing, dimensions, borders, shadows, breakpoints, animations, variants + CSS custom property compiler.</li>
                  <li><strong className="text-zinc-200">ComponentRegistry:</strong> Built-in primitives, data charts, tables, SVGs, forms, navbars, and user-published custom components.</li>
                  <li><strong className="text-zinc-200">LayoutEngine &amp; CanvasEngine:</strong> 8-handle resize, drag, magnetic snap guides, zoom/pan, keyboard shortcuts, inline text editing.</li>
                  <li><strong className="text-zinc-200">SourceCodeEngine:</strong> Bidirectional HTML/CSS/JS compilation, sandboxed iframe runtime, console telemetry forwarding.</li>
                  <li><strong className="text-zinc-200">PresentationEngine &amp; ExportServices:</strong> Slide masters, speaker notes, Reveal-style playback, HTML &amp; editable .PPTX (PptxGenJS) + ZIP export.</li>
                  <li><strong className="text-zinc-200">DesignAIAdapter &amp; PersistenceAdapter:</strong> Local Ollama (127.0.0.1:11434) synthesis + pluggable storage adapter.</li>
                </ul>
              </div>

              <div className="bg-[#18181b] border border-[#27272a] p-4 rounded space-y-1 text-[11px] text-zinc-400">
                <h4 className="text-zinc-100 font-semibold mb-1">Target Slate Integration References:</h4>
                <div>• Design Studio Target: <code className="text-amber-300">E:/slate/Slate/apps/slate-design-studio/</code></div>
                <div>• Shell AI Window: <code className="text-amber-300">E:/slate/Slate/ui/shell/ai.html</code></div>
                <div>• Window Controller: <code className="text-amber-300">E:/slate/Slate/ui/shell/src/ui/windows/SlateAIWindow.js</code></div>
                <div>• AI Modules Dir: <code className="text-amber-300">E:/slate/Slate/ui/shell/src/ui/windows/ai/</code></div>
              </div>
            </div>
          )}

          {activeTab === 'story' && (
            <div className="space-y-4">
              <h3 className="text-amber-400 font-bold text-sm">NOTION_STORY_INTEGRATION.md — Story Intelligence Architecture</h3>
              <p className="text-zinc-300">
                Story Intelligence replaces the generic writing voice module for <strong>Handshake Challenge #05</strong>. It connects to author story databases stored in Notion, providing a three-panel writing workspace that preserves author creative authority.
              </p>

              <div className="bg-[#18181b] border border-[#27272a] p-4 rounded space-y-3">
                <h4 className="text-zinc-100 font-semibold flex items-center space-x-2">
                  <Shield className="w-4 h-4 text-emerald-400" />
                  <span>Creative Authority Protocol (Approval Gate):</span>
                </h4>
                <ul className="list-disc list-inside text-zinc-400 space-y-1 text-[11px]">
                  <li><strong className="text-zinc-200">Zero Silent Overwrites:</strong> Ollama suggestions are stored in a parallel buffer (<code className="text-amber-300">suggestedContent</code>). Notion canonical pages are never updated without explicit user authorization dialog.</li>
                  <li><strong className="text-zinc-200">Revision History Preservation:</strong> Prior to any committed update, the previous state is archived in a revision timeline with author attribution and timestamp.</li>
                  <li><strong className="text-zinc-200">Visual Canon Separation:</strong> The interface visually distinguishes established story canon (green badge) from AI proposals (amber badge) with a dedicated Compare/Diff view.</li>
                </ul>
              </div>

              <div className="bg-[#18181b] border border-[#27272a] p-4 rounded space-y-3">
                <h4 className="text-zinc-100 font-semibold flex items-center space-x-2">
                  <Terminal className="w-4 h-4 text-amber-400" />
                  <span>Slate Notes Editor Bridge Contracts:</span>
                </h4>
                <pre className="bg-[#121214] p-3 rounded border border-[#27272a] text-[11px] text-zinc-200 leading-relaxed">
{`// Slate Notes Bridge integration points:
// Reference: E:/slate/Slate/ui/shell/src/ui/windows/slate-notes/SlateNotesEditorBridge.js

SlateNotesEditorBridge = {
  // Sync page tree with Notion story database
  syncNotionTree: async (databaseId) => NotionAdapter.getStoryTree(),

  // Load canonical chapter into editor
  loadChapter: (pageId) => NotionAdapter.getItem(pageId),

  // Retrieve story context before Ollama generation
  retrieveContext: (characterId, locationId) => { ... },

  // Commit approved revision to Notion master
  commitApprovedRevision: async (pageId, content, userAuth) => {
    if (!userAuth) throw new Error("Creative authority approval required");
    return await NotionAdapter.approveAndCommitToNotion(pageId, content);
  }
};`}
                </pre>
              </div>

              <div className="bg-[#18181b] border border-[#27272a] p-4 rounded space-y-2">
                <h4 className="text-zinc-100 font-semibold">Local Slate Integration References:</h4>
                <div className="space-y-1 text-zinc-400 text-[11px]">
                  <div><span className="text-zinc-500 font-semibold">AI Shell Window:</span> <code className="text-amber-300">E:/slate/Slate/ui/shell/ai.html</code></div>
                  <div><span className="text-zinc-500 font-semibold">Window Controller:</span> <code className="text-amber-300">E:/slate/Slate/ui/shell/src/ui/windows/SlateAIWindow.js</code></div>
                  <div><span className="text-zinc-500 font-semibold">Slate Notes Bridge:</span> <code className="text-amber-300">E:/slate/Slate/ui/shell/src/ui/windows/slate-notes/SlateNotesEditorBridge.js</code></div>
                  <div><span className="text-zinc-500 font-semibold">Settings Module:</span> <code className="text-amber-300">E:/slate/Slate/ui/shell/src/ui/windows/ai/settings/SlateAISettingsFunctionalModules.js</code></div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'ollama' && (
            <div className="space-y-4">
              <h3 className="text-amber-400 font-bold text-sm">OLLAMA_INTEGRATION.md — Three-Mode Sovereign Architecture</h3>
              <p className="text-zinc-300">
                The toolkit solves local Ollama connectivity across both local desktop development and hosted environments through three selectable connection modes:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="bg-[#18181b] border border-[#27272a] p-3 rounded space-y-1">
                  <div className="text-amber-400 font-semibold">1. Slate Backend</div>
                  <p className="text-zinc-400 text-[11px]">
                    Reuses Slate's local Node/Electron backend server proxy (<code className="text-zinc-200">E:/slate/server.js</code>).
                  </p>
                </div>
                <div className="bg-[#18181b] border border-[#27272a] p-3 rounded space-y-1">
                  <div className="text-emerald-400 font-semibold">2. Direct Local</div>
                  <p className="text-zinc-400 text-[11px]">
                    Connects directly from your browser to Ollama on <code className="text-zinc-200">http://127.0.0.1:11434</code>.
                  </p>
                </div>
                <div className="bg-[#18181b] border border-[#27272a] p-3 rounded space-y-1">
                  <div className="text-zinc-300 font-semibold">3. Demo Mode</div>
                  <p className="text-zinc-400 text-[11px]">
                    Explicitly labeled offline demonstration mode populated with your actual 13 installed Ollama models.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'guide' && (
            <div className="space-y-4">
              <h3 className="text-amber-400 font-bold text-sm">SLATE_INTEGRATION_GUIDE.md</h3>
              <p className="text-zinc-400">
                This document outlines the architectural contract for mounting all Handshake modules into Slate AI's core shell and window manager (<code className="text-amber-300">SlateAIWindow.js</code>).
              </p>
              <div className="bg-[#18181b] border border-[#27272a] p-4 rounded space-y-2">
                <h4 className="text-zinc-200 font-semibold">Key Integration Principles:</h4>
                <ul className="list-disc list-inside text-zinc-400 space-y-1">
                  <li>Independent module mounting with `mount()`, `unmount()`, and state serialization.</li>
                  <li>Unified adapter architecture (<code className="text-zinc-200">SlateAdapter.ai.generate()</code>, <code className="text-zinc-200">NotionAdapter.approveAndCommitToNotion()</code>).</li>
                  <li>Primary execution via Ollama local runtime with configurable endpoint.</li>
                  <li>Zero duplicate AI settings or agent frameworks—integrates with Slate's existing permission manager.</li>
                  <li>Dark graphite styling with restrained amber active states.</li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'registry' && (
            <pre className="text-[11px] text-amber-300 bg-[#18181b] p-4 rounded border border-[#27272a] overflow-x-auto">
              {JSON.stringify({
                toolkit: "SLATE AI — Intelligence Toolkit",
                version: "2.4.0",
                primaryAIProvider: "Ollama Local (127.0.0.1:11434)",
                connectionModes: ["slate_backend", "direct_local", "demo"],
                handshakeChallenges: [
                  { id: "05", name: "Story Intelligence", ref: "Notion Story Database, Mem0, Letta", targetModel: "qwen3-coder:latest" },
                  { id: "06", name: "Prototype Studio", ref: "stackblitz-labs/bolt.diy, electron", targetModel: "qwen3-coder:latest" },
                  { id: "19", name: "Explanation Studio", ref: "assafelovic/gpt-researcher, langchain", targetModel: "qwen3-coder & nomic-embed-text" },
                  { id: "20", name: "AI Evaluation Workbench", ref: "promptfoo/promptfoo, confident-ai/deepeval", targetModel: "deepseek-r1, gemma4, qwen3-coder" },
                  { id: "25", name: "Execution Inspector", ref: "langfuse/langfuse, langchain-ai/langgraph", targetModel: "Observable /api/chat & /api/generate" },
                  { id: "39", name: "Presentation Studio", ref: "gitbrent/PptxGenJS, hakimel/reveal.js, slidevjs", targetModel: "qwen3-coder:latest" }
                ],
                status: "Production-ready sovereign local prototype"
              }, null, 2)}
            </pre>
          )}

          {activeTab === 'contracts' && (
            <div className="space-y-4">
              <h3 className="text-amber-400 font-bold text-sm">API_CONTRACTS.md — Slate Adapter Interfaces</h3>
              <pre className="bg-[#18181b] p-4 rounded border border-[#27272a] text-[11px] text-zinc-200">
{`// Notion Story Adapter Contracts
NotionAdapter.getStoryTree()
NotionAdapter.getItem(id)
NotionAdapter.updateDraftContent(id, content)
NotionAdapter.approveAndCommitToNotion(id, content) // Strict approval gate
NotionAdapter.getCharacters()
NotionAdapter.getWritingVoiceProfile()
NotionAdapter.getContradictions(sceneId)

// Ollama Local Adapter Contracts
SlateAdapter.ai.chat(messages, contextModule, options)
SlateAdapter.ai.generate(prompt, contextModule, options)
SlateAdapter.ai.embeddings(prompt, model)
SlateAdapter.ai.testConnection(endpoint, mode)

// Session & Tool Execution Contracts
SlateAdapter.files.read(path)
SlateAdapter.files.write(path, content)
SlateAdapter.tools.invoke(toolName, args)
SlateAdapter.approvals.request(actionTitle)`}
              </pre>
            </div>
          )}

          {activeTab === 'components' && (
            <div className="space-y-4">
              <h3 className="text-amber-400 font-bold text-sm">COMPONENT_MAP.md</h3>
              <div className="space-y-2 text-zinc-400">
                <p>• <span className="text-zinc-200">StoryIntelligenceModule</span>: Notion story navigator, chapter editor, canon vs AI compare view, writing voice profile, character consistency, and continuity sentinel.</p>
                <p>• <span className="text-zinc-200">PrototypeStudioModule</span>: Natural language spec, live code editor, multi-device preview, component inspector, error console, project export.</p>
                <p>• <span className="text-zinc-200">ExplanationStudioModule</span>: Research source panel, local nomic-embed-text vector matching, audience calibration, 60s explanation generator, markdown export.</p>
                <p>• <span className="text-zinc-200">EvaluationWorkbenchModule</span>: Prompt testing editor, local model comparison, batch test cases, tokens/sec benchmarks, CSV/JSON report exports.</p>
                <p>• <span className="text-zinc-200">ExecutionInspectorModule</span>: Observable execution timeline, workflow DAG graph, tool call records, API status, permission approval checkpoints.</p>
                <p>• <span className="text-zinc-200">PresentationStudioModule</span>: 10-slide pitch deck preset, Ollama outline generator, editable slide canvas, speaker notes, PowerPoint export.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
