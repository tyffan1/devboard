import { createSeedWorkspace } from '../data/seedData';
import type { ThemeMode, WorkspaceState } from '../types/devboard';
import type { IWorkspaceRepository } from './interfaces';

const WORKSPACE_STORAGE_KEY = 'devboard.workspace.v1';
const THEME_STORAGE_KEY = 'devboard.theme.v1';

export class LocalStorageWorkspaceRepository implements IWorkspaceRepository {
  loadWorkspace(): WorkspaceState {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createSeedWorkspace();
    }
    try {
      const raw = window.localStorage.getItem(WORKSPACE_STORAGE_KEY);
      if (!raw) {
        const seed = createSeedWorkspace();
        this.saveWorkspace(seed);
        return seed;
      }
      const parsed = JSON.parse(raw) as WorkspaceState;
      if (
        !parsed ||
        !Array.isArray(parsed.projects) ||
        !Array.isArray(parsed.tasks) ||
        !Array.isArray(parsed.members) ||
        !Array.isArray(parsed.activities)
      ) {
        const seed = createSeedWorkspace();
        this.saveWorkspace(seed);
        return seed;
      }
      return {
        ...parsed,
        notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
      };
    } catch {
      const seed = createSeedWorkspace();
      this.saveWorkspace(seed);
      return seed;
    }
  }

  saveWorkspace(state: WorkspaceState): void {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      window.localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }

  resetWorkspace(): WorkspaceState {
    const seed = createSeedWorkspace();
    this.saveWorkspace(seed);
    return seed;
  }

  loadTheme(): ThemeMode {
    if (typeof window === 'undefined' || !window.localStorage) {
      return 'light';
    }
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return stored === 'dark' ? 'dark' : 'light';
  }

  saveTheme(theme: ThemeMode): void {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }
}

export const workspaceRepository = new LocalStorageWorkspaceRepository();
