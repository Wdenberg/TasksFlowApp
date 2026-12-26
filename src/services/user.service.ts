import { api } from "./api";

import type { UpdateProfileRequest, UserProfile } from "@/types/user";

export const userService = {
  async getProfile(): Promise<UserProfile> {
    const response = await api.get<UserProfile>("/api/v1/users/profile");
    return response.data;
  },

  async updateProfile(data: UpdateProfileRequest): Promise<UserProfile> {
    const response = await api.put<UserProfile>("/api/v1/users/profile", data);
    return response.data;
  },
};
