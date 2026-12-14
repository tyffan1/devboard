import test from 'node:test';
import assert from 'node:assert/strict';
import { createSeedWorkspace } from '../data/seedData';
import {
  computeProductivitySeries,
  computeProjectStats,
  computeSubtaskProgress,
  computeWorkspaceMetrics,
  filterTasks,
  generateProjectsCsv,
  generateTasksCsv,
  isTaskOverdue,
} from './analytics';

const REF_DATE = new Date(2026, 11, 14, 10, 0, 0); // 2026-12-14

test('computeWorkspaceMetrics calculates real totals dynamically from tasks', () => {
  const ws = createSeedWorkspace(REF_DATE);
  const metrics = computeWorkspaceMetrics(ws.projects, ws.tasks, REF_DATE);

  assert.equal(metrics.totalProjects, ws.projects.length);
  assert.equal(
    metrics.completedTasks + metrics.activeTasks,
    ws.tasks.length
  );
  assert.equal(metrics.overdueTasks, 2);
});

test('computeProjectStats derives progress from completed/total tasks', () => {
  const ws = createSeedWorkspace(REF_DATE);
  const ecom = ws.projects.find((p) => p.id === 'proj-ecom')!;
  const stats = computeProjectStats(ecom, ws.tasks, REF_DATE);

  assert.equal(stats.totalTasks, 8);
  assert.equal(stats.completedTasks, 3);
  assert.equal(stats.progress, 38); // Math.round(3/8*100)
  assert.equal(stats.memberCount, 4);
});

test('computeSubtaskProgress computes percentage for subtasks', () => {
  const ws = createSeedWorkspace(REF_DATE);
  const authTask = ws.tasks.find((t) => t.id === 'task-104')!;
  const progress = computeSubtaskProgress(authTask);

  assert.equal(progress.completed, 2);
  assert.equal(progress.total, 4);
  assert.equal(progress.percent, 50);
});

test('isTaskOverdue ignores done tasks and flags past due active tasks', () => {
  const ws = createSeedWorkspace(REF_DATE);
  const overdueTask = ws.tasks.find((t) => t.id === 'task-105')!;
  const doneTask = ws.tasks.find((t) => t.id === 'task-101')!;
  const futureTask = ws.tasks.find((t) => t.id === 'task-102')!;

  assert.equal(isTaskOverdue(overdueTask, REF_DATE), true);
  assert.equal(isTaskOverdue(doneTask, REF_DATE), false);
  assert.equal(isTaskOverdue(futureTask, REF_DATE), false);
});

test('computeProductivitySeries returns exact window length and sums completed tasks', () => {
  const ws = createSeedWorkspace(REF_DATE);
  const series7 = computeProductivitySeries(ws.tasks, 7, REF_DATE);
  const series30 = computeProductivitySeries(ws.tasks, 30, REF_DATE);

  assert.equal(series7.length, 7);
  assert.equal(series30.length, 30);
  const total7 = series7.reduce((acc, p) => acc + p.completed, 0);
  assert.ok(total7 >= 5);
});

test('filterTasks filters by query, priority, assignee, and overdue', () => {
  const ws = createSeedWorkspace(REF_DATE);
  const criticalTasks = filterTasks(
    ws.tasks,
    {
      query: '',
      projectId: 'all',
      priority: 'critical',
      status: 'all',
      assigneeId: 'all',
      overdueOnly: false,
    },
    REF_DATE
  );
  assert.ok(criticalTasks.every((t) => t.priority === 'critical'));
  assert.ok(criticalTasks.length >= 2);

  const overdueOnly = filterTasks(
    ws.tasks,
    {
      query: '',
      projectId: 'all',
      priority: 'all',
      status: 'all',
      assigneeId: 'all',
      overdueOnly: true,
    },
    REF_DATE
  );
  assert.equal(overdueOnly.length, 2);
});

test('CSV export formats tasks and projects with headers', () => {
  const ws = createSeedWorkspace(REF_DATE);
  const tasksCsv = generateTasksCsv(ws.tasks, ws.projects, ws.members);
  const projectsCsv = generateProjectsCsv(ws.projects, ws.tasks, REF_DATE);

  assert.ok(tasksCsv.startsWith('Code,Title,Project,Status,Priority'));
  assert.ok(tasksCsv.includes('Create login page'));
  assert.ok(projectsCsv.startsWith('Project Name,Status,Start Date'));
  assert.ok(projectsCsv.includes('E-commerce Website'));
});
