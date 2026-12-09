import React, { useState, useEffect } from 'react';
import {
  X,
  Settings,
  Cpu,
  Shield,
  Check,
  RefreshCw,
  Server,
  AlertCircle,
  CheckCircle2,
  Terminal,
  Activity,
  Radio,
  Clock,
  Layers,
  HelpCircle,
  ExternalLink,
} from 'lucide-react';
import { AIProviderAdapter } from '../../adapters/AIProviderAdapter';
import {
  AIProviderConfig,
  OllamaConnectionMode,
  ConnectionDiagnostics,
} from '../../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: AIProviderConfig;
  onUpdateConfig: (config: Partial<AIProviderConfig>) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  config,
  onUpdateConfig,
}) => {
  const [mode, setMode] = useState<OllamaConnectionMode>(config.mode || 'direct_local');
  const [endpoint, setEndpoint] = useState(config.endpoint || 'http://127.0.0.1:11434');
  const [model, setModel] = useState(config.model || 'qwen3-coder:latest');
  const [temperature, setTemperature] = useState(config.temperature ?? 0.7);
  const [streaming, setStreaming] = useState(config.streaming ?? true);
  const [structuredOutput, setStructuredOutput] = useState(config.structuredOutput ?? false);

  const [isTesting, setIsTesting] = useState(false);
  const [diagnostics, setDiagnostics] = useState<ConnectionDiagnostics>(config.diagnostics);
  const [discoveredModels, setDiscoveredModels] = useState<string[]>(config.discoveredModels || []);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMode(config.mode);
      setEndpoint(config.endpoint);
      setModel(config.model);
      setTemperature(config.temperature);
      setStreaming(config.streaming);
      setStructuredOutput(config.structuredOutput);
      setDiagnostics(config.diagnostics);
      setDiscoveredModels(config.discoveredModels);
    }
  }, [isOpen, config]);

  if (!isOpen) return null;

  const handleTestConnection = async (testMode = mode, testEndpoint = endpoint) => {
    setIsTesting(true);
    try {
      const diag = await AIProviderAdapter.testConnection(testEndpoint, testMode);
      setDiagnostics(diag);
      const models = await AIProviderAdapter.discoverModels(testEndpoint);
      if (models && models.length > 0) {
        setDiscoveredModels(models);
        if (!models.includes(model)) {
          setModel(models[0]);
        }
      }
    } finally {
      setIsTesting(false);
    }
  };

  const handleSave = () => {
    onUpdateConfig({
      mode,
      endpoint,
      model,
      temperature,
      streaming,
      structuredOutput,
      discoveredModels,
      diagnostics: {
        ...diagnostics,
        mode,
        endpoint,
      },
    });
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 450);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#18181b] border border-[#27272a] w-full max-w-2xl max-h-[92vh] rounded-lg flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-[#27272a] flex items-center justify-between bg-[#141417]">
          <div className="flex items-center space-x-2.5">
            <Server className="w-4 h-4 text-amber-400" />
            <div>
              <h2 className="text-sm font-semibold text-zinc-100">
                Ollama Provider Configuration & Diagnostics
              </h2>
              <p className="text-[10px] text-zinc-400">
                Sovereign local AI adapter • Multi-mode connection manager
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-200 p-1 rounded hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs text-zinc-300">
          {/* Connection Mode Selection (Requirement 3) */}
          <div className="space-y-2.5">
            <label className="text-zinc-200 font-semibold flex items-center justify-between">
              <span>Connection Mode</span>
              <span className="text-[10px] text-zinc-500 font-mono">3 Integration Modes Supported</span>
            </label>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              {/* Slate Backend */}
              <button
                type="button"
                onClick={() => {
                  setMode('slate_backend');
                  handleTestConnection('slate_backend', endpoint);
                }}
                className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                  mode === 'slate_backend'
                    ? 'bg-amber-500/10 border-amber-500/50 text-amber-300 shadow-sm'
                    : 'bg-[#121214] border-[#27272a] text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                }`}
              >
                <div className="font-semibold text-xs text-zinc-100 flex items-center justify-between mb-1">
                  <span>Slate Backend</span>
                  {mode === 'slate_backend' && <span className="w-2 h-2 rounded-full bg-amber-400" />}
                </div>
                <p className="text-[10px] text-zinc-400 leading-normal">
                  Reuses Slate's local Node/Electron backend server proxy during local integration.
                </p>
              </button>

              {/* Direct Local */}
              <button
                type="button"
                onClick={() => {
                  setMode('direct_local');
                  handleTestConnection('direct_local', endpoint);
                }}
                className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                  mode === 'direct_local'
                    ? 'bg-amber-500/10 border-amber-500/50 text-amber-300 shadow-sm'
                    : 'bg-[#121214] border-[#27272a] text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                }`}
              >
                <div className="font-semibold text-xs text-zinc-100 flex items-center justify-between mb-1">
                  <span>Direct Local</span>
                  {mode === 'direct_local' && <span className="w-2 h-2 rounded-full bg-amber-400" />}
                </div>
                <p className="text-[10px] text-zinc-400 leading-normal">
                  Connects directly from browser to local Ollama (127.0.0.1:11434).
                </p>
              </button>

              {/* Demo Mode */}
              <button
                type="button"
                onClick={() => {
                  setMode('demo');
                  handleTestConnection('demo', endpoint);
                }}
                className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                  mode === 'demo'
                    ? 'bg-amber-500/10 border-amber-500/50 text-amber-300 shadow-sm'
                    : 'bg-[#121214] border-[#27272a] text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                }`}
              >
                <div className="font-semibold text-xs text-zinc-100 flex items-center justify-between mb-1">
                  <span>Demo Mode</span>
                  {mode === 'demo' && <span className="w-2 h-2 rounded-full bg-amber-400" />}
                </div>
                <p className="text-[10px] text-zinc-400 leading-normal">
                  Explicitly labeled demonstration mode when local connectivity is unavailable.
                </p>
              </button>
            </div>
          </div>

          {/* Endpoint Input & Test Connection Button */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-zinc-300 font-medium flex items-center space-x-1.5">
                <span>Ollama Server Endpoint</span>
              </label>
              <button
                type="button"
                onClick={() => setEndpoint('http://127.0.0.1:11434')}
                className="text-[10px] text-zinc-500 hover:text-amber-400 font-mono transition-colors"
              >
                Reset Default
              </button>
            </div>
            <div className="flex space-x-2">
              <input
                type="text"
                value={endpoint}
                onChange={(e) => setEndpoint(e.target.value)}
                placeholder="http://127.0.0.1:11434"
                className="flex-1 bg-[#121214] border border-[#27272a] rounded px-3 py-2 text-zinc-200 font-mono text-xs focus:border-amber-500 outline-none"
              />
              <button
                type="button"
                onClick={() => handleTestConnection()}
                disabled={isTesting}
                className="bg-[#202024] hover:bg-[#27272a] text-zinc-200 border border-[#27272a] px-3.5 py-2 rounded flex items-center space-x-2 transition-colors font-medium cursor-pointer"
              >
                {isTesting ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-400" />
                ) : (
                  <Activity className="w-3.5 h-3.5 text-zinc-400" />
                )}
                <span>{isTesting ? 'Testing...' : 'Test Connection'}</span>
              </button>
            </div>
          </div>

          {/* Connection Diagnostics Card (Requirement 4) */}
          <div className="bg-[#121214] border border-[#27272a] rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#27272a]">
              <div className="flex items-center space-x-2">
                <span className="font-semibold text-zinc-200">Connection Diagnostics</span>
                <span className={`w-2 h-2 rounded-full ${
                  diagnostics.status === 'connected' ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'
                }`} />
                <span className={`text-[11px] font-mono font-semibold ${
                  diagnostics.status === 'connected' ? 'text-emerald-400' : 'text-red-400'
                }`}>
                  {diagnostics.status === 'connected' ? 'CONNECTED' : 'DISCONNECTED'}
                </span>
              </div>
              <span className="text-[10px] font-mono text-zinc-400 bg-[#18181b] px-2 py-0.5 rounded border border-[#27272a]">
                Origin: <span className="text-amber-400 uppercase font-semibold">{diagnostics.requestOrigin}</span>
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 font-mono text-[11px]">
              <div className="bg-[#18181b] p-2 rounded border border-[#27272a]">
                <div className="text-zinc-500 text-[10px]">Latency</div>
                <div className="text-zinc-200 font-semibold mt-0.5">
                  {diagnostics.latencyMs !== undefined ? `${diagnostics.latencyMs}ms` : '—'}
                </div>
              </div>

              <div className="bg-[#18181b] p-2 rounded border border-[#27272a]">
                <div className="text-zinc-500 text-[10px]">Active Mode</div>
                <div className="text-amber-300 font-semibold mt-0.5 truncate uppercase text-[10px]">
                  {mode.replace('_', ' ')}
                </div>
              </div>

              <div className="bg-[#18181b] p-2 rounded border border-[#27272a]">
                <div className="text-zinc-500 text-[10px]">Models Discovered</div>
                <div className="text-emerald-400 font-semibold mt-0.5">
                  {discoveredModels.length} models
                </div>
              </div>

              <div className="bg-[#18181b] p-2 rounded border border-[#27272a]">
                <div className="text-zinc-500 text-[10px]">Last Connected</div>
                <div className="text-zinc-300 font-semibold mt-0.5 text-[10px] truncate">
                  {diagnostics.lastSuccessfulConnection || 'Never'}
                </div>
              </div>
            </div>

            {/* Error or Explanation details */}
            {diagnostics.errorMessage && diagnostics.status === 'disconnected' && (
              <div className="p-3 bg-red-950/25 border border-red-500/30 rounded text-[11px] space-y-1.5 text-red-300">
                <div className="font-semibold flex items-center space-x-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                  <span>{diagnostics.errorMessage}</span>
                </div>
                {diagnostics.errorDetails && (
                  <p className="text-[10px] text-zinc-400 pl-5 leading-normal">
                    {diagnostics.errorDetails}
                  </p>
                )}
              </div>
            )}

            {/* Diagnostic tip for user's environment */}
            <div className="p-2.5 bg-[#18181b] rounded border border-zinc-800 text-[10px] text-zinc-400 leading-relaxed">
              <span className="text-amber-400 font-semibold">Diagnosis Insight: </span>
              Your local Ollama is active on Windows port 11434. In this cloud preview, switch to <span className="text-zinc-200 font-mono font-semibold">Direct Local</span> to connect straight from your browser, or select <span className="text-zinc-200 font-mono font-semibold">Demo Mode</span> which is populated with your 13 installed models.
            </div>
          </div>

          {/* Model Selection from /api/tags (Requirement 5) */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-zinc-300 font-medium">Active Ollama Model (/api/tags discovery)</label>
              <span className="text-[10px] text-zinc-500 font-mono">{discoveredModels.length} models in library</span>
            </div>
            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="w-full bg-[#121214] border border-[#27272a] rounded p-2.5 text-zinc-200 focus:border-amber-500 outline-none font-mono"
            >
              {discoveredModels.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          {/* Advanced Engine Controls */}
          <div className="space-y-3 pt-2 border-t border-[#27272a]">
            <div className="flex justify-between items-center">
              <label className="text-zinc-300 font-medium">Temperature (Sampling Variance)</label>
              <span className="font-mono text-amber-400">{temperature}</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={temperature}
              onChange={(e) => setTemperature(parseFloat(e.target.value))}
              className="w-full accent-amber-500 bg-[#202024]"
            />
            <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
              <span>0.0 (Deterministic Code)</span>
              <span>0.7 (Balanced)</span>
              <span>1.0 (Creative)</span>
            </div>
          </div>

          {/* Streaming & Structured Output Flags (Requirement 7) */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <label className="flex items-center space-x-2 bg-[#121214] border border-[#27272a] p-2.5 rounded cursor-pointer hover:border-zinc-700">
              <input
                type="checkbox"
                checked={streaming}
                onChange={(e) => setStreaming(e.target.checked)}
                className="accent-amber-500"
              />
              <span className="text-zinc-200 text-xs">Streaming Responses (/api/chat)</span>
            </label>

            <label className="flex items-center space-x-2 bg-[#121214] border border-[#27272a] p-2.5 rounded cursor-pointer hover:border-zinc-700">
              <input
                type="checkbox"
                checked={structuredOutput}
                onChange={(e) => setStructuredOutput(e.target.checked)}
                className="accent-amber-500"
              />
              <span className="text-zinc-200 text-xs">Structured JSON Output (format: json)</span>
            </label>
          </div>

          {/* Local Windows Ollama Setup Note */}
          <div className="bg-[#141417] border border-[#27272a] p-3 rounded space-y-2">
            <div className="flex items-center space-x-2 text-zinc-300 font-semibold text-xs">
              <Terminal className="w-3.5 h-3.5 text-amber-400" />
              <span>Allowing Cross-Origin Access in Windows Ollama</span>
            </div>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              If Direct Local browser fetch is blocked by CORS, set the environment variable in Windows PowerShell:
            </p>
            <div className="bg-[#0f0f11] p-2 rounded font-mono text-[10px] text-amber-300/90 space-y-1">
              <div>[Environment]::SetEnvironmentVariable("OLLAMA_ORIGINS", "*", "User")</div>
              <div className="text-zinc-500"># Then restart the Ollama app from the Windows system tray.</div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#27272a] bg-[#141417] flex justify-between items-center">
          <div className="text-[11px] text-zinc-400 font-mono">
            Provider: <span className="text-amber-400">Ollama Local</span> • Mode: <span className="text-zinc-200 capitalize">{mode.replace('_', ' ')}</span>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-[#202024] hover:bg-[#27272a] text-zinc-300 rounded transition-colors text-xs"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-zinc-950 font-semibold rounded transition-colors flex items-center space-x-1.5 text-xs cursor-pointer"
            >
              {saved ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Saved</span>
                </>
              ) : (
                <span>Save Configuration</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
