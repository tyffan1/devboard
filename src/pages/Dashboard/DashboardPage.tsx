import { ArrowRight, CalendarClock, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  computeProductivitySeries,
  computeProjectStats,
  computeWorkspaceMetrics,
  formatRelativeTime,
  getUpcomingDeadlines,
  isTaskOverdue,
  PRIORITY_LABELS,
  STATUS_LABELS,
} from '../../services/analytics';
import type {
  ActivityItem,
  AppSection,
  Member,
  Project,
  Task,
} from '../../types/devboard';
import { Avatar } from '../../components/common/Avatar';

interface DashboardPageProps {
  projects: Project[];
  tasks: Task[];
  members: Member[];
  activities: ActivityItem[];
  onOpenTask: (taskId: string) => void;
  onOpenProjectBoard: (projectId: string) => void;
  onOpenNewTask: () => void;
  onNavigate: (section: AppSection) => void;
}

export function DashboardPage({
  projects,
  tasks,
  members,
  activities,
  onOpenTask,
  onOpenProjectBoard,
  onOpenNewTask,
  onNavigate,
}: DashboardPageProps) {
  const [chartRange, setChartRange] = useState<7 | 30>(7);

  const metrics = useMemo(
    () => computeWorkspaceMetrics(projects, tasks),
    [projects, tasks]
  );

  const series = useMemo(
    () => computeProductivitySeries(tasks, chartRange),
    [tasks, chartRange]
  );

  const maxSeriesVal = useMemo(() => {
    const max = Math.max(
      1,
      ...series.map((pt) => Math.max(pt.completed, pt.created))
    );
    return max;
  }, [series]);

  const upcomingDeadlines = useMemo(
    () => getUpcomingDeadlines(tasks, 6),
    [tasks]
  );

  const recentProjects = useMemo(
    () =>
      [...projects]
        .filter((p) => p.status === 'active')
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        .slice(0, 4),
    [projects]
  );

  const memberMap = useMemo(
    () => new Map(members.map((m) => [m.id, m])),
    [members]
  );
  const projectMap = useMemo(
    () => new Map(projects.map((p) => [p.id, p])),
    [projects]
  );

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Workspace Overview
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Live project velocity, upcoming deadlines, and recent team updates.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('kanban')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <span>Open Kanban Board</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onOpenNewTask}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Quick Task</span>
          </button>
        </div>
      </div>

      {/* 4 Dynamic KPI Cards */}
      <section aria-label="Workspace Key Metrics">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Projects
            </span>
            <div className="mt-2 flex items-baseline justify-between gap-2">
              <span className="font-mono text-3xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {metrics.totalProjects}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {metrics.activeProjects} active
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Active Tasks
            </span>
            <div className="mt-2 flex items-baseline justify-between gap-2">
              <span className="font-mono text-3xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {metrics.activeTasks}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                of {metrics.totalTasks} total
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Completed Tasks
            </span>
            <div className="mt-2 flex items-baseline justify-between gap-2">
              <span className="font-mono text-3xl font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                {metrics.completedTasks}
              </span>
              <span className="font-mono text-xs tabular-nums text-emerald-700 dark:text-emerald-400">
                {metrics.completionRate}% rate
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Overdue Tasks
            </span>
            <div className="mt-2 flex items-baseline justify-between gap-2">
              <span
                className={`font-mono text-3xl font-semibold tabular-nums ${
                  metrics.overdueTasks > 0
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-slate-900 dark:text-slate-100'
                }`}
              >
                {metrics.overdueTasks}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {metrics.overdueTasks > 0 ? 'Needs review' : 'On schedule'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Productivity Chart + Upcoming Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Productivity Chart */}
        <section className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Productivity
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Tasks completed vs created over the last {chartRange} days
              </p>
            </div>
            <div
              className="flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-1"
              role="group"
              aria-label="Productivity chart time window"
            >
              <button
                type="button"
                onClick={() => setChartRange(7)}
                aria-pressed={chartRange === 7}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  chartRange === 7
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                7 Days
              </button>
              <button
                type="button"
                onClick={() => setChartRange(30)}
                aria-pressed={chartRange === 30}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  chartRange === 30
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                30 Days
              </button>
            </div>
          </div>

          <div className="flex items-center gap-5 text-xs text-slate-500 dark:text-slate-400 mb-4">
            <span className="inline-flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-sm bg-blue-600" />
              Completed ({series.reduce((sum, s) => sum + s.completed, 0)})
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-sm bg-slate-300 dark:bg-slate-600" />
              Created ({series.reduce((sum, s) => sum + s.created, 0)})
            </span>
          </div>

          {/* Bar Chart */}
          <div
            className="h-48 flex items-end gap-1 sm:gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 pt-4"
            aria-label={`Productivity bar chart for last ${chartRange} days`}
          >
            {series.map((pt, index) => {
              const compHeight = Math.round((pt.completed / maxSeriesVal) * 100);
              const createdHeight = Math.round((pt.created / maxSeriesVal) * 100);
              const showLabel =
                chartRange === 7 ||
                index === 0 ||
                index === series.length - 1 ||
                index % 5 === 0;

              return (
                <div
                  key={pt.date}
                  className="group relative flex-1 h-full flex flex-col justify-end items-center"
                >
                  <div className="w-full flex items-end justify-center gap-0.5 h-full">
                    <div
                      title={`${pt.label}: ${pt.completed} completed`}
                      className="w-full max-w-[14px] rounded-t bg-blue-600 transition-all duration-200"
                      style={{
                        height: `${pt.completed > 0 ? Math.max(10, compHeight) : 2}%`,
                        opacity: pt.completed > 0 ? 1 : 0.18,
                      }}
                    />
                    <div
                      title={`${pt.label}: ${pt.created} created`}
                      className="w-full max-w-[14px] rounded-t bg-slate-300 dark:bg-slate-600 transition-all duration-200"
                      style={{
                        height: `${pt.created > 0 ? Math.max(10, createdHeight) : 2}%`,
                        opacity: pt.created > 0 ? 0.9 : 0.15,
                      }}
                    />
                  </div>
                  <span className="mt-2 h-4 text-[10px] font-mono tabular-nums text-slate-400 whitespace-nowrap">
                    {showLabel ? pt.label : ''}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Upcoming Deadlines */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-slate-500" />
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Upcoming Deadlines
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('calendar')}
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
            >
              Calendar
            </button>
          </div>

          <div className="flex-1 divide-y divide-slate-100 dark:divide-slate-800">
            {upcomingDeadlines.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                No upcoming active deadlines.
              </p>
            ) : (
              upcomingDeadlines.map((task) => {
                const overdue = isTaskOverdue(task);
                const assignee = task.assigneeId
                  ? memberMap.get(task.assigneeId)
                  : null;
                const project = projectMap.get(task.projectId);

                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => onOpenTask(task.id)}
                    className="flex w-full items-center justify-between gap-3 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 -mx-2 px-2 rounded-lg transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {task.title}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 min-w-0">
                        <span className="truncate">{project?.name ?? 'Project'}</span>
                        <span aria-hidden="true" className="shrink-0">·</span>
                        <span className="shrink-0">{PRIORITY_LABELS[task.priority]}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <div className="text-right">
                        <span
                          className={`block font-mono text-xs tabular-nums ${
                            overdue
                              ? 'font-semibold text-rose-600 dark:text-rose-400'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {task.dueDate.slice(5)}
                        </span>
                        {overdue && (
                          <span className="block text-[10px] font-semibold text-rose-600 dark:text-rose-400">
                            Overdue
                          </span>
                        )}
                      </div>
                      <Avatar member={assignee} size="xs" />
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>
      </div>

      {/* Active Projects + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recently Modified Projects */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Active Projects
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
            >
              Manage all
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentProjects.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                No active projects yet.
              </p>
            ) : (
              recentProjects.map((project) => {
                const stats = computeProjectStats(project, tasks);
                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => onOpenProjectBoard(project.id)}
                    className="w-full py-3.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 -mx-2 px-2 rounded-lg transition-colors"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="h-3 w-3 rounded-sm shrink-0"
                          style={{ backgroundColor: project.color }}
                        />
                        <span className="font-medium text-sm text-slate-900 dark:text-slate-100 truncate">
                          {project.name}
                        </span>
                      </div>
                      <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300 shrink-0">
                        {stats.completedTasks}/{stats.totalTasks} tasks · {stats.progress}%
                      </span>
                    </div>
                    <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${stats.progress}%`,
                          backgroundColor: project.color,
                        }}
                      />
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* Recent Activity */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Recent Activity
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('activity')}
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
            >
              View full log
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {activities.slice(0, 6).map((act) => {
              const actor = memberMap.get(act.actorId);
              const linkedTask = act.taskId
                ? tasks.find((t) => t.id === act.taskId)
                : undefined;

              return (
                <div key={act.id} className="flex items-start gap-3 py-3">
                  <Avatar member={actor} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {actor?.name ?? 'System'}
                      </span>
                      <span className="font-mono text-[11px] tabular-nums text-slate-400 shrink-0">
                        {formatRelativeTime(act.createdAt)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
                      {linkedTask ? (
                        <button
                          type="button"
                          onClick={() => onOpenTask(linkedTask.id)}
                          className="text-left hover:text-blue-600 dark:hover:text-blue-400 hover:underline"
                        >
                          {act.summary}
                        </button>
                      ) : (
                        act.summary
                      )}
                    </p>
                    {linkedTask && (
                      <span className="text-[11px] text-slate-400">
                        {linkedTask.code} · {STATUS_LABELS[linkedTask.status]}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
