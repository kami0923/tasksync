// Small task helpers shared by several pages
export const STATUSES = ['To Do', 'Doing', 'Done'];
export const PRIORITIES = ['Low', 'Medium', 'High'];

// A date as YYYY-MM-DD in the user's own time zone. day(7) is one week from today.
export const day = (offset = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toLocaleDateString('en-CA');
};

export const isOverdue = (task) =>
  task.status !== 'Done' && Boolean(task.dueDate) && task.dueDate.slice(0, 10) < day();
