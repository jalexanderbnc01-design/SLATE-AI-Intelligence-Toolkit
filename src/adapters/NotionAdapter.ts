import {
  NotionStoryItem,
  StoryCharacter,
  WritingVoiceProfile,
  ContinuityContradiction,
  StoryRevision,
  NotionConnectionConfig,
} from '../types';
import { SlateAdapter } from './SlateAdapter';

// ==========================================
// CANONICAL NOTION STORY DATASET
// "Chronicles of Veridia: The Iron Citadel"
// ==========================================

const INITIAL_STORY_ITEMS: NotionStoryItem[] = [
  {
    id: 'ch-1',
    title: 'Chapter 1: The Rust Plains',
    type: 'chapter',
    act: 'Act I: The Shattered Horizon',
    canonStatus: 'established_canon',
    wordCount: 1420,
    lastEdited: 'Today at 14:20',
    notionPageId: 'notion_page_7f8a9b1c',
    properties: {
      povCharacter: 'Kaelen Vane',
      timelineOrder: 1,
      locationRef: 'loc-1',
      tags: ['Opening Scene', 'Atmospheric', 'Exposition'],
    },
    content: `The wind across the Rust Plains tasted of oxidized copper and dead embers.

Kaelen pulled his wool-lined cowl tight against the grit, watching the silhouette of the Iron Citadel pierce the bruised horizon like a shattered rib. Three days out from the Redoubt, and his canteen was already down to brackish dregs.

Behind him, Lyra adjusted the heavy brass astrolabe slung across her shoulder. Her breath came in short, measured plumes in the freezing dusk.

"If the resonance coils in the outer ring have failed," she said, her voice cutting through the whistling gale, "the aetheric pressure will have calcified everything within five leagues. We'll be walking into a tomb of solid glass."

Kaelen didn't turn. He ran his thumb over the hilt of his short sword, feeling the worn grooves in the bone grip. "A tomb keeps secrets better than a garrison. Keep moving. We lose the light in twenty minutes, and whatever scavenges the foundry line doesn't wait for midnight."`,
    suggestedContent: `The wind across the Rust Plains tasted of oxidized copper and dead embers, thick enough to coat the teeth.

Kaelen pulled his wool-lined cowl tight against the grit, eyes narrowed on the Iron Citadel as it pierced the bruised twilight—a colossal rib cage jutting from scorched earth. Three days out from the Redoubt, and his canteen was down to brackish dregs that tasted faintly of zinc.

Behind him, Lyra adjusted the brass astrolabe slung across her shoulder, its counterweights clinking in rhythm with her boots. Her breath came in short, measured plumes in the biting dusk.

"If the resonance coils in the outer ring have collapsed," she said, her tone level despite the biting frost, "the aetheric pressure will have calcified every living cell within five leagues. We won't find survivors, Kaelen. Only a cemetery of black glass."

Kaelen didn't glance back. His thumb found the familiar notches along the bone hilt of his blade—a habit forged in ten years of border patrol. "Glass doesn't raise the alarm. Keep moving. When the twin moons dip below the scrap ridge, whatever stalks the foundry line won't wait for darkness to settle."`,
  },
  {
    id: 'ch-2',
    title: 'Chapter 2: Echoes of the Foundry',
    type: 'chapter',
    act: 'Act I: The Shattered Horizon',
    canonStatus: 'established_canon',
    wordCount: 1890,
    lastEdited: 'Yesterday',
    notionPageId: 'notion_page_8a9b0c2d',
    properties: {
      povCharacter: 'Lyra Solari',
      timelineOrder: 2,
      locationRef: 'loc-1',
      tags: ['Investigation', 'Magic System'],
    },
    content: `The great intake arches of the Sunken Foundry groaned beneath centuries of tectonic sediment. Inside, condensation dripped from corroded copper catwalks with the deliberate tempo of a water clock.

Lyra unlatched her resonance tuning fork, striking it lightly against the iron balustrade. The vibration struck the damp air—a clear, sustained B-flat that shimmered with faint cerulean luminescence.

"Resonance is stable," she whispered, recording the displacement in her field journal with charcoal. "The lattice shielding held, even through the Cataclysm. The glass treaty protocols were respected here."

Kaelen crouched beside an overturned ore cart, examining dark smears along the rusted wheel hubs. "Shielding held against the aether," he muttered, pointing two fingers toward the gloom ahead. "Not against whatever broke through that blast door from the outside."`,
  },
  {
    id: 'ch-3',
    title: 'Chapter 3: An Unbroken Vow',
    type: 'chapter',
    act: 'Act I: The Shattered Horizon',
    canonStatus: 'in_development',
    wordCount: 940,
    lastEdited: '3 days ago',
    notionPageId: 'notion_page_9b0c1d3e',
    properties: {
      povCharacter: 'Kaelen Vane',
      timelineOrder: 3,
      locationRef: 'loc-2',
      tags: ['Confrontation', 'Plot Pivot'],
    },
    content: `High Constable Varek Kane stood atop the iron parapet, his silver-braided mantle untouched by the rising squall. He watched their approach without surprise.

"Ten years wandering the ash perimeter, Kaelen," Kane said, his voice as dry as salt flats. "And you return to the Citadel carrying an unauthorized astrologer and a broken seal."

Kaelen did not bow. "The seal broke when the Regent abandoned the third tier to the plague. I am here for the archived treaties, Kane. Stand aside, or test whether your garrison still remembers how to shoot a former captain."`,
  },
  // Character Dossiers
  {
    id: 'char-1',
    title: 'Character: Kaelen Vane',
    type: 'character',
    canonStatus: 'established_canon',
    wordCount: 420,
    lastEdited: '4 days ago',
    notionPageId: 'notion_page_char_kaelen',
    content: `**Role:** Disillusioned Ex-Inquisitor / Scout Captain.
**Voice Cadence:** Terse, cynical, pragmatic. Speaks in compact, periodic sentences with heavy pauses.
**Speech Patterns:** Never uses hyperbolic exclamations or emotional appeals. Frequently uses sensory military metaphors (ballistics, perimeter, vantage, ammunition).
**Core Motivation:** Uncovering the truth behind the Regent's secret evacuation before the Citadel collapses.
**Forbidden Phrasing:** Cannot say "I believe" or "Perhaps by chance" — he deals solely in verifiable observation.`,
  },
  {
    id: 'char-2',
    title: 'Character: Lyra Solari',
    type: 'character',
    canonStatus: 'established_canon',
    wordCount: 380,
    lastEdited: '5 days ago',
    notionPageId: 'notion_page_char_lyra',
    content: `**Role:** Senior Aether Astrologer from the Northern Academy.
**Voice Cadence:** Elevated, observant, analytical, rhythmic. Uses precise scientific and harmonic terminology.
**Speech Patterns:** Frames human behavior through natural laws (pressure, harmonics, thermal cycles). Polite even under mortal duress.
**Core Motivation:** Preserving the ancient Glass Treaty logs before the resonance cascade annihilates them.`,
  },
  {
    id: 'char-3',
    title: 'Character: High Constable Varek Kane',
    type: 'character',
    canonStatus: 'established_canon',
    wordCount: 310,
    lastEdited: '1 week ago',
    notionPageId: 'notion_page_char_kane',
    content: `**Role:** Commander of the Citadel Iron Guard.
**Voice Cadence:** Dogmatic, rigid, militaristic. Delivers orders rather than conversation.
**Speech Patterns:** Quotes Citadel Codex articles; refers to individuals by former rank and badge numbers.
**Core Motivation:** Maintaining the appearance of order at all costs, even if half the city has already perished.`,
  },
  // Location Dossiers
  {
    id: 'loc-1',
    title: 'Location: The Sunken Foundry',
    type: 'location',
    canonStatus: 'established_canon',
    wordCount: 290,
    lastEdited: '1 week ago',
    notionPageId: 'notion_page_loc_foundry',
    content: `Subterranean manufacturing facility built during the First Expansion. Driven by subterranean geothermal steam and aether resonance lines. Features three concentric blast rings protected by solid silver lattice dampeners. Abandoned in Year 882 after the Core Spill.`,
  },
  {
    id: 'loc-2',
    title: 'Location: The Iron Citadel',
    type: 'location',
    canonStatus: 'established_canon',
    wordCount: 340,
    lastEdited: '2 weeks ago',
    notionPageId: 'notion_page_loc_citadel',
    content: `Capital fortress of the Veridian March. Built on high granite crags surrounded by iron plating and hydraulic gates. Divided into three tiers: The Spires (Ruling Council), The Middle Ring (Garrisons & Foundries), and The Under-Sump (Refugees & miners).`,
  },
  // Timelines & Worldbuilding
  {
    id: 'time-1',
    title: 'Timeline: Chronology of the Aetheric Fall',
    type: 'timeline',
    canonStatus: 'established_canon',
    wordCount: 410,
    lastEdited: '2 weeks ago',
    notionPageId: 'notion_page_time_fall',
    content: `**Year 842:** The Cataclysm of Aethelgard. Uncontrolled resonance collapse vaporizes the eastern provinces into black obsidian glass.
**Year 870:** Signing of the Glass Treaty. Limits unrefined aether extraction to 500 lumens per seasonal cycle.
**Year 882:** The Sunken Foundry core accident. The lower sector is quarantined with lead-silver bulkheads.
**Year 894 (Present):** Kaelen and Lyra penetrate the quarantine perimeter seeking the intact treaty tablets.`,
  },
  {
    id: 'lore-1',
    title: 'Worldbuilding: The Law of Aetheric Resonance',
    type: 'worldbuilding',
    canonStatus: 'established_canon',
    wordCount: 390,
    lastEdited: '3 weeks ago',
    notionPageId: 'notion_page_lore_resonance',
    content: `**Core Physical Rule:** Unshielded aether crystallizes organic matter when exposed to acoustic frequencies above 4,000 Hertz. Living tissue exposed to raw resonance transforms into brittle black obsidian glass ("The Vitrification"). Silver lattices act as harmonic dampers. No character can channel raw aether without silver-mesh gloves.`,
  },
];

