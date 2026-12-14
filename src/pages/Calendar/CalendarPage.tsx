import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Avatar } from '../../components/common/Avatar';
import { formatIsoDate } from '../../data/seedData';
import {
  isTaskOverdue,
  PRIORITY_LABELS,
  STATUS_LABELS,
} from '../../services/analytics';
import type { Member, Project, Task } from '../../types/devboard';

interface CalendarPageProps {
  projects: Project[];
  tasks: Task[];
  members: Member[];
  onOpenTask: (taskId: string) => void;
  onOpenNewTaskForDate: (dueDate: string) => void;
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function CalendarPage({
  projects,
  tasks,
  members,
  onOpenTask,
  onOpenNewTaskForDate,
}: CalendarPageProps) {
  const today = new Date();
  const todayStr = formatIsoDate(today);

  const [currentMonth, setCurrentMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [projectFilter, setProjectFilter] = useState<string>('all');

  const projectMap = useMemo(
    () => new Map(projects.map((p) => [p.id, p])),
    [projects]
  );
  const memberMap = useMemo(
    () => new Map(members.map((m) => [m.id, m])),
    [members]
  );

  const visibleTasks = useMemo(() => {
    if (projectFilter === 'all') return tasks;
    return tasks.filter((t) => t.projectId === projectFilter);
  }, [tasks, projectFilter]);

  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const task of visibleTasks) {
      if (!task.dueDate) continue;
      const list = map.get(task.dueDate) ?? [];
      list.push(task);
      map.set(task.dueDate, list);
    }
    return map;
  }, [visibleTasks]);

  // Build 42-day Monday-first grid for currentMonth
  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const startWeekday = (firstDay.getDay() + 6) % 7; // Mon=0..Sun=6
    const gridStart = new Date(year, month, 1 - startWeekday);

    const days: { date: Date; iso: string; inCurrentMonth: boolean }[] = [];
    for (let i = 0; i < 42; i++) {
      const dt = new Date(
        gridStart.getFullYear(),
        gridStart.getMonth(),
        gridStart.getDate() + i
      );
      days.push({
        date: dt,
        iso: formatIsoDate(dt),
        inCurrentMonth: dt.getMonth() === month,
      });
    }
    return days;
  }, [currentMonth]);

  const selectedDayTasks = tasksByDate.get(selectedDate) ?? [];
  const monthLabel = currentMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Deadline Calendar
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Track scheduled task deadlines across projects and inspect overdue items.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            aria-label="Filter calendar by project"
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 focus:border-blue-500 focus:outline-none"
          >
            <option value="all">All Projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1">
            <button
              type="button"
              onClick={() =>
                setCurrentMonth(
                  (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
                )
              }
              aria-label="Previous month"
              className="rounded p-1 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setCurrentMonth(
                  new Date(today.getFullYear(), today.getMonth(), 1)
                );
                setSelectedDate(todayStr);
              }}
              className="px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() =>
                setCurrentMonth(
                  (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
                )
              }
              aria-label="Next month"
              className="rounded p-1 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        {/* Monthly Grid */}
        <section className="xl:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              {monthLabel}
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Click any date to inspect tasks
            </span>
          </div>

          <div className="grid grid-cols-7 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="py-2 text-center text-xs font-medium text-slate-500 dark:text-slate-400"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 divide-x divide-y divide-slate-100 dark:divide-slate-800">
            {calendarDays.map((cell) => {
              const dayTasks = tasksByDate.get(cell.iso) ?? [];
              const isSelected = selectedDate === cell.iso;
              const isToday = cell.iso === todayStr;
              const hasOverdue = dayTasks.some((t) => isTaskOverdue(t));

              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => setSelectedDate(cell.iso)}
                  aria-label={`${cell.iso}, ${dayTasks.length} tasks`}
                  aria-pressed={isSelected}
                  className={`min-h-[92px] p-2 text-left flex flex-col justify-between transition-colors ${
                    !cell.inCurrentMonth
                      ? 'bg-slate-50/70 dark:bg-slate-950/40 text-slate-400'
                      : 'bg-white dark:bg-slate-900'
                  } ${
                    isSelected
                      ? 'ring-2 ring-inset ring-blue-600 bg-blue-50/30 dark:bg-blue-950/20'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-md font-mono text-xs tabular-nums ${
                        isToday
                          ? 'bg-blue-600 font-semibold text-white'
                          : 'font-medium'
                      }`}
                    >
                      {cell.date.getDate()}
                    </span>
                    {hasOverdue && (
                      <span className="text-[10px] font-semibold text-rose-600 dark:text-rose-400">
                        Overdue
                      </span>
                    )}
                  </div>

                  <div className="mt-1.5 space-y-1 w-full">
                    {dayTasks.slice(0, 2).map((t) => {
                      const proj = projectMap.get(t.projectId);
                      const overdue = isTaskOverdue(t);
                      return (
                        <div
                          key={t.id}
                          className={`flex items-center gap-1.5 rounded px-1.5 py-0.5 text-[11px] font-medium ${
                            overdue
                              ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                              : t.status === 'done'
                              ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 line-through'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {proj && !overdue && t.status !== 'done' && (
                            <span
                              className="h-1.5 w-1.5 rounded-[2px] shrink-0"
                              style={{ backgroundColor: proj.color }}
                              aria-hidden="true"
                            />
                          )}
                          <span className="truncate">{t.title}</span>
                        </div>
                      );
                    })}
                    {dayTasks.length > 2 && (
                      <div className="px-1 font-mono text-[10px] text-slate-400">
                        +{dayTasks.length - 2} more
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Selected Day Agenda */}
        <aside className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Tasks Due On
              </span>
              <h2 className="font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {selectedDate}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onOpenNewTaskForDate(selectedDate)}
              className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Task</span>
            </button>
          </div>

          <div className="mt-4 space-y-3">
            {selectedDayTasks.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                No tasks scheduled for {selectedDate}.
              </p>
            ) : (
              selectedDayTasks.map((task) => {
                const proj = projectMap.get(task.projectId);
                const assignee = task.assigneeId
                  ? memberMap.get(task.assigneeId)
                  : null;
                const overdue = isTaskOverdue(task);

                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => onOpenTask(task.id)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 text-left hover:border-blue-400 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-mono text-slate-500">
                        {task.code} · {STATUS_LABELS[task.status]}
                      </span>
                      {overdue && (
                        <span className="font-semibold text-rose-600 dark:text-rose-400">
                          Overdue
                        </span>
                      )}
                    </div>
                    <div className="mt-1 font-medium text-sm text-slate-900 dark:text-slate-100">
                      {task.title}
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="truncate">
                        {proj?.name ?? 'Project'} · {PRIORITY_LABELS[task.priority]}
                      </span>
                      <Avatar member={assignee} size="xs" />
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
