import type { Task } from "../types";

export function formatDue(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function isOverdue(t: Task): boolean {
  return Boolean(t.dueDate) && !t.completed && new Date(t.dueDate as string) < new Date();
}

/* Progress of a single task = % of its subtasks completed.
   A task with no subtasks counts purely by its own completed flag. */
export function taskProgress(t: Task): number {
  if (t.subtasks.length === 0) return t.completed ? 100 : 0;
  const done = t.subtasks.filter((s) => s.completed).length;
  return Math.round((done / t.subtasks.length) * 100);
}

/* datetime-local <input> needs "YYYY-MM-DDTHH:mm" in local time. */
export function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

/* convert a datetime-local value back to an ISO string for the API */
export function fromLocalInput(value: string): string | null {
  if (!value) return null;
  return new Date(value).toISOString();
}