const INITIAL_CHARACTERS: StoryCharacter[] = [
  {
    id: 'char-1',
    name: 'Kaelen Vane',
    alias: 'The Ghost of the Third Tier',
    role: 'Ex-Inquisitor / Scout',
    voiceCadence: 'Terse, cynical, periodic sentences with heavy pauses.',
    speechPatterns: ['Short declarative statements', 'Military tactical terminology', 'Never uses hyperbole'],
    coreMotivations: 'Uncover the Regent’s secret evacuation before the Citadel falls.',
    forbiddenPhrases: ['I feel in my heart', 'By pure luck', 'Please forgive me'],
    relationships: 'Distrusts Constable Kane; wary but protective of Lyra Solari.',
    canonStatus: 'established_canon',
  },
  {
    id: 'char-2',
    name: 'Lyra Solari',
    alias: 'The Astrologer',
    role: 'Aether Resonance Scholar',
    voiceCadence: 'Elevated, rhythmic, analytical, precise.',
    speechPatterns: ['Metaphors drawn from acoustics and astronomy', 'Polite and calm under duress'],
    coreMotivations: 'Preserve the Glass Treaty logs before total vitrification.',
    forbiddenPhrases: ['I guess so', 'Whatever happens, happens', 'Let’s fight them all'],
    relationships: 'Relies on Kaelen’s blades for survival; views Kane as a dangerous dogmatist.',
    canonStatus: 'established_canon',
  },
  {
    id: 'char-3',
    name: 'High Constable Varek Kane',
    alias: 'The Iron Hand',
    role: 'Citadel Garrison Commander',
    voiceCadence: 'Authoritative, sharp staccato commands, rigid syntax.',
    speechPatterns: ['Cites Citadel Codex articles', 'Uses military ranks instead of names'],
    coreMotivations: 'Maintain perimeter discipline and enforce curfew at all costs.',
    forbiddenPhrases: ['I might be wrong', 'Take your time', 'Let us compromise'],
    relationships: 'Former commanding officer to Kaelen; considers Kaelen a deserter.',
    canonStatus: 'established_canon',
  },
];

