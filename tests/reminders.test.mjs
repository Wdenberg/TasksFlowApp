import { test } from "node:test";
import assert from "node:assert/strict";
import { planReminders } from "../src/utils/reminders.ts";

const hour = 3600000;
const now = Date.parse("2026-12-25T10:00:00-03:00");
const date = (hours) => new Date(now + hours * hour).toISOString();
const subtask = { id: "b", title: "B", completed: false, createdAt: date(-18) };
const task = {
  id: "a", title: "A", status: "PENDING", dueDate: date(5), subtasks: [subtask],
};
const plan = (changes, previous = {}, time = now) =>
  planReminders([{ ...task, ...changes }], previous, time);

test("one hour before due date and 20 hours after subtask creation", () => {
  assert.deepEqual(plan({}).reminders.map(({ at }) => at), [now + 2 * hour, now + 4 * hour]);
});

test("completed, cancelled, deleted or overdue tasks have no due alert", () => {
  for (const status of ["COMPLETED", "CANCELLED"]) {
    assert.equal(plan({ status }).reminders.length, 0);
  }
  assert.deepEqual(planReminders([], plan({}).history, now).reminders, []);
  assert.deepEqual(plan({ dueDate: date(-1), subtasks: [] }).reminders, []);
});

test("late sync catches up once and rescheduling a deadline permits another alert", () => {
  const data = { dueDate: date(0.5), subtasks: [{ ...subtask, createdAt: date(-22) }] };
  const { history, reminders } = plan(data);
  assert.equal(reminders.length, 2);
  assert(reminders.every(({ at }) => at <= now));
  for (const item of Object.values(history)) item.scheduled = true;
  assert.equal(plan(data, history).reminders.length, 0);
  assert.equal(plan({ ...data, dueDate: date(3) }, history).reminders.length, 1);
});

test("legacy API counts from first observation until createdAt is available", () => {
  const legacy = { subtasks: [{ ...subtask, createdAt: undefined }] };
  const { history } = plan(legacy);
  assert.equal(plan(legacy, history, now + hour).history["subtask-b"].since, now);
  assert.equal(plan({}, history).history["subtask-b"].since, now - 18 * hour);
});

test("completing and reopening starts a fresh pending period", () => {
  const done = plan({ subtasks: [{ ...subtask, completed: true }] });
  assert.equal(done.reminders.length, 1);
  const reopened = plan({}, done.history);
  assert.equal(plan({}, reopened.history, now + hour).history["subtask-b"].since, now);
});

test("an inexact OS alarm still pending at the threshold is retained", () => {
  const { history } = plan({});
  history["subtask-b"].scheduled = true;
  const { reminders } = planReminders([task], history, now + 2 * hour, new Set(["subtask-b"]));
  assert(reminders.some((item) => item.id === "subtask-b"));
});
