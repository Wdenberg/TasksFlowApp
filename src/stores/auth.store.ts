import { create } from "zustand";

import { authEvents } from "@/services/auth-events";
import { useTaskStore } from "./task.store";
import { useUserStore } from "./user.store";
import { authService } from "@/services/auth.service";
import { getApiError } from "@/utils/api-error";
import type { LoginRequest, RegisterRequest } from "@/types/auth";

interface AuthState {
  token: string | null;
  isAuthenticated: boolean;
  isHydrating: boolean;
  isLoading: boolean;
  error: string | null;

  initialize: () => Promise<void>;
  login: (data: LoginRequest) => Promise<boolean>;
  register: (data: RegisterRequest) => Promise<boolean>;
  logout: () => Promise<void>;
  clearError: () => void;
  handleSessionExpired: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  isAuthenticated: false,
  isHydrating: true,
  isLoading: false,
  error: null,

  initialize: async (): Promise<void> => {
    try {
      set({
        isHydrating: true,
        error: null,
      });

      const token = await authService.getStoredToken();

      set({
        token,
        isAuthenticated: Boolean(token),
      });
    } catch {
      await authService.logout();
      set({
        token: null,
        isAuthenticated: false,
        error: "Não foi possível restaurar sua sessão.",
      });
    } finally {
      set({
        isHydrating: false,
      });
    }
  },

  login: async (data: LoginRequest): Promise<boolean> => {
    try {
      set({
        isLoading: true,
        error: null,
      });

      const response = await authService.login(data);

      set({
        token: response.token,
        isAuthenticated: true,
        error: null,
      });

      return true;
    } catch (error: unknown) {
      const apiError = getApiError(error);

      await authService.logout();

      set({
        error: apiError.message,
        isAuthenticated: false,
        token: null,
      });

      return false;
    } finally {
      set({
        isLoading: false,
      });
    }
  },

  register: async (data: RegisterRequest): Promise<boolean> => {
    try {
      set({
        isLoading: true,
        error: null,
      });

      await authService.register(data);

      set({
        error: null,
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

  logout: async (): Promise<void> => {
    try {
      set({
        isLoading: true,
        error: null,
      });

      await authService.logout();
    } finally {
      useTaskStore.getState().clearTasks();
      useUserStore.getState().clearProfile();

      set({
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });
    }
  },
  handleSessionExpired: (): void => {
    useTaskStore.getState().clearTasks();
    useUserStore.getState().clearProfile();

    set({
      token: null,
      isAuthenticated: false,
      error: "Sua sessão expirou. Faça login novamente.",
    });
  },

  clearError: (): void => {
    set({
      error: null,
    });
  },
}));
