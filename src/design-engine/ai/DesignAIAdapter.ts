import {
  DesignAnalysisIssue,
  DesignNode,
  DesignTokens,
  SlideDocument,
} from '../types';
import { AIProviderAdapter } from '../../adapters/AIProviderAdapter';
import { SlateAdapter } from '../../adapters/SlateAdapter';
import { createUid, ComponentRegistry } from '../registry/ComponentRegistry';
import { createSlideFromMaster } from '../model/DocumentModel';

export interface DesignAIProvider {
  getStatus(): {
    mode: string;
    endpoint: string;
    model: string;
    connected: boolean;
    isDemo: boolean;
  };
  generateLayout(prompt: string): Promise<{ node: DesignNode; usedDemo: boolean; summary: string }>;
  generateComponent(prompt: string): Promise<{ node: DesignNode; usedDemo: boolean; summary: string }>;
  generateTokens(prompt: string, current: DesignTokens): Promise<{ tokens: DesignTokens; usedDemo: boolean; summary: string }>;
  generatePresentation(topic: string, slideCount?: number): Promise<{ slides: SlideDocument[]; usedDemo: boolean; summary: string }>;
  analyzeDesign(root: DesignNode, tokens: DesignTokens): Promise<{ issues: DesignAnalysisIssue[]; summary: string }>;
}

function tryExtractJson(raw: string): any | null {
  try {
    return JSON.parse(raw);
  } catch {
    const match = raw.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]);
    } catch {
      return null;
    }
  }
}

function normalizeAiNode(raw: any): DesignNode {
  const type = raw?.type && ['container', 'flex', 'grid', 'navbar', 'sidebar', 'card', 'heading', 'text', 'button', 'input', 'form', 'image', 'svg', 'chart', 'table', 'badge'].includes(raw.type)
    ? raw.type
    : 'container';

  return {
    id: createUid(type),
    name: raw?.name || `${type.toUpperCase()} Node`,
    type,
    visible: true,
    locked: false,
    style: {
      display: raw?.style?.display || (Array.isArray(raw?.children) && raw.children.length > 0 ? 'flex' : undefined),
      flexDirection: raw?.style?.flexDirection || 'column',
      gap: raw?.style?.gap || '12px',
      padding: raw?.style?.padding || (type === 'container' || type === 'card' ? '16px' : undefined),
      backgroundColor: raw?.style?.backgroundColor,
      color: raw?.style?.color,
      fontSize: raw?.style?.fontSize,
      fontWeight: raw?.style?.fontWeight,
      borderWidth: raw?.style?.borderWidth,
      borderColor: raw?.style?.borderColor,
      borderStyle: raw?.style?.borderStyle,
      borderRadius: raw?.style?.borderRadius,
      gridTemplateColumns: raw?.style?.gridTemplateColumns,
    },
    props: {
      tagName: raw?.props?.tagName,
      text: raw?.props?.text,
      placeholder: raw?.props?.placeholder,
      variant: raw?.props?.variant,
      chartTitle: raw?.props?.chartTitle,
      chartType: raw?.props?.chartType,
      chartData: raw?.props?.chartData,
      tableColumns: raw?.props?.tableColumns,
      tableRows: raw?.props?.tableRows,
    },
    children: Array.isArray(raw?.children) ? raw.children.map(normalizeAiNode) : [],
  };
}

export class OllamaDesignAIAdapter implements DesignAIProvider {
  public getStatus() {
    const cfg = AIProviderAdapter.getConfig();
    return {
      mode: cfg.mode,
      endpoint: cfg.endpoint,
      model: cfg.model,
      connected: cfg.connectionStatus === 'connected',
      isDemo: cfg.mode === 'demo' || cfg.connectionStatus !== 'connected',
    };
  }

