import { Edit3, Plus, ShieldAlert, Trash2, X } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { Avatar } from '../../components/common/Avatar';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { isTaskOverdue, STATUS_LABELS } from '../../services/analytics';
import type { MemberInput } from '../../services/workspaceService';
import type { Member, MemberRole, Project, Task } from '../../types/devboard';

interface TeamPageProps {
  members: Member[];
  tasks: Task[];
  projects: Project[];
  currentMemberId: string;
  onAddMember: (input: MemberInput) => void;
  onUpdateMember: (memberId: string, patch: Partial<MemberInput>) => void;
  onDeleteMember: (memberId: string) => void;
  onOpenTask: (taskId: string) => void;
}

const ROLES: MemberRole[] = ['Admin', 'Manager', 'Developer', 'Designer'];

export function TeamPage({
  members,
  tasks,
  projects,
  currentMemberId,
  onAddMember,
  onUpdateMember,
  onDeleteMember,
  onOpenTask,
}: TeamPageProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [deletingMember, setDeletingMember] = useState<Member | null>(null);
  const [inspectMemberId, setInspectMemberId] = useState<string | null>(
    members[0]?.id ?? null
  );

  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<MemberRole>('Developer');
  const [title, setTitle] = useState('');
  const [formError, setFormError] = useState('');

  const projectMap = useMemo(
    () => new Map(projects.map((p) => [p.id, p])),
    [projects]
  );

  const openCreateModal = () => {
    setEditingMember(null);
    setName('');
    setEmail('');
    setRole('Developer');
    setTitle('');
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (member: Member) => {
    setEditingMember(member);
    setName(member.name);
    setEmail(member.email);
    setRole(member.role);
    setTitle(member.title);
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setFormError('Name and email are required.');
      return;
    }
    if (editingMember) {
      onUpdateMember(editingMember.id, { name, email, role, title });
    } else {
      onAddMember({ name, email, role, title });
    }
    setModalOpen(false);
  };

  const inspectedMember =
    members.find((m) => m.id === inspectMemberId) ?? members[0] ?? null;

  const inspectedTasks = useMemo(() => {
    if (!inspectedMember) return [];
    return tasks.filter((t) => t.assigneeId === inspectedMember.id);
  }, [tasks, inspectedMember]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Team Management
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Manage workspace members, roles, and individual task workloads.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Add Member</span>
        </button>
      </div>

      {/* Role Simulation Note */}
      <div className="flex items-start gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
        <ShieldAlert className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400 mt-0.5" />
        <span>
          Workspace roles (Admin, Manager, Developer, Designer) are simulated locally in this demo to demonstrate team structure and permission previews.
        </span>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        {/* Member Cards */}
        <div className="xl:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          {members.map((member) => {
            const memberTasks = tasks.filter((t) => t.assigneeId === member.id);
            const completedCount = memberTasks.filter(
              (t) => t.status === 'done'
            ).length;
            const activeCount = memberTasks.length - completedCount;
            const isSelected = inspectedMember?.id === member.id;
            const isSelf = member.id === currentMemberId;

            return (
              <article
                key={member.id}
                className={`rounded-xl border p-5 transition-colors ${
                  isSelected
                    ? 'border-blue-500 bg-white dark:bg-slate-900'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar member={member} size="lg" />
                    <div className="min-w-0">
                      <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {member.name}
                      </h2>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {member.role} · {member.title || 'Team Member'}
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] text-slate-400 truncate">
                        {member.email}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-3 border-t border-b border-slate-100 dark:border-slate-800 py-2.5 text-center">
                  <div>
                    <div className="font-mono text-sm font-semibold tabular-nums">
                      {memberTasks.length}
                    </div>
                    <div className="text-[11px] text-slate-500">Assigned</div>
                  </div>
                  <div className="border-l border-r border-slate-100 dark:border-slate-800">
                    <div className="font-mono text-sm font-semibold tabular-nums text-blue-600 dark:text-blue-400">
                      {activeCount}
                    </div>
                    <div className="text-[11px] text-slate-500">Active</div>
                  </div>
                  <div>
                    <div className="font-mono text-sm font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                      {completedCount}
                    </div>
                    <div className="text-[11px] text-slate-500">Done</div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setInspectMemberId(member.id)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    View Tasks ({memberTasks.length})
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(member)}
                      aria-label={`Edit member ${member.name}`}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={isSelf}
                      onClick={() => setDeletingMember(member)}
                      aria-label={`Remove member ${member.name}`}
                      title={
                        isSelf
                          ? 'Cannot remove active current user'
                          : `Remove ${member.name}`
                      }
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Selected Member Workload Panel */}
        <aside className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          {inspectedMember ? (
            <>
              <div className="flex items-center gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                <Avatar member={inspectedMember} size="md" />
                <div className="min-w-0">
                  <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {inspectedMember.name}&apos;s Tasks
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {inspectedMember.role} · {inspectedTasks.length} assigned
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2.5 max-h-[540px] overflow-y-auto">
                {inspectedTasks.length === 0 ? (
                  <p className="py-8 text-center text-sm text-slate-500">
                    No tasks currently assigned.
                  </p>
                ) : (
                  inspectedTasks.map((task) => {
                    const proj = projectMap.get(task.projectId);
                    const overdue = isTaskOverdue(task);
                    return (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => onOpenTask(task.id)}
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3 text-left hover:border-blue-400 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                          <span className="text-slate-500">
                            {task.code} · {STATUS_LABELS[task.status]}
                          </span>
                          <span
                            className={
                              overdue
                                ? 'font-semibold text-rose-600 dark:text-rose-400'
                                : 'text-slate-400'
                            }
                          >
                            {task.dueDate}
                          </span>
                        </div>
                        <div className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">
                          {task.title}
                        </div>
                        <div className="mt-1 text-xs text-slate-500 truncate">
                          {proj?.name ?? 'Project'}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </>
          ) : (
            <p className="py-8 text-center text-sm text-slate-500">
              Select a member to view assigned tasks.
            </p>
          )}
        </aside>
      </div>

      {/* Add / Edit Member Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="member-modal-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
              <h2
                id="member-modal-title"
                className="text-lg font-semibold text-slate-900 dark:text-slate-100"
              >
                {editingMember ? 'Edit Team Member' : 'Add Team Member'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close member dialog"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              {formError && (
                <div
                  role="alert"
                  className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700"
                >
                  {formError}
                </div>
              )}

              <div>
                <label
                  htmlFor="member-name"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Full Name *
                </label>
                <input
                  id="member-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sophia Patel"
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="member-email"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Email Address *
                </label>
                <input
                  id="member-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="sophia@devboard.studio"
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="member-role"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Role
                  </label>
                  <select
                    id="member-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value as MemberRole)}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="member-title"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Job Title
                  </label>
                  <input
                    id="member-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Frontend Engineer"
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  {editingMember ? 'Save Changes' : 'Add Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deletingMember)}
        title="Remove Team Member"
        description={
          deletingMember
            ? `Remove ${deletingMember.name} from the workspace? Their assigned tasks will become unassigned.`
            : ''
        }
        confirmLabel="Remove Member"
        onCancel={() => setDeletingMember(null)}
        onConfirm={() => {
          if (deletingMember) {
            onDeleteMember(deletingMember.id);
            setDeletingMember(null);
          }
        }}
      />
    </div>
  );
}
