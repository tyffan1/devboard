import { useMemo, useState } from 'react';
import { Avatar } from '../../components/common/Avatar';
import { formatRelativeTime } from '../../services/analytics';
import type {
  ActivityItem,
  Member,
  Project,
  Task,
} from '../../types/devboard';

interface ActivityPageProps {
  activities: ActivityItem[];
  members: Member[];
  projects: Project[];
  tasks: Task[];
  onOpenTask: (taskId: string) => void;
}

type CategoryFilter = 'all' | 'tasks' | 'projects' | 'team';

export function ActivityPage({
  activities,
  members,
  projects,
  tasks,
  onOpenTask,
}: ActivityPageProps) {
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [actorFilter, setActorFilter] = useState<string>('all');
  const [projectFilter, setProjectFilter] = useState<string>('all');

  const memberMap = useMemo(
    () => new Map(members.map((m) => [m.id, m])),
    [members]
  );
  const projectMap = useMemo(
    () => new Map(projects.map((p) => [p.id, p])),
    [projects]
  );
  const taskSet = useMemo(() => new Set(tasks.map((t) => t.id)), [tasks]);

  const filtered = useMemo(() => {
    return activities.filter((act) => {
      if (category === 'tasks' && !act.type.startsWith('task_') && act.type !== 'comment_added' && act.type !== 'subtask_toggled' && act.type !== 'assignee_changed') {
        return false;
      }
      if (category === 'projects' && !act.type.startsWith('project_')) {
        return false;
      }
      if (category === 'team' && !act.type.startsWith('member_')) {
        return false;
      }
      if (actorFilter !== 'all' && act.actorId !== actorFilter) {
        return false;
      }
      if (projectFilter !== 'all' && act.projectId !== projectFilter) {
        return false;
      }
      return true;
    });
  }, [activities, category, actorFilter, projectFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Activity Log
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Automatic audit trail of task transitions, comments, project changes, and team updates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            className="flex items-center gap-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 p-1"
            role="group"
            aria-label="Filter activity category"
          >
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'tasks', label: 'Tasks' },
                { id: 'projects', label: 'Projects' },
                { id: 'team', label: 'Team' },
              ] as const
            ).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                aria-pressed={category === cat.id}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  category === cat.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter activity by member"
            value={actorFilter}
            onChange={(e) => setActorFilter(e.target.value)}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 focus:outline-none"
          >
            <option value="all">All Members</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter activity by project"
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 focus:outline-none"
          >
            <option value="all">All Projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
        {filtered.length === 0 ? (
          <p className="py-12 text-center text-sm text-slate-500">
            No activity entries match these filters.
          </p>
        ) : (
          filtered.map((act) => {
            const actor = memberMap.get(act.actorId);
            const project = act.projectId
              ? projectMap.get(act.projectId)
              : undefined;
            const canOpenTask = act.taskId && taskSet.has(act.taskId);

            return (
              <div
                key={act.id}
                className="flex items-start justify-between gap-4 px-5 py-4"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <Avatar member={actor} size="md" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 text-sm">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {actor?.name ?? 'System'}
                      </span>
                      <span className="text-slate-600 dark:text-slate-300">
                        {canOpenTask ? (
                          <button
                            type="button"
                            onClick={() => onOpenTask(act.taskId!)}
                            className="text-left hover:text-blue-600 dark:hover:text-blue-400 hover:underline"
                          >
                            {act.summary}
                          </button>
                        ) : (
                          act.summary
                        )}
                      </span>
                    </div>
                    {act.detail && (
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {act.detail}
                      </p>
                    )}
                    {project && (
                      <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-400">
                        <span
                          className="h-2 w-2 rounded-sm"
                          style={{ backgroundColor: project.color }}
                        />
                        <span>{project.name}</span>
                      </div>
                    )}
                  </div>
                </div>

                <span className="font-mono text-xs tabular-nums text-slate-400 whitespace-nowrap shrink-0">
                  {formatRelativeTime(act.createdAt)}
                </span>
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}