  public async generateLayout(prompt: string): Promise<{ node: DesignNode; usedDemo: boolean; summary: string }> {
    const cfg = AIProviderAdapter.getConfig();
    const sys = `You are Slate HTML Design Engine AI. Output ONLY valid JSON representing a DesignNode tree:
{ "name": string, "type": "container"|"flex"|"grid"|"navbar"|"card"|"heading"|"text"|"button"|"form"|"input"|"chart"|"table", "style": {...}, "props": { "text"?: string, "variant"?: "primary"|"secondary", "chartTitle"?: string, "chartData"?: [{"label":string,"value":number}], "tableColumns"?: string[], "tableRows"?: string[][] }, "children": [...] }.
Use dark graphite (#121214 canvas, #18181b surface, #27272a border, #f59e0b amber accent).`;

    const res = await SlateAdapter.ai.generate(
      `Create an editable HTML Design Engine layout tree for: "${prompt}". Return raw JSON only.`,
      'prototype-studio',
      { system: sys, format: 'json', model: cfg.model }
    );

    const parsed = tryExtractJson(res.result || '');
    if (parsed && parsed.type && res.modeUsed !== 'demo') {
      return {
        node: normalizeAiNode(parsed),
        usedDemo: false,
        summary: `Generated editable layout AST via ${res.model}`,
      };
    }

    // Explicit demonstration synthesis preserving full editability
    const lower = prompt.toLowerCase();
    const chartNode = ComponentRegistry.createNode('chart');
    if (chartNode.props) {
      chartNode.props.chartTitle = lower.includes('revenue') ? 'Monthly Recurring Revenue ($k)' : 'System Performance Profile';
    }
    const tableNode = ComponentRegistry.createNode('table');
    const demoSection: DesignNode = {
      id: createUid('ai_layout'),
      name: 'AI Generated Workspace Section',
      type: 'container',
      visible: true,
      locked: false,
      style: {
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        padding: '20px',
        backgroundColor: '#18181b',
        borderWidth: '1px',
        borderColor: '#27272a',
        borderStyle: 'solid',
        borderRadius: '4px',
        width: '100%',
      },
      tokenBindings: {
        backgroundColor: 'colors.bg-surface',
        borderColor: 'colors.border-subtle',
      },
      props: { tagName: 'section' },
      children: [
        {
          id: createUid('ai_hdr'),
          name: 'Section Title',
          type: 'heading',
          visible: true,
          locked: false,
          style: { fontSize: '20px', fontWeight: '700', color: '#f4f4f5' },
          tokenBindings: { color: 'colors.text-primary' },
          props: { text: prompt.slice(0, 64) || 'AI-Synthesized Feature Workspace', tagName: 'h2' },
          children: [],
        },
        {
          id: createUid('ai_grid'),
          name: 'Generated Split Row',
          type: 'grid',
          visible: true,
          locked: false,
          style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', width: '100%' },
          props: { tagName: 'div' },
          children: [chartNode, tableNode],
        },
      ],
    };

    return {
      node: demoSection,
      usedDemo: res.modeUsed === 'demo' || !!res.error || !parsed,
      summary:
        res.modeUsed === 'demo'
          ? 'Demonstration Mode: synthesized editable container, chart, and table AST.'
          : 'Synthesized editable layout tree.',
    };
  }

  public async generateComponent(prompt: string): Promise<{ node: DesignNode; usedDemo: boolean; summary: string }> {
    const cfg = AIProviderAdapter.getConfig();
    const res = await SlateAdapter.ai.generate(
      `Generate a single reusable UI component as a DesignNode JSON object for: "${prompt}".`,
      'prototype-studio',
      { format: 'json', model: cfg.model }
    );
    const parsed = tryExtractJson(res.result || '');
    if (parsed && parsed.type && res.modeUsed !== 'demo') {
      return { node: normalizeAiNode(parsed), usedDemo: false, summary: `Component generated via ${res.model}` };
    }

    const comp: DesignNode = {
      id: createUid('ai_comp'),
      name: prompt.slice(0, 28) || 'AI Custom Component',
      type: 'card',
      visible: true,
      locked: false,
      style: {
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        padding: '16px',
        backgroundColor: '#18181b',
        borderWidth: '1px',
        borderColor: '#f59e0b',
        borderStyle: 'solid',
        borderRadius: '4px',
        width: '100%',
      },
      props: { tagName: 'div' },
      children: [
        {
          id: createUid('comp_h'),
          name: 'Component Title',
          type: 'heading',
          visible: true,
          locked: false,
          style: { fontSize: '15px', fontWeight: '600', color: '#f4f4f5' },
          props: { text: prompt.slice(0, 48) || 'Custom Control Module', tagName: 'h3' },
          children: [],
        },
        {
          id: createUid('comp_p'),
          name: 'Component Description',
          type: 'text',
          visible: true,
          locked: false,
          style: { fontSize: '12px', color: '#a1a1aa' },
          props: { text: 'Editable custom component registered into Slate Component Library.', tagName: 'p' },
          children: [],
        },
        {
          id: createUid('comp_b'),
          name: 'Component Action',
          type: 'button',
          visible: true,
          locked: false,
          style: { padding: '7px 14px', fontSize: '12px' },
          props: { text: 'Execute Action', tagName: 'button', variant: 'primary' },
          children: [],
        },
      ],
    };

    return {
      node: comp,
      usedDemo: true,
      summary: 'Demonstration Mode: generated editable component card.',
    };
  }

