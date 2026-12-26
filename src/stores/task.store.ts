import { withWriting } from "@/utils/writing";
import { create } from "zustand";

import { taskService } from "@/services/task.service";
import { getApiError } from "@/utils/api-error";
import { filterTasksByPeriod } from "@/utils/task-filters";

import type {
  CreateSubtaskRequest,
  CreateTaskRequest,
  Task,
  TaskPriority,
  TaskStatus,
  UpdateTaskRequest,
} from "@/types/task";

import type { TaskPeriodFilter, TaskServerFilter } from "@/types/task-filter";

interface TaskState {
  allTasks: Task[];
  filteredTasks: Task[];
  selectedTask: Task | null;

  isLoading: boolean;
  hasLoadedTasks: boolean;
  hasTaskSnapshot: boolean;
  isMutating: boolean;
  error: string | null;

  periodFilter: TaskPeriodFilter;
  serverFilter: TaskServerFilter;

  loadTasks: (keepFilter?: boolean) => Promise<boolean>;
  loadTask: (id: string) => Promise<boolean>;

  loadTasksByStatus: (status: TaskStatus) => Promise<boolean>;

  loadTasksByPriority: (priority: TaskPriority) => Promise<boolean>;

  setPeriodFilter: (filter: TaskPeriodFilter) => void;

  clearServerFilter: () => Promise<boolean>;

  createTask: (data: CreateTaskRequest) => Promise<boolean>;

  updateTask: (id: string, data: UpdateTaskRequest) => Promise<boolean>;

  deleteTask: (id: string) => Promise<boolean>;

  completeTask: (id: string) => Promise<boolean>;

  createSubtask: (
    taskId: string,
    data: CreateSubtaskRequest,
  ) => Promise<boolean>;

  toggleSubtask: (taskId: string, subtaskId: string) => Promise<boolean>;

  deleteSubtask: (taskId: string, subtaskId: string) => Promise<boolean>;

  setSelectedTask: (task: Task | null) => void;

  clearTasks: () => void;
  clearError: () => void;
}

