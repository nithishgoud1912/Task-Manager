export function updateTaskFields(task, patch) {
  for (const field of ['title', 'description', 'status', 'priority', 'dueDate', 'assignedTo']) {
    if (Object.hasOwn(patch, field)) task[field] = patch[field];
  }
}