  public async generateTokens(
    prompt: string,
    current: DesignTokens
  ): Promise<{ tokens: DesignTokens; usedDemo: boolean; summary: string }> {
    const cfg = AIProviderAdapter.getConfig();
    const res = await SlateAdapter.ai.generate(
      `Return a JSON color token patch { "accent-amber": hex, "bg-canvas": hex, "bg-surface": hex, "text-primary": hex } for theme: "${prompt}".`,
      'prototype-studio',
      { format: 'json', model: cfg.model }
    );
    const parsed = tryExtractJson(res.result || '');
    const next: DesignTokens = JSON.parse(JSON.stringify(current));

    if (parsed && typeof parsed === 'object' && res.modeUsed !== 'demo') {
      Object.entries(parsed).forEach(([k, v]) => {
        if (typeof v === 'string' && next.colors[k]) {
          next.colors[k] = v;
        }
      });
      return { tokens: next, usedDemo: false, summary: `Updated design tokens via ${res.model}` };
    }

    const lower = prompt.toLowerCase();
    if (lower.includes('emerald') || lower.includes('green')) {
      next.colors['accent-amber'] = '#10b981';
    } else if (lower.includes('cyan') || lower.includes('cobalt') || lower.includes('blue')) {
      next.colors['accent-amber'] = '#38bdf8';
    } else if (lower.includes('light') || lower.includes('paper')) {
      next.colors['bg-canvas'] = '#f4f4f5';
      next.colors['bg-surface'] = '#ffffff';
      next.colors['border-subtle'] = '#d4d4d8';
      next.colors['text-primary'] = '#18181b';
      next.colors['text-secondary'] = '#52525b';
    } else {
      next.colors['accent-amber'] = '#f59e0b';
      next.colors['bg-canvas'] = '#121214';
      next.colors['bg-surface'] = '#18181b';
    }

    return {
      tokens: next,
      usedDemo: true,
      summary: 'Demonstration Mode: applied token palette calibration across linked components.',
    };
  }