const INITIAL_VOICE_PROFILE: WritingVoiceProfile = {
  id: 'vp-jaime',
  profileName: 'Jaime Hernandez — Gritty Speculative Noir',
  formality: 84,
  cadence: 'Measured, sensory-dense, periodic sentences with tight punctuation',
  sentenceComplexity: 86,
  lexicalRichness: 92,
  dialogueRatio: 38,
  favoredLiteraryDevices: ['Tactile sensory metaphors', 'Understated character reactions', 'Atmospheric weather mirroring psychological tension', 'Unforgiving environmental stakes'],
  toneDescriptors: ['Cinematic', 'Pragmatic', 'Noir Realism', 'Subtle Melancholy'],
  consistencyScore: 97.4,
  sampleCount: 14,
};

const INITIAL_CONTRADICTIONS: ContinuityContradiction[] = [
  {
    id: 'cnt-1',
    sceneId: 'ch-1',
    title: 'Aetheric Vitrification Rule Check',
    severity: 'info',
    description: 'Lyra references solid glass calcification. This is 100% compliant with Worldbuilding Rule #1 (The Law of Aetheric Resonance).',
    canonSource: 'Worldbuilding: The Law of Aetheric Resonance',
    conflictingText: '"a tomb of solid glass"',
    suggestedFix: 'Canon verified: Aether exposure causes organic obsidian vitrification.',
  },
  {
    id: 'cnt-2',
    sceneId: 'ch-2',
    title: 'Cataclysm Date Consistency',
    severity: 'warning',
    description: 'Chapter 2 references the Sunken Foundry shielding holding through the Cataclysm (Year 842), but the foundry lower sector was quarantined in Year 882.',
    canonSource: 'Timeline: Chronology of the Aetheric Fall',
    conflictingText: '"held, even through the Cataclysm"',
    suggestedFix: 'Clarify that the core shielding survived the 842 Cataclysm, while the 882 incident was localized.',
  },
];

