import type { ThemeMode, WorkspaceState } from '../types/devboard';

export interface IWorkspaceRepository {
  loadWorkspace(): WorkspaceState;
  saveWorkspace(state: WorkspaceState): void;
  resetWorkspace(): WorkspaceState;
  loadTheme(): ThemeMode;
  saveTheme(theme: ThemeMode): void;
}
