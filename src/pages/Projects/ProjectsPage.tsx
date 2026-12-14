import {
  Archive,
  ArchiveRestore,
  Download,
  Edit3,
  FolderOpen,
  Plus,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Avatar } from '../../components/common/Avatar';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { ProjectModal } from '../../components/projects/ProjectModal';
import {
  computeProjectStats,
  generateProjectsCsv,
} from '../../services/analytics';
import type { CreateProjectInput } from '../../services/workspaceService';
import type { Member, Project, Task } from '../../types/devboard';
import { downloadCsvFile } from '../../utils/download';

interface ProjectsPageProps {
  projects: Project[];
  tasks: Task[];
  members: Member[];
  onCreateProject: (input: CreateProjectInput) => void;
  onUpdateProject: (projectId: string, patch: Partial<CreateProjectInput>) => void;
  onToggleArchive: (projectId: string) => void;
  onDeleteProject: (projectId: string) => void;
  onOpenBoard: (projectId: string) => void;
}

export function ProjectsPage({
  projects,
  tasks,
  members,
  onCreateProject,
  onUpdateProject,
  onToggleArchive,
  onDeleteProject,
  onOpenBoard,
}: ProjectsPageProps) {
  const [filter, setFilter] = useState<'all' | 'active' | 'archived'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);

  const memberMap = useMemo(
    () => new Map(members.map((m) => [m.id, m])),
    [members]
  );

  const filteredProjects = useMemo(() => {
    if (filter === 'all') return projects;
    return projects.filter((p) => p.status === filter);
  }, [projects, filter]);

  const handleSaveProject = (
    input: CreateProjectInput,
    editingId?: string
  ) => {
    if (editingId) {
      onUpdateProject(editingId, input);
    } else {
      onCreateProject(input);
    }
  };

  const handleExportProjects = () => {
    const csv = generateProjectsCsv(projects, tasks);
    downloadCsvFile('devboard-projects.csv', csv);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Projects
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Organize client and internal initiatives with automatic task progress tracking.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            className="flex items-center gap-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 p-1"
            role="group"
            aria-label="Filter projects by status"
          >
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'active', label: 'Active' },
                { id: 'archived', label: 'Archived' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                aria-pressed={filter === tab.id}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  filter === tab.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportProjects}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingProject(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>New Project</span>
          </button>
        </div>
      </div>

      {/* Grid */}
      {filteredProjects.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-12 text-center">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            No {filter === 'all' ? '' : filter} projects found
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Create a project to start assigning tasks and tracking completion progress.
          </p>
          <button
            type="button"
            onClick={() => {
              setEditingProject(null);
              setModalOpen(true);
            }}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            <span>Create Project</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredProjects.map((project) => {
            const stats = computeProjectStats(project, tasks);
            const projectMembers = project.memberIds
              .map((id) => memberMap.get(id))
              .filter((m): m is Member => Boolean(m));

            return (
              <article
                key={project.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="h-3.5 w-3.5 rounded shrink-0"
                        style={{ backgroundColor: project.color }}
                        aria-hidden="true"
                      />
                      <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {project.name}
                      </h2>
                    </div>
                    <span
                      className={`text-xs font-medium shrink-0 ${
                        project.status === 'active'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {project.status === 'active' ? 'Active' : 'Archived'}
                    </span>
                  </div>

                  <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400 line-clamp-2 min-h-[2.5rem]">
                    {project.description || 'No project description provided.'}
                  </p>

                  <div className="mt-3 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {project.startDate} — {project.endDate}
                  </div>

                  {/* Progress */}
                  <div className="mt-5">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-medium text-slate-600 dark:text-slate-400">
                        Progress
                      </span>
                      <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {stats.progress}%
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${stats.progress}%`,
                          backgroundColor: project.color,
                        }}
                      />
                    </div>
                  </div>

                  {/* Metrics strip */}
                  <div className="mt-5 grid grid-cols-3 border-t border-b border-slate-100 dark:border-slate-800 py-3 text-center">
                    <div>
                      <div className="font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {stats.totalTasks}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Tasks
                      </div>
                    </div>
                    <div className="border-l border-r border-slate-100 dark:border-slate-800">
                      <div className="font-mono text-base font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                        {stats.completedTasks}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Completed
                      </div>
                    </div>
                    <div>
                      <div className="font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {stats.memberCount}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Members
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="mt-4 flex items-center justify-between gap-2">
                  <div className="flex -space-x-2 overflow-hidden">
                    {projectMembers.slice(0, 4).map((m) => (
                      <Avatar
                        key={m.id}
                        member={m}
                        size="sm"
                        className="ring-2 ring-white dark:ring-slate-900"
                      />
                    ))}
                    {projectMembers.length > 4 && (
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-mono font-medium text-slate-600 dark:text-slate-300 ring-2 ring-white dark:ring-slate-900">
                        +{projectMembers.length - 4}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenBoard(project.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                    >
                      <FolderOpen className="h-3.5 w-3.5" />
                      <span>Board</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProject(project);
                        setModalOpen(true);
                      }}
                      aria-label={`Edit project ${project.name}`}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleArchive(project.id)}
                      aria-label={
                        project.status === 'active'
                          ? `Archive project ${project.name}`
                          : `Restore project ${project.name}`
                      }
                      title={
                        project.status === 'active' ? 'Archive' : 'Restore'
                      }
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                    >
                      {project.status === 'active' ? (
                        <Archive className="h-4 w-4" />
                      ) : (
                        <ArchiveRestore className="h-4 w-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingProject(project)}
                      aria-label={`Delete project ${project.name}`}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ProjectModal
        open={modalOpen}
        editingProject={editingProject}
        members={members}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveProject}
      />

      <ConfirmDialog
        open={Boolean(deletingProject)}
        title="Delete Project"
        description={
          deletingProject
            ? `Deleting "${deletingProject.name}" will permanently remove the project and all of its tasks.`
            : ''
        }
        confirmLabel="Delete Project"
        onCancel={() => setDeletingProject(null)}
        onConfirm={() => {
          if (deletingProject) {
            onDeleteProject(deletingProject.id);
            setDeletingProject(null);
          }
        }}
      />
    </div>
  );
}
