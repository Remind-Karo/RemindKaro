import test from 'node:test';
import assert from 'node:assert/strict';

import { sortTasks } from './taskSorting.mjs';

test('deadline sort is ascending and keeps missing dates last', () => {
  const tasks = [
    { id: 'later', deadline: '2026-02-01T00:00:00Z' },
    { id: 'missing' },
    { id: 'earlier', deadline: '2026-01-01T00:00:00Z' },
    { id: 'invalid', deadline: 'not-a-date' },
  ];

  assert.deepEqual(
    sortTasks(tasks, 'deadline').map((task) => task.id),
    ['earlier', 'later', 'missing', 'invalid']
  );
  assert.deepEqual(
    tasks.map((task) => task.id),
    ['later', 'missing', 'earlier', 'invalid']
  );
});

test('priority sort places high before medium and low, with unknown last', () => {
  const tasks = [
    { id: 'low', priority: 'low' },
    { id: 'unknown', priority: 'urgent?' },
    { id: 'high', priority: 'HIGH' },
    { id: 'medium', priority: 'medium' },
  ];

  assert.deepEqual(
    sortTasks(tasks, 'priority').map((task) => task.id),
    ['high', 'medium', 'low', 'unknown']
  );
});

test('created sort uses newest first and accepts snake_case timestamps', () => {
  const tasks = [
    { id: 'old', createdAt: '2026-01-01T00:00:00Z' },
    { id: 'new', created_at: '2026-03-01T00:00:00Z' },
    { id: 'middle', createdAt: '2026-02-01T00:00:00Z' },
  ];

  assert.deepEqual(
    sortTasks(tasks, 'created').map((task) => task.id),
    ['new', 'middle', 'old']
  );
});

test('alphabetical sort is case-insensitive and numeric-aware', () => {
  const tasks = [
    { id: 'b10', title: 'Task 10' },
    { id: 'a', title: 'alpha' },
    { id: 'b2', title: 'Task 2' },
    { id: 'b', title: 'Beta' },
  ];

  assert.deepEqual(
    sortTasks(tasks, 'alphabetical').map((task) => task.id),
    ['a', 'b', 'b2', 'b10']
  );
});

test('category sort tolerates a missing category', () => {
  const tasks = [
    { id: 'work', category: 'Work' },
    { id: 'none' },
    { id: 'home', category: 'Home' },
  ];

  assert.deepEqual(
    sortTasks(tasks, 'category').map((task) => task.id),
    ['none', 'home', 'work']
  );
});
