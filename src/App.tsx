import React, { useState, useEffect } from 'react';
import { ModuleId, ExecutionEvent, AIProviderConfig } from './types';
import { Header } from './components/layout/Header';
import { ModulesSidebar } from './components/layout/ModulesSidebar';
import { InspectorSidebar } from './components/layout/InspectorSidebar';
import { ExecutionConsole } from './components/layout/ExecutionConsole';
import { DocumentationModal } from './components/shared/DocumentationModal';
import { SettingsModal } from './components/shared/SettingsModal';

import { StoryIntelligenceModule } from './modules/story-intelligence/StoryIntelligenceModule';
import { PrototypeStudioModule } from './modules/prototype-studio/PrototypeStudioModule';
import { ExplanationStudioModule } from './modules/explanation-studio/ExplanationStudioModule';
import { EvaluationWorkbenchModule } from './modules/evaluation-workbench/EvaluationWorkbenchModule';
import { ExecutionInspectorModule } from './modules/execution-inspector/ExecutionInspectorModule';
import { PresentationStudioModule } from './modules/presentation-studio/PresentationStudioModule';
import { SlateAdapter } from './adapters/SlateAdapter';
import { AIProviderAdapter } from './adapters/AIProviderAdapter';

export default function App() {
  const [activeModule, setActiveModule] = useState<ModuleId>('prototype-studio');
  const [config, setConfig] = useState<AIProviderConfig>(AIProviderAdapter.getConfig());
  const [isConsoleOpen, setIsConsoleOpen] = useState(false);
  const [isDocsOpen, setIsDocsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  const [events, setEvents] = useState<ExecutionEvent[]>([
    {
      id: 'init_1',
      timestamp: new Date().toLocaleTimeString(),
      type: 'info',
      module: 'story-intelligence',
      title: 'Slate Story Intelligence Mounted',
      detail: 'Connected to Notion Chronicles of Veridia (Canon Database). Ollama provider active.',
      status: 'completed'
    }
  ]);

  useEffect(() => {
    // Subscribe to AI Provider config changes
    const unsubConfig = AIProviderAdapter.subscribe((updated) => {
      setConfig(updated);
    });

    // Subscribe to execution events
    const unsubEvents = SlateAdapter.events.subscribe((evt) => {
      setEvents(prev => [evt, ...prev.slice(0, 49)]);
    });

    // Initial check of local Ollama connection and model discovery
    AIProviderAdapter.testConnection().then((diag) => {
      SlateAdapter.events.emit({
        id: 'init_ollama',
        timestamp: new Date().toLocaleTimeString(),
        type: diag.status === 'connected' ? 'success' : 'warning',
        module: 'execution-inspector',
        title: diag.status === 'connected' ? `Ollama Connected [${diag.mode}]` : `Ollama Check [${diag.mode}]`,
        detail: diag.status === 'connected'
          ? `Connected to ${diag.endpoint} (${diag.latencyMs}ms latency via ${diag.requestOrigin}).`
          : `Endpoint ${diag.endpoint} not reached via ${diag.requestOrigin}. Check Settings to select mode.`,
        status: diag.status === 'connected' ? 'completed' : 'pending'
      });
    });

    return () => {
      unsubConfig();
      unsubEvents();
    };
  }, []);

  const renderActiveModule = () => {
    switch (activeModule) {
      case 'story-intelligence':
      case 'writing-intelligence':
        return <StoryIntelligenceModule />;
      case 'prototype-studio':
        return <PrototypeStudioModule />;
      case 'explanation-studio':
        return <ExplanationStudioModule />;
      case 'evaluation-workbench':
        return <EvaluationWorkbenchModule />;
      case 'execution-inspector':
        return <ExecutionInspectorModule />;
      case 'presentation-studio':
        return <PresentationStudioModule />;
      default:
        return <StoryIntelligenceModule />;
    }
  };

  const handleExportProject = () => {
    const state = {
      toolkit: 'Slate AI Intelligence Toolkit',
      activeModule,
      provider: 'ollama',
      ollamaEndpoint: config.endpoint,
      currentModel: config.model,
      connectionStatus: config.connectionStatus,
      eventsCount: events.length,
      exportedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `slate_story_toolkit_export_${activeModule}.json`;
    a.click();
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#121214] text-[#ededed]">
      {/* Header with Ollama connection indicator */}
      <Header
        config={config}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenDocs={() => setIsDocsOpen(true)}
        onExportProject={handleExportProject}
        isConsoleOpen={isConsoleOpen}
        onToggleConsole={() => setIsConsoleOpen(!isConsoleOpen)}
      />

      {/* Main Three-Column Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Modules Sidebar */}
        <ModulesSidebar
          activeModule={activeModule}
          onSelectModule={(id) => {
            setActiveModule(id);
            SlateAdapter.events.emit({
              id: 'evt_' + Math.random().toString(36).substr(2, 9),
              timestamp: new Date().toLocaleTimeString(),
              type: 'info',
              module: id,
              title: `Switched Module`,
              detail: `Active workspace switched to ${id}`,
              status: 'completed'
            });
          }}
        />

        {/* Center Active Workspace */}
        <main className="flex-1 flex flex-col overflow-hidden bg-[#121214]">
          {renderActiveModule()}
        </main>

        {/* Right Inspector Sidebar (hidden when full-width Design Engine provides its own inspector) */}
        {activeModule !== 'prototype-studio' && activeModule !== 'presentation-studio' && (
          <InspectorSidebar
            activeModule={activeModule}
            events={events}
          />
        )}
      </div>

      {/* Footer Execution Console */}
      <ExecutionConsole
        isOpen={isConsoleOpen}
        onClose={() => setIsConsoleOpen(false)}
        events={events}
        onClearEvents={() => setEvents([])}
      />

      {/* Modals */}
      <DocumentationModal
        isOpen={isDocsOpen}
        onClose={() => setIsDocsOpen(false)}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        config={config}
        onUpdateConfig={(updated) => AIProviderAdapter.updateConfig(updated)}
      />
    </div>
  );
}
