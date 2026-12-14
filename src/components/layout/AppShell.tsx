import {
  Activity,
  Bell,
  CalendarDays,
  Check,
  Download,
  FolderKanban,
  Kanban,
  LayoutDashboard,
  Menu,
  Moon,
  Plus,
  RotateCcw,
  Search,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';
import { formatRelativeTime } from '../../services/analytics';
import type {
  AppSection,
  Member,
  NotificationItem,
  Project,
  Task,
  ThemeMode,
} from '../../types/devboard';
import { Avatar } from '../common/Avatar';

interface AppShellProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  projects: Project[];
  tasks: Task[];
  members: Member[];
  currentMember: Member;
  onSwitchCurrentMember: (memberId: string) => void;
  selectedProjectId: string | 'all';
  onSelectProject: (projectId: string | 'all') => void;
  globalSearch: string;
  onGlobalSearchChange: (q: string) => void;
  onOpenTask: (taskId: string) => void;
  onOpenNewTask: () => void;
  notifications: NotificationItem[];
  onMarkNotificationsRead: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onExportCsv: () => void;
  onRequestResetDemo: () => void;
  children: ReactNode;
}

const NAV_ITEMS: {
  id: AppSection;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'kanban', label: 'Kanban Board', icon: Kanban },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'team', label: 'Team', icon: Users },
  { id: 'activity', label: 'Activity Log', icon: Activity },
];

