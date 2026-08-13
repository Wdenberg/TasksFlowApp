import { create } from "zustand";

import { userService } from "@/services/user.service";
import { getApiError } from "@/utils/api-error";
import type { UpdateProfileRequest, UserProfile } from "@/types/user";

interface UserState {
  profile: UserProfile | null;
  isLoading: boolean;
  isUpdating: boolean;
  error: string | null;

  loadProfile: () => Promise<boolean>;
  updateProfile: (data: UpdateProfileRequest) => Promise<boolean>;
  clearProfile: () => void;
  clearError: () => void;
}

export const useUserStore = create<UserState>((set, get) => ({
  profile: null,
  isLoading: false,
  isUpdating: false,
  error: null,

  loadProfile: async (): Promise<boolean> => {
    try {
      set({
        isLoading: true,
        error: null,
      });

      const profile = await userService.getProfile();

      set({
        profile,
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

  updateProfile: async (data: UpdateProfileRequest): Promise<boolean> => {
    if (get().isUpdating) {
      return false;
    }
    try {
      set({
        isUpdating: true,
        error: null,
      });

      await userService.updateProfile(data);

      /*
       * A API fornecida não documenta o response do PUT.
       * Portanto, buscamos o perfil novamente em vez de
       * fabricar uma resposta local.
       */
      const profile = await userService.getProfile();

      set({
        profile,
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
        isUpdating: false,
      });
    }
  },

  clearProfile: (): void => {
    set({
      profile: null,
      error: null,
    });
  },

  clearError: (): void => {
    set({
      error: null,
    });
  },
}));
