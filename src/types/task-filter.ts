import type { TaskPriority, TaskStatus } from "./task";

export type TaskPeriodFilter =
  | "ALL"
  | "RECENTLY"
  | "TODAY"
  | "UPCOMING"
  | "LATER";

export type TaskServerFilter =
  | {
      type: "STATUS";
      value: TaskStatus;
    }
  | {
      type: "PRIORITY";
      value: TaskPriority;
    }
  | {
      type: "NONE";
    };
