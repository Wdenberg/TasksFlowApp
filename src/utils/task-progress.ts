import { t } from "@/i18n";
import type { Task } from "@/types/task";

export const getTaskProgress = (task: Task): number => {
  if (task.status === "COMPLETED") {
    return 100;
  }

  if (task.status === "PENDING" || task.status === "CANCELLED") {
    return 0;
  }

  if (task.subtasks.length === 0) {
    return 0;
  }

  const completedSubtasks = task.subtasks.filter(
    (subtask) => subtask.completed,
  ).length;

  return Math.round((completedSubtasks / task.subtasks.length) * 100);
};

export const getProgressDescription = (task: Task): string => {
  if (task.status === "COMPLETED") {
    return t("All done");
  }

  if (task.status === "CANCELLED") {
    return t("Cancelled");
  }

  if (task.status === "IN_PROGRESS" && task.subtasks.length > 0) {
    return t("Based on completed subtasks");
  }

  if (task.status === "IN_PROGRESS") {
    return t("In progress");
  }

  return t("Not started");
};