export class NotionAdapter {
  private static items: NotionStoryItem[] = [...INITIAL_STORY_ITEMS];
  private static characters: StoryCharacter[] = [...INITIAL_CHARACTERS];
  private static voiceProfile: WritingVoiceProfile = { ...INITIAL_VOICE_PROFILE };
  private static contradictions: ContinuityContradiction[] = [...INITIAL_CONTRADICTIONS];
  private static revisions: Record<string, StoryRevision[]> = {
    'ch-1': [
      {
        id: 'rev-1',
        documentId: 'ch-1',
        timestamp: 'Yesterday at 18:30',
        author: 'user',
        label: 'Canon Draft 1.0 (Committed to Notion)',
        content: INITIAL_STORY_ITEMS[0].content,
        approved: true,
      },
    ],
  };

  private static config: NotionConnectionConfig = {
    status: 'connected',
    workspaceName: 'Jaime Hernandez • Personal Stories',
    databaseTitle: 'Chronicles of Veridia (Canon Database)',
    pageCount: INITIAL_STORY_ITEMS.length,
    lastSynced: 'Just now',
    apiKeyConfigured: true,
    activeStoryId: 'veridia-core',
  };

  public static getConnectionConfig(): NotionConnectionConfig {
    return { ...this.config };
  }

  public static getStoryTree(): NotionStoryItem[] {
    return [...this.items];
  }

  public static getItem(id: string): NotionStoryItem | undefined {
    return this.items.find(i => i.id === id);
  }

