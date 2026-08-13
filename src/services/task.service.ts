import { api } from "./api";

import type {
  CreateSubtaskRequest,
  CreateTaskRequest,
  Task,
  TaskPriority,
  TaskStatus,
  UpdateTaskRequest,
} from "@/types/task";

export const taskService = {
  async getTasks(): Promise<Task[]> {
    const response = await api.get<Task[]>("/api/v1/tasks");

    return response.data;
  },

  async getTaskById(id: string): Promise<Task> {
    const response = await api.get<Task>(`/api/v1/tasks/${id}`);

    return response.data;
  },

  async getTasksByStatus(status: TaskStatus): Promise<Task[]> {
    const response = await api.get<Task[]>(`/api/v1/tasks/status/${status}`);

    return response.data;
  },

  async getTasksByPriority(priority: TaskPriority): Promise<Task[]> {
    const response = await api.get<Task[]>(
      `/api/v1/tasks/priority/${priority}`,
    );

    return response.data;
  },

  async createTask(data: CreateTaskRequest): Promise<void> {
    await api.post("/api/v1/tasks", data);
  },

  async updateTask(id: string, data: UpdateTaskRequest): Promise<void> {
    await api.put(`/api/v1/tasks/${id}`, data);
  },

  async deleteTask(id: string): Promise<void> {
    await api.delete(`/api/v1/tasks/${id}`);
  },

  async completeTask(id: string): Promise<void> {
    await api.patch(`/api/v1/tasks/${id}/complete`);
  },

  async createSubtask(
    taskId: string,
    data: CreateSubtaskRequest,
  ): Promise<void> {
    await api.post(`/api/v1/tasks/${taskId}/subtasks`, data);
  },

  async toggleSubtask(taskId: string, subtaskId: string): Promise<void> {
    await api.patch(`/api/v1/tasks/${taskId}/subtasks/${subtaskId}/toggle`);
  },

  async deleteSubtask(taskId: string, subtaskId: string): Promise<void> {
    await api.delete(`/api/v1/tasks/${taskId}/subtasks/${subtaskId}`);
  },
};
