import { useCallback, useEffect, useState } from 'react';
import { ConfirmDialog } from './components/common/ConfirmDialog';
import { AppShell } from './components/layout/AppShell';
import { TaskCreateModal } from './components/tasks/TaskCreateModal';
import { TaskDetailModal } from './components/tasks/TaskDetailModal';
import { useWorkspace } from './hooks/useWorkspace';
import { ActivityPage } from './pages/Activity/ActivityPage';
import { CalendarPage } from './pages/Calendar/CalendarPage';
import { DashboardPage } from './pages/Dashboard/DashboardPage';
import { KanbanPage } from './pages/Kanban/KanbanPage';
import { ProjectsPage } from './pages/Projects/ProjectsPage';
import { TeamPage } from './pages/Team/TeamPage';
import { generateTasksCsv } from './services/analytics';
import type { AppSection, TaskStatus } from './types/devboard';
import { downloadCsvFile } from './utils/download';

const VALID_SECTIONS: AppSection[] = [
  'dashboard',
  'projects',
  'kanban',
  'calendar',
  'team',
  'activity',
];

function parseHashSection(): AppSection {
  if (typeof window === 'undefined') return 'dashboard';
  const cleaned = window.location.hash.replace(/^#\/?/, '').trim() as AppSection;
  return VALID_SECTIONS.includes(cleaned) ? cleaned : 'dashboard';
}

export default function App() {
  const {
    workspace,
    theme,
    toggleTheme,
    resetDemo,
    switchCurrentMember,
    createProject,
    updateProject,
    toggleArchiveProject,
    deleteProject,
    createTask,
    moveTask,
    updateTask,
    deleteTask,
    addSubtask,
    toggleSubtask,
    deleteSubtask,
    addComment,
    addMember,
    updateMember,
    deleteMember,
    markNotificationsRead,
  } = useWorkspace();

  const [activeSection, setActiveSection] = useState<AppSection>(() =>
    parseHashSection()
  );
  const [selectedProjectId, setSelectedProjectId] = useState<string | 'all'>(
    'all'
  );
  const [globalSearch, setGlobalSearch] = useState('');

  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [createTaskOpen, setCreateTaskOpen] = useState(false);
  const [createTaskDefaultStatus, setCreateTaskDefaultStatus] =
    useState<TaskStatus>('todo');
  const [createTaskDefaultDate, setCreateTaskDefaultDate] = useState<
    string | undefined
  >(undefined);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const navigate = useCallback((section: AppSection) => {
    setActiveSection(section);
    if (typeof window !== 'undefined') {
      window.location.hash = `#/${section}`;
    }
  }, []);

  useEffect(() => {
    const onHashChange = () => setActiveSection(parseHashSection());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const currentMember =
    workspace.members.find((m) => m.id === workspace.currentMemberId) ??
    workspace.members[0];

  const activeTask = activeTaskId
    ? workspace.tasks.find((t) => t.id === activeTaskId) ?? null
    : null;

  const handleOpenNewTask = (
    status: TaskStatus = 'todo',
    dueDate?: string
  ) => {
    setCreateTaskDefaultStatus(status);
    setCreateTaskDefaultDate(dueDate);
    setCreateTaskOpen(true);
  };

  const handleExportTasksCsv = () => {
    const csv = generateTasksCsv(
      workspace.tasks,
      workspace.projects,
      workspace.members
    );
    downloadCsvFile('devboard-tasks.csv', csv);
  };

  return (
    <>
      <AppShell
        activeSection={activeSection}
        onNavigate={navigate}
        projects={workspace.projects}
        tasks={workspace.tasks}
        members={workspace.members}
        currentMember={currentMember}
        onSwitchCurrentMember={switchCurrentMember}
        selectedProjectId={selectedProjectId}
        onSelectProject={setSelectedProjectId}
        globalSearch={globalSearch}
        onGlobalSearchChange={setGlobalSearch}
        onOpenTask={(taskId) => setActiveTaskId(taskId)}
        onOpenNewTask={() => handleOpenNewTask('todo')}
        notifications={workspace.notifications}
        onMarkNotificationsRead={markNotificationsRead}
        theme={theme}
        onToggleTheme={toggleTheme}
        onExportCsv={handleExportTasksCsv}
        onRequestResetDemo={() => setResetConfirmOpen(true)}
      >
        {activeSection === 'dashboard' && (
          <DashboardPage
            projects={workspace.projects}
            tasks={workspace.tasks}
            members={workspace.members}
            activities={workspace.activities}
            onOpenTask={(id) => setActiveTaskId(id)}
            onOpenProjectBoard={(projId) => {
              setSelectedProjectId(projId);
              navigate('kanban');
            }}
            onOpenNewTask={() => handleOpenNewTask('todo')}
            onNavigate={navigate}
          />
        )}

        {activeSection === 'projects' && (
          <ProjectsPage
            projects={workspace.projects}
            tasks={workspace.tasks}
            members={workspace.members}
            onCreateProject={createProject}
            onUpdateProject={updateProject}
            onToggleArchive={toggleArchiveProject}
            onDeleteProject={deleteProject}
            onOpenBoard={(projId) => {
              setSelectedProjectId(projId);
              navigate('kanban');
            }}
          />
        )}

        {activeSection === 'kanban' && (
          <KanbanPage
            projects={workspace.projects}
            tasks={workspace.tasks}
            members={workspace.members}
            selectedProjectId={selectedProjectId}
            onSelectProject={setSelectedProjectId}
            globalSearch={globalSearch}
            onGlobalSearchChange={setGlobalSearch}
            onMoveTask={moveTask}
            onOpenTask={(id) => setActiveTaskId(id)}
            onOpenNewTask={(status) => handleOpenNewTask(status ?? 'todo')}
          />
        )}

        {activeSection === 'calendar' && (
          <CalendarPage
            projects={workspace.projects}
            tasks={workspace.tasks}
            members={workspace.members}
            onOpenTask={(id) => setActiveTaskId(id)}
            onOpenNewTaskForDate={(dateStr) =>
              handleOpenNewTask('todo', dateStr)
            }
          />
        )}

        {activeSection === 'team' && (
          <TeamPage
            members={workspace.members}
            tasks={workspace.tasks}
            projects={workspace.projects}
            currentMemberId={workspace.currentMemberId}
            onAddMember={addMember}
            onUpdateMember={updateMember}
            onDeleteMember={deleteMember}
            onOpenTask={(id) => setActiveTaskId(id)}
          />
        )}

        {activeSection === 'activity' && (
          <ActivityPage
            activities={workspace.activities}
            members={workspace.members}
            projects={workspace.projects}
            tasks={workspace.tasks}
            onOpenTask={(id) => setActiveTaskId(id)}
          />
        )}
      </AppShell>

      <TaskCreateModal
        open={createTaskOpen}
        projects={workspace.projects}
        members={workspace.members}
        defaultProjectId={
          selectedProjectId !== 'all' ? selectedProjectId : undefined
        }
        defaultStatus={createTaskDefaultStatus}
        defaultDueDate={createTaskDefaultDate}
        onClose={() => setCreateTaskOpen(false)}
        onCreate={createTask}
      />

      <TaskDetailModal
        task={activeTask}
        projects={workspace.projects}
        members={workspace.members}
        onClose={() => setActiveTaskId(null)}
        onUpdateTask={updateTask}
        onDeleteTask={deleteTask}
        onAddSubtask={addSubtask}
        onToggleSubtask={toggleSubtask}
        onDeleteSubtask={deleteSubtask}
        onAddComment={addComment}
      />

      <ConfirmDialog
        open={resetConfirmOpen}
        title="Reset Demo Workspace"
        description="This will restore all demo projects, tasks, team members, and activity history to their original state."
        confirmLabel="Reset Demo"
        tone="primary"
        onCancel={() => setResetConfirmOpen(false)}
        onConfirm={() => {
          resetDemo();
          setSelectedProjectId('all');
          setGlobalSearch('');
          setActiveTaskId(null);
          setResetConfirmOpen(false);
        }}
      />
    </>
  );
}