  public static updateDraftContent(id: string, newContent: string): void {
    const item = this.items.find(i => i.id === id);
    if (item) {
      item.content = newContent;
      item.wordCount = newContent.trim().split(/\s+/).filter(Boolean).length;
      item.lastEdited = 'Just now (Unsaved Draft)';
    }
  }

  public static updateSuggestedContent(id: string, suggestion: string): void {
    const item = this.items.find(i => i.id === id);
    if (item) {
      item.suggestedContent = suggestion;
    }
  }

  /**
   * Creative Authority Gate:
   * Require explicit approval before updating any Notion content!
   */
  public static async approveAndCommitToNotion(id: string, contentToCommit: string): Promise<boolean> {
    const item = this.items.find(i => i.id === id);
    if (!item) return false;

    // Trigger explicit security confirmation
    const authorized = window.confirm(
      `[Slate Creative Authority] Commit revision for "${item.title}" to Notion?\n\nThis will update page ID: ${item.notionPageId} and create a permanent version snapshot.`
    );

    if (!authorized) {
      SlateAdapter.events.emit({
        id: 'evt_' + Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toLocaleTimeString(),
        type: 'warning',
        module: 'story-intelligence',
        title: 'Notion Commit Canceled',
        detail: `User declined authorization to overwrite Notion page ${item.notionPageId}`,
        status: 'completed',
      });
      return false;
    }

    // Save previous revision to history
    const revId = 'rev-' + Math.random().toString(36).substr(2, 8);
    const newRev: StoryRevision = {
      id: revId,
      documentId: id,
      timestamp: new Date().toLocaleTimeString(),
      author: 'user',
      label: `Revision v${(this.revisions[id]?.length || 1) + 1}.0 (Notion Sync)`,
      content: contentToCommit,
      approved: true,
    };

    if (!this.revisions[id]) this.revisions[id] = [];
    this.revisions[id].unshift(newRev);

    // Apply commit
    item.content = contentToCommit;
    item.suggestedContent = undefined; // clear suggestion
    item.wordCount = contentToCommit.trim().split(/\s+/).filter(Boolean).length;
    item.lastEdited = `Committed to Notion at ${new Date().toLocaleTimeString()}`;
    item.canonStatus = 'established_canon';

    SlateAdapter.events.emit({
      id: 'evt_' + Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString(),
      type: 'success',
      module: 'story-intelligence',
      title: 'Notion Page Updated',
      detail: `Successfully committed ${item.wordCount} words to Notion page [${item.notionPageId}]`,
      status: 'completed',
      meta: {
        pageId: item.notionPageId,
        revisionId: revId,
        canonStatus: item.canonStatus,
      },
    });

    return true;
  }

  public static getRevisions(documentId: string): StoryRevision[] {
    return this.revisions[documentId] || [];
  }

  public static getCharacters(): StoryCharacter[] {
    return [...this.characters];
  }

  public static getWritingVoiceProfile(): WritingVoiceProfile {
    return { ...this.voiceProfile };
  }

  public static updateVoiceProfile(newProfile: Partial<WritingVoiceProfile>): void {
    this.voiceProfile = { ...this.voiceProfile, ...newProfile };
  }

  public static getContradictions(sceneId?: string): ContinuityContradiction[] {
    if (!sceneId) return [...this.contradictions];
    return this.contradictions.filter(c => c.sceneId === sceneId);
  }

  public static addContradiction(item: ContinuityContradiction): void {
    this.contradictions.unshift(item);
  }

  public static syncNotion(): void {
    this.config.lastSynced = new Date().toLocaleTimeString();
    SlateAdapter.events.emit({
      id: 'evt_' + Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString(),
      type: 'info',
      module: 'story-intelligence',
      title: 'Notion Story Sync',
      detail: `Synchronized ${this.items.length} canonical documents from workspace "${this.config.workspaceName}"`,
      status: 'completed',
    });
  }
}
