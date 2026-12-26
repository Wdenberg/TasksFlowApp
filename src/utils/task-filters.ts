import type { TaskPeriodFilter } from "@/types/task-filter";
import type { Task } from "@/types/task";

const startOfDay = (value: Date): Date => {
  const date = new Date(value);

  date.setHours(0, 0, 0, 0);

  return date;
};

const endOfDay = (value: Date): Date => {
  const date = new Date(value);

  date.setHours(23, 59, 59, 999);

  return date;
};

const addDays = (value: Date, days: number): Date => {
  const date = new Date(value);

  date.setDate(date.getDate() + days);

  return date;
};

export const filterTasksByPeriod = (
  tasks: Task[],
  period: TaskPeriodFilter,
  now: Date = new Date(),
): Task[] => {
  if (period === "ALL") {
    return tasks;
  }

  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);

  if (period === "TODAY") {
    return tasks.filter((task) => {
      const dueDate = new Date(task.dueDate ?? NaN);

      return dueDate >= todayStart && dueDate <= todayEnd;
    });
  }

  if (period === "RECENTLY") {
    const recentLimit = addDays(todayStart, -7);

    return tasks.filter((task) => {
      const createdAt = new Date(task.createdAt);

      return createdAt >= recentLimit && createdAt <= todayEnd;
    });
  }

  if (period === "UPCOMING") {
    const upcomingLimit = addDays(todayEnd, 7);

    return tasks.filter((task) => {
      const dueDate = new Date(task.dueDate ?? NaN);

      return dueDate > todayEnd && dueDate <= upcomingLimit;
    });
  }

  const laterLimit = addDays(todayEnd, 7);

  return tasks.filter((task) => {
    const dueDate = new Date(task.dueDate ?? NaN);

    return dueDate > laterLimit;
  });
};
