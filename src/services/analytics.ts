import { addDays, formatIsoDate } from '../data/seedData';
import type {
  Member,
  Project,
  Task,
  TaskFilters,
  TaskPriority,
  TaskStatus,
} from '../types/devboard';

export interface WorkspaceMetrics {
  totalProjects: number;
  activeProjects: number;
  totalTasks: number;
  activeTasks: number;
  completedTasks: number;
  overdueTasks: number;
  completionRate: number;
}

export interface ProjectStats {
  totalTasks: number;
  completedTasks: number;
  activeTasks: number;
  overdueTasks: number;
  progress: number;
  memberCount: number;
}

export interface ProductivityPoint {
  date: string; // YYYY-MM-DD
  label: string;
  completed: number;
  created: number;
}

export function isTaskOverdue(task: Task, referenceDate: Date = new Date()): boolean {
  if (task.status === 'done' || !task.dueDate) return false;
  const todayStr = formatIsoDate(referenceDate);
  return task.dueDate < todayStr;
}

export function computeWorkspaceMetrics(
  projects: Project[],
  tasks: Task[],
  referenceDate: Date = new Date()
): WorkspaceMetrics {
  const activeProjectIds = new Set(
    projects.filter((p) => p.status === 'active').map((p) => p.id)
  );
  const relevantTasks = tasks.filter((t) =>
    projects.some((p) => p.id === t.projectId)
  );
  const completedTasks = relevantTasks.filter((t) => t.status === 'done').length;
  const activeTasks = relevantTasks.filter((t) => t.status !== 'done').length;
  const overdueTasks = relevantTasks.filter((t) =>
    isTaskOverdue(t, referenceDate)
  ).length;
  const totalTasks = relevantTasks.length;
  const completionRate =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return {
    totalProjects: projects.length,
    activeProjects: activeProjectIds.size,
    totalTasks,
    activeTasks,
    completedTasks,
    overdueTasks,
    completionRate,
  };
}

export function computeProjectStats(
  project: Project,
  tasks: Task[],
  referenceDate: Date = new Date()
): ProjectStats {
  const projectTasks = tasks.filter((t) => t.projectId === project.id);
  const totalTasks = projectTasks.length;
  const completedTasks = projectTasks.filter((t) => t.status === 'done').length;
  const activeTasks = totalTasks - completedTasks;
  const overdueTasks = projectTasks.filter((t) =>
    isTaskOverdue(t, referenceDate)
  ).length;
  const progress =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return {
    totalTasks,
    completedTasks,
    activeTasks,
    overdueTasks,
    progress,
    memberCount: project.memberIds.length,
  };
}

export function computeSubtaskProgress(task: Task): {
  completed: number;
  total: number;
  percent: number;
} {
  const total = task.subtasks.length;
  const completed = task.subtasks.filter((s) => s.completed).length;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  return { completed, total, percent };
}

export function computeProductivitySeries(
  tasks: Task[],
  days: 7 | 30,
  referenceDate: Date = new Date()
): ProductivityPoint[] {
  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );

  const completedCounts = new Map<string, number>();
  const createdCounts = new Map<string, number>();

  for (const task of tasks) {
    if (task.status === 'done') {
      const doneIso = task.completedAt || task.updatedAt;
      if (doneIso) {
        const doneDate = doneIso.slice(0, 10);
        completedCounts.set(doneDate, (completedCounts.get(doneDate) ?? 0) + 1);
      }
    }
    if (task.createdAt) {
      const createdDate = task.createdAt.slice(0, 10);
      createdCounts.set(createdDate, (createdCounts.get(createdDate) ?? 0) + 1);
    }
  }

  const points: ProductivityPoint[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const dt = addDays(today, -i);
    const iso = formatIsoDate(dt);
    const label = dt.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
    points.push({
      date: iso,
      label,
      completed: completedCounts.get(iso) ?? 0,
      created: createdCounts.get(iso) ?? 0,
    });
  }

  return points;
}

export function getUpcomingDeadlines(
  tasks: Task[],
  limit = 6,
  referenceDate: Date = new Date()
): Task[] {
  const todayStr = formatIsoDate(referenceDate);
  return tasks
    .filter((t) => t.status !== 'done' && Boolean(t.dueDate))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .filter((t) => t.dueDate >= todayStr || isTaskOverdue(t, referenceDate))
    .slice(0, limit);
}

export function filterTasks(
  tasks: Task[],
  filters: TaskFilters,
  referenceDate: Date = new Date()
): Task[] {
  const q = filters.query.trim().toLowerCase();

  return tasks.filter((task) => {
    if (filters.projectId !== 'all' && task.projectId !== filters.projectId) {
      return false;
    }
    if (filters.priority !== 'all' && task.priority !== filters.priority) {
      return false;
    }
    if (filters.status !== 'all' && task.status !== filters.status) {
      return false;
    }
    if (filters.assigneeId === 'unassigned' && task.assigneeId !== null) {
      return false;
    }
    if (
      filters.assigneeId !== 'all' &&
      filters.assigneeId !== 'unassigned' &&
      task.assigneeId !== filters.assigneeId
    ) {
      return false;
    }
    if (filters.overdueOnly && !isTaskOverdue(task, referenceDate)) {
      return false;
    }
    if (q) {
      const hay = `${task.code} ${task.title} ${task.description} ${task.tags.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (str.includes('"') || str.includes(',') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function generateTasksCsv(
  tasks: Task[],
  projects: Project[],
  members: Member[]
): string {
  const projectMap = new Map(projects.map((p) => [p.id, p.name]));
  const memberMap = new Map(members.map((m) => [m.id, m.name]));

  const headers = [
    'Code',
    'Title',
    'Project',
    'Status',
    'Priority',
    'Assignee',
    'Due Date',
    'Tags',
    'Subtasks Completed',
    'Subtasks Total',
  ];

  const rows = tasks.map((t) => {
    const sub = computeSubtaskProgress(t);
    return [
      t.code,
      t.title,
      projectMap.get(t.projectId) ?? 'Unknown',
      t.status,
      t.priority,
      t.assigneeId ? memberMap.get(t.assigneeId) ?? 'Unassigned' : 'Unassigned',
      t.dueDate,
      t.tags.join('; '),
      sub.completed,
      sub.total,
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}

export function generateProjectsCsv(
  projects: Project[],
  tasks: Task[],
  referenceDate: Date = new Date()
): string {
  const headers = [
    'Project Name',
    'Status',
    'Start Date',
    'End Date',
    'Members',
    'Total Tasks',
    'Completed Tasks',
    'Progress (%)',
  ];

  const rows = projects.map((p) => {
    const stats = computeProjectStats(p, tasks, referenceDate);
    return [
      p.name,
      p.status,
      p.startDate,
      p.endDate,
      stats.memberCount,
      stats.totalTasks,
      stats.completedTasks,
      stats.progress,
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}

export const STATUS_LABELS: Record<TaskStatus, string> = {
  backlog: 'Backlog',
  todo: 'To Do',
  in_progress: 'In Progress',
  done: 'Done',
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  critical: 'Critical',
};

export function formatRelativeTime(isoDate: string, now: Date = new Date()): string {
  const ts = new Date(isoDate).getTime();
  if (Number.isNaN(ts)) return '';
  const diffSec = Math.max(0, Math.floor((now.getTime() - ts) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 30) return `${diffDays}d ago`;
  return new Date(isoDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}
