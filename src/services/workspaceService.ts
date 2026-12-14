import type {
  ActivityItem,
  ActivityType,
  Member,
  MemberRole,
  NotificationItem,
  Project,
  Task,
  TaskPriority,
  TaskStatus,
  WorkspaceState,
} from '../types/devboard';
import { STATUS_LABELS } from './analytics';

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function nextTaskCode(tasks: Task[]): string {
  let maxNum = 100;
  for (const t of tasks) {
    const match = t.code.match(/(\d+)$/);
    if (match) {
      const n = Number(match[1]);
      if (n > maxNum) maxNum = n;
    }
  }
  return `DB-${maxNum + 1}`;
}

function recordActivity(
  state: WorkspaceState,
  params: {
    type: ActivityType;
    actorId?: string;
    projectId?: string;
    taskId?: string;
    summary: string;
    detail?: string;
    nowIso: string;
    notify?: { title: string; message: string };
  }
): { activities: ActivityItem[]; notifications: NotificationItem[] } {
  const activity: ActivityItem = {
    id: uid('act'),
    type: params.type,
    actorId: params.actorId ?? state.currentMemberId,
    projectId: params.projectId,
    taskId: params.taskId,
    summary: params.summary,
    detail: params.detail,
    createdAt: params.nowIso,
  };

  const notifications = params.notify
    ? [
        {
          id: uid('notif'),
          title: params.notify.title,
          message: params.notify.message,
          createdAt: params.nowIso,
          read: false,
          taskId: params.taskId,
          projectId: params.projectId,
        },
        ...state.notifications,
      ].slice(0, 30)
    : state.notifications;

  return {
    activities: [activity, ...state.activities].slice(0, 100),
    notifications,
  };
}

export interface CreateProjectInput {
  name: string;
  description: string;
  color: string;
  startDate: string;
  endDate: string;
  memberIds: string[];
}

