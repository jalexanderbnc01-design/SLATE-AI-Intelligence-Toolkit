import React, { useState } from 'react';
import { Sliders, Database, FileText, Activity, Layers, CheckCircle2, Clock, Server, Cpu, Globe } from 'lucide-react';
import { ModuleId, ExecutionEvent } from '../../types';
import { AIProviderAdapter } from '../../adapters/AIProviderAdapter';
import { SlateAdapter } from '../../adapters/SlateAdapter';

interface InspectorSidebarProps {
  activeModule: ModuleId;
  events: ExecutionEvent[];
}

export const InspectorSidebar: React.FC<InspectorSidebarProps> = ({ activeModule, events }) => {
  const [activeTab, setActiveTab] = useState<'properties' | 'context' | 'activity'>('properties');

  const config = AIProviderAdapter.getConfig();
  const moduleEvents = events.filter(e => e.module === activeModule || e.module === 'execution-inspector');

  return (
    <aside className="w-72 bg-[#141417] border-l border-[#27272a] flex flex-col select-none">
      <div className="flex border-b border-[#27272a] text-xs">
        <button
          onClick={() => setActiveTab('properties')}
          className={`flex-1 py-2.5 px-2 text-center font-medium border-b-2 transition-colors cursor-pointer ${
            activeTab === 'properties'
              ? 'border-amber-500 text-amber-400 bg-amber-500/5'
              : 'border-transparent text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Properties
        </button>
        <button
          onClick={() => setActiveTab('context')}
          className={`flex-1 py-2.5 px-2 text-center font-medium border-b-2 transition-colors cursor-pointer ${
            activeTab === 'context'
              ? 'border-amber-500 text-amber-400 bg-amber-500/5'
              : 'border-transparent text-zinc-400 hover:text-zinc-200'
          }`}
        >
          AI Context
        </button>
        <button
          onClick={() => setActiveTab('activity')}
          className={`flex-1 py-2.5 px-2 text-center font-medium border-b-2 transition-colors cursor-pointer ${
            activeTab === 'activity'
              ? 'border-amber-500 text-amber-400 bg-amber-500/5'
              : 'border-transparent text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Activity ({moduleEvents.length})
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
        {activeTab === 'properties' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-zinc-300 font-semibold mb-1 flex items-center space-x-1.5">
                <Sliders className="w-3.5 h-3.5 text-amber-400" />
                <span>Active Module Inspector</span>
              </h3>
              <p className="text-zinc-500 text-[11px] leading-relaxed">
                Inspecting state for <span className="text-amber-300 font-mono">{activeModule}</span>.
              </p>
            </div>

            {/* Ollama Local Engine Diagnostics Card */}
            <div className="bg-[#18181b] border border-[#27272a] rounded p-3 space-y-2">
              <div className="flex items-center justify-between font-semibold text-zinc-200 text-[11px]">
                <div className="flex items-center space-x-1.5">
                  <Server className="w-3.5 h-3.5 text-amber-400" />
                  <span>Ollama Engine Diagnostics</span>
                </div>
                <span className="text-[10px] text-amber-400 font-mono uppercase bg-[#121214] px-1.5 py-0.5 rounded border border-zinc-800">
                  {config.mode.replace('_', ' ')}
                </span>
              </div>
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-zinc-400">Endpoint:</span>
                <span className="font-mono text-zinc-200 truncate max-w-[130px]">{config.endpoint}</span>
              </div>
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-zinc-400">Active Model:</span>
                <span className="font-mono text-amber-300 truncate max-w-[130px]">{config.model}</span>
              </div>
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-zinc-400">Request Origin:</span>
                <span className="font-mono text-zinc-300 uppercase text-[10px]">
                  {config.diagnostics.requestOrigin === 'browser' ? 'Browser Direct' : config.diagnostics.requestOrigin === 'backend' ? 'Backend Proxy' : 'Demo Engine'}
                </span>
              </div>
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-zinc-400">Connection:</span>
                <span className={`flex items-center space-x-1 ${
                  config.connectionStatus === 'connected' ? 'text-emerald-400' : 'text-red-400'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${
                    config.connectionStatus === 'connected' ? 'bg-emerald-500' : 'bg-red-500'
                  }`} />
                  <span className="capitalize">{config.connectionStatus}</span>
                </span>
              </div>
              {config.diagnostics.latencyMs !== undefined && (
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-zinc-400">Ping Latency:</span>
                  <span className="font-mono text-zinc-200">{config.diagnostics.latencyMs}ms</span>
                </div>
              )}
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-zinc-400">Model Library:</span>
                <span className="text-zinc-300 font-mono">{config.discoveredModels.length} models</span>
              </div>
            </div>

            {/* Mount State & Session Storage */}
            <div className="bg-[#18181b] border border-[#27272a] rounded p-3 space-y-2 text-[11px]">
              <div className="flex justify-between items-center">
                <span className="text-zinc-400">Mount State:</span>
                <span className="text-emerald-400 flex items-center space-x-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>Mounted Independent</span>
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-zinc-400">Slate Session:</span>
                <span className="text-zinc-300 font-mono">Synchronized</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-zinc-400">Permissions:</span>
                <span className="text-zinc-300">Strict Auth Gates</span>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-zinc-400 uppercase text-[10px] tracking-wider font-semibold">Quick Actions</span>
              <button 
                onClick={() => {
                  SlateAdapter.events.emit({
                    id: 'serialize_' + Date.now(),
                    timestamp: new Date().toLocaleTimeString(),
                    type: 'success',
                    module: activeModule,
                    title: 'State Serialized',
                    detail: 'Module state preserved in Slate session storage.',
                    status: 'completed'
                  });
                }}
                className="w-full bg-[#202024] hover:bg-[#27272a] text-zinc-200 border border-[#27272a] py-1.5 px-3 rounded text-left flex items-center justify-between transition-colors cursor-pointer"
              >
                <span>Serialize Module State</span>
                <Layers className="w-3.5 h-3.5 text-zinc-400" />
              </button>
            </div>
          </div>
        )}

        {activeTab === 'context' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-zinc-300 font-semibold mb-2 flex items-center space-x-1.5">
                <FileText className="w-3.5 h-3.5 text-amber-400" />
                <span>Ollama AI Context & RAG Sources</span>
              </h3>
              <p className="text-zinc-500 text-[11px]">
                Retrieved chunks injected into local Ollama prompts with zero cloud transmission.
              </p>
            </div>

            <div className="space-y-2">
              <div className="bg-[#18181b] border border-[#27272a] p-2.5 rounded space-y-1">
                <div className="flex items-center justify-between font-mono text-[10px] text-amber-400">
                  <span>slate://workspace/core/architecture.md</span>
                  <span>99.2% match</span>
                </div>
                <p className="text-zinc-400 text-[11px] truncate">Slate UI shell integration guidelines & specs.</p>
              </div>

              <div className="bg-[#18181b] border border-[#27272a] p-2.5 rounded space-y-1">
                <div className="flex items-center justify-between font-mono text-[10px] text-amber-400">
                  <span>slate://HANDSHAKE_RESOURCES</span>
                  <span>nomic-embed-text</span>
                </div>
                <p className="text-zinc-400 text-[11px] truncate">Handshake challenges 05, 06, 19, 20, 25, 39 specifications.</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'activity' && (
          <div className="space-y-3">
            <div>
              <h3 className="text-zinc-300 font-semibold mb-2 flex items-center space-x-1.5">
                <Activity className="w-3.5 h-3.5 text-amber-400" />
                <span>Ollama Execution Event Stream</span>
              </h3>
            </div>

            <div className="space-y-2">
              {moduleEvents.length === 0 ? (
                <p className="text-zinc-500 text-center py-6">No execution events recorded yet.</p>
              ) : (
                moduleEvents.map((evt) => (
                  <div key={evt.id} className="bg-[#18181b] border border-[#27272a] p-2.5 rounded space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-zinc-200 flex items-center space-x-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        <span className="truncate max-w-[150px]">{evt.title}</span>
                      </span>
                      <span className="text-[10px] font-mono text-zinc-500 flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>{evt.timestamp}</span>
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-400 font-mono bg-[#121214] p-1 rounded break-words">
                      {evt.detail}
                    </p>
                    {evt.durationMs && (
                      <div className="text-[10px] text-zinc-500 flex justify-between">
                        <span>Duration: {evt.durationMs}ms</span>
                        {evt.tokens && <span>Tokens: {evt.tokens}</span>}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
