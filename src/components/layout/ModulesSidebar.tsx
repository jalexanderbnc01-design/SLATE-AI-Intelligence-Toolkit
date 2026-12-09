import React from 'react';
import { BookOpen, FileText, Code, BookOpenCheck, Sliders, Activity, Presentation, Layers } from 'lucide-react';
import { ModuleId, ModuleDefinition } from '../../types';

interface ModulesSidebarProps {
  activeModule: ModuleId;
  onSelectModule: (id: ModuleId) => void;
}

export const MODULES: ModuleDefinition[] = [
  {
    id: 'story-intelligence',
    name: 'Story Intelligence',
    handshakeId: '05',
    description: 'Notion story pages, chapter editor, canon vs AI diff, continuity',
    iconName: 'BookOpen',
    badge: 'Notion'
  },
  {
    id: 'prototype-studio',
    name: 'HTML Design Engine',
    handshakeId: '06',
    description: 'Visual canvas, AST, tokens, HTML/CSS/JS, components & exports',
    iconName: 'Code',
    badge: 'Engine'
  },
  {
    id: 'explanation-studio',
    name: 'Explanation Studio',
    handshakeId: '19',
    description: 'Research sources, audience levels, 60s explanation generator',
    iconName: 'BookOpenCheck'
  },
  {
    id: 'evaluation-workbench',
    name: 'AI Evaluation Workbench',
    handshakeId: '20',
    description: 'Prompt testing, test cases, metric benchmarking & reports',
    iconName: 'Sliders'
  },
  {
    id: 'execution-inspector',
    name: 'Execution Inspector',
    handshakeId: '25',
    description: 'Timeline, workflow graph, tool calls & approval checkpoints',
    iconName: 'Activity'
  },
  {
    id: 'presentation-studio',
    name: 'Ten-Slide Pitch Studio',
    handshakeId: '39',
    description: 'Shared design engine deck, slide masters, HTML & .pptx export',
    iconName: 'Presentation',
    badge: 'Engine'
  },
];

export const ModulesSidebar: React.FC<ModulesSidebarProps> = ({
  activeModule,
  onSelectModule,
}) => {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'BookOpen': return <BookOpen className="w-4 h-4" />;
      case 'FileText': return <FileText className="w-4 h-4" />;
      case 'Code': return <Code className="w-4 h-4" />;
      case 'BookOpenCheck': return <BookOpenCheck className="w-4 h-4" />;
      case 'Sliders': return <Sliders className="w-4 h-4" />;
      case 'Activity': return <Activity className="w-4 h-4" />;
      case 'Presentation': return <Presentation className="w-4 h-4" />;
      default: return <Layers className="w-4 h-4" />;
    }
  };

  return (
    <aside className="w-64 bg-[#141417] border-r border-[#27272a] flex flex-col select-none">
      <div className="p-3 border-b border-[#27272a] flex items-center justify-between">
        <span className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
          Handshake Modules
        </span>
        <span className="text-[10px] bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded font-mono">
          6 Active
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {MODULES.map((mod) => {
          const isActive = activeModule === mod.id || (mod.id === 'story-intelligence' && activeModule === 'writing-intelligence');
          return (
            <button
              key={mod.id}
              onClick={() => onSelectModule(mod.id)}
              className={`w-full text-left p-2.5 rounded-md transition-all flex items-start space-x-3 group relative cursor-pointer ${
                isActive
                  ? 'bg-amber-500/10 text-amber-300 border border-amber-500/30 shadow-sm'
                  : 'text-zinc-400 hover:bg-[#1f1f23] hover:text-zinc-200 border border-transparent'
              }`}
            >
              <div className={`mt-0.5 p-1 rounded ${isActive ? 'bg-amber-500/20 text-amber-400' : 'bg-zinc-800 text-zinc-400 group-hover:text-zinc-200'}`}>
                {getIcon(mod.iconName)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-medium truncate ${isActive ? 'text-amber-200 font-semibold' : 'text-zinc-200'}`}>
                    {mod.name}
                  </span>
                  <div className="flex items-center space-x-1">
                    {mod.badge && (
                      <span className="text-[9px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-1 rounded">
                        {mod.badge}
                      </span>
                    )}
                    <span className="text-[10px] font-mono text-zinc-500 ml-1">
                      #{mod.handshakeId}
                    </span>
                  </div>
                </div>
                <p className="text-[11px] text-zinc-500 truncate mt-0.5 group-hover:text-zinc-400">
                  {mod.description}
                </p>
              </div>
              {isActive && (
                <div className="absolute left-0 top-2 bottom-2 w-1 bg-amber-500 rounded-r" />
              )}
            </button>
          );
        })}
      </div>

      <div className="p-3 border-t border-[#27272a] bg-[#121214] text-[11px] text-zinc-500 flex items-center justify-between">
        <span>Adapter: SlateAdapter</span>
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="Connected" />
      </div>
    </aside>
  );
};
