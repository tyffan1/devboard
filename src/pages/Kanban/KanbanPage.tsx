import {
  CheckSquare,
  LayoutGrid,
  List,
  MessageSquare,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { useMemo, useState, type DragEvent } from 'react';
import { Avatar } from '../../components/common/Avatar';
import {
  computeProjectStats,
  computeSubtaskProgress,
  filterTasks,
  isTaskOverdue,
  PRIORITY_LABELS,
  STATUS_LABELS,
} from '../../services/analytics';
import type {
  Member,
  Project,
  Task,
  TaskFilters,
  TaskPriority,
  TaskStatus,
} from '../../types/devboard';

interface KanbanPageProps {
  projects: Project[];
  tasks: Task[];
  members: Member[];
  selectedProjectId: string | 'all';
  onSelectProject: (projectId: string | 'all') => void;
  globalSearch: string;
  onGlobalSearchChange: (q: string) => void;
  onMoveTask: (taskId: string, nextStatus: TaskStatus) => void;
  onOpenTask: (taskId: string) => void;
  onOpenNewTask: (defaultStatus?: TaskStatus) => void;
}

const COLUMNS: { id: TaskStatus; title: string; dotColor: string }[] = [
  { id: 'backlog', title: 'Backlog', dotColor: 'bg-slate-400' },
  { id: 'todo', title: 'To Do', dotColor: 'bg-blue-500' },
  { id: 'in_progress', title: 'In Progress', dotColor: 'bg-amber-500' },
  { id: 'done', title: 'Done', dotColor: 'bg-emerald-500' },
];

const PRIORITY_TEXT_TONE: Record<TaskPriority, string> = {
  low: 'text-slate-500 dark:text-slate-400',
  medium: 'text-blue-600 dark:text-blue-400',
  high: 'text-amber-600 dark:text-amber-400',
  critical: 'text-rose-600 dark:text-rose-400 font-semibold',
};

export function KanbanPage({
  projects,
  tasks,
  members,
  selectedProjectId,
  onSelectProject,
  globalSearch,
  onGlobalSearchChange,
  onMoveTask,
  onOpenTask,
  onOpenNewTask,
}: KanbanPageProps) {
  const [viewMode, setViewMode] = useState<'board' | 'list'>('board');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | 'all'>('all');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all');
  const [overdueOnly, setOverdueOnly] = useState(false);

  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<TaskStatus | null>(null);

  const memberMap = useMemo(
    () => new Map(members.map((m) => [m.id, m])),
    [members]
  );
  const projectMap = useMemo(
    () => new Map(projects.map((p) => [p.id, p])),
    [projects]
  );

  const selectedProject =
    selectedProjectId !== 'all' ? projectMap.get(selectedProjectId) : undefined;
  const selectedProjectStats = selectedProject
    ? computeProjectStats(selectedProject, tasks)
    : null;

  const filters: TaskFilters = {
    query: globalSearch,
    projectId: selectedProjectId,
    priority: priorityFilter,
    status: viewMode === 'list' ? statusFilter : 'all',
    assigneeId: assigneeFilter,
    overdueOnly,
  };

  const filteredTasks = useMemo(
    () => filterTasks(tasks, filters),
    [tasks, filters]
  );

  const hasActiveFilters =
    globalSearch.trim() !== '' ||
    priorityFilter !== 'all' ||
    assigneeFilter !== 'all' ||
    statusFilter !== 'all' ||
    overdueOnly;

  const clearFilters = () => {
    onGlobalSearchChange('');
    setPriorityFilter('all');
    setAssigneeFilter('all');
    setStatusFilter('all');
    setOverdueOnly(false);
  };

  const handleDragStart = (e: DragEvent<HTMLElement>, taskId: string) => {
    setDraggingTaskId(taskId);
    e.dataTransfer.setData('text/plain', taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: DragEvent<HTMLElement>, status: TaskStatus) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverColumn !== status) {
      setDragOverColumn(status);
    }
  };

  const handleDrop = (e: DragEvent<HTMLElement>, targetStatus: TaskStatus) => {
    e.preventDefault();
    const droppedId = e.dataTransfer.getData('text/plain') || draggingTaskId;
    if (droppedId) {
      onMoveTask(droppedId, targetStatus);
    }
    setDraggingTaskId(null);
    setDragOverColumn(null);
  };

  return (
    <div className="space-y-5">
      {/* Header & Project Context */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {selectedProject ? selectedProject.name : 'Kanban Board'}
            </h1>
            {selectedProjectStats && (
              <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                {selectedProjectStats.completedTasks}/{selectedProjectStats.totalTasks} done ·{' '}
                {selectedProjectStats.progress}%
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Drag and drop cards across columns or switch to List view for bulk status updates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            className="flex items-center gap-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 p-1"
            role="group"
            aria-label="Board or List view switcher"
          >
            <button
              type="button"
              onClick={() => setViewMode('board')}
              aria-pressed={viewMode === 'board'}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'board'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Board</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-pressed={viewMode === 'list'}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span>List</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onOpenNewTask('todo')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>Add Task</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
        <div className="flex items-center gap-2">
          <label htmlFor="kanban-project-filter" className="text-xs font-medium text-slate-500">
            Project
          </label>
          <select
            id="kanban-project-filter"
            value={selectedProjectId}
            onChange={(e) => onSelectProject(e.target.value)}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
          >
            <option value="all">All Projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="kanban-priority-filter" className="text-xs font-medium text-slate-500">
            Priority
          </label>
          <select
            id="kanban-priority-filter"
            value={priorityFilter}
            onChange={(e) =>
              setPriorityFilter(e.target.value as TaskPriority | 'all')
            }
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
          >
            <option value="all">All Priorities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="kanban-assignee-filter" className="text-xs font-medium text-slate-500">
            Assignee
          </label>
          <select
            id="kanban-assignee-filter"
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
          >
            <option value="all">All Members</option>
            <option value="unassigned">Unassigned</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>

        {viewMode === 'list' && (
          <div className="flex items-center gap-2">
            <label htmlFor="kanban-status-filter" className="text-xs font-medium text-slate-500">
              Status
            </label>
            <select
              id="kanban-status-filter"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as TaskStatus | 'all')
              }
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="backlog">Backlog</option>
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>
        )}

        <button
          type="button"
          onClick={() => setOverdueOnly((prev) => !prev)}
          aria-pressed={overdueOnly}
          className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
            overdueOnly
              ? 'border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300'
              : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Overdue Only
        </button>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        )}

        <span className="ml-auto font-mono text-xs tabular-nums text-slate-400">
          {filteredTasks.length} {filteredTasks.length === 1 ? 'task' : 'tasks'}
        </span>
      </div>

      {/* Board View */}
      {viewMode === 'board' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
          {COLUMNS.map((column) => {
            const columnTasks = filteredTasks.filter(
              (t) => t.status === column.id
            );
            const isOver = dragOverColumn === column.id;

            return (
              <section
                key={column.id}
                aria-label={`${column.title} column`}
                data-testid={`kanban-column-${column.id}`}
                onDragOver={(e) => handleDragOver(e, column.id)}
                onDragLeave={() => setDragOverColumn(null)}
                onDrop={(e) => handleDrop(e, column.id)}
                className={`flex flex-col rounded-xl border transition-colors min-h-[340px] ${
                  isOver
                    ? 'border-blue-500 bg-blue-50/40 dark:bg-blue-950/20'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/60'
                }`}
              >
                {/* Column Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200/80 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-2 w-2 rounded-full ${column.dotColor}`}
                      aria-hidden="true"
                    />
                    <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {column.title}
                    </h2>
                    <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                      {columnTasks.length}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenNewTask(column.id)}
                    aria-label={`Add task to ${column.title}`}
                    className="rounded-md p-1 text-slate-500 hover:bg-white dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                {/* Cards */}
                <div className="flex-1 p-3 space-y-3">
                  {columnTasks.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-slate-300/80 dark:border-slate-700/80 py-8 px-4 text-center text-xs text-slate-400">
                      Drop tasks here or click + to add.
                    </div>
                  ) : (
                    columnTasks.map((task) => {
                      const assignee = task.assigneeId
                        ? memberMap.get(task.assigneeId)
                        : null;
                      const project = projectMap.get(task.projectId);
                      const sub = computeSubtaskProgress(task);
                      const overdue = isTaskOverdue(task);
                      const isDragging = draggingTaskId === task.id;

                      return (
                        <article
                          key={task.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, task.id)}
                          onDragEnd={() => {
                            setDraggingTaskId(null);
                            setDragOverColumn(null);
                          }}
                          data-testid={`task-card-${task.id}`}
                          className={`rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 transition-all cursor-grab active:cursor-grabbing ${
                            isDragging ? 'opacity-50 scale-[0.98]' : 'hover:border-slate-300 dark:hover:border-slate-700'
                          }`}
                        >
                          {/* Top metadata row: unboxed text with separators */}
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <div className="flex items-center gap-1.5 shrink-0 text-slate-500 dark:text-slate-400">
                              <span className="font-mono font-medium text-slate-600 dark:text-slate-300">
                                {task.code}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className={PRIORITY_TEXT_TONE[task.priority]}>
                                {PRIORITY_LABELS[task.priority]}
                              </span>
                            </div>
                            {selectedProjectId === 'all' && project && (
                              <span className="flex items-center gap-1 text-[11px] text-slate-400 min-w-0">
                                <span
                                  className="h-2 w-2 rounded-sm shrink-0"
                                  style={{ backgroundColor: project.color }}
                                />
                                <span className="truncate">{project.name}</span>
                              </span>
                            )}
                          </div>

                          {/* Title button */}
                          <button
                            type="button"
                            onClick={() => onOpenTask(task.id)}
                            className="mt-2 block w-full text-left font-display text-sm font-semibold text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 focus:outline-none focus-visible:underline"
                          >
                            {task.title}
                          </button>

                          {task.description && (
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                              {task.description}
                            </p>
                          )}

                          {task.tags.length > 0 && (
                            <div className="mt-2.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {task.tags.join(' · ')}
                            </div>
                          )}

                          {/* Footer: Assignee, Due date, Subtasks, Comments */}
                          <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <Avatar member={assignee} size="xs" />
                              <span
                                className={`font-mono text-[11px] tabular-nums truncate ${
                                  overdue
                                    ? 'font-semibold text-rose-600 dark:text-rose-400'
                                    : 'text-slate-500 dark:text-slate-400'
                                }`}
                              >
                                {overdue ? `Overdue ${task.dueDate.slice(5)}` : task.dueDate.slice(5)}
                              </span>
                            </div>

                            <div className="flex items-center gap-2.5 text-[11px] font-mono tabular-nums text-slate-400 shrink-0">
                              {sub.total > 0 && (
                                <span
                                  className="inline-flex items-center gap-1"
                                  title={`${sub.completed} of ${sub.total} subtasks completed`}
                                >
                                  <CheckSquare className="h-3 w-3" />
                                  {sub.completed}/{sub.total}
                                </span>
                              )}
                              {task.comments.length > 0 && (
                                <span
                                  className="inline-flex items-center gap-1"
                                  title={`${task.comments.length} comments`}
                                >
                                  <MessageSquare className="h-3 w-3" />
                                  {task.comments.length}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Accessible quick status selector */}
                          <div className="mt-2.5 flex items-center justify-between gap-2">
                            <label
                              htmlFor={`move-${task.id}`}
                              className="text-[11px] text-slate-400"
                            >
                              Move to
                            </label>
                            <select
                              id={`move-${task.id}`}
                              aria-label={`Change status for ${task.title}`}
                              value={task.status}
                              onChange={(e) =>
                                onMoveTask(task.id, e.target.value as TaskStatus)
                              }
                              className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-300 focus:border-blue-500 focus:outline-none"
                            >
                              <option value="backlog">Backlog</option>
                              <option value="todo">To Do</option>
                              <option value="in_progress">In Progress</option>
                              <option value="done">Done</option>
                            </select>
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        /* List View */
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Task</th>
                <th className="py-3 px-4">Project</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Assignee</th>
                <th className="py-3 px-4 text-right">Due Date</th>
                <th className="py-3 px-4 text-right">Subtasks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {filteredTasks.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="py-10 text-center text-sm text-slate-500"
                  >
                    No tasks match your active filters.
                  </td>
                </tr>
              ) : (
                filteredTasks.map((task) => {
                  const project = projectMap.get(task.projectId);
                  const assignee = task.assigneeId
                    ? memberMap.get(task.assigneeId)
                    : null;
                  const sub = computeSubtaskProgress(task);
                  const overdue = isTaskOverdue(task);

                  return (
                    <tr
                      key={task.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-2.5 px-4 font-mono text-xs text-slate-500 whitespace-nowrap">
                        {task.code}
                      </td>
                      <td className="py-2.5 px-4">
                        <button
                          type="button"
                          onClick={() => onOpenTask(task.id)}
                          className="font-medium text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 text-left"
                        >
                          {task.title}
                        </button>
                      </td>
                      <td className="py-2.5 px-4 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {project?.name ?? '—'}
                      </td>
                      <td className="py-2.5 px-4">
                        <select
                          aria-label={`Status for ${task.title}`}
                          value={task.status}
                          onChange={(e) =>
                            onMoveTask(task.id, e.target.value as TaskStatus)
                          }
                          className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1 text-xs font-medium text-slate-700 dark:text-slate-200"
                        >
                          {Object.entries(STATUS_LABELS).map(([val, label]) => (
                            <option key={val} value={val}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td
                        className={`py-2.5 px-4 text-xs whitespace-nowrap ${PRIORITY_TEXT_TONE[task.priority]}`}
                      >
                        {PRIORITY_LABELS[task.priority]}
                      </td>
                      <td className="py-2.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Avatar member={assignee} size="xs" />
                          <span className="text-xs text-slate-700 dark:text-slate-300">
                            {assignee?.name ?? 'Unassigned'}
                          </span>
                        </div>
                      </td>
                      <td
                        className={`py-2.5 px-4 text-right font-mono text-xs tabular-nums whitespace-nowrap ${
                          overdue
                            ? 'font-semibold text-rose-600 dark:text-rose-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {task.dueDate}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono text-xs tabular-nums text-slate-500 whitespace-nowrap">
                        {sub.total > 0 ? `${sub.completed}/${sub.total}` : '—'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
