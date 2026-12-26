import type { Task } from "@/types/task";

const hour = 60 * 60 * 1000;

export type ReminderHistory = Record<string, {
  since: number;
  scheduled?: boolean;
  reopened?: boolean;
}>;

export interface Reminder {
  id: string;
  taskId: string;
  kind: "task" | "subtask";
  body: string;
  at: number;
}

export function planReminders(tasks: Task[], previous: ReminderHistory, now: number, pending = new Set<string>()) {
  const history: ReminderHistory = {};
  const reminders: Reminder[] = [];

  function add(reminder: Reminder, since: number) {
    const old = previous[reminder.id];
    const scheduled = old?.since === since && old.scheduled;
    history[reminder.id] = { since, scheduled };
    // A past trigger already handed to the OS must not fire on every refresh.
    if (!scheduled || reminder.at > now || pending.has(reminder.id)) {
      reminders.push(reminder);
    }
  }

  for (const task of tasks) {
    if (task.status === "COMPLETED" || task.status === "CANCELLED") continue;
    const due = Date.parse(task.dueDate ?? "");
    if (due > now) {
      add({
        id: "task-" + task.id,
        taskId: task.id,
        kind: "task",
        body: task.title,
        at: due - hour,
      }, due);
    }

    for (const subtask of task.subtasks) {
      const id = "subtask-" + subtask.id;
      if (subtask.completed) {
        // A reopened subtask starts a fresh pending period.
        history[id] = { since: -1 };
        continue;
      }
      const created = Date.parse(subtask.createdAt ?? "");
      const old = previous[id];
      const reopened = old?.since === -1 || old?.reopened;
      // Prefer the server timestamp once an older API starts returning it.
      const since = reopened
        ? (old.since === -1 ? now : old.since)
        : (Number.isFinite(created) ? created : old?.since ?? now);
      add({
        id,
        taskId: task.id,
        kind: "subtask",
        body: subtask.title + " · " + task.title,
        at: since + 20 * hour,
      }, since);
      history[id].reopened = reopened;
    }
  }
  reminders.sort((a, b) => a.at - b.at);
  return { history, reminders };
}