export const useTaskStore = create<TaskState>((set, get) => ({
  allTasks: [],
  filteredTasks: [],
  selectedTask: null,

  isLoading: false,
  hasLoadedTasks: false,
  hasTaskSnapshot: false,
  isMutating: false,
  error: null,

  periodFilter: "ALL",
  serverFilter: {
    type: "NONE",
  },

  loadTasks: async (keepFilter = false): Promise<boolean> => {
    try {
      set({
        isLoading: true,
        error: null,
        serverFilter: keepFilter ? get().serverFilter : { type: "NONE" },
      });

      const tasks = await taskService.getTasks();

      const filter = get().serverFilter;
      set({
        hasTaskSnapshot: true,
        allTasks: tasks,
        filteredTasks: filter.type === "STATUS"
          ? tasks.filter((task) => task.status === filter.value)
          : filter.type === "PRIORITY"
            ? tasks.filter((task) => task.priority === filter.value)
            : tasks,
      });

      return true;
    } catch (error: unknown) {
      const apiError = getApiError(error);

      set({
        error: apiError.message,
      });

      return false;
    } finally {
      set({
        hasLoadedTasks: true,
        isLoading: false,
      });
    }
  },

  loadTask: async (id: string): Promise<boolean> => {
    try {
      set({
        isLoading: true,
        error: null,
      });

      const task = await taskService.getTaskById(id);

      set({
        selectedTask: task,
      });

      return true;
    } catch (error: unknown) {
      const apiError = getApiError(error);

      set({
        error: apiError.message,
      });

      return false;
    } finally {
      set({
        isLoading: false,
      });
    }
  },

  loadTasksByStatus: async (status: TaskStatus): Promise<boolean> => {
    try {
      set({
        isLoading: true,
        error: null,
        serverFilter: {
          type: "STATUS",
          value: status,
        },
      });

      const tasks = await taskService.getTasksByStatus(status);

      set({
        filteredTasks: tasks,
      });

      return true;
    } catch (error: unknown) {
      const apiError = getApiError(error);

      set({
        error: apiError.message,
        filteredTasks: [],
      });

      return false;
    } finally {
      set({
        isLoading: false,
      });
    }
  },

  loadTasksByPriority: async (priority: TaskPriority): Promise<boolean> => {
    try {
      set({
        isLoading: true,
        error: null,
        serverFilter: {
          type: "PRIORITY",
          value: priority,
        },
      });

      const tasks = await taskService.getTasksByPriority(priority);

      set({
        filteredTasks: tasks,
      });

      return true;
    } catch (error: unknown) {
      const apiError = getApiError(error);

      set({
        error: apiError.message,
        filteredTasks: [],
      });

      return false;
    } finally {
      set({
        isLoading: false,
      });
    }
  },

  setPeriodFilter: (filter: TaskPeriodFilter): void => {
    set({
      periodFilter: filter,
    });
  },

  clearServerFilter: async (): Promise<boolean> => {
    return get().loadTasks();
  },

  createTask: async (data: CreateTaskRequest): Promise<boolean> => {
    if (get().isMutating) {
      return false;
    }
    try {
      set({
        isMutating: true,
        error: null,
      });

      await withWriting(taskService.createTask(data).then(() => get().loadTasks()));

      return true;
    } catch (error: unknown) {
      const apiError = getApiError(error);

      set({
        error: apiError.message,
      });

      return false;
    } finally {
      set({
        isMutating: false,
      });
    }
  },

  updateTask: async (id: string, data: UpdateTaskRequest): Promise<boolean> => {
    if (get().isMutating) {
      return false;
    }
    try {
      set({
        isMutating: true,
        error: null,
      });

      await taskService.updateTask(id, data);

      const refreshedTask = await taskService.getTaskById(id);

      set((state) => ({
        selectedTask:
          state.selectedTask?.id === id ? refreshedTask : state.selectedTask,
      }));

      await get().loadTasks();

      return true;
    } catch (error: unknown) {
      const apiError = getApiError(error);

      set({
        error: apiError.message,
      });

      return false;
    } finally {
      set({
        isMutating: false,
      });
    }
  },

  deleteTask: async (id: string): Promise<boolean> => {
    if (get().isMutating) {
      return false;
    }
    try {
      set({
        isMutating: true,
        error: null,
      });

      await withWriting(taskService.deleteTask(id).then(() => get().loadTasks()));

      set((state) => ({
        selectedTask: state.selectedTask?.id === id ? null : state.selectedTask,
      }));

      return true;
    } catch (error: unknown) {
      const apiError = getApiError(error);

      set({
        error: apiError.message,
      });

      return false;
    } finally {
      set({
        isMutating: false,
      });
    }
  },

  completeTask: async (id: string): Promise<boolean> => {
    if (get().isMutating) {
      return false;
    }
    try {
      set({
        isMutating: true,
        error: null,
      });

      const refreshedTask = await withWriting(
        taskService.completeTask(id).then(() => taskService.getTaskById(id)),
      );

      set((state) => ({
        selectedTask:
          state.selectedTask?.id === id ? refreshedTask : state.selectedTask,
      }));

      await get().loadTasks();

      return true;
    } catch (error: unknown) {
      const apiError = getApiError(error);

      set({
        error: apiError.message,
      });

      return false;
    } finally {
      set({
        isMutating: false,
      });
    }
  },

  createSubtask: async (
    taskId: string,
    data: CreateSubtaskRequest,
  ): Promise<boolean> => {
    if (get().isMutating) {
      return false;
    }
    try {
      set({
        isMutating: true,
        error: null,
      });

      await taskService.createSubtask(taskId, data);

      const refreshedTask = await taskService.getTaskById(taskId);

      set({
        selectedTask: refreshedTask,
      });

      await get().loadTasks();

      return true;
    } catch (error: unknown) {
      const apiError = getApiError(error);

      set({
        error: apiError.message,
      });

      return false;
    } finally {
      set({
        isMutating: false,
      });
    }
  },

  toggleSubtask: async (
    taskId: string,
    subtaskId: string,
  ): Promise<boolean> => {
    if (get().isMutating) {
      return false;
    }
    try {
      set({
        isMutating: true,
        error: null,
      });

      await taskService.toggleSubtask(taskId, subtaskId);

      const refreshedTask = await taskService.getTaskById(taskId);

      set({
        selectedTask: refreshedTask,
      });

      await get().loadTasks();

      return true;
    } catch (error: unknown) {
      const apiError = getApiError(error);

      set({
        error: apiError.message,
      });

      return false;
    } finally {
      set({
        isMutating: false,
      });
    }
  },

  deleteSubtask: async (
    taskId: string,
    subtaskId: string,
  ): Promise<boolean> => {
    if (get().isMutating) {
      return false;
    }
    try {
      set({
        isMutating: true,
        error: null,
      });

      await taskService.deleteSubtask(taskId, subtaskId);

      const refreshedTask = await taskService.getTaskById(taskId);

      set({
        selectedTask: refreshedTask,
      });

      await get().loadTasks();

      return true;
    } catch (error: unknown) {
      const apiError = getApiError(error);

      set({
        error: apiError.message,
      });

      return false;
    } finally {
      set({
        isMutating: false,
      });
    }
  },

  setSelectedTask: (task: Task | null): void => {
    set({
      selectedTask: task,
    });
  },

  clearTasks: (): void => {
    set({
      hasLoadedTasks: false,
      hasTaskSnapshot: false,
      allTasks: [],
      filteredTasks: [],
      selectedTask: null,
      error: null,
      serverFilter: {
        type: "NONE",
      },
      periodFilter: "ALL",
    });
  },

  clearError: (): void => {
    set({
      error: null,
    });
  },
}));

