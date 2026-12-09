import { DesignDocument, DesignSnapshot, CustomComponentDef } from '../types';

const DOC_STORAGE_KEY = 'slate_design_engine_active_doc_v1';
const SNAPSHOTS_KEY = 'slate_design_engine_snapshots_v1';
const CUSTOM_COMPONENTS_KEY = 'slate_design_engine_custom_components_v1';

export interface DesignPersistenceProvider {
  saveDocument(doc: DesignDocument): void;
  loadDocument(): DesignDocument | null;
  saveSnapshot(name: string, doc: DesignDocument): DesignSnapshot[];
  listSnapshots(): DesignSnapshot[];
  deleteSnapshot(id: string): DesignSnapshot[];
  saveCustomComponentSchema(items: { id: string; name: string; description: string; nodeJson: string }[]): void;
  loadCustomComponentSchema(): { id: string; name: string; description: string; nodeJson: string }[];
}

/**
 * LocalPersistenceAdapter:
 * Implements browser localStorage persistence with structured versioning.
 * Designed to be swapped cleanly for Slate's Electron IPC / SQLite persistence
 * in E:/slate/Slate/apps/slate-design-studio/.
 */
export class LocalPersistenceAdapter implements DesignPersistenceProvider {
  public saveDocument(doc: DesignDocument): void {
    try {
      localStorage.setItem(DOC_STORAGE_KEY, JSON.stringify(doc));
    } catch {
      // Ignore quota errors in constrained environments
    }
  }

  public loadDocument(): DesignDocument | null {
    try {
      const raw = localStorage.getItem(DOC_STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as DesignDocument;
    } catch {
      return null;
    }
  }

  public saveSnapshot(name: string, doc: DesignDocument): DesignSnapshot[] {
    const snapshots = this.listSnapshots();
    const next: DesignSnapshot = {
      id: 'snap_' + Math.random().toString(36).slice(2, 9),
      name: name || `${doc.name} (${new Date().toLocaleTimeString()})`,
      timestamp: new Date().toISOString(),
      workspace: doc.workspace,
      document: JSON.parse(JSON.stringify(doc)),
    };
    const updated = [next, ...snapshots].slice(0, 20);
    try {
      localStorage.setItem(SNAPSHOTS_KEY, JSON.stringify(updated));
    } catch {
      // Ignore quota errors
    }
    return updated;
  }

  public listSnapshots(): DesignSnapshot[] {
    try {
      const raw = localStorage.getItem(SNAPSHOTS_KEY);
      if (!raw) return [];
      return JSON.parse(raw) as DesignSnapshot[];
    } catch {
      return [];
    }
  }

  public deleteSnapshot(id: string): DesignSnapshot[] {
    const updated = this.listSnapshots().filter(s => s.id !== id);
    try {
      localStorage.setItem(SNAPSHOTS_KEY, JSON.stringify(updated));
    } catch {
      // Ignore quota errors
    }
    return updated;
  }

  public saveCustomComponentSchema(items: { id: string; name: string; description: string; nodeJson: string }[]): void {
    try {
      localStorage.setItem(CUSTOM_COMPONENTS_KEY, JSON.stringify(items));
    } catch {
      // Ignore quota errors
    }
  }

  public loadCustomComponentSchema(): { id: string; name: string; description: string; nodeJson: string }[] {
    try {
      const raw = localStorage.getItem(CUSTOM_COMPONENTS_KEY);
      if (!raw) return [];
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }
}

export const PersistenceAdapter = new LocalPersistenceAdapter();
