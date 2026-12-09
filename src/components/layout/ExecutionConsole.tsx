import React from 'react';
import { Terminal, X, CheckCircle2, AlertTriangle, ShieldCheck, Cpu } from 'lucide-react';
import { ExecutionEvent } from '../../types';

interface ExecutionConsoleProps {
  isOpen: boolean;
  onClose: () => void;
  events: ExecutionEvent[];
  onClearEvents: () => void;
}

export const ExecutionConsole: React.FC<ExecutionConsoleProps> = ({
  isOpen,
  onClose,
  events,
  onClearEvents,
}) => {
  if (!isOpen) return null;

  return (
    <div className="h-48 bg-[#141417] border-t border-[#27272a] flex flex-col select-none">
      <div className="h-9 bg-[#18181b] border-b border-[#27272a] px-4 flex items-center justify-between text-xs">
        <div className="flex items-center space-x-2 text-zinc-300 font-medium">
          <Terminal className="w-3.5 h-3.5 text-amber-400" />
          <span>Execution Status / Console & Event Stream</span>
          <span className="text-[10px] bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded">
            {events.length} events
          </span>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={onClearEvents}
            className="text-zinc-400 hover:text-zinc-200 text-[11px] underline"
          >
            Clear Console
          </button>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-200 p-1 rounded hover:bg-zinc-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 font-mono text-[11px] space-y-1.5">
        {events.length === 0 ? (
          <div className="text-zinc-600 text-center py-10">
            System ready. Awaiting module interactions and AI executions...
          </div>
        ) : (
          events.map((evt) => (
            <div key={evt.id} className="flex items-start space-x-3 text-zinc-300 py-1 border-b border-[#27272a]/50">
              <span className="text-zinc-500 whitespace-nowrap">[{evt.timestamp}]</span>
              <span className="px-1.5 py-0.5 rounded text-[10px] bg-amber-500/10 text-amber-400 uppercase font-bold">
                {evt.module}
              </span>
              <span className="text-zinc-200 font-semibold">{evt.title}:</span>
              <span className="text-zinc-400 flex-1 truncate">{evt.detail}</span>
              {evt.durationMs && (
                <span className="text-zinc-500">{evt.durationMs}ms</span>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