  public async generatePresentation(
    topic: string,
    slideCount = 10
  ): Promise<{ slides: SlideDocument[]; usedDemo: boolean; summary: string }> {
    const cfg = AIProviderAdapter.getConfig();
    const res = await SlateAdapter.ai.generate(
      `Generate a ${slideCount}-slide presentation outline as a JSON array of objects: [{ "title": string, "subtitle": string, "bullets": string[3], "notes": string }] for topic: "${topic}".`,
      'presentation-studio',
      { format: 'json', model: cfg.model }
    );
    const parsed = tryExtractJson(res.result || '');
    if (Array.isArray(parsed) && parsed.length > 0 && res.modeUsed !== 'demo') {
      const slides = parsed.map((s: any, idx: number) =>
        createSlideFromMaster(
          idx + 1,
          s.title || `Slide ${idx + 1}`,
          s.subtitle || topic,
          Array.isArray(s.bullets) ? s.bullets : ['Key insight', 'Supporting evidence', 'Next step'],
          idx === 0 ? 'title-hero' : idx === parsed.length - 1 ? 'closing-cta' : idx % 3 === 0 ? 'metrics-chart' : 'two-column',
          s.notes || 'Speaker notes generated by Ollama.',
          idx % 3 === 0 ? ComponentRegistry.createNode('chart') : undefined
        )
      );
      return { slides, usedDemo: false, summary: `Generated ${slides.length} editable slides via ${res.model}` };
    }

    const sectionTitles = [
      `${topic}: Executive Overview`,
      'Core Challenge & Operational Friction',
      'Architectural Solution Blueprint',
      'Design Token & AST Synchronization',
      'Local Sovereign Execution Model',
      'Telemetry & Performance Benchmarks',
      'Live Interactive Prototype Workflow',
      'Security, Sandboxing & Governance',
      'Slate Ecosystem Integration Path',
      '90-Day Rollout & Next Milestones',
    ].slice(0, slideCount);

    const slides = sectionTitles.map((title, idx) =>
      createSlideFromMaster(
        idx + 1,
        title,
        `Prepared in Slate HTML Design Engine for "${topic}"`,
        [
          `Structured modular layer synchronized with DesignTokenManager`,
          `Editable typography, charts, and tables exported to HTML & .PPTX`,
          `Verified alignment with local execution constraints`,
        ],
        idx === 0 ? 'title-hero' : idx === 5 ? 'metrics-chart' : idx === sectionTitles.length - 1 ? 'closing-cta' : 'two-column',
        `Presenter notes for "${title}".`,
        idx === 5 ? ComponentRegistry.createNode('chart') : undefined
      )
    );

    return {
      slides,
      usedDemo: true,
      summary: `Demonstration Mode: built ${slides.length} editable slide documents.`,
    };
  }

  public async analyzeDesign(
    root: DesignNode,
    tokens: DesignTokens
  ): Promise<{ issues: DesignAnalysisIssue[]; summary: string }> {
    const issues: DesignAnalysisIssue[] = [];
    let totalNodes = 0;

    const inspect = (node: DesignNode, depth: number) => {
      totalNodes++;
      if (depth > 6) {
        issues.push({
          id: createUid('issue'),
          severity: 'warning',
          nodeId: node.id,
          category: 'layout',
          title: `Deep DOM nesting (${depth} levels)`,
          detail: `"${node.name}" is nested ${depth} levels deep, increasing layout complexity.`,
          fixHint: 'Flatten intermediate flex containers or extract into a reusable component.',
        });
      }
      if (node.type === 'image' && !node.props.alt) {
        issues.push({
          id: createUid('issue'),
          severity: 'error',
          nodeId: node.id,
          category: 'accessibility',
          title: 'Missing image alt description',
          detail: `"${node.name}" lacks descriptive alt text for screen readers.`,
          fixHint: 'Set the Alt attribute in the Properties Inspector.',
        });
      }
      if (node.style.backgroundColor && !node.tokenBindings?.backgroundColor) {
        issues.push({
          id: createUid('issue'),
          severity: 'info',
          nodeId: node.id,
          category: 'tokens',
          title: 'Unbound static background color',
          detail: `"${node.name}" uses hardcoded color ${node.style.backgroundColor} instead of a Design Token.`,
          fixHint: 'Bind backgroundColor to colors.bg-surface or colors.bg-canvas for theme cascade.',
        });
      }
      if (node.type === 'button' && (!node.props.text || node.props.text.trim().length === 0)) {
        issues.push({
          id: createUid('issue'),
          severity: 'error',
          nodeId: node.id,
          category: 'accessibility',
          title: 'Empty interactive button label',
          detail: `Button "${node.name}" has no accessible text label.`,
          fixHint: 'Add concise action text to the button.',
        });
      }
      node.children.forEach(c => inspect(c, depth + 1));
    };

    inspect(root, 0);

    const tokenCount =
      Object.keys(tokens.colors).length +
      Object.keys(tokens.typography).length +
      Object.keys(tokens.spacing).length;

    return {
      issues,
      summary: `Audited ${totalNodes} DOM nodes against ${tokenCount} design tokens: ${issues.length} findings.`,
    };
  }
}

export const DesignAIAdapter = new OllamaDesignAIAdapter();
