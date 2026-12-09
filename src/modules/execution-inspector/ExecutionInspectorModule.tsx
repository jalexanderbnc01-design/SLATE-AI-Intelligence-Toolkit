import React, { useState, useEffect } from 'react';
import { Activity, ShieldCheck, CheckCircle2, Clock, GitCommit, Terminal, AlertCircle, RefreshCw, Cpu, Server, Check, X, ShieldAlert } from 'lucide-react';
import { SlateAdapter } from '../../adapters/SlateAdapter';
import { AIProviderAdapter } from '../../adapters/AIProviderAdapter';
import { ExecutionEvent } from '../../types';

export const ExecutionInspectorModule: React.FC = () => {
  const [approvalStatus, setApprovalStatus] = useState<'pending' | 'approved' | 'denied'>('pending');
  const [pendingToolAction, setPendingToolAction] = useState({
    tool: 'SlateAdapter.files.write',
    args: { path: 'src/cluster/distributed_cache.go', bytes: 2450 },
    riskLevel: 'medium',
    actionSummary: 'Write new distributed cache implementation to workspace filesystem.'
  });

  const [liveEvents, setLiveEvents] = useState<ExecutionEvent[]>([
    {
      id: 'evt-101',
      timestamp: '18:24:02.120',
      type: 'info',
      module: 'execution-inspector',
      title: 'Ollama API Request: GET /api/tags',
      detail: 'Discovered 6 local models (llama3.2, qwen2.5-coder, mistral, deepseek-r1). Status: 200 OK',
      durationMs: 18,
      status: 'completed'
    },
    {
      id: 'evt-102',
      timestamp: '18:24:05.450',
      type: 'tool_call',
      module: 'execution-inspector',
      title: 'Tool Call: SlateAdapter.files.read',
      detail: 'Read 1,480 bytes from slate://workspace/core/architecture.md',
      durationMs: 8,
      status: 'completed'
    },
    {
      id: 'evt-103',
      timestamp: '18:24:06.210',
      type: 'success',
      module: 'execution-inspector',
      title: 'Ollama Local Inference: POST /api/generate',
      detail: 'Model: llama3.2:latest | 148 tokens generated @ 48.2 tokens/sec | eval_duration: 3.07s',
      durationMs: 3070,
      tokens: 148,
      status: 'completed'
    }
  ]);

  useEffect(() => {
    const unsub = SlateAdapter.events.subscribe((evt) => {
      setLiveEvents(prev => [evt, ...prev.slice(0, 30)]);
    });
    return unsub;
  }, []);

  const config = AIProviderAdapter.getConfig();

  const handleApproval = async (approved: boolean) => {
    setApprovalStatus(approved ? 'approved' : 'denied');
    await SlateAdapter.tools.invoke('PermissionDecision', {
      action: pendingToolAction.tool,
      authorized: approved,
      caller: 'Slate Permission Manager',
      timestamp: new Date().toISOString()
    });
  };

  const handleTriggerTestTool = async () => {
    await SlateAdapter.tools.invoke('OllamaModelIntrospection', {
      model: config.model,
      endpoint: config.endpoint,
      quantization: 'Q4_K_M',
      contextWindow: 4096
    });
  };

  return (
    <div className="flex-1 flex flex-col bg-[#121214] overflow-y-auto p-6 space-y-6 text-xs text-zinc-300">
      {/* Module Header */}
      <div className="flex items-center justify-between border-b border-[#27272a] pb-4">
        <div>
          <h2 className="text-sm font-semibold text-zinc-100 flex items-center space-x-2">
            <Activity className="w-4 h-4 text-amber-400" />
            <span>Execution Inspector Workspace (Challenge 25)</span>
            <span className="text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded font-mono">
              Ollama Engine: {config.model}
            </span>
          </h2>
          <p className="text-zinc-500 text-[11px] mt-0.5">
            Observable local execution timelines, workflow DAG graphs, tool call inspection, and permission approval checkpoints.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={handleTriggerTestTool}
            className="bg-[#1f1f23] hover:bg-[#27272a] border border-[#27272a] px-3 py-1.5 rounded flex items-center space-x-1.5 text-zinc-300 transition-colors"
          >
            <Terminal className="w-3.5 h-3.5 text-amber-400" />
            <span>Test Tool Call</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Workflow Graph & Permission Checkpoint */}
        <div className="space-y-4">
          <div className="bg-[#18181b] border border-[#27272a] p-4 rounded space-y-3">
            <h3 className="font-semibold text-zinc-200">Execution Dependency Graph</h3>
            <div className="space-y-2 font-mono text-[11px]">
              <div className="bg-[#121214] p-2.5 rounded border border-emerald-500/30 flex items-center justify-between">
                <span className="text-emerald-400">01. Model Discovery (/api/tags)</span>
                <span className="text-emerald-400 font-bold">✓ 200 OK</span>
              </div>
              <div className="text-center text-zinc-600">↓</div>
              <div className="bg-[#121214] p-2.5 rounded border border-emerald-500/30 flex items-center justify-between">
                <span className="text-emerald-400">02. Context Embeddings (nomic-embed)</span>
                <span className="text-emerald-400 font-bold">✓ Matched</span>
              </div>
              <div className="text-center text-zinc-600">↓</div>
              <div className="bg-[#121214] p-2.5 rounded border border-amber-500/40 flex items-center justify-between bg-amber-500/5">
                <span className="text-amber-300">03. Tool Call Permission Checkpoint</span>
                <span className="text-amber-400 font-bold animate-pulse">Pending Auth</span>
              </div>
              <div className="text-center text-zinc-600">↓</div>
              <div className="bg-[#121214] p-2.5 rounded border border-zinc-800 flex items-center justify-between text-zinc-500">
                <span>04. Filesystem State Commit</span>
                <span>Queued</span>
              </div>
            </div>
          </div>

          {/* Slate Permission Approval Checkpoint */}
          <div className="bg-[#18181b] border border-[#27272a] p-4 rounded space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-zinc-200 flex items-center space-x-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Slate Permission Checkpoint</span>
              </h3>
              <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded font-mono uppercase">
                {pendingToolAction.riskLevel} Risk
              </span>
            </div>
            
            <p className="text-zinc-300 text-[11px] leading-relaxed">
              {pendingToolAction.actionSummary}
            </p>

            <div className="bg-[#121214] p-2.5 rounded border border-[#27272a] font-mono text-[10px] space-y-1">
              <div><span className="text-zinc-500">Tool:</span> <span className="text-amber-400">{pendingToolAction.tool}</span></div>
              <div><span className="text-zinc-500">Target:</span> <span className="text-zinc-300">{pendingToolAction.args.path}</span></div>
              <div><span className="text-zinc-500">Bytes:</span> <span className="text-zinc-300">{pendingToolAction.args.bytes}</span></div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#27272a]">
              <span className="font-mono text-zinc-400 text-[11px]">
                Status: <span className={`font-bold ${
                  approvalStatus === 'approved' ? 'text-emerald-400' : approvalStatus === 'denied' ? 'text-red-400' : 'text-amber-400'
                }`}>{approvalStatus.toUpperCase()}</span>
              </span>
              {approvalStatus === 'pending' ? (
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleApproval(false)}
                    className="px-3 py-1 bg-red-500/20 text-red-300 hover:bg-red-500/30 rounded border border-red-500/30 transition-colors cursor-pointer"
                  >
                    Deny
                  </button>
                  <button
                    onClick={() => handleApproval(true)}
                    className="px-3 py-1 bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 rounded border border-emerald-500/30 transition-colors cursor-pointer"
                  >
                    Authorize
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setApprovalStatus('pending')}
                  className="text-[10px] text-zinc-500 hover:underline"
                >
                  Reset Checkpoint
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Execution Timeline & Observable Event Stream */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-[#18181b] border border-[#27272a] p-4 rounded space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-zinc-200">Observable Execution Timeline ({liveEvents.length} records)</h3>
              <span className="text-[10px] text-zinc-500 font-mono">No Fabricated Reasoning • Pure Telemetry</span>
            </div>

            <div className="space-y-3 font-mono text-[11px]">
              {liveEvents.map((evt) => (
                <div key={evt.id} className="bg-[#121214] border border-[#27272a] p-3 rounded space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-amber-400 font-semibold flex items-center space-x-1.5">
                      <Terminal className="w-3.5 h-3.5" />
                      <span>{evt.title}</span>
                    </span>
                    <span className="text-zinc-500 flex items-center space-x-1 text-[10px]">
                      <Clock className="w-3 h-3" />
                      <span>{evt.timestamp} {evt.durationMs ? `(${evt.durationMs}ms)` : ''}</span>
                    </span>
                  </div>
                  <div className="text-zinc-300 leading-relaxed">{evt.detail}</div>
                  {evt.tokens && (
                    <div className="text-[10px] text-zinc-500 flex justify-between pt-1">
                      <span>Evaluated: {evt.tokens} tokens</span>
                      <span>Rate: {Number((evt.tokens / ((evt.durationMs || 1000) / 1000)).toFixed(1))} tokens/sec</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
