import {
  Calendar,
  CheckSquare,
  MessageSquare,
  Plus,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  computeSubtaskProgress,
  formatRelativeTime,
  isTaskOverdue,
} from '../../services/analytics';
import type {
  Member,
  Project,
  Task,
  TaskPriority,
  TaskStatus,
} from '../../types/devboard';
import { Avatar } from '../common/Avatar';

interface TaskDetailModalProps {
  task: Task | null;
  projects: Project[];
  members: Member[];
  onClose: () => void;
  onUpdateTask: (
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
  ) => void;
  onDeleteTask: (taskId: string) => void;
  onAddSubtask: (taskId: string, title: string) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onDeleteSubtask: (taskId: string, subtaskId: string) => void;
  onAddComment: (taskId: string, text: string) => void;
}

export function TaskDetailModal({
  task,
  projects,
  members,
  onClose,
  onUpdateTask,
  onDeleteTask,
  onAddSubtask,
  onToggleSubtask,
  onDeleteSubtask,
  onAddComment,
}: TaskDetailModalProps) {
  const [titleDraft, setTitleDraft] = useState('');
  const [descDraft, setDescDraft] = useState('');
  const [tagsDraft, setTagsDraft] = useState('');
  const [subtaskTitle, setSubtaskTitle] = useState('');
  const [commentText, setCommentText] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (task) {
      setTitleDraft(task.title);
      setDescDraft(task.description);
      setTagsDraft(task.tags.join(', '));
      setSubtaskTitle('');
      setCommentText('');
      setConfirmDelete(false);
    }
  }, [task?.id]);

  if (!task) return null;

  const project = projects.find((p) => p.id === task.projectId);
  const memberMap = new Map(members.map((m) => [m.id, m]));
  const subProgress = computeSubtaskProgress(task);
  const overdue = isTaskOverdue(task);

  const handleSaveTitle = () => {
    if (titleDraft.trim() && titleDraft.trim() !== task.title) {
      onUpdateTask(task.id, { title: titleDraft.trim() });
    } else {
      setTitleDraft(task.title);
    }
  };

  const handleSaveDescription = () => {
    if (descDraft.trim() !== task.description) {
      onUpdateTask(task.id, { description: descDraft.trim() });
    }
  };

  const handleSaveTags = () => {
    const parsed = tagsDraft
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    if (parsed.join(',') !== task.tags.join(',')) {
      onUpdateTask(task.id, { tags: parsed });
    }
  };

  const handleSubtaskSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!subtaskTitle.trim()) return;
    onAddSubtask(task.id, subtaskTitle);
    setSubtaskTitle('');
  };

  const handleCommentSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onAddComment(task.id, commentText);
    setCommentText('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-detail-heading"
    >
      <div className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 px-6 py-4">
          <div className="flex items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400 min-w-0">
            <span className="font-mono font-medium text-slate-700 dark:text-slate-300">
              {task.code}
            </span>
            <span aria-hidden="true">·</span>
            {project && (
              <span className="flex items-center gap-1.5 truncate">
                <span
                  className="h-2 w-2 rounded-sm shrink-0"
                  style={{ backgroundColor: project.color }}
                />
                <span className="truncate">{project.name}</span>
              </span>
            )}
            <span aria-hidden="true">·</span>
            <span className="font-mono">
              Updated {formatRelativeTime(task.updatedAt)}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                aria-label={`Delete task ${task.title}`}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onDeleteTask(task.id);
                    onClose();
                  }}
                  className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  Confirm Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium"
                >
                  Cancel
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close task detail dialog"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Column */}
            <div className="lg:col-span-2 space-y-6">
              <div>
                <label htmlFor="task-detail-title" className="sr-only">
                  Task Title
                </label>
                <input
                  id="task-detail-title"
                  type="text"
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  onBlur={handleSaveTitle}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.currentTarget.blur();
                    }
                  }}
                  className="w-full rounded-lg border border-transparent bg-transparent px-2 py-1 -mx-2 font-display text-xl font-semibold text-slate-900 dark:text-slate-100 hover:border-slate-200 dark:hover:border-slate-700 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-950 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="task-detail-description"
                  className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5"
                >
                  Description
                </label>
                <textarea
                  id="task-detail-description"
                  rows={3}
                  value={descDraft}
                  onChange={(e) => setDescDraft(e.target.value)}
                  onBlur={handleSaveDescription}
                  placeholder="Add task details, technical notes, or acceptance criteria..."
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm leading-relaxed text-slate-800 dark:text-slate-200 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-950 focus:outline-none"
                />
              </div>

              {/* Subtasks */}
              <div className="border-t border-slate-200 dark:border-slate-800 pt-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <CheckSquare className="h-4 w-4 text-slate-500" />
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Subtasks
                    </h3>
                  </div>
                  <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                    {subProgress.completed}/{subProgress.total} ({subProgress.percent}%)
                  </span>
                </div>

                {subProgress.total > 0 && (
                  <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-blue-600 transition-all duration-200"
                      style={{ width: `${subProgress.percent}%` }}
                    />
                  </div>
                )}

                <ul className="space-y-1.5 mb-3">
                  {task.subtasks.length === 0 ? (
                    <li className="text-xs text-slate-400 py-1">
                      No subtasks yet. Break this task into steps below.
                    </li>
                  ) : (
                    task.subtasks.map((sub) => (
                      <li
                        key={sub.id}
                        className="group flex items-center justify-between gap-2 rounded-lg border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 px-3 py-2"
                      >
                        <label className="flex flex-1 items-center gap-2.5 cursor-pointer min-w-0">
                          <input
                            type="checkbox"
                            checked={sub.completed}
                            onChange={() => onToggleSubtask(task.id, sub.id)}
                            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                          />
                          <span
                            className={`text-sm truncate ${
                              sub.completed
                                ? 'line-through text-slate-400 dark:text-slate-500'
                                : 'text-slate-800 dark:text-slate-200'
                            }`}
                          >
                            {sub.title}
                          </span>
                        </label>
                        <button
                          type="button"
                          onClick={() => onDeleteSubtask(task.id, sub.id)}
                          aria-label={`Delete subtask ${sub.title}`}
                          className="rounded p-1 text-slate-400 opacity-70 hover:opacity-100 hover:text-rose-600"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))
                  )}
                </ul>

                <form onSubmit={handleSubtaskSubmit} className="flex gap-2">
                  <input
                    type="text"
                    value={subtaskTitle}
                    onChange={(e) => setSubtaskTitle(e.target.value)}
                    placeholder="Add a subtask..."
                    aria-label="New subtask title"
                    className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Subtask
                  </button>
                </form>
              </div>

              {/* Comments */}
              <div className="border-t border-slate-200 dark:border-slate-800 pt-5">
                <div className="flex items-center gap-2 mb-3">
                  <MessageSquare className="h-4 w-4 text-slate-500" />
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Comments ({task.comments.length})
                  </h3>
                </div>

                <div className="space-y-3 mb-4">
                  {task.comments.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      No comments yet. Start the discussion below.
                    </p>
                  ) : (
                    task.comments.map((com) => {
                      const author = memberMap.get(com.authorId);
                      return (
                        <div
                          key={com.id}
                          className="flex items-start gap-3 rounded-lg border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3"
                        >
                          <Avatar member={author} size="sm" />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                {author?.name ?? 'Unknown Member'}
                              </span>
                              <span className="font-mono text-[11px] text-slate-400">
                                {formatRelativeTime(com.createdAt)}
                              </span>
                            </div>
                            <p className="mt-1 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                              {com.text}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <form onSubmit={handleCommentSubmit} className="flex gap-2">
                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Write a comment..."
                    aria-label="New comment"
                    className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 whitespace-nowrap shrink-0"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Post
                  </button>
                </form>
              </div>
            </div>

            {/* Metadata Sidebar */}
            <div className="space-y-4 lg:border-l lg:border-slate-200 dark:lg:border-slate-800 lg:pl-6">
              <div>
                <label
                  htmlFor="task-detail-status"
                  className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1"
                >
                  Status
                </label>
                <select
                  id="task-detail-status"
                  value={task.status}
                  onChange={(e) =>
                    onUpdateTask(task.id, {
                      status: e.target.value as TaskStatus,
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
                >
                  <option value="backlog">Backlog</option>
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="task-detail-priority"
                  className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1"
                >
                  Priority
                </label>
                <select
                  id="task-detail-priority"
                  value={task.priority}
                  onChange={(e) =>
                    onUpdateTask(task.id, {
                      priority: e.target.value as TaskPriority,
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="task-detail-assignee"
                  className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1"
                >
                  Assignee
                </label>
                <select
                  id="task-detail-assignee"
                  value={task.assigneeId ?? ''}
                  onChange={(e) =>
                    onUpdateTask(task.id, {
                      assigneeId: e.target.value || null,
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
                >
                  <option value="">Unassigned</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.role})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="task-detail-project"
                  className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1"
                >
                  Project
                </label>
                <select
                  id="task-detail-project"
                  value={task.projectId}
                  onChange={(e) =>
                    onUpdateTask(task.id, { projectId: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="task-detail-due"
                  className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400 mb-1"
                >
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    Due Date
                  </span>
                  {overdue && (
                    <span className="font-semibold text-rose-600 dark:text-rose-400">
                      Overdue
                    </span>
                  )}
                </label>
                <input
                  id="task-detail-due"
                  type="date"
                  value={task.dueDate}
                  onChange={(e) =>
                    onUpdateTask(task.id, { dueDate: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="task-detail-tags"
                  className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1"
                >
                  Tags (comma separated)
                </label>
                <input
                  id="task-detail-tags"
                  type="text"
                  value={tagsDraft}
                  onChange={(e) => setTagsDraft(e.target.value)}
                  onBlur={handleSaveTags}
                  placeholder="Frontend, Auth"
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
