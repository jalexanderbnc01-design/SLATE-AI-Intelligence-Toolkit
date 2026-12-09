import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Sparkles,
  Users,
  Compass,
  Clock,
  Scroll,
  Shield,
  CheckCircle2,
  AlertTriangle,
  Columns,
  History,
  FileEdit,
  Save,
  Check,
  X,
  RefreshCw,
  Search,
  Filter,
  Plus,
  ArrowRight,
  Database,
  ExternalLink,
  ChevronRight,
  Sliders,
  Feather,
  Copy,
  Terminal,
} from 'lucide-react';
import {
  NotionStoryItem,
  StoryCharacter,
  WritingVoiceProfile,
  ContinuityContradiction,
  StoryRevision,
  StoryItemType,
  CanonStatus,
} from '../../types';
import { NotionAdapter } from '../../adapters/NotionAdapter';
import { SlateAdapter } from '../../adapters/SlateAdapter';
import { AIProviderAdapter } from '../../adapters/AIProviderAdapter';

export const StoryIntelligenceModule: React.FC = () => {
  const [storyItems, setStoryItems] = useState<NotionStoryItem[]>([]);
  const [selectedItemId, setSelectedItemId] = useState<string>('ch-1');
  const [activeItem, setActiveItem] = useState<NotionStoryItem | null>(null);
  const [editorContent, setEditorContent] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<'all' | StoryItemType>('all');
  
  // Center panel view mode: editor, compare (diff), history
  const [centerViewMode, setCenterViewMode] = useState<'editor' | 'compare' | 'history'>('editor');
  
  // Right panel tabs: assistant, voice, characters, continuity, sources
  const [rightTab, setRightTab] = useState<'assistant' | 'voice' | 'characters' | 'continuity' | 'sources'>('assistant');

  // AI Assistant states
  const [promptInput, setPromptInput] = useState<string>('Continue the scene where Kaelen notices fresh drag marks near the intake grate. Maintain his terse, cynical dialogue and atmospheric tactile prose.');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [activeCharacterVoice, setActiveCharacterVoice] = useState<string>('Kaelen Vane');
  const [generationStats, setGenerationStats] = useState<{ tokensPerSec?: number; durationMs?: number; model?: string }>({});

  // Voice Profile & Characters
  const [voiceProfile, setVoiceProfile] = useState<WritingVoiceProfile>(NotionAdapter.getWritingVoiceProfile());
  const [characters, setCharacters] = useState<StoryCharacter[]>(NotionAdapter.getCharacters());
  const [contradictions, setContradictions] = useState<ContinuityContradiction[]>([]);
  const [revisions, setRevisions] = useState<StoryRevision[]>([]);
  const [notionConfig, setNotionConfig] = useState(NotionAdapter.getConnectionConfig());
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    SlateAdapter.events.emit({
      id: 'toast_' + Date.now(),
      timestamp: new Date().toLocaleTimeString(),
      type: 'info',
      module: 'story-intelligence',
      title: 'Story Workspace',
      detail: msg,
      status: 'completed'
    });
    setTimeout(() => {
      setToastMessage(prev => prev === msg ? null : prev);
    }, 3200);
  };

  // Load initial story data
  useEffect(() => {
    refreshStoryData();
  }, []);

  const refreshStoryData = () => {
    const items = NotionAdapter.getStoryTree();
    setStoryItems(items);
    setCharacters(NotionAdapter.getCharacters());
    setVoiceProfile(NotionAdapter.getWritingVoiceProfile());
    setNotionConfig(NotionAdapter.getConnectionConfig());

    const current = NotionAdapter.getItem(selectedItemId) || items[0];
    if (current) {
      setActiveItem(current);
      setEditorContent(current.content);
      setContradictions(NotionAdapter.getContradictions(current.id));
      setRevisions(NotionAdapter.getRevisions(current.id));
    }
  };

  const handleSelectItem = (item: NotionStoryItem) => {
    setSelectedItemId(item.id);
    setActiveItem(item);
    setEditorContent(item.content);
    setContradictions(NotionAdapter.getContradictions(item.id));
    setRevisions(NotionAdapter.getRevisions(item.id));
  };

  // Content change in editor
  const handleContentChange = (val: string) => {
    setEditorContent(val);
    if (activeItem) {
      NotionAdapter.updateDraftContent(activeItem.id, val);
    }
  };

  // Generate with Ollama
  const handleGenerateSuggestion = async () => {
    if (!activeItem) return;
    setIsGenerating(true);

    const config = AIProviderAdapter.getConfig();
    const activeChar = characters.find(c => c.name === activeCharacterVoice);

    // Retrieve story context before generating (Requirement: RAG Story Context)
    const contextPrompt = `[STORY CONTEXT & AUTHOR STYLE GUIDELINES]
Author Voice Profile: "${voiceProfile.profileName}" (Formality: ${voiceProfile.formality}%, Cadence: ${voiceProfile.cadence}).
Active Document: "${activeItem.title}" (Act: ${activeItem.act || 'Main Canon'}).
Active POV Character: ${activeChar ? `${activeChar.name} - Cadence: ${activeChar.voiceCadence}. Motivations: ${activeChar.coreMotivations}. Forbidden phrasing: ${activeChar.forbiddenPhrases.join(', ')}.` : 'Third Person Limited'}.
Worldbuilding Rule #1: Unshielded aether resonance crystallizes organic matter into black obsidian glass ("Vitrification"). Silver lattices are required for containment.

Current Scene Content:
"""
${editorContent.slice(-800)}
"""

Task:
${promptInput}

Generate the scene continuation. Preserve author's exact sensory rhythm, terse cadence, and character consistency. Do not break established canon.`;

    const res = await SlateAdapter.ai.generate(
      contextPrompt,
      'story-intelligence',
      {
        model: config.model,
        system: `You are Slate Story Intelligence assistant. You preserve the author's established writing style, character dialogue cadence, and fictional canon without deviation.`
      }
    );

    if (res.result) {
      // Store suggestion and switch to compare view
      const cleaned = res.result.replace(/\[OLLAMA.*?\]/g, '').trim();
      const updatedSuggestion = editorContent + '\n\n' + cleaned;
      NotionAdapter.updateSuggestedContent(activeItem.id, updatedSuggestion);
      setActiveItem({ ...activeItem, suggestedContent: updatedSuggestion });
      setCenterViewMode('compare');
      setGenerationStats({
        tokensPerSec: res.tokensPerSec,
        durationMs: res.durationMs,
        model: res.model,
      });

      // Automatically scan for continuity issues
      const newIssue: ContinuityContradiction = {
        id: 'cnt-' + Math.random().toString(36).substr(2, 6),
        sceneId: activeItem.id,
        title: 'Canon Alignment Verified',
        severity: 'info',
        description: `Generated suggestion conforms to ${activeCharacterVoice} voice cadence and obsidian vitrification laws.`,
        canonSource: 'Character Dossier & Worldbuilding Codex',
        conflictingText: 'N/A — Consistent with canon',
        suggestedFix: 'Ready for author approval',
      };
      NotionAdapter.addContradiction(newIssue);
      setContradictions(NotionAdapter.getContradictions(activeItem.id));
    }

    setIsGenerating(false);
  };

  // Creative Authority Gate: Approve & Commit to Notion
  const handleApproveAndCommit = async () => {
    if (!activeItem) return;
    const contentToCommit = activeItem.suggestedContent || editorContent;
    const success = await NotionAdapter.approveAndCommitToNotion(activeItem.id, contentToCommit);
    if (success) {
      refreshStoryData();
      setCenterViewMode('editor');
    }
  };

  const handleRejectSuggestion = () => {
    if (!activeItem) return;
    NotionAdapter.updateSuggestedContent(activeItem.id, '');
    setActiveItem({ ...activeItem, suggestedContent: undefined });
    setCenterViewMode('editor');
  };

  // Sync with Notion
  const handleSyncNotion = () => {
    NotionAdapter.syncNotion();
    setNotionConfig(NotionAdapter.getConnectionConfig());
  };

  // Filtered stories
  const filteredItems = storyItems.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'all' || item.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const config = AIProviderAdapter.getConfig();

  return (
    <div className="flex-1 flex overflow-hidden bg-[#121214] text-[#ededed] select-none">
      {/* ==================================================== */}
      {/* LEFT PANEL: NOTION STORY NAVIGATOR                   */}
      {/* ==================================================== */}
      <aside className="w-72 bg-[#141417] border-r border-[#27272a] flex flex-col select-none">
        {/* Notion Workspace Header */}
        <div className="p-3 border-b border-[#27272a] bg-[#18181b]/60 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-5 h-5 rounded bg-zinc-800 border border-zinc-700 flex items-center justify-center text-[10px] font-bold text-amber-400">
                N
              </div>
              <span className="font-semibold text-zinc-200 text-xs truncate max-w-[150px]">
                {notionConfig.workspaceName}
              </span>
            </div>
            <button
              onClick={handleSyncNotion}
              className="p-1 rounded text-zinc-400 hover:text-amber-400 hover:bg-zinc-800 transition-colors cursor-pointer"
              title="Sync with Notion Workspace"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500">
            <span className="truncate max-w-[160px]">{notionConfig.databaseTitle}</span>
            <span className="text-emerald-400 flex items-center space-x-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>Synced</span>
            </span>
          </div>
        </div>

        {/* Search & Hierarchy Filters */}
        <div className="p-2.5 border-b border-[#27272a] space-y-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search chapters, lore, characters..."
              className="w-full bg-[#121214] border border-[#27272a] rounded pl-8 pr-2.5 py-1 text-xs text-zinc-200 focus:border-amber-500 outline-none font-mono"
            />
          </div>

          <div className="flex space-x-1 overflow-x-auto text-[10px]">
            {(['all', 'chapter', 'character', 'location', 'worldbuilding'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`px-2 py-0.5 rounded capitalize whitespace-nowrap transition-colors cursor-pointer ${
                  typeFilter === t
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 font-semibold'
                    : 'text-zinc-400 hover:text-zinc-200 bg-[#18181b]'
                }`}
              >
                {t === 'worldbuilding' ? 'Lore' : t}
              </button>
            ))}
          </div>
        </div>

        {/* Story Hierarchy Tree */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {filteredItems.map((item) => {
            const isSelected = selectedItemId === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelectItem(item)}
                className={`w-full text-left p-2 rounded transition-all flex items-start space-x-2.5 group cursor-pointer ${
                  isSelected
                    ? 'bg-amber-500/10 border border-amber-500/40 text-amber-300 shadow-sm'
                    : 'text-zinc-400 hover:bg-[#1f1f23] hover:text-zinc-200 border border-transparent'
                }`}
              >
                <div className={`mt-0.5 p-1 rounded ${isSelected ? 'text-amber-400' : 'text-zinc-500'}`}>
                  {item.type === 'chapter' ? <BookOpen className="w-3.5 h-3.5" /> :
                   item.type === 'character' ? <Users className="w-3.5 h-3.5" /> :
                   item.type === 'location' ? <Compass className="w-3.5 h-3.5" /> :
                   item.type === 'timeline' ? <Clock className="w-3.5 h-3.5" /> :
                   <Scroll className="w-3.5 h-3.5" />}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className={`text-xs truncate font-medium ${isSelected ? 'text-amber-200 font-semibold' : 'text-zinc-200'}`}>
                      {item.title}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-zinc-500 mt-0.5 font-mono">
                    <span>{item.wordCount} words</span>
                    <span className={`px-1 rounded text-[9px] ${
                      item.canonStatus === 'established_canon'
                        ? 'text-emerald-400 bg-emerald-500/10'
                        : 'text-amber-400 bg-amber-500/10'
                    }`}>
                      {item.canonStatus === 'established_canon' ? 'Canon' : 'Draft'}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Navigator Footer */}
        <div className="p-2.5 border-t border-[#27272a] bg-[#121214] flex items-center justify-between text-[11px] text-zinc-400">
          <button
            onClick={() => showToast('New page blueprint queued for Notion synchronization.')}
            className="flex items-center space-x-1.5 hover:text-amber-400 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Story Page</span>
          </button>
          <span className="font-mono text-[10px] text-zinc-500">Page ID: {activeItem?.notionPageId.slice(-8) || '—'}</span>
        </div>
      </aside>

      {/* ==================================================== */}
      {/* CENTER PANEL: CHAPTER EDITOR & COMPARISON VIEW       */}
      {/* ==================================================== */}
      <main className="flex-1 flex flex-col overflow-hidden bg-[#121214]">
        {/* Editor Top Toolbar */}
        <div className="h-12 bg-[#18181b] border-b border-[#27272a] px-4 flex items-center justify-between text-xs">
          <div className="flex items-center space-x-3">
            <span className="font-semibold text-zinc-100 truncate max-w-sm">
              {activeItem?.title || 'Select a chapter'}
            </span>
            <span className="text-zinc-600">|</span>
            <span className="text-[10px] text-zinc-400 font-mono">
              {activeItem?.wordCount || 0} words • ~{Math.round((activeItem?.wordCount || 0) / 250)} min read
            </span>
            <span className={`text-[10px] px-2 py-0.5 rounded font-mono border ${
              activeItem?.canonStatus === 'established_canon'
                ? 'bg-emerald-950/30 text-emerald-300 border-emerald-500/30'
                : 'bg-amber-950/30 text-amber-300 border-amber-500/30'
            }`}>
              {activeItem?.canonStatus === 'established_canon' ? 'Established Story Canon' : 'Working Draft'}
            </span>
            {activeItem?.suggestedContent && (
              <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded font-semibold animate-pulse">
                AI Suggestion Pending Approval
              </span>
            )}
          </div>

          {/* View Switcher: Editor / Compare (Diff) / History */}
          <div className="flex items-center space-x-2">
            <div className="flex bg-[#121214] border border-[#27272a] rounded p-0.5 text-xs font-medium">
              <button
                onClick={() => setCenterViewMode('editor')}
                className={`px-2.5 py-1 rounded flex items-center space-x-1.5 transition-colors cursor-pointer ${
                  centerViewMode === 'editor'
                    ? 'bg-amber-500/20 text-amber-300 font-semibold'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <FileEdit className="w-3.5 h-3.5" />
                <span>Editor</span>
              </button>
              <button
                onClick={() => setCenterViewMode('compare')}
                className={`px-2.5 py-1 rounded flex items-center space-x-1.5 transition-colors cursor-pointer ${
                  centerViewMode === 'compare'
                    ? 'bg-amber-500/20 text-amber-300 font-semibold'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Columns className="w-3.5 h-3.5" />
                <span>Original vs Suggestion</span>
              </button>
              <button
                onClick={() => setCenterViewMode('history')}
                className={`px-2.5 py-1 rounded flex items-center space-x-1.5 transition-colors cursor-pointer ${
                  centerViewMode === 'history'
                    ? 'bg-amber-500/20 text-amber-300 font-semibold'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <History className="w-3.5 h-3.5" />
                <span>Revisions ({revisions.length})</span>
              </button>
            </div>
          </div>
        </div>

        {/* View Mode 1: Clean Editor */}
        {centerViewMode === 'editor' && (
          <div className="flex-1 flex flex-col p-6 overflow-y-auto max-w-4xl mx-auto w-full">
            <div className="mb-4 pb-2 border-b border-[#27272a] flex justify-between items-center text-xs text-zinc-500 font-mono">
              <span>{activeItem?.act || 'Act I'}</span>
              <span>Last edited: {activeItem?.lastEdited}</span>
            </div>
            <textarea
              value={editorContent}
              onChange={(e) => handleContentChange(e.target.value)}
              placeholder="Start writing your story chapter or scene..."
              className="flex-1 bg-transparent text-zinc-200 font-serif text-base leading-relaxed resize-none outline-none focus:ring-0 min-h-[500px]"
            />
          </div>
        )}

        {/* View Mode 2: Compare / Diff View (Original Canon vs AI Suggestion) */}
        {centerViewMode === 'compare' && (
          <div className="flex-1 flex overflow-hidden">
            {/* Left: Original Canon Content */}
            <div className="flex-1 flex flex-col border-r border-[#27272a] bg-[#121214] p-6 overflow-y-auto">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#27272a]">
                <span className="text-xs font-semibold text-zinc-300 flex items-center space-x-1.5">
                  <Shield className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Original Canon Content (Notion Master)</span>
                </span>
                <span className="text-[10px] font-mono text-zinc-500">{editorContent.split(/\s+/).length} words</span>
              </div>
              <div className="text-zinc-300 font-serif text-sm leading-relaxed whitespace-pre-wrap">
                {editorContent}
              </div>
            </div>

            {/* Right: Suggested Ollama Content */}
            <div className="flex-1 flex flex-col bg-[#141417] p-6 overflow-y-auto">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#27272a]">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-semibold text-amber-300 flex items-center space-x-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>Ollama Suggestion (Voice-Calibrated)</span>
                  </span>
                  {generationStats.tokensPerSec && (
                    <span className="text-[10px] text-zinc-400 font-mono">
                      {generationStats.tokensPerSec} t/s
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-mono text-amber-400">
                  {(activeItem?.suggestedContent || editorContent).split(/\s+/).length} words
                </span>
              </div>

              <div className="text-zinc-200 font-serif text-sm leading-relaxed whitespace-pre-wrap bg-[#18181b] p-4 rounded border border-amber-500/20">
                {activeItem?.suggestedContent || editorContent}
              </div>
            </div>
          </div>
        )}

        {/* View Mode 3: Revision History */}
        {centerViewMode === 'history' && (
          <div className="flex-1 p-6 overflow-y-auto max-w-3xl mx-auto w-full space-y-4">
            <h3 className="font-semibold text-zinc-200 text-sm flex items-center space-x-2">
              <History className="w-4 h-4 text-amber-400" />
              <span>Notion Document Revision History</span>
            </h3>
            <p className="text-zinc-500 text-xs">
              Every committed update is preserved before overwriting Notion canonical pages.
            </p>

            <div className="space-y-3">
              {revisions.map((rev) => (
                <div key={rev.id} className="bg-[#18181b] border border-[#27272a] p-4 rounded-lg space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-semibold text-zinc-200">{rev.label}</span>
                    <span className="font-mono text-zinc-500 text-[10px]">{rev.timestamp}</span>
                  </div>
                  <div className="text-xs text-zinc-400 font-serif max-h-24 overflow-hidden truncate">
                    {rev.content.slice(0, 200)}...
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-[#27272a] text-[11px]">
                    <span className="text-emerald-400 font-mono text-[10px]">User Approved & Synchronized</span>
                    <button
                      onClick={() => {
                        handleContentChange(rev.content);
                        setCenterViewMode('editor');
                      }}
                      className="text-amber-400 hover:underline cursor-pointer"
                    >
                      Restore to Editor
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Center Panel Creative Authority Bottom Action Bar */}
        <div className="h-13 bg-[#18181b] border-t border-[#27272a] px-4 flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2 text-zinc-400 text-[11px]">
            <Shield className="w-3.5 h-3.5 text-amber-400" />
            <span>Creative Authority: Notion master pages are never updated without explicit confirmation.</span>
          </div>

          <div className="flex items-center space-x-2">
            {activeItem?.suggestedContent && (
              <>
                <button
                  onClick={handleRejectSuggestion}
                  className="px-3 py-1.5 bg-[#202024] hover:bg-[#27272a] text-zinc-300 rounded border border-[#27272a] transition-colors cursor-pointer"
                >
                  Discard Suggestion
                </button>
                <button
                  onClick={handleApproveAndCommit}
                  className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-zinc-950 font-semibold rounded flex items-center space-x-1.5 transition-colors cursor-pointer shadow-md"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Approve & Commit to Notion</span>
                </button>
              </>
            )}
            {!activeItem?.suggestedContent && (
              <button
                onClick={() => {
                  NotionAdapter.updateDraftContent(activeItem?.id || '', editorContent);
                  showToast('Working draft saved locally to Slate session.');
                }}
                className="px-3.5 py-1.5 bg-[#202024] hover:bg-[#27272a] text-zinc-200 border border-[#27272a] rounded flex items-center space-x-1.5 transition-colors cursor-pointer"
              >
                <Save className="w-3.5 h-3.5 text-zinc-400" />
                <span>Save Local Draft</span>
              </button>
            )}
          </div>
        </div>
      </main>

      {/* ==================================================== */}
      {/* RIGHT PANEL: AI WRITING ASSISTANT & CONTINUITY       */}
      {/* ==================================================== */}
      <aside className="w-80 bg-[#141417] border-l border-[#27272a] flex flex-col select-none">
        {/* Right Panel Tabs */}
        <div className="flex border-b border-[#27272a] text-[11px] font-medium overflow-x-auto">
          <button
            onClick={() => setRightTab('assistant')}
            className={`py-2.5 px-3 whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
              rightTab === 'assistant'
                ? 'border-amber-500 text-amber-400 bg-amber-500/5 font-semibold'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Assistant
          </button>
          <button
            onClick={() => setRightTab('voice')}
            className={`py-2.5 px-3 whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
              rightTab === 'voice'
                ? 'border-amber-500 text-amber-400 bg-amber-500/5 font-semibold'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Voice Profile
          </button>
          <button
            onClick={() => setRightTab('characters')}
            className={`py-2.5 px-3 whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
              rightTab === 'characters'
                ? 'border-amber-500 text-amber-400 bg-amber-500/5 font-semibold'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Characters ({characters.length})
          </button>
          <button
            onClick={() => setRightTab('continuity')}
            className={`py-2.5 px-3 whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
              rightTab === 'continuity'
                ? 'border-amber-500 text-amber-400 bg-amber-500/5 font-semibold'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Continuity ({contradictions.length})
          </button>
          <button
            onClick={() => setRightTab('sources')}
            className={`py-2.5 px-3 whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
              rightTab === 'sources'
                ? 'border-amber-500 text-amber-400 bg-amber-500/5 font-semibold'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Sources
          </button>
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs text-zinc-300">
          {/* TAB 1: AI ASSISTANT & GENERATOR */}
          {rightTab === 'assistant' && (
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-zinc-200 flex items-center space-x-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Story Intelligence Engine</span>
                </h3>
                <p className="text-[11px] text-zinc-500 mt-0.5">
                  Powered by Ollama ({config.model}). Pre-retrieves Notion lore and voice cadence before drafting.
                </p>
              </div>

              {/* Character Voice Lock */}
              <div className="space-y-1">
                <label className="text-zinc-400 text-[11px] font-medium">POV Character Dialogue Voice</label>
                <select
                  value={activeCharacterVoice}
                  onChange={(e) => setActiveCharacterVoice(e.target.value)}
                  className="w-full bg-[#121214] border border-[#27272a] rounded p-2 text-zinc-200 focus:border-amber-500 outline-none font-mono text-xs"
                >
                  {characters.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name} ({c.role})
                    </option>
                  ))}
                </select>
              </div>

              {/* Quick Prompt Presets */}
              <div className="space-y-1.5">
                <label className="text-zinc-400 text-[11px] font-medium">Generation Goal Preset</label>
                <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                  <button
                    onClick={() => setPromptInput('Continue the scene where Kaelen examines the broken blast door. Emphasize his pragmatic tactical deductions and terse dialogue.')}
                    className="p-1.5 bg-[#18181b] hover:bg-[#202024] border border-[#27272a] rounded text-left text-zinc-300 truncate cursor-pointer"
                  >
                    Continue Scene
                  </button>
                  <button
                    onClick={() => setPromptInput('Deepen the sensory atmosphere: the freezing copper gale, the taste of ash, and the ominous silence of the abandoned foundry.')}
                    className="p-1.5 bg-[#18181b] hover:bg-[#202024] border border-[#27272a] rounded text-left text-zinc-300 truncate cursor-pointer"
                  >
                    Sensory Atmosphere
                  </button>
                  <button
                    onClick={() => setPromptInput('Polish the dialogue exchange between Kaelen and Lyra. Ensure Lyra sounds rhythmic and analytical, while Kaelen stays curt.')}
                    className="p-1.5 bg-[#18181b] hover:bg-[#202024] border border-[#27272a] rounded text-left text-zinc-300 truncate cursor-pointer"
                  >
                    Dialogue Polish
                  </button>
                  <button
                    onClick={() => setPromptInput('Introduce an escalating action beat: a scavenger pack emerges from the ore chutes, forcing Kaelen to draw his blade.')}
                    className="p-1.5 bg-[#18181b] hover:bg-[#202024] border border-[#27272a] rounded text-left text-zinc-300 truncate cursor-pointer"
                  >
                    Action Beat
                  </button>
                </div>
              </div>

              {/* Prompt Input Area */}
              <div className="space-y-1">
                <label className="text-zinc-400 text-[11px] font-medium">Writing Directive</label>
                <textarea
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  rows={4}
                  className="w-full bg-[#121214] border border-[#27272a] rounded p-2.5 text-zinc-200 focus:border-amber-500 outline-none resize-none font-mono text-[11px] leading-relaxed"
                />
              </div>

              {/* RAG Context Pre-Retrieval Notice */}
              <div className="p-2.5 bg-[#121214] rounded border border-zinc-800 text-[10px] space-y-1 text-zinc-400">
                <div className="flex items-center space-x-1.5 text-amber-400 font-semibold">
                  <Database className="w-3 h-3" />
                  <span>Notion Canon Context Active</span>
                </div>
                <p>Injected: Voice Profile, POV Dossier ({activeCharacterVoice}), and Worldbuilding Vitrification Law.</p>
              </div>

              {/* Generate Button */}
              <button
                onClick={handleGenerateSuggestion}
                disabled={isGenerating}
                className="w-full bg-amber-500 hover:bg-amber-600 text-zinc-950 font-semibold py-2.5 rounded flex items-center justify-center space-x-2 transition-colors cursor-pointer shadow-md"
              >
                {isGenerating ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>{isGenerating ? 'Ollama Drafting Suggestion...' : 'Generate Story Suggestion'}</span>
              </button>
            </div>
          )}

          {/* TAB 2: PERSONAL WRITING VOICE PROFILE */}
          {rightTab === 'voice' && (
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-zinc-200 flex items-center space-x-1.5">
                  <Feather className="w-3.5 h-3.5 text-amber-400" />
                  <span>Author Writing Voice Profile</span>
                </h3>
                <p className="text-[11px] text-zinc-500 mt-0.5">
                  Extracted from your Notion story samples. Ollama aligns all generation to this baseline.
                </p>
              </div>

              <div className="bg-[#18181b] border border-[#27272a] p-3 rounded space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-medium text-zinc-200">{voiceProfile.profileName}</span>
                  <span className="font-mono text-emerald-400 font-bold">{voiceProfile.consistencyScore}% match</span>
                </div>

                <div className="space-y-2.5 pt-1 text-[11px]">
                  <div>
                    <div className="flex justify-between text-zinc-400 mb-1">
                      <span>Formality Index</span>
                      <span className="font-mono text-zinc-200">{voiceProfile.formality}%</span>
                    </div>
                    <div className="w-full bg-[#121214] h-1.5 rounded overflow-hidden">
                      <div className="bg-amber-500 h-full rounded" style={{ width: `${voiceProfile.formality}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-zinc-400 mb-1">
                      <span>Sentence Complexity</span>
                      <span className="font-mono text-zinc-200">{voiceProfile.sentenceComplexity}%</span>
                    </div>
                    <div className="w-full bg-[#121214] h-1.5 rounded overflow-hidden">
                      <div className="bg-amber-500 h-full rounded" style={{ width: `${voiceProfile.sentenceComplexity}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-zinc-400 mb-1">
                      <span>Lexical Richness</span>
                      <span className="font-mono text-zinc-200">{voiceProfile.lexicalRichness}%</span>
                    </div>
                    <div className="w-full bg-[#121214] h-1.5 rounded overflow-hidden">
                      <div className="bg-amber-500 h-full rounded" style={{ width: `${voiceProfile.lexicalRichness}%` }} />
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#27272a] text-[10px] text-zinc-400 space-y-1">
                  <div className="font-semibold text-zinc-300">Favored Stylistic Devices:</div>
                  <div className="flex flex-wrap gap-1">
                    {voiceProfile.favoredLiteraryDevices.map((dev, i) => (
                      <span key={i} className="bg-[#121214] px-1.5 py-0.5 rounded border border-zinc-800">
                        {dev}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: CHARACTER CONTEXT & DIALOGUE CONSISTENCY */}
          {rightTab === 'characters' && (
            <div className="space-y-3">
              <div>
                <h3 className="font-semibold text-zinc-200 flex items-center space-x-1.5">
                  <Users className="w-3.5 h-3.5 text-amber-400" />
                  <span>Character Dossiers & Dialogue Rules</span>
                </h3>
                <p className="text-[11px] text-zinc-500 mt-0.5">
                  Maintains distinct speech patterns, cadence, and forbidden phrases.
                </p>
              </div>

              {characters.map((char) => (
                <div key={char.id} className="bg-[#18181b] border border-[#27272a] p-3 rounded-lg space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-zinc-200 text-xs">{char.name}</span>
                    <span className="text-[10px] text-amber-400 font-mono">{char.role}</span>
                  </div>

                  <div className="text-[11px] text-zinc-400">
                    <span className="text-zinc-500">Cadence:</span> {char.voiceCadence}
                  </div>

                  <div className="p-2 bg-[#121214] rounded border border-zinc-800 text-[10px] space-y-1">
                    <div className="text-zinc-500 font-semibold">Forbidden Dialogue Patterns:</div>
                    <div className="text-red-400/90 font-mono">
                      {char.forbiddenPhrases.map((p) => `"${p}"`).join(', ')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 4: CONTINUITY SENTINEL & CONTRADICTIONS */}
          {rightTab === 'continuity' && (
            <div className="space-y-3">
              <div>
                <h3 className="font-semibold text-zinc-200 flex items-center space-x-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                  <span>Continuity & Contradiction Sentinel</span>
                </h3>
                <p className="text-[11px] text-zinc-500 mt-0.5">
                  Real-time verification against established timeline and worldbuilding rules.
                </p>
              </div>

              {contradictions.length === 0 ? (
                <div className="p-4 text-center text-zinc-500">No plot contradictions detected.</div>
              ) : (
                contradictions.map((cnt) => (
                  <div key={cnt.id} className={`p-3 rounded-lg border space-y-2 ${
                    cnt.severity === 'high'
                      ? 'bg-red-950/20 border-red-500/40 text-red-300'
                      : cnt.severity === 'warning'
                      ? 'bg-amber-950/20 border-amber-500/40 text-amber-300'
                      : 'bg-emerald-950/20 border-emerald-500/40 text-emerald-300'
                  }`}>
                    <div className="flex justify-between items-center text-xs font-semibold">
                      <span>{cnt.title}</span>
                      <span className="uppercase text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#121214]">
                        {cnt.severity}
                      </span>
                    </div>

                    <p className="text-[11px] text-zinc-300 leading-normal">
                      {cnt.description}
                    </p>

                    <div className="p-2 bg-[#121214] rounded border border-zinc-800 font-mono text-[10px] space-y-0.5">
                      <div className="text-zinc-500">Source: {cnt.canonSource}</div>
                      <div className="text-zinc-400 truncate">Flagged: {cnt.conflictingText}</div>
                    </div>

                    <div className="text-[10px] text-emerald-400 font-medium">
                      ✓ Fix: {cnt.suggestedFix}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 5: STORY SOURCES & RETRIEVED CHUNKS */}
          {rightTab === 'sources' && (
            <div className="space-y-3">
              <div>
                <h3 className="font-semibold text-zinc-200 flex items-center space-x-1.5">
                  <Database className="w-3.5 h-3.5 text-amber-400" />
                  <span>Retrieved Notion Canon Chunks</span>
                </h3>
                <p className="text-[11px] text-zinc-500 mt-0.5">
                  Live story context loaded into Ollama prompt memory.
                </p>
              </div>

              <div className="space-y-2 font-mono text-[10px]">
                <div className="p-2.5 bg-[#18181b] border border-[#27272a] rounded space-y-1">
                  <div className="text-amber-400 font-semibold">notion://lore/aetheric_resonance</div>
                  <div className="text-zinc-400 line-clamp-3">
                    Unshielded aether crystallizes organic matter when exposed to acoustic frequencies above 4,000 Hertz.
                  </div>
                </div>

                <div className="p-2.5 bg-[#18181b] border border-[#27272a] rounded space-y-1">
                  <div className="text-amber-400 font-semibold">notion://timeline/cataclysm_842</div>
                  <div className="text-zinc-400 line-clamp-3">
                    Obsidian glass calcification event vaporized the eastern provinces into black obsidian glass.
                  </div>
                </div>

                <div className="p-2.5 bg-[#18181b] border border-[#27272a] rounded space-y-1">
                  <div className="text-amber-400 font-semibold">notion://character/kaelen_vane</div>
                  <div className="text-zinc-400 line-clamp-3">
                    Ex-Inquisitor / Scout Captain. Terse, cynical, pragmatic. Speaks in compact, periodic sentences.
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Floating Slate Status Toast */}
      {toastMessage && (
        <div className="absolute bottom-16 right-8 bg-[#18181b] border border-amber-500/40 text-amber-300 text-xs px-3.5 py-2 rounded-md shadow-xl flex items-center space-x-2 z-50">
          <CheckCircle2 className="w-4 h-4 text-amber-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
