import { test } from 'node:test';
import assert from 'node:assert/strict';
import { updateTaskFields } from '../src/utils/update-task-fields.js';

test('explicit empty assignee lists clear existing assignments', () => {
  const task = { assignedTo: ['original-assignee'], title: 'Original', status: 'pending' };
  updateTaskFields(task, { assignedTo: [], status: 'completed', createdBy: 'ignored' });
  assert.deepEqual(task, { assignedTo: [], title: 'Original', status: 'completed' });
});

test('omitting assignedTo preserves existing assignments', () => {
  const task = { assignedTo: ['original-assignee'] };
  updateTaskFields(task, { title: 'Updated' });
  assert.deepEqual(task, { assignedTo: ['original-assignee'], title: 'Updated' });
});
