import React from 'react';
import { Cpu, Settings, BookOpen, Download, Terminal, Server, CheckCircle2, AlertTriangle, RefreshCw } from 'lucide-react';
import { AIProviderConfig } from '../../types';

interface HeaderProps {
  config: AIProviderConfig;
  onOpenSettings: () => void;
  onOpenDocs: () => void;
  onExportProject: () => void;
  isConsoleOpen: boolean;
  onToggleConsole: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  config,
  onOpenSettings,
  onOpenDocs,
  onExportProject,
  isConsoleOpen,
  onToggleConsole,
}) => {
  const isConnected = config.connectionStatus === 'connected';
  const isConnecting = config.connectionStatus === 'connecting';
  const modeLabel = config.mode === 'direct_local' ? 'Direct' : config.mode === 'slate_backend' ? 'Backend' : 'Demo';

  return (
    <header className="h-14 bg-[#18181b] border-b border-[#27272a] px-4 flex items-center justify-between select-none">
      <div className="flex items-center space-x-3">
        <div className="w-8 h-8 rounded bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 font-bold shadow-inner">
          S
        </div>
        <div>
          <h1 className="text-sm font-semibold tracking-wider text-zinc-100 flex items-center space-x-2">
            <span>SLATE AI</span>
            <span className="text-zinc-600">—</span>
            <span className="text-zinc-400 font-normal">Intelligence Toolkit</span>
            <span className="text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-1.5 py-0.5 rounded ml-2 font-mono">
              Handshake v2.4
            </span>
          </h1>
        </div>
      </div>

      <div className="flex items-center space-x-3 text-xs">
        {/* Ollama Connection & Model Badge with Mode indicator */}
        <button
          onClick={onOpenSettings}
          className={`flex items-center space-x-2 px-2.5 py-1 rounded border transition-colors cursor-pointer ${
            isConnected
              ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/40'
              : isConnecting
              ? 'bg-amber-950/30 border-amber-500/40 text-amber-300 hover:bg-amber-900/40'
              : 'bg-red-950/30 border-red-500/40 text-red-300 hover:bg-red-900/40'
          }`}
          title="Click to configure Ollama connection mode or view diagnostics"
        >
          <Server className="w-3.5 h-3.5 shrink-0" />
          <div className="flex items-center space-x-1.5 font-mono text-[11px]">
            <span className="text-zinc-400">Ollama</span>
            <span className="text-[10px] bg-[#121214] px-1 rounded text-amber-400 border border-zinc-700">
              {modeLabel}
            </span>
            <span className="font-semibold text-zinc-100 truncate max-w-[130px]">{config.model}</span>
            <span className={`w-1.5 h-1.5 rounded-full ${
              isConnected ? 'bg-emerald-400 animate-pulse' : isConnecting ? 'bg-amber-400 animate-pulse' : 'bg-red-400'
            }`} />
            {config.diagnostics.latencyMs !== undefined && isConnected && (
              <span className="text-[10px] text-zinc-500 hidden xl:inline">
                {config.diagnostics.latencyMs}ms
              </span>
            )}
          </div>
        </button>

        <button
          onClick={onToggleConsole}
          className={`flex items-center space-x-1.5 px-2.5 py-1 rounded border transition-colors cursor-pointer ${
            isConsoleOpen 
              ? 'bg-amber-500/20 border-amber-500/40 text-amber-300' 
              : 'bg-[#202024] border-[#27272a] text-zinc-300 hover:bg-[#27272a]'
          }`}
          title="Toggle Execution Console"
        >
          <Terminal className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Console</span>
        </button>

        <button
          onClick={onExportProject}
          className="flex items-center space-x-1.5 bg-[#202024] hover:bg-[#27272a] border border-[#27272a] text-zinc-300 px-2.5 py-1 rounded transition-colors cursor-pointer"
          title="Export Workspace State"
        >
          <Download className="w-3.5 h-3.5 text-zinc-400" />
          <span className="hidden sm:inline">Export</span>
        </button>

        <button
          onClick={onOpenDocs}
          className="flex items-center space-x-1.5 bg-[#202024] hover:bg-[#27272a] border border-[#27272a] text-zinc-300 px-2.5 py-1 rounded transition-colors cursor-pointer"
          title="Integration Documentation & Specifications"
        >
          <BookOpen className="w-3.5 h-3.5 text-zinc-400" />
          <span className="hidden sm:inline">Specs</span>
        </button>

        <button
          onClick={onOpenSettings}
          className="flex items-center space-x-1.5 bg-[#202024] hover:bg-[#27272a] border border-[#27272a] text-zinc-300 p-1.5 rounded transition-colors cursor-pointer"
          title="Ollama Provider & Adapter Settings"
        >
          <Settings className="w-4 h-4 text-zinc-400" />
        </button>
      </div>
    </header>
  );
};
