export type TaskStatus = 'backlog' | 'todo' | 'in_progress' | 'done';

export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';

export type ProjectStatus = 'active' | 'archived';

export type MemberRole = 'Admin' | 'Manager' | 'Developer' | 'Designer';

export type AppSection =
  | 'dashboard'
  | 'projects'
  | 'kanban'
  | 'calendar'
  | 'team'
  | 'activity';

export type ThemeMode = 'light' | 'dark';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Comment {
  id: string;
  authorId: string;
  text: string;
  createdAt: string;
}

export interface Task {
  id: string;
  code: string;
  projectId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string | null;
  dueDate: string; // YYYY-MM-DD
  tags: string[];
  subtasks: Subtask[];
  comments: Comment[];
  createdAt: string; // ISO
  updatedAt: string; // ISO
  completedAt: string | null; // ISO when moved to done
}

export interface Project {
  id: string;
  name: string;
  description: string;
  color: string;
  status: ProjectStatus;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  memberIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Member {
  id: string;
  name: string;
  email: string;
  role: MemberRole;
  title: string;
  avatarUrl: string;
  joinedAt: string;
}

export type ActivityType =
  | 'task_created'
  | 'task_moved'
  | 'task_updated'
  | 'task_deleted'
  | 'assignee_changed'
  | 'comment_added'
  | 'subtask_toggled'
  | 'project_created'
  | 'project_updated'
  | 'project_archived'
  | 'project_deleted'
  | 'member_added'
  | 'member_updated'
  | 'member_removed';

export interface ActivityItem {
  id: string;
  type: ActivityType;
  actorId: string;
  projectId?: string;
  taskId?: string;
  summary: string;
  detail?: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  taskId?: string;
  projectId?: string;
}

export interface WorkspaceState {
  version: number;
  currentMemberId: string;
  projects: Project[];
  tasks: Task[];
  members: Member[];
  activities: ActivityItem[];
  notifications: NotificationItem[];
}

export interface TaskFilters {
  query: string;
  projectId: string | 'all';
  priority: TaskPriority | 'all';
  status: TaskStatus | 'all';
  assigneeId: string | 'all' | 'unassigned';
  overdueOnly: boolean;
}
