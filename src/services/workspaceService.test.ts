import test from 'node:test';
import assert from 'node:assert/strict';
import { createSeedWorkspace } from '../data/seedData';
import {
  addComment,
  addMember,
  addSubtask,
  createProject,
  createTask,
  deleteMember,
  deleteProject,
  deleteTask,
  moveTask,
  toggleArchiveProject,
  toggleSubtask,
} from './workspaceService';
import { computeProjectStats } from './analytics';

const REF_DATE = new Date(2026, 11, 14, 10, 0, 0);
const NOW_ISO = '2026-12-14T12:00:00.000Z';

test('createProject creates active project and logs activity', () => {
  const ws = createSeedWorkspace(REF_DATE);
  const next = createProject(
    ws,
    {
      name: 'Portfolio Website',
      description: 'Studio showcase site',
      color: '#2563EB',
      startDate: '2026-12-14',
      endDate: '2027-01-15',
      memberIds: ['mem-alex', 'mem-emma'],
    },
    NOW_ISO
  );

  assert.equal(next.projects.length, ws.projects.length + 1);
  assert.equal(next.projects[0].name, 'Portfolio Website');
  assert.equal(next.activities[0].type, 'project_created');
  assert.ok(next.activities[0].summary.includes('Portfolio Website'));
});

test('moveTask updates status, completedAt, project progress, and activity log', () => {
  const ws = createSeedWorkspace(REF_DATE);
  const ecom = ws.projects.find((p) => p.id === 'proj-ecom')!;
  const beforeProgress = computeProjectStats(ecom, ws.tasks, REF_DATE).progress;

  const next = moveTask(ws, 'task-103', 'done', NOW_ISO);
  const movedTask = next.tasks.find((t) => t.id === 'task-103')!;

  assert.equal(movedTask.status, 'done');
  assert.equal(movedTask.completedAt, NOW_ISO);
  assert.equal(next.activities[0].type, 'task_moved');
  assert.ok(next.activities[0].summary.includes('Done'));

  const afterProgress = computeProjectStats(ecom, next.tasks, REF_DATE).progress;
  assert.ok(afterProgress > beforeProgress);
});

test('createTask, addSubtask, toggleSubtask, and addComment update state properly', () => {
  let ws = createSeedWorkspace(REF_DATE);
  ws = createTask(
    ws,
    {
      projectId: 'proj-ecom',
      title: 'Implement dark mode toggle',
      description: 'Support theme persistence',
      status: 'todo',
      priority: 'medium',
      assigneeId: 'mem-emma',
      dueDate: '2026-12-18',
      tags: ['UI', 'Theme'],
      subtasks: ['Add CSS tokens'],
    },
    NOW_ISO
  );

  const created = ws.tasks[0];
  assert.equal(created.title, 'Implement dark mode toggle');
  assert.equal(created.subtasks.length, 1);

  ws = addSubtask(ws, created.id, 'Persist in localStorage', NOW_ISO);
  const withSub = ws.tasks.find((t) => t.id === created.id)!;
  assert.equal(withSub.subtasks.length, 2);

  ws = toggleSubtask(ws, created.id, withSub.subtasks[0].id, NOW_ISO);
  const toggled = ws.tasks.find((t) => t.id === created.id)!;
  assert.equal(toggled.subtasks[0].completed, true);

  ws = addComment(ws, created.id, 'Ready for review', 'mem-alex', NOW_ISO);
  const commented = ws.tasks.find((t) => t.id === created.id)!;
  assert.equal(commented.comments.length, 1);
  assert.equal(commented.comments[0].text, 'Ready for review');
});

test('deleteProject cascades to its tasks and toggleArchiveProject flips status', () => {
  let ws = createSeedWorkspace(REF_DATE);
  ws = toggleArchiveProject(ws, 'proj-ds', NOW_ISO);
  assert.equal(
    ws.projects.find((p) => p.id === 'proj-ds')?.status,
    'archived'
  );

  const ecomTaskCount = ws.tasks.filter((t) => t.projectId === 'proj-ecom').length;
  const beforeCount = ws.tasks.length;
  ws = deleteProject(ws, 'proj-ecom', NOW_ISO);
  assert.equal(ws.tasks.length, beforeCount - ecomTaskCount);
});

test('deleteTask removes task and deleteMember unassigns tasks safely', () => {
  let ws = createSeedWorkspace(REF_DATE);
  ws = addMember(
    ws,
    {
      name: 'Liam Chen',
      email: 'liam@devboard.studio',
      role: 'Developer',
      title: 'QA Engineer',
    },
    NOW_ISO
  );
  const newMember = ws.members[ws.members.length - 1];
  assert.equal(newMember.name, 'Liam Chen');

  ws = deleteMember(ws, 'mem-daniel', NOW_ISO);
  assert.equal(
    ws.members.some((m) => m.id === 'mem-daniel'),
    false
  );
  assert.equal(
    ws.tasks.some((t) => t.assigneeId === 'mem-daniel'),
    false
  );

  const totalTasks = ws.tasks.length;
  ws = deleteTask(ws, 'task-101', NOW_ISO);
  assert.equal(ws.tasks.length, totalTasks - 1);
});
