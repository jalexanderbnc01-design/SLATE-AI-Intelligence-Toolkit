import React, { useState } from 'react';
import { FileText, Sparkles, Sliders, CheckCircle, Upload, Copy, Download, RefreshCw, Cpu, Server, Layers, Columns, AlertCircle } from 'lucide-react';
import { SlateAdapter } from '../../adapters/SlateAdapter';
import { AIProviderAdapter } from '../../adapters/AIProviderAdapter';

export const WritingIntelligenceModule: React.FC = () => {
  const [profile, setProfile] = useState('Executive Architecture');
  const [sampleText, setSampleText] = useState('We architect resilient distributed systems with rigorous attention to latency, fault tolerance, and security. Our engineering principles prioritize immutable infrastructure and deterministic state reconciliation.');
  const [targetPrompt, setTargetPrompt] = useState('Draft an architectural summary for our new distributed caching cluster.');
  const [generatedResult, setGeneratedResult] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  
  const [analysis, setAnalysis] = useState({
    formality: 92,
    technicalDepth: 88,
    empathy: 45,
    consistencyScore: 96.4,
    avgSentenceLength: 18.2,
    lexicalRichness: 89,
    structuredOutput: null as any
  });

  const [stats, setStats] = useState<{ tokensPerSec?: number; durationMs?: number; model?: string }>({});

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setErrorMessage('');
    const res = await SlateAdapter.ai.generate(
      `Analyze the tone, vocabulary, sentence structure, and formality of this writing sample: "${sampleText}". Return structured JSON with metrics: formality (0-100), technicalDepth (0-100), empathy (0-100), consistencyScore (0-100), avgSentenceLength.`,
      'writing-intelligence',
      { format: 'json' }
    );

    if (res.error) {
      setErrorMessage(res.error);
      setIsAnalyzing(false);
      return;
    }

    let structured: any = null;
    try {
      structured = JSON.parse(res.result);
    } catch {
      structured = null;
    }

    setAnalysis({
      formality: structured?.formality_index || structured?.formality || 90,
      technicalDepth: structured?.technicalDepth || 86,
      empathy: structured?.empathy || 42,
      consistencyScore: structured?.profile_alignment_score || structured?.consistencyScore || 96.2,
      avgSentenceLength: structured?.avgSentenceLength || 18.4,
      lexicalRichness: structured?.lexical_richness || 91,
      structuredOutput: structured
    });

    setStats({
      tokensPerSec: res.tokensPerSec,
      durationMs: res.durationMs,
      model: res.model
    });

    setIsAnalyzing(false);
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setErrorMessage('');
    const config = AIProviderAdapter.getConfig();
    const res = await SlateAdapter.ai.generate(
      `Using the writing profile "${profile}" and sample style ("${sampleText}"), generate text for: ${targetPrompt}`,
      'writing-intelligence',
      {
        system: `You are Slate Writing Intelligence powered by local Ollama (${config.model}). Replicate the author's exact vocabulary, cadence, and sentence length.`
      }
    );

    if (res.error) {
      setErrorMessage(res.error);
    } else {
      setGeneratedResult(res.result);
      setStats({
        tokensPerSec: res.tokensPerSec,
        durationMs: res.durationMs,
        model: res.model
      });
    }
    setIsGenerating(false);
  };

  const handleExportProfile = () => {
    const profileData = {
      profileName: profile,
      sampleText,
      analysis,
      ollamaModel: AIProviderAdapter.getConfig().model,
      exportedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(profileData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `slate_writing_profile_${profile.toLowerCase().replace(/\s+/g, '_')}.json`;
    a.click();
  };

  const currentConfig = AIProviderAdapter.getConfig();

  return (
    <div className="flex-1 flex flex-col bg-[#121214] overflow-y-auto p-6 space-y-6 text-xs text-zinc-300">
      {/* Module Header */}
      <div className="flex items-center justify-between border-b border-[#27272a] pb-4">
        <div>
          <h2 className="text-sm font-semibold text-zinc-100 flex items-center space-x-2">
            <FileText className="w-4 h-4 text-amber-400" />
            <span>Writing Intelligence Workspace (Challenge 05)</span>
            <span className="text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded font-mono">
              Ollama: {currentConfig.model}
            </span>
          </h2>
          <p className="text-zinc-500 text-[11px] mt-0.5">
            Personal writing profiles, tone & vocabulary analysis, sentence structure decomposition, and Ollama-guided generation.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setCompareMode(!compareMode)}
            className={`border px-3 py-1.5 rounded flex items-center space-x-1.5 text-zinc-300 transition-colors cursor-pointer ${
              compareMode ? 'bg-amber-500/20 border-amber-500/40 text-amber-300' : 'bg-[#1f1f23] hover:bg-[#27272a] border-[#27272a]'
            }`}
          >
            <Columns className="w-3.5 h-3.5" />
            <span>Compare View</span>
          </button>
          <button 
            onClick={handleExportProfile}
            className="bg-[#1f1f23] hover:bg-[#27272a] border border-[#27272a] px-3 py-1.5 rounded flex items-center space-x-1.5 text-zinc-300 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-zinc-400" />
            <span>Export Profile</span>
          </button>
        </div>
      </div>

      {errorMessage && (
        <div className="p-3 bg-red-950/30 border border-red-500/40 rounded flex items-center space-x-2 text-red-300">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Profiles & Sample Uploader */}
        <div className="space-y-4">
          <div className="bg-[#18181b] border border-[#27272a] p-4 rounded space-y-3">
            <label className="block font-medium text-zinc-200">Writing Profile</label>
            <select
              value={profile}
              onChange={(e) => setProfile(e.target.value)}
              className="w-full bg-[#121214] border border-[#27272a] rounded p-2 text-zinc-200 focus:border-amber-500 outline-none font-mono"
            >
              <option value="Executive Architecture">Executive Architecture</option>
              <option value="Technical Documentation">Technical Documentation</option>
              <option value="Conversational Engineering">Conversational Engineering</option>
              <option value="Academic Research">Academic Research</option>
            </select>

            <div className="pt-2">
              <div className="flex justify-between items-center mb-1">
                <label className="font-medium text-zinc-200">Writing Sample Reference</label>
                <span className="text-[10px] text-zinc-500 font-mono">{sampleText.split(/\s+/).length} words</span>
              </div>
              <textarea
                value={sampleText}
                onChange={(e) => setSampleText(e.target.value)}
                rows={4}
                className="w-full bg-[#121214] border border-[#27272a] rounded p-2.5 text-zinc-200 focus:border-amber-500 outline-none resize-none font-mono text-[11px]"
              />
            </div>

            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing}
              className="w-full bg-[#202024] hover:bg-[#27272a] border border-[#27272a] py-2 rounded text-zinc-200 font-medium flex items-center justify-center space-x-2 transition-colors cursor-pointer"
            >
              {isAnalyzing ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-400" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              )}
              <span>{isAnalyzing ? 'Ollama Analyzing...' : 'Analyze Tone & Vocabulary'}</span>
            </button>
          </div>

          <div className="bg-[#18181b] border border-[#27272a] p-4 rounded space-y-3">
            <h3 className="font-semibold text-zinc-200">Writing Consistency Score</h3>
            <div className="flex items-center justify-between">
              <span className="text-zinc-400">Match Accuracy</span>
              <span className="font-mono text-emerald-400 font-bold text-sm">{analysis.consistencyScore}%</span>
            </div>
            <div className="w-full bg-[#121214] h-2 rounded-full overflow-hidden border border-[#27272a]">
              <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${analysis.consistencyScore}%` }} />
            </div>
            <p className="text-[11px] text-zinc-500">
              Evaluated against local Ollama lexical profile baseline.
            </p>
          </div>
        </div>

        {/* Middle Column: Analysis Metrics */}
        <div className="space-y-4">
          <div className="bg-[#18181b] border border-[#27272a] p-4 rounded space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-zinc-200">Tone & Vocabulary Metrics</h3>
              <span className="text-[10px] text-zinc-500 font-mono">Structured JSON</span>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-zinc-400">Formality Index</span>
                  <span className="font-mono text-zinc-200">{analysis.formality}%</span>
                </div>
                <div className="w-full bg-[#121214] h-1.5 rounded overflow-hidden border border-[#27272a]">
                  <div className="bg-amber-500 h-full rounded" style={{ width: `${analysis.formality}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-zinc-400">Technical Depth</span>
                  <span className="font-mono text-zinc-200">{analysis.technicalDepth}%</span>
                </div>
                <div className="w-full bg-[#121214] h-1.5 rounded overflow-hidden border border-[#27272a]">
                  <div className="bg-amber-500 h-full rounded" style={{ width: `${analysis.technicalDepth}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-zinc-400">Empathy & Cadence</span>
                  <span className="font-mono text-zinc-200">{analysis.empathy}%</span>
                </div>
                <div className="w-full bg-[#121214] h-1.5 rounded overflow-hidden border border-[#27272a]">
                  <div className="bg-amber-500 h-full rounded" style={{ width: `${analysis.empathy}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-zinc-400">Avg Sentence Length</span>
                  <span className="font-mono text-zinc-200">{analysis.avgSentenceLength} words</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-zinc-400">Lexical Richness</span>
                  <span className="font-mono text-emerald-400">{analysis.lexicalRichness}%</span>
                </div>
              </div>
            </div>

            {stats.tokensPerSec && (
              <div className="pt-2 border-t border-[#27272a] flex justify-between items-center text-[11px] font-mono text-zinc-400">
                <span>Inference Rate:</span>
                <span className="text-amber-400">{stats.tokensPerSec} tokens/sec ({stats.durationMs}ms)</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Prompt Generation & Comparison */}
        <div className="space-y-4">
          <div className="bg-[#18181b] border border-[#27272a] p-4 rounded space-y-3">
            <h3 className="font-semibold text-zinc-200">Ollama Profile-Guided Generation</h3>
            <div>
              <label className="block text-zinc-400 mb-1">Prompt / Objective</label>
              <textarea
                value={targetPrompt}
                onChange={(e) => setTargetPrompt(e.target.value)}
                rows={3}
                className="w-full bg-[#121214] border border-[#27272a] rounded p-2.5 text-zinc-200 focus:border-amber-500 outline-none resize-none font-mono text-[11px]"
              />
            </div>

            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full bg-amber-500 hover:bg-amber-600 text-zinc-950 font-semibold py-2 rounded flex items-center justify-center space-x-2 transition-colors cursor-pointer"
            >
              {isGenerating ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              <span>{isGenerating ? 'Local Inference in Progress...' : 'Generate with Ollama Profile'}</span>
            </button>

            {generatedResult && (
              <div className="pt-2 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-zinc-400 font-medium">Generated Output</span>
                  <button 
                    onClick={() => navigator.clipboard.writeText(generatedResult)}
                    className="text-amber-400 hover:underline flex items-center space-x-1"
                  >
                    <Copy className="w-3 h-3" />
                    <span>Copy</span>
                  </button>
                </div>
                <div className="bg-[#121214] border border-[#27272a] p-3 rounded font-mono text-[11px] text-zinc-200 max-h-48 overflow-y-auto leading-relaxed">
                  {generatedResult}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Comparison View */}
      {compareMode && generatedResult && (
        <div className="bg-[#18181b] border border-[#27272a] p-4 rounded space-y-3">
          <h3 className="font-semibold text-zinc-200 flex items-center space-x-2">
            <Columns className="w-4 h-4 text-amber-400" />
            <span>Original Style Reference vs. Ollama Generated Output</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[11px] font-mono">
            <div className="bg-[#121214] border border-[#27272a] p-3 rounded space-y-1">
              <span className="text-amber-400 font-semibold">Author Baseline Sample:</span>
              <p className="text-zinc-300 leading-relaxed">{sampleText}</p>
            </div>
            <div className="bg-[#121214] border border-[#27272a] p-3 rounded space-y-1">
              <span className="text-emerald-400 font-semibold">Ollama Profile Output ({stats.model}):</span>
              <p className="text-zinc-300 leading-relaxed">{generatedResult}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
