export type ModuleId = 
  | 'story-intelligence'
  | 'writing-intelligence'
  | 'prototype-studio'
  | 'explanation-studio'
  | 'evaluation-workbench'
  | 'execution-inspector'
  | 'presentation-studio';

export interface ModuleDefinition {
  id: ModuleId;
  name: string;
  handshakeId: string;
  description: string;
  iconName: string;
  badge?: string;
}

export interface SlateProject {
  id: string;
  name: string;
  activeModule: ModuleId;
  updatedAt: string;
  data: Record<string, any>;
}

export interface ExecutionEvent {
  id: string;
  timestamp: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'tool_call' | 'approval';
  module: ModuleId;
  title: string;
  detail: string;
  durationMs?: number;
  tokens?: number;
  status: 'completed' | 'pending' | 'failed';
  meta?: Record<string, any>;
}

export type OllamaConnectionMode = 'slate_backend' | 'direct_local' | 'demo';
export type OllamaConnectionStatus = 'connected' | 'connecting' | 'disconnected';
export type RequestOrigin = 'browser' | 'backend' | 'demo';

export interface OllamaModelInfo {
  name: string;
  modified_at?: string;
  size?: number;
  digest?: string;
  family?: string;
  parameter_size?: string;
  quantization_level?: string;
}

export interface OllamaChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface OllamaToolFunction {
  name: string;
  description: string;
  parameters: {
    type: 'object';
    properties: Record<string, any>;
    required?: string[];
  };
}

export interface OllamaTool {
  type: 'function';
  function: OllamaToolFunction;
}

export interface OllamaToolCall {
  function: {
    name: string;
    arguments: Record<string, any>;
  };
}

export interface ConnectionDiagnostics {
  endpoint: string;
  mode: OllamaConnectionMode;
  requestOrigin: RequestOrigin;
  status: OllamaConnectionStatus;
  latencyMs?: number;
  lastSuccessfulConnection?: string;
  discoveredCount: number;
  errorMessage?: string;
  errorDetails?: string;
}

export interface AIProviderConfig {
  provider: 'ollama' | 'custom';
  mode: OllamaConnectionMode;
  endpoint: string;
  model: string;
  temperature: number;
  maxTokens: number;
  systemInstruction: string;
  streaming: boolean;
  structuredOutput: boolean;
  connectionStatus: OllamaConnectionStatus;
  discoveredModels: string[];
  diagnostics: ConnectionDiagnostics;
}

export interface GenerateResult {
  result: string;
  model: string;
  durationMs?: number;
  evalCount?: number;
  evalDuration?: number;
  tokensPerSec?: number;
  toolCalls?: OllamaToolCall[];
  error?: string;
  requestOrigin?: RequestOrigin;
  modeUsed?: OllamaConnectionMode;
}

// ==========================================
// STORY INTELLIGENCE (HANDSHAKE CHALLENGE #05)
// ==========================================

export type StoryItemType = 'chapter' | 'character' | 'location' | 'timeline' | 'worldbuilding';
export type CanonStatus = 'established_canon' | 'in_development' | 'ai_proposal';

export interface NotionStoryItem {
  id: string;
  title: string;
  type: StoryItemType;
  parentId?: string;
  act?: string;
  canonStatus: CanonStatus;
  content: string;
  suggestedContent?: string;
  wordCount: number;
  lastEdited: string;
  notionPageId: string;
  properties?: {
    povCharacter?: string;
    timelineOrder?: number;
    locationRef?: string;
    tags?: string[];
  };
}

export interface StoryCharacter {
  id: string;
  name: string;
  alias?: string;
  role: string;
  voiceCadence: string;
  speechPatterns: string[];
  coreMotivations: string;
  forbiddenPhrases: string[];
  relationships: string;
  canonStatus: CanonStatus;
}

export interface WritingVoiceProfile {
  id: string;
  profileName: string;
  formality: number;
  cadence: string;
  sentenceComplexity: number;
  lexicalRichness: number;
  dialogueRatio: number;
  favoredLiteraryDevices: string[];
  toneDescriptors: string[];
  consistencyScore: number;
  sampleCount: number;
}

export interface ContinuityContradiction {
  id: string;
  sceneId: string;
  title: string;
  severity: 'high' | 'warning' | 'info';
  description: string;
  canonSource: string;
  conflictingText: string;
  suggestedFix: string;
}

export interface StoryRevision {
  id: string;
  documentId: string;
  timestamp: string;
  author: 'user' | 'ollama';
  label: string;
  content: string;
  approved: boolean;
}

export interface NotionConnectionConfig {
  status: 'connected' | 'demo' | 'connecting';
  workspaceName: string;
  databaseTitle: string;
  pageCount: number;
  lastSynced: string;
  apiKeyConfigured: boolean;
  activeStoryId: string;
}