export function createProject(
  state: WorkspaceState,
  input: CreateProjectInput,
  nowIso: string = new Date().toISOString()
): WorkspaceState {
  const project: Project = {
    id: uid('proj'),
    name: input.name.trim(),
    description: input.description.trim(),
    color: input.color,
    status: 'active',
    startDate: input.startDate,
    endDate: input.endDate,
    memberIds: input.memberIds,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const { activities, notifications } = recordActivity(state, {
    type: 'project_created',
    projectId: project.id,
    summary: `Created project "${project.name}".`,
    nowIso,
    notify: {
      title: 'New Project Created',
      message: `${project.name} is now active in the workspace.`,
    },
  });

  return {
    ...state,
    projects: [project, ...state.projects],
    activities,
    notifications,
  };
}

export function updateProject(
  state: WorkspaceState,
  projectId: string,
  patch: Partial<CreateProjectInput>,
  nowIso: string = new Date().toISOString()
): WorkspaceState {
  const target = state.projects.find((p) => p.id === projectId);
  if (!target) return state;

  const updated: Project = {
    ...target,
    ...patch,
    name: patch.name !== undefined ? patch.name.trim() : target.name,
    description:
      patch.description !== undefined
        ? patch.description.trim()
        : target.description,
    updatedAt: nowIso,
  };

  const { activities, notifications } = recordActivity(state, {
    type: 'project_updated',
    projectId,
    summary: `Updated project "${updated.name}".`,
    nowIso,
  });

  return {
    ...state,
    projects: state.projects.map((p) => (p.id === projectId ? updated : p)),
    activities,
    notifications,
  };
}

export function toggleArchiveProject(
  state: WorkspaceState,
  projectId: string,
  nowIso: string = new Date().toISOString()
): WorkspaceState {
  const target = state.projects.find((p) => p.id === projectId);
  if (!target) return state;
  const nextStatus = target.status === 'active' ? 'archived' : 'active';

  const { activities, notifications } = recordActivity(state, {
    type: 'project_archived',
    projectId,
    summary:
      nextStatus === 'archived'
        ? `Archived project "${target.name}".`
        : `Restored project "${target.name}" to Active.`,
    nowIso,
  });

  return {
    ...state,
    projects: state.projects.map((p) =>
      p.id === projectId ? { ...p, status: nextStatus, updatedAt: nowIso } : p
    ),
    activities,
    notifications,
  };
}

export function deleteProject(
  state: WorkspaceState,
  projectId: string,
  nowIso: string = new Date().toISOString()
): WorkspaceState {
  const target = state.projects.find((p) => p.id === projectId);
  if (!target) return state;

  const { activities, notifications } = recordActivity(state, {
    type: 'project_deleted',
    summary: `Deleted project "${target.name}".`,
    nowIso,
  });

  return {
    ...state,
    projects: state.projects.filter((p) => p.id !== projectId),
    tasks: state.tasks.filter((t) => t.projectId !== projectId),
    activities,
    notifications,
  };
}

export interface CreateTaskInput {
  projectId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string | null;
  dueDate: string;
  tags: string[];
  subtasks?: string[];
}

export function createTask(
  state: WorkspaceState,
  input: CreateTaskInput,
  nowIso: string = new Date().toISOString()
): WorkspaceState {
  const task: Task = {
    id: uid('task'),
    code: nextTaskCode(state.tasks),
    projectId: input.projectId,
    title: input.title.trim(),
    description: input.description.trim(),
    status: input.status,
    priority: input.priority,
    assigneeId: input.assigneeId,
    dueDate: input.dueDate,
    tags: input.tags.map((t) => t.trim()).filter(Boolean),
    subtasks: (input.subtasks ?? [])
      .map((s) => s.trim())
      .filter(Boolean)
      .map((title) => ({
        id: uid('sub'),
        title,
        completed: false,
      })),
    comments: [],
    createdAt: nowIso,
    updatedAt: nowIso,
    completedAt: input.status === 'done' ? nowIso : null,
  };

  const assignee = state.members.find((m) => m.id === task.assigneeId);

  const { activities, notifications } = recordActivity(state, {
    type: 'task_created',
    projectId: task.projectId,
    taskId: task.id,
    summary: `Created a new task "${task.title}".`,
    detail: assignee
      ? `Assigned to ${assignee.name} · Priority: ${task.priority}`
      : `Priority: ${task.priority}`,
    nowIso,
    notify: {
      title: 'New Task Created',
      message: `${task.code}: ${task.title}`,
    },
  });

  return {
    ...state,
    tasks: [task, ...state.tasks],
    projects: state.projects.map((p) =>
      p.id === task.projectId ? { ...p, updatedAt: nowIso } : p
    ),
    activities,
    notifications,
  };
}

export function moveTask(
  state: WorkspaceState,
  taskId: string,
  nextStatus: TaskStatus,
  nowIso: string = new Date().toISOString()
): WorkspaceState {
  const target = state.tasks.find((t) => t.id === taskId);
  if (!target || target.status === nextStatus) return state;

  const prevLabel = STATUS_LABELS[target.status];
  const nextLabel = STATUS_LABELS[nextStatus];

  const updated: Task = {
    ...target,
    status: nextStatus,
    updatedAt: nowIso,
    completedAt: nextStatus === 'done' ? nowIso : null,
  };

  const { activities, notifications } = recordActivity(state, {
    type: 'task_moved',
    projectId: target.projectId,
    taskId: target.id,
    summary: `Moved "${target.title}" to ${nextLabel}.`,
    detail: `Status changed from ${prevLabel} to ${nextLabel}`,
    nowIso,
    notify:
      nextStatus === 'done'
        ? {
            title: 'Task Completed',
            message: `"${target.title}" was moved to Done.`,
          }
        : undefined,
  });

  return {
    ...state,
    tasks: state.tasks.map((t) => (t.id === taskId ? updated : t)),
    projects: state.projects.map((p) =>
      p.id === target.projectId ? { ...p, updatedAt: nowIso } : p
    ),
    activities,
    notifications,
  };
}

export function updateTask(
  state: WorkspaceState,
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
  >,
  nowIso: string = new Date().toISOString()
): WorkspaceState {
  const target = state.tasks.find((t) => t.id === taskId);
  if (!target) return state;

  const nextStatus = patch.status ?? target.status;
  const statusChanged = nextStatus !== target.status;
  const assigneeChanged =
    patch.assigneeId !== undefined && patch.assigneeId !== target.assigneeId;

  const updated: Task = {
    ...target,
    ...patch,
    title: patch.title !== undefined ? patch.title.trim() : target.title,
    description:
      patch.description !== undefined
        ? patch.description.trim()
        : target.description,
    tags:
      patch.tags !== undefined
        ? patch.tags.map((t) => t.trim()).filter(Boolean)
        : target.tags,
    status: nextStatus,
    updatedAt: nowIso,
    completedAt:
      nextStatus === 'done'
        ? target.completedAt ?? nowIso
        : null,
  };

  let type: ActivityType = 'task_updated';
  let summary = `Updated "${updated.title}".`;

  if (statusChanged) {
    type = 'task_moved';
    summary = `Moved "${updated.title}" to ${STATUS_LABELS[nextStatus]}.`;
  } else if (assigneeChanged) {
    type = 'assignee_changed';
    const nextAssignee = state.members.find((m) => m.id === updated.assigneeId);
    summary = nextAssignee
      ? `Assigned "${updated.title}" to ${nextAssignee.name}.`
      : `Unassigned "${updated.title}".`;
  }

  const { activities, notifications } = recordActivity(state, {
    type,
    projectId: updated.projectId,
    taskId: updated.id,
    summary,
    nowIso,
  });

  return {
    ...state,
    tasks: state.tasks.map((t) => (t.id === taskId ? updated : t)),
    projects: state.projects.map((p) =>
      p.id === updated.projectId ? { ...p, updatedAt: nowIso } : p
    ),
    activities,
    notifications,
  };
}

export function deleteTask(
  state: WorkspaceState,
  taskId: string,
  nowIso: string = new Date().toISOString()
): WorkspaceState {
  const target = state.tasks.find((t) => t.id === taskId);
  if (!target) return state;

  const { activities, notifications } = recordActivity(state, {
    type: 'task_deleted',
    projectId: target.projectId,
    summary: `Deleted task "${target.title}".`,
    nowIso,
  });

  return {
    ...state,
    tasks: state.tasks.filter((t) => t.id !== taskId),
    activities,
    notifications,
  };
}

export function addSubtask(
  state: WorkspaceState,
  taskId: string,
  title: string,
  nowIso: string = new Date().toISOString()
): WorkspaceState {
  const trimmed = title.trim();
  if (!trimmed) return state;
  const target = state.tasks.find((t) => t.id === taskId);
  if (!target) return state;

  const updated: Task = {
    ...target,
    subtasks: [
      ...target.subtasks,
      { id: uid('sub'), title: trimmed, completed: false },
    ],
    updatedAt: nowIso,
  };

  return {
    ...state,
    tasks: state.tasks.map((t) => (t.id === taskId ? updated : t)),
  };
}

export function toggleSubtask(
  state: WorkspaceState,
  taskId: string,
  subtaskId: string,
  nowIso: string = new Date().toISOString()
): WorkspaceState {
  const target = state.tasks.find((t) => t.id === taskId);
  if (!target) return state;
  const sub = target.subtasks.find((s) => s.id === subtaskId);
  if (!sub) return state;

  const nextCompleted = !sub.completed;
  const updated: Task = {
    ...target,
    subtasks: target.subtasks.map((s) =>
      s.id === subtaskId ? { ...s, completed: nextCompleted } : s
    ),
    updatedAt: nowIso,
  };

  const { activities, notifications } = recordActivity(state, {
    type: 'subtask_toggled',
    projectId: target.projectId,
    taskId: target.id,
    summary: `${nextCompleted ? 'Completed' : 'Reopened'} subtask "${sub.title}" in "${target.title}".`,
    nowIso,
  });

  return {
    ...state,
    tasks: state.tasks.map((t) => (t.id === taskId ? updated : t)),
    activities,
    notifications,
  };
}

export function deleteSubtask(
  state: WorkspaceState,
  taskId: string,
  subtaskId: string,
  nowIso: string = new Date().toISOString()
): WorkspaceState {
  const target = state.tasks.find((t) => t.id === taskId);
  if (!target) return state;

  const updated: Task = {
    ...target,
    subtasks: target.subtasks.filter((s) => s.id !== subtaskId),
    updatedAt: nowIso,
  };

  return {
    ...state,
    tasks: state.tasks.map((t) => (t.id === taskId ? updated : t)),
  };
}

export function addComment(
  state: WorkspaceState,
  taskId: string,
  text: string,
  authorId: string = state.currentMemberId,
  nowIso: string = new Date().toISOString()
): WorkspaceState {
  const trimmed = text.trim();
  if (!trimmed) return state;
  const target = state.tasks.find((t) => t.id === taskId);
  if (!target) return state;

  const updated: Task = {
    ...target,
    comments: [
      ...target.comments,
      {
        id: uid('com'),
        authorId,
        text: trimmed,
        createdAt: nowIso,
      },
    ],
    updatedAt: nowIso,
  };

  const { activities, notifications } = recordActivity(state, {
    type: 'comment_added',
    actorId: authorId,
    projectId: target.projectId,
    taskId: target.id,
    summary: `Added a comment to "${target.title}".`,
    detail: trimmed,
    nowIso,
  });

  return {
    ...state,
    tasks: state.tasks.map((t) => (t.id === taskId ? updated : t)),
    activities,
    notifications,
  };
}

export interface MemberInput {
  name: string;
  email: string;
  role: MemberRole;
  title: string;
}

export function addMember(
  state: WorkspaceState,
  input: MemberInput,
  nowIso: string = new Date().toISOString()
): WorkspaceState {
  const member: Member = {
    id: uid('mem'),
    name: input.name.trim(),
    email: input.email.trim(),
    role: input.role,
    title: input.title.trim(),
    avatarUrl: '',
    joinedAt: nowIso,
  };

  const { activities, notifications } = recordActivity(state, {
    type: 'member_added',
    summary: `Added team member "${member.name}" (${member.role}).`,
    nowIso,
  });

  return {
    ...state,
    members: [...state.members, member],
    activities,
    notifications,
  };
}

export function updateMember(
  state: WorkspaceState,
  memberId: string,
  patch: Partial<MemberInput>,
  nowIso: string = new Date().toISOString()
): WorkspaceState {
  const target = state.members.find((m) => m.id === memberId);
  if (!target) return state;

  const updated: Member = {
    ...target,
    ...patch,
    name: patch.name !== undefined ? patch.name.trim() : target.name,
    email: patch.email !== undefined ? patch.email.trim() : target.email,
    title: patch.title !== undefined ? patch.title.trim() : target.title,
  };

  const { activities, notifications } = recordActivity(state, {
    type: 'member_updated',
    summary: `Updated profile for "${updated.name}".`,
    nowIso,
  });

  return {
    ...state,
    members: state.members.map((m) => (m.id === memberId ? updated : m)),
    activities,
    notifications,
  };
}

export function deleteMember(
  state: WorkspaceState,
  memberId: string,
  nowIso: string = new Date().toISOString()
): WorkspaceState {
  if (memberId === state.currentMemberId) return state;
  const target = state.members.find((m) => m.id === memberId);
  if (!target) return state;

  const { activities, notifications } = recordActivity(state, {
    type: 'member_removed',
    summary: `Removed team member "${target.name}".`,
    nowIso,
  });

  return {
    ...state,
    members: state.members.filter((m) => m.id !== memberId),
    projects: state.projects.map((p) => ({
      ...p,
      memberIds: p.memberIds.filter((id) => id !== memberId),
    })),
    tasks: state.tasks.map((t) =>
      t.assigneeId === memberId ? { ...t, assigneeId: null } : t
    ),
    activities,
    notifications,
  };
}

export function markAllNotificationsRead(state: WorkspaceState): WorkspaceState {
  return {
    ...state,
    notifications: state.notifications.map((n) => ({ ...n, read: true })),
  };
}
