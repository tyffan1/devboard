import type {
  ActivityItem,
  Member,
  NotificationItem,
  Project,
  Task,
  WorkspaceState,
} from '../types/devboard';

export function formatIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(base: Date, days: number): Date {
  const copy = new Date(base.getTime());
  copy.setDate(copy.getDate() + days);
  return copy;
}

export function addHours(base: Date, hours: number): string {
  const copy = new Date(base.getTime() + hours * 3600 * 1000);
  return copy.toISOString();
}

export function createSeedWorkspace(referenceDate: Date = new Date()): WorkspaceState {
  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
    10,
    0,
    0,
    0
  );

  const d = (offsetDays: number) => formatIsoDate(addDays(today, offsetDays));
  const isoDay = (offsetDays: number, hourOffset = 0) =>
    addHours(addDays(today, offsetDays), hourOffset);

  const members: Member[] = [
    {
      id: 'mem-alex',
      name: 'Alex Morgan',
      email: 'alex.morgan@devboard.studio',
      role: 'Admin',
      title: 'Studio Director & Lead Architect',
      avatarUrl: '/src/assets/images/avatar_alex_morgan_1797239925351.jpg',
      joinedAt: isoDay(-120),
    },
    {
      id: 'mem-daniel',
      name: 'Daniel Smith',
      email: 'daniel.smith@devboard.studio',
      role: 'Developer',
      title: 'Senior Full-Stack Engineer',
      avatarUrl: '/src/assets/images/avatar_daniel_smith_1797239925627.jpg',
      joinedAt: isoDay(-95),
    },
    {
      id: 'mem-emma',
      name: 'Emma Wilson',
      email: 'emma.wilson@devboard.studio',
      role: 'Designer',
      title: 'Lead Product Designer',
      avatarUrl: '/src/assets/images/avatar_emma_wilson_1797239926692.jpg',
      joinedAt: isoDay(-80),
    },
    {
      id: 'mem-oliver',
      name: 'Oliver Brown',
      email: 'oliver.brown@devboard.studio',
      role: 'Manager',
      title: 'Delivery & Operations Manager',
      avatarUrl: '/src/assets/images/avatar_oliver_brown_1797239926311.jpg',
      joinedAt: isoDay(-60),
    },
  ];

  const projects: Project[] = [
    {
      id: 'proj-ecom',
      name: 'E-commerce Website',
      description:
        'Full storefront redesign, Stripe checkout integration, inventory sync, and customer account portal.',
      color: '#2563EB',
      status: 'active',
      startDate: d(-25),
      endDate: d(20),
      memberIds: ['mem-alex', 'mem-daniel', 'mem-emma', 'mem-oliver'],
      createdAt: isoDay(-25),
      updatedAt: isoDay(0, -1),
    },
    {
      id: 'proj-bank',
      name: 'Mobile Banking App',
      description:
        'Biometric onboarding, real-time SEPA transfers, and interactive monthly spending breakdown.',
      color: '#0D9488',
      status: 'active',
      startDate: d(-18),
      endDate: d(35),
      memberIds: ['mem-alex', 'mem-daniel', 'mem-oliver'],
      createdAt: isoDay(-18),
      updatedAt: isoDay(-1),
    },
    {
      id: 'proj-ds',
      name: 'Internal Design System',
      description:
        'Unified React primitives, accessible form controls, and dual-theme semantic color tokens.',
      color: '#D97706',
      status: 'active',
      startDate: d(-30),
      endDate: d(12),
      memberIds: ['mem-emma', 'mem-alex', 'mem-daniel'],
      createdAt: isoDay(-30),
      updatedAt: isoDay(-2),
    },
    {
      id: 'proj-legacy',
      name: 'Client Portal Migration',
      description:
        'Legacy PHP invoice archive migration and automated PDF receipt export for studio retainers.',
      color: '#64748B',
      status: 'archived',
      startDate: d(-75),
      endDate: d(-32),
      memberIds: ['mem-oliver', 'mem-daniel'],
      createdAt: isoDay(-75),
      updatedAt: isoDay(-32),
    },
  ];

  const tasks: Task[] = [
    {
      id: 'task-101',
      code: 'DB-101',
      projectId: 'proj-ecom',
      title: 'Create login page',
      description:
        'Implement responsive sign-in screen with OAuth buttons, magic link fallback, and accessible error banners.',
      status: 'done',
      priority: 'high',
      assigneeId: 'mem-daniel',
      dueDate: d(-1),
      tags: ['Frontend', 'Auth'],
      subtasks: [
        { id: 'sub-101-1', title: 'Build layout and form controls', completed: true },
        { id: 'sub-101-2', title: 'Connect session persistence', completed: true },
      ],
      comments: [
        {
          id: 'com-101-1',
          authorId: 'mem-emma',
          text: 'Spacing and focus states match the latest Figma spec.',
          createdAt: isoDay(-1, -4),
        },
      ],
      createdAt: isoDay(-8),
      updatedAt: isoDay(0, -0.2),
      completedAt: isoDay(0, -0.2),
    },
    {
      id: 'task-102',
      code: 'DB-102',
      projectId: 'proj-ecom',
      title: 'UI Design',
      description:
        'Finalize product detail gallery, variant selector drawer, and cart slide-over specifications.',
      status: 'in_progress',
      priority: 'high',
      assigneeId: 'mem-emma',
      dueDate: d(1),
      tags: ['Design', 'UX'],
      subtasks: [
        { id: 'sub-102-1', title: 'Desktop product gallery grid', completed: true },
        { id: 'sub-102-2', title: 'Mobile sticky purchase bar', completed: true },
        { id: 'sub-102-3', title: 'Cart empty state illustration', completed: false },
      ],
      comments: [
        {
          id: 'com-102-1',
          authorId: 'mem-emma',
          text: 'Updated contrast ratios on secondary filter buttons for WCAG AA compliance.',
          createdAt: isoDay(0, -0.6),
        },
      ],
      createdAt: isoDay(-6),
      updatedAt: isoDay(0, -0.6),
      completedAt: null,
    },
    {
      id: 'task-103',
      code: 'DB-103',
      projectId: 'proj-ecom',
      title: 'API Integration',
      description:
        'Wire product catalog search, paginated inventory endpoints, and webhook verification.',
      status: 'todo',
      priority: 'critical',
      assigneeId: 'mem-daniel',
      dueDate: d(1),
      tags: ['Backend', 'API'],
      subtasks: [
        { id: 'sub-103-1', title: 'Configure typed REST client', completed: true },
        { id: 'sub-103-2', title: 'Add retry backoff on 5xx responses', completed: false },
        { id: 'sub-103-3', title: 'Verify webhook signature validation', completed: false },
      ],
      comments: [],
      createdAt: isoDay(-3),
      updatedAt: isoDay(0, -1),
      completedAt: null,
    },
    {
      id: 'task-104',
      code: 'DB-104',
      projectId: 'proj-ecom',
      title: 'Build authentication flow',
      description:
        'Complete end-to-end customer authentication including registration, client-side validation, and error recovery.',
      status: 'in_progress',
      priority: 'high',
      assigneeId: 'mem-daniel',
      dueDate: d(2),
      tags: ['Security', 'Auth'],
      subtasks: [
        { id: 'sub-104-1', title: 'Create login page', completed: true },
        { id: 'sub-104-2', title: 'Add registration form', completed: true },
        { id: 'sub-104-3', title: 'Implement validation', completed: false },
        { id: 'sub-104-4', title: 'Add error handling', completed: false },
      ],
      comments: [
        {
          id: 'com-104-1',
          authorId: 'mem-alex',
          text: 'Make sure password strength feedback announces via aria-live.',
          createdAt: isoDay(-1, -2),
        },
      ],
      createdAt: isoDay(-7),
      updatedAt: isoDay(-1, -2),
      completedAt: null,
    },
    {
      id: 'task-105',
      code: 'DB-105',
      projectId: 'proj-ecom',
      title: 'Stripe webhook reconciliation',
      description:
        'Ensure payment_intent.succeeded events idempotently mark orders as paid and trigger confirmation emails.',
      status: 'todo',
      priority: 'critical',
      assigneeId: 'mem-alex',
      dueDate: d(-2), // Overdue
      tags: ['Payments', 'Backend'],
      subtasks: [
        { id: 'sub-105-1', title: 'Idempotency key store', completed: true },
        { id: 'sub-105-2', title: 'Handle partial refund events', completed: false },
      ],
      comments: [
        {
          id: 'com-105-1',
          authorId: 'mem-oliver',
          text: 'Client asked for priority verification before staging release.',
          createdAt: isoDay(-2, -1),
        },
      ],
      createdAt: isoDay(-10),
      updatedAt: isoDay(-2, -1),
      completedAt: null,
    },
    {
      id: 'task-106',
      code: 'DB-106',
      projectId: 'proj-ecom',
      title: 'SEO schema & OpenGraph tags',
      description:
        'Generate structured Product JSON-LD markup and dynamic OpenGraph metadata for collection pages.',
      status: 'backlog',
      priority: 'low',
      assigneeId: 'mem-oliver',
      dueDate: d(6),
      tags: ['SEO', 'Marketing'],
      subtasks: [],
      comments: [],
      createdAt: isoDay(-5),
      updatedAt: isoDay(-4),
      completedAt: null,
    },
    {
      id: 'task-107',
      code: 'DB-107',
      projectId: 'proj-ecom',
      title: 'Database indexing & query tuning',
      description:
        'Add composite indexes for category + price range filters to keep p95 catalog response under 45ms.',
      status: 'done',
      priority: 'medium',
      assigneeId: 'mem-alex',
      dueDate: d(-3),
      tags: ['Database', 'Performance'],
      subtasks: [],
      comments: [],
      createdAt: isoDay(-14),
      updatedAt: isoDay(-2),
      completedAt: isoDay(-2),
    },
    {
      id: 'task-108',
      code: 'DB-108',
      projectId: 'proj-ecom',
      title: 'Cart state persistence',
      description:
        'Sync guest cart items seamlessly into authenticated user sessions after checkout sign-in.',
      status: 'done',
      priority: 'medium',
      assigneeId: 'mem-daniel',
      dueDate: d(-5),
      tags: ['Frontend', 'Cart'],
      subtasks: [],
      comments: [],
      createdAt: isoDay(-16),
      updatedAt: isoDay(-4),
      completedAt: isoDay(-4),
    },
    {
      id: 'task-201',
      code: 'DB-201',
      projectId: 'proj-bank',
      title: 'Biometric FaceID prompt wrapper',
      description:
        'Implement unified native biometric confirmation modal before high-value wire transfers.',
      status: 'in_progress',
      priority: 'critical',
      assigneeId: 'mem-daniel',
      dueDate: d(1),
      tags: ['Mobile', 'Security'],
      subtasks: [
        { id: 'sub-201-1', title: 'iOS Keychain integration', completed: true },
        { id: 'sub-201-2', title: 'PIN fallback state', completed: false },
      ],
      comments: [],
      createdAt: isoDay(-9),
      updatedAt: isoDay(-1),
      completedAt: null,
    },
    {
      id: 'task-202',
      code: 'DB-202',
      projectId: 'proj-bank',
      title: 'Transaction CSV export service',
      description:
        'Allow account holders to export filtered monthly statements in UTF-8 CSV format.',
      status: 'done',
      priority: 'medium',
      assigneeId: 'mem-alex',
      dueDate: d(-6),
      tags: ['Backend', 'Export'],
      subtasks: [],
      comments: [],
      createdAt: isoDay(-15),
      updatedAt: isoDay(-5),
      completedAt: isoDay(-5),
    },
    {
      id: 'task-203',
      code: 'DB-203',
      projectId: 'proj-bank',
      title: 'Beneficiary IBAN validation',
      description:
        'Validate checksums and bank BIC lookup prior to transfer review confirmation.',
      status: 'todo',
      priority: 'high',
      assigneeId: 'mem-oliver',
      dueDate: d(4),
      tags: ['Validation', 'Compliance'],
      subtasks: [],
      comments: [],
      createdAt: isoDay(-5),
      updatedAt: isoDay(-3),
      completedAt: null,
    },
    {
      id: 'task-204',
      code: 'DB-204',
      projectId: 'proj-bank',
      title: 'Push notification preferences',
      description:
        'Add granular notification toggles for incoming deposits, card freezes, and security alerts.',
      status: 'backlog',
      priority: 'low',
      assigneeId: 'mem-emma',
      dueDate: d(9),
      tags: ['Mobile', 'Settings'],
      subtasks: [],
      comments: [],
      createdAt: isoDay(-4),
      updatedAt: isoDay(-4),
      completedAt: null,
    },
    {
      id: 'task-301',
      code: 'DB-301',
      projectId: 'proj-ds',
      title: 'Audit WCAG contrast on dark surfaces',
      description:
        'Verify every muted text token and hairline divider meets at least 4.5:1 contrast in dark mode.',
      status: 'todo',
      priority: 'high',
      assigneeId: 'mem-emma',
      dueDate: d(-1), // Overdue
      tags: ['Accessibility', 'Tokens'],
      subtasks: [
        { id: 'sub-301-1', title: 'Check neutral-400 on slate-900', completed: true },
        { id: 'sub-301-2', title: 'Update semantic warning badge contrast', completed: false },
      ],
      comments: [],
      createdAt: isoDay(-11),
      updatedAt: isoDay(-2),
      completedAt: null,
    },
    {
      id: 'task-302',
      code: 'DB-302',
      projectId: 'proj-ds',
      title: 'Accessible combobox primitive',
      description:
        'Build keyboard-navigable select & combobox component supporting Home/End and Escape dismissal.',
      status: 'done',
      priority: 'high',
      assigneeId: 'mem-daniel',
      dueDate: d(-4),
      tags: ['Components', 'A11y'],
      subtasks: [],
      comments: [],
      createdAt: isoDay(-18),
      updatedAt: isoDay(-3),
      completedAt: isoDay(-3),
    },
    {
      id: 'task-303',
      code: 'DB-303',
      projectId: 'proj-ds',
      title: 'Publish npm package v2.1',
      description:
        'Bundle tree-shakeable ESM and CJS builds with updated TypeScript declaration files.',
      status: 'done',
      priority: 'medium',
      assigneeId: 'mem-alex',
      dueDate: d(-10),
      tags: ['Release', 'Tooling'],
      subtasks: [],
      comments: [],
      createdAt: isoDay(-22),
      updatedAt: isoDay(-9),
      completedAt: isoDay(-9),
    },
    {
      id: 'task-304',
      code: 'DB-304',
      projectId: 'proj-ds',
      title: 'Document spacing & grid guidelines',
      description:
        'Write usage examples for 4px/8px grid cadence and tabular metric alignment.',
      status: 'in_progress',
      priority: 'low',
      assigneeId: 'mem-emma',
      dueDate: d(3),
      tags: ['Docs'],
      subtasks: [],
      comments: [],
      createdAt: isoDay(-6),
      updatedAt: isoDay(-1),
      completedAt: null,
    },
    {
      id: 'task-401',
      code: 'DB-401',
      projectId: 'proj-legacy',
      title: 'Export historical invoices',
      description:
        'Archive 2023–2025 PDF invoices to cold object storage and verify checksums.',
      status: 'done',
      priority: 'medium',
      assigneeId: 'mem-oliver',
      dueDate: d(-35),
      tags: ['Migration'],
      subtasks: [],
      comments: [],
      createdAt: isoDay(-50),
      updatedAt: isoDay(-33),
      completedAt: isoDay(-33),
    },
  ];

  const activities: ActivityItem[] = [
    {
      id: 'act-1',
      type: 'task_moved',
      actorId: 'mem-daniel',
      projectId: 'proj-ecom',
      taskId: 'task-101',
      summary: 'Moved "Create login page" to Done.',
      detail: 'Status changed from In Progress to Done',
      createdAt: isoDay(0, -0.2),
    },
    {
      id: 'act-2',
      type: 'comment_added',
      actorId: 'mem-emma',
      projectId: 'proj-ecom',
      taskId: 'task-102',
      summary: 'Added a comment to "UI Design".',
      detail: 'Updated contrast ratios on secondary filter buttons for WCAG AA compliance.',
      createdAt: isoDay(0, -0.6),
    },
    {
      id: 'act-3',
      type: 'task_created',
      actorId: 'mem-alex',
      projectId: 'proj-ecom',
      taskId: 'task-103',
      summary: 'Created a new task "API Integration".',
      detail: 'Assigned to Daniel Smith · Priority: Critical',
      createdAt: isoDay(0, -1.2),
    },
    {
      id: 'act-4',
      type: 'task_moved',
      actorId: 'mem-alex',
      projectId: 'proj-ecom',
      taskId: 'task-107',
      summary: 'Moved "Database indexing & query tuning" to Done.',
      createdAt: isoDay(-2, -1),
    },
    {
      id: 'act-5',
      type: 'task_moved',
      actorId: 'mem-daniel',
      projectId: 'proj-ds',
      taskId: 'task-302',
      summary: 'Moved "Accessible combobox primitive" to Done.',
      createdAt: isoDay(-3, -2),
    },
    {
      id: 'act-6',
      type: 'project_created',
      actorId: 'mem-oliver',
      projectId: 'proj-bank',
      summary: 'Created project "Mobile Banking App".',
      createdAt: isoDay(-18),
    },
  ];

  const notifications: NotificationItem[] = [
    {
      id: 'notif-1',
      title: 'Overdue Task Attention',
      message: '"Stripe webhook reconciliation" passed its deadline 2 days ago.',
      createdAt: isoDay(0, -1),
      read: false,
      taskId: 'task-105',
      projectId: 'proj-ecom',
    },
    {
      id: 'notif-2',
      title: 'Upcoming Deadlines Tomorrow',
      message: '3 tasks across E-commerce Website and Mobile Banking App are due tomorrow.',
      createdAt: isoDay(0, -2),
      read: false,
      projectId: 'proj-ecom',
    },
    {
      id: 'notif-3',
      title: 'Task Completed',
      message: 'Daniel Smith moved "Create login page" to Done.',
      createdAt: isoDay(0, -0.2),
      read: true,
      taskId: 'task-101',
      projectId: 'proj-ecom',
    },
  ];

  return {
    version: 1,
    currentMemberId: 'mem-alex',
    projects,
    tasks,
    members,
    activities,
    notifications,
  };
}