type TaskStats = {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
  cancelled: number;
  urgent: number;
  completionPercentage: number;
};

const visibleTasksCache = new WeakMap<Task[], Map<TaskPeriodFilter, Task[]>>();
const taskStatsCache = new WeakMap<Task[], TaskStats>();

const getTaskStats = (tasks: Task[]): TaskStats => {
  const total = tasks.length;

  const pending = tasks.filter((task) => task.status === "PENDING").length;

  const inProgress = tasks.filter(
    (task) => task.status === "IN_PROGRESS",
  ).length;

  const completed = tasks.filter((task) => task.status === "COMPLETED").length;

  const cancelled = tasks.filter((task) => task.status === "CANCELLED").length;

  const urgent = tasks.filter((task) => task.priority === "URGENT").length;

  const completionPercentage =
    total === 0 ? 0 : Math.round((completed / total) * 100);

  return {
    total,
    pending,
    inProgress,
    completed,
    cancelled,
    urgent,
    completionPercentage,
  };
};

export const selectVisibleTasks = (state: TaskState): Task[] => {
  const sourceTasks =
    state.serverFilter.type === "NONE" ? state.allTasks : state.filteredTasks;

  const cachedByPeriod = visibleTasksCache.get(sourceTasks);

  if (cachedByPeriod?.has(state.periodFilter)) {
    return cachedByPeriod.get(state.periodFilter) ?? sourceTasks;
  }

  const filteredTasks = filterTasksByPeriod(sourceTasks, state.periodFilter);

  if (!cachedByPeriod) {
    visibleTasksCache.set(sourceTasks, new Map([[state.periodFilter, filteredTasks]]));
  } else {
    cachedByPeriod.set(state.periodFilter, filteredTasks);
  }

  return filteredTasks;
};

export const selectTaskStats = (state: TaskState): TaskStats => {
  const cachedStats = taskStatsCache.get(state.allTasks);

  if (cachedStats) {
    return cachedStats;
  }

  const stats = getTaskStats(state.allTasks);
  taskStatsCache.set(state.allTasks, stats);

  return stats;
};
