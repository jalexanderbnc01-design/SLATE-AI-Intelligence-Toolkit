import { NotionStoryItem, StoryCharacter, WritingVoiceProfile, ContinuityContradiction, StoryRevision } from '../types';

export const StoryItemSchema = {
  type: 'object',
  required: ['id', 'title', 'type', 'canonStatus', 'content'],
  properties: {
    id: { type: 'string' },
    title: { type: 'string' },
    type: { type: 'string', enum: ['chapter', 'character', 'location', 'timeline', 'worldbuilding'] },
    act: { type: 'string' },
    canonStatus: { type: 'string', enum: ['established_canon', 'in_development', 'ai_proposal'] },
    content: { type: 'string' },
    suggestedContent: { type: 'string' },
    wordCount: { type: 'number' },
    notionPageId: { type: 'string' },
  }
};

export const CharacterSchema = {
  type: 'object',
  required: ['id', 'name', 'role', 'voiceCadence', 'speechPatterns'],
  properties: {
    id: { type: 'string' },
    name: { type: 'string' },
    alias: { type: 'string' },
    role: { type: 'string' },
    voiceCadence: { type: 'string' },
    speechPatterns: { type: 'array', items: { type: 'string' } },
    coreMotivations: { type: 'string' },
    forbiddenPhrases: { type: 'array', items: { type: 'string' } },
    relationships: { type: 'string' },
    canonStatus: { type: 'string' }
  }
};

export const ContinuityContradictionSchema = {
  type: 'object',
  required: ['id', 'title', 'severity', 'description', 'canonSource'],
  properties: {
    id: { type: 'string' },
    sceneId: { type: 'string' },
    title: { type: 'string' },
    severity: { type: 'string', enum: ['high', 'warning', 'info'] },
    description: { type: 'string' },
    canonSource: { type: 'string' },
    conflictingText: { type: 'string' },
    suggestedFix: { type: 'string' }
  }
};

export const SlateNotesBridgePayloadSchema = {
  type: 'object',
  required: ['documentId', 'notionPageId', 'authorRevision', 'userApproved'],
  properties: {
    documentId: { type: 'string' },
    notionPageId: { type: 'string' },
    authorRevision: { type: 'string' },
    userApproved: { type: 'boolean' },
    timestamp: { type: 'string' },
    commitHash: { type: 'string' }
  }
};