export function AppShell({
  activeSection,
  onNavigate,
  projects,
  tasks,
  members,
  currentMember,
  onSwitchCurrentMember,
  selectedProjectId,
  onSelectProject,
  globalSearch,
  onGlobalSearchChange,
  onOpenTask,
  onOpenNewTask,
  notifications,
  onMarkNotificationsRead,
  theme,
  onToggleTheme,
  onExportCsv,
  onRequestResetDemo,
  children,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  const activeProjects = useMemo(
    () => projects.filter((p) => p.status === 'active'),
    [projects]
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const searchResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return { tasks: [], projects: [] };
    return {
      tasks: tasks
        .filter((t) =>
          `${t.code} ${t.title} ${t.tags.join(' ')}`.toLowerCase().includes(q)
        )
        .slice(0, 5),
      projects: projects
        .filter((p) => p.name.toLowerCase().includes(q))
        .slice(0, 3),
    };
  }, [globalSearch, tasks, projects]);

  const activeLabel =
    NAV_ITEMS.find((item) => item.id === activeSection)?.label ?? 'Dashboard';

  const selectedProjectName =
    selectedProjectId !== 'all'
      ? projects.find((p) => p.id === selectedProjectId)?.name
      : null;

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
      <div className="flex h-16 items-center justify-between px-5 border-b border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => {
            onNavigate('dashboard');
            setMobileMenuOpen(false);
          }}
          className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white font-display font-bold text-sm">
            DB
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0">
            DevBoard
          </span>
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6" aria-label="Main Navigation">
        <div className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onNavigate(item.id);
                  setMobileMenuOpen(false);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div>
          <div className="px-3 mb-2 flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
              Active Projects
            </span>
            <span className="text-xs font-mono tabular-nums text-slate-400 dark:text-slate-500">
              {activeProjects.length}
            </span>
          </div>
          <div className="space-y-1">
            {activeProjects.map((proj) => {
              const isSelected =
                activeSection === 'kanban' && selectedProjectId === proj.id;
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => {
                    onSelectProject(proj.id);
                    onNavigate('kanban');
                    setMobileMenuOpen(false);
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                    isSelected
                      ? 'bg-slate-100 dark:bg-slate-800 font-medium text-slate-900 dark:text-slate-100'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-sm"
                    style={{ backgroundColor: proj.color }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{proj.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      <div className="border-t border-slate-200 dark:border-slate-800 p-4 space-y-3">
        <div className="flex items-center gap-2.5">
          <Avatar member={currentMember} size="md" />
          <div className="min-w-0 flex-1">
            <label htmlFor="active-member-select" className="sr-only">
              Active Workspace Role
            </label>
            <select
              id="active-member-select"
              value={currentMember.id}
              onChange={(e) => onSwitchCurrentMember(e.target.value)}
              className="w-full truncate rounded-md bg-transparent text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
            >
              {members.map((m) => (
                <option
                  key={m.id}
                  value={m.id}
                  className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                >
                  {m.name} ({m.role})
                </option>
              ))}
            </select>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
              {currentMember.role} · Simulated Access
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:hidden pt-1">
          <button
            type="button"
            onClick={() => {
              onExportCsv();
              setMobileMenuOpen(false);
            }}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onRequestResetDemo();
              setMobileMenuOpen(false);
            }}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Demo</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw]">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 px-4 sm:px-6 backdrop-blur">
          {/* Left: Mobile menu + Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-400 dark:text-slate-500 whitespace-nowrap">
                Workspace
              </span>
              <span className="hidden sm:inline text-slate-300 dark:text-slate-700">
                /
              </span>
              <span className="font-display font-semibold text-slate-900 dark:text-slate-100 truncate">
                {activeLabel}
              </span>
              {activeSection === 'kanban' && selectedProjectName && (
                <>
                  <span className="hidden md:inline text-slate-300 dark:text-slate-700">
                    /
                  </span>
                  <span className="hidden md:inline text-slate-600 dark:text-slate-400 truncate max-w-[180px]">
                    {selectedProjectName}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Center: Global Search */}
          <div className="relative hidden md:block w-full max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={globalSearch}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
              onChange={(e) => onGlobalSearchChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && globalSearch.trim()) {
                  onNavigate('kanban');
                  setSearchFocused(false);
                }
              }}
              placeholder="Search tasks, tags, or projects..."
              aria-label="Global search"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 py-1.5 pl-9 pr-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />

            {searchFocused &&
              globalSearch.trim().length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 shadow-lg z-40">
                  {searchResults.projects.length === 0 &&
                  searchResults.tasks.length === 0 ? (
                    <p className="px-3 py-4 text-center text-xs text-slate-500 dark:text-slate-400">
                      No matching tasks or projects.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {searchResults.projects.length > 0 && (
                        <div>
                          <div className="px-2 py-1 text-[11px] font-medium text-slate-400">
                            Projects
                          </div>
                          {searchResults.projects.map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              onMouseDown={() => {
                                onSelectProject(p.id);
                                onNavigate('kanban');
                              }}
                              className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              <span
                                className="h-2.5 w-2.5 rounded-sm shrink-0"
                                style={{ backgroundColor: p.color }}
                              />
                              <span className="truncate font-medium">
                                {p.name}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                      {searchResults.tasks.length > 0 && (
                        <div>
                          <div className="px-2 py-1 text-[11px] font-medium text-slate-400">
                            Tasks
                          </div>
                          {searchResults.tasks.map((t) => (
                            <button
                              key={t.id}
                              type="button"
                              onMouseDown={() => onOpenTask(t.id)}
                              className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              <span className="truncate">{t.title}</span>
                              <span className="font-mono text-xs text-slate-400 shrink-0">
                                {t.code}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotificationsOpen((prev) => !prev)}
                aria-label={`Notifications (${unreadCount} unread)`}
                className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-semibold text-white tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 shadow-xl z-50">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                    <span className="text-sm font-semibold">Notifications</span>
                    <button
                      type="button"
                      onClick={onMarkNotificationsRead}
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Mark all read
                    </button>
                  </div>
                  <div className="mt-2 max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                    {notifications.length === 0 ? (
                      <p className="py-6 text-center text-xs text-slate-500">
                        All caught up.
                      </p>
                    ) : (
                      notifications.slice(0, 8).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            setNotificationsOpen(false);
                            if (n.taskId) {
                              onOpenTask(n.taskId);
                            } else if (n.projectId) {
                              onSelectProject(n.projectId);
                              onNavigate('kanban');
                            }
                          }}
                          className={`w-full py-2.5 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60 px-1.5 rounded ${
                            n.read ? 'opacity-70' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                              {n.title}
                            </span>
                            <span className="text-[11px] font-mono text-slate-400 shrink-0">
                              {formatRelativeTime(n.createdAt)}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                            {n.message}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Theme toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
              }
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            {/* Export CSV */}
            <button
              type="button"
              onClick={onExportCsv}
              className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </button>

            {/* Reset Demo */}
            <button
              type="button"
              onClick={onRequestResetDemo}
              className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Demo</span>
            </button>

            {/* Primary CTA */}
            <button
              type="button"
              onClick={onOpenNewTask}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 text-xs font-semibold text-white hover:bg-blue-700 whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" />
              <span>New Task</span>
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
