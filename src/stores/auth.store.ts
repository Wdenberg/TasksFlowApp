import { syncReminders } from "@/services/reminders";
import { withWriting } from "@/utils/writing";
import { t } from "@/i18n";
import { create } from "zustand";

import { authEvents } from "@/services/auth-events";
import { useTaskStore } from "./task.store";
import { useUserStore } from "./user.store";
import { authService } from "@/services/auth.service";
import { getApiError } from "@/utils/api-error";
import type { LoginRequest, RegisterRequest } from "@/types/auth";

interface AuthState {
  isAuthenticated: boolean;
  isHydrating: boolean;
  isLoading: boolean;
  isSigningIn: boolean;
  error: string | null;

  initialize: () => Promise<void>;
  login: (data: LoginRequest) => Promise<boolean>;
  register: (data: RegisterRequest) => Promise<boolean>;
  logout: (allDevices?: boolean) => Promise<boolean>;
  clearError: () => void;
  handleSessionExpired: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  isHydrating: true,
  isLoading: false,
  isSigningIn: false,
  error: null,

  initialize: async (): Promise<void> => {
    try {
      set({
        isHydrating: true,
        error: null,
      });

      const isAuthenticated = await authService.restoreSession();
      set({ isAuthenticated });
    } catch (error) {
      set({
        isAuthenticated: false,
        error: getApiError(error).message,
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
        isSigningIn: true,
        error: null,
      });

      const profile = await withWriting(authService.login(data));
      useUserStore.setState({ profile, error: null });

      set({
        isAuthenticated: true,
        error: null,
      });

      return true;
    } catch (error: unknown) {
      const apiError = getApiError(error);


      set({
        error: apiError.message,
        isAuthenticated: false,
      });

      return false;
    } finally {
      set({
        isLoading: false,
        isSigningIn: false,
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

  logout: async (allDevices = false): Promise<boolean> => {
    set({ isLoading: true, error: null });
    try {
      await withWriting(allDevices ? authService.logoutAll() : authService.logout());
    } catch (error) {
      if (allDevices) {
        set({ error: getApiError(error).message, isLoading: false });
        return false;
      }
      set({ error: t("Could not confirm sign-out with the server.") });
    }
    void syncReminders(null, []);
    useTaskStore.getState().clearTasks();
    useUserStore.getState().clearProfile();
    set({ isAuthenticated: false, isLoading: false });
    return true;
  },
  handleSessionExpired: (): void => {
    void syncReminders(null, []);
    useTaskStore.getState().clearTasks();
    useUserStore.getState().clearProfile();

    set({
      isAuthenticated: false,
      error: t("Your session expired. Sign in again."),
    });
  },

  clearError: (): void => {
    set({
      error: null,
    });
  },
}));
