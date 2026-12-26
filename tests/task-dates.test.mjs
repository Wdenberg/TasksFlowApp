import assert from "node:assert/strict";
import { test } from "node:test";
import { filterTasksByPeriod } from "../src/utils/task-filters.ts";
import { planReminders } from "../src/utils/reminders.ts";

test("a local deadline crossing midnight UTC stays on the chosen day and schedules the same instant", () => {
  process.env.TZ = "America/Recife";
  const selected = new Date(2099, 0, 10, 23, 30);
  assert.equal(selected.toISOString(), "2099-01-11T02:30:00.000Z");
  const task = { id: "1", title: "Prazo", dueDate: "2099-01-11T02:30:00.000123Z", subtasks: [] };
  const now = new Date(2099, 0, 10, 10);
  assert.deepEqual(filterTasksByPeriod([task], "TODAY", now), [task]);
  assert.deepEqual(filterTasksByPeriod([task], "UPCOMING", now), []);
  assert.equal(planReminders([task], {}, now.getTime()).reminders[0].at, selected.getTime() - 3600000);
  const noDeadline = { ...task, dueDate: null };
  assert.deepEqual(planReminders([noDeadline], {}, now.getTime()).reminders, []);
  assert.deepEqual(filterTasksByPeriod([noDeadline], "TODAY", now), []);
});
