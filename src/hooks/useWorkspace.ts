import { useCallback, useEffect, useState } from 'react';
import { workspaceRepository } from '../repositories/localStorageRepository';
import {
  addComment,
  addMember,
  addSubtask,
  createProject,
  createTask,
  deleteMember,
  deleteProject,
  deleteSubtask,
  deleteTask,
  markAllNotificationsRead,
  moveTask,
  toggleArchiveProject,
  toggleSubtask,
  updateMember,
  updateProject,
  updateTask,
  type CreateProjectInput,
  type CreateTaskInput,
  type MemberInput,
} from '../services/workspaceService';
import type { Task, TaskStatus, ThemeMode, WorkspaceState } from '../types/devboard';

export function useWorkspace() {
  const [workspace, setWorkspace] = useState<WorkspaceState>(() =>
    workspaceRepository.loadWorkspace()
  );
  const [theme, setTheme] = useState<ThemeMode>(() =>
    workspaceRepository.loadTheme()
  );

  useEffect(() => {
    workspaceRepository.saveWorkspace(workspace);
  }, [workspace]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    workspaceRepository.saveTheme(theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const handleResetDemo = useCallback(() => {
    const fresh = workspaceRepository.resetWorkspace();
    setWorkspace(fresh);
  }, []);

  const handleSwitchCurrentMember = useCallback((memberId: string) => {
    setWorkspace((prev) => ({ ...prev, currentMemberId: memberId }));
  }, []);

  const handleCreateProject = useCallback((input: CreateProjectInput) => {
    setWorkspace((prev) => createProject(prev, input));
  }, []);

  const handleUpdateProject = useCallback(
    (projectId: string, patch: Partial<CreateProjectInput>) => {
      setWorkspace((prev) => updateProject(prev, projectId, patch));
    },
    []
  );

  const handleToggleArchiveProject = useCallback((projectId: string) => {
    setWorkspace((prev) => toggleArchiveProject(prev, projectId));
  }, []);

  const handleDeleteProject = useCallback((projectId: string) => {
    setWorkspace((prev) => deleteProject(prev, projectId));
  }, []);

  const handleCreateTask = useCallback((input: CreateTaskInput) => {
    setWorkspace((prev) => createTask(prev, input));
  }, []);

  const handleMoveTask = useCallback((taskId: string, status: TaskStatus) => {
    setWorkspace((prev) => moveTask(prev, taskId, status));
  }, []);

  const handleUpdateTask = useCallback(
    (
      taskId: string,
      patch: Partial<
        Pick<
          Task,
          | 'title'
          | 'description'
          | 'status'
          | 'priority'
          | 'assigneeId'
          | 'dueDate'
          | 'tags'
          | 'projectId'
        >
      >
    ) => {
      setWorkspace((prev) => updateTask(prev, taskId, patch));
    },
    []
  );

  const handleDeleteTask = useCallback((taskId: string) => {
    setWorkspace((prev) => deleteTask(prev, taskId));
  }, []);

  const handleAddSubtask = useCallback((taskId: string, title: string) => {
    setWorkspace((prev) => addSubtask(prev, taskId, title));
  }, []);

  const handleToggleSubtask = useCallback((taskId: string, subtaskId: string) => {
    setWorkspace((prev) => toggleSubtask(prev, taskId, subtaskId));
  }, []);

  const handleDeleteSubtask = useCallback((taskId: string, subtaskId: string) => {
    setWorkspace((prev) => deleteSubtask(prev, taskId, subtaskId));
  }, []);

  const handleAddComment = useCallback((taskId: string, text: string) => {
    setWorkspace((prev) => addComment(prev, taskId, text, prev.currentMemberId));
  }, []);

  const handleAddMember = useCallback((input: MemberInput) => {
    setWorkspace((prev) => addMember(prev, input));
  }, []);

  const handleUpdateMember = useCallback(
    (memberId: string, patch: Partial<MemberInput>) => {
      setWorkspace((prev) => updateMember(prev, memberId, patch));
    },
    []
  );

  const handleDeleteMember = useCallback((memberId: string) => {
    setWorkspace((prev) => deleteMember(prev, memberId));
  }, []);

  const handleMarkNotificationsRead = useCallback(() => {
    setWorkspace((prev) => markAllNotificationsRead(prev));
  }, []);

  return {
    workspace,
    theme,
    toggleTheme,
    resetDemo: handleResetDemo,
    switchCurrentMember: handleSwitchCurrentMember,
    createProject: handleCreateProject,
    updateProject: handleUpdateProject,
    toggleArchiveProject: handleToggleArchiveProject,
    deleteProject: handleDeleteProject,
    createTask: handleCreateTask,
    moveTask: handleMoveTask,
    updateTask: handleUpdateTask,
    deleteTask: handleDeleteTask,
    addSubtask: handleAddSubtask,
    toggleSubtask: handleToggleSubtask,
    deleteSubtask: handleDeleteSubtask,
    addComment: handleAddComment,
    addMember: handleAddMember,
    updateMember: handleUpdateMember,
    deleteMember: handleDeleteMember,
    markNotificationsRead: handleMarkNotificationsRead,
  };
}
