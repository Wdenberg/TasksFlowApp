import { api } from "./api";

import type { UpdateProfileRequest, UserProfile } from "@/types/user";

export const userService = {
  async getProfile(): Promise<UserProfile> {
    const response = await api.get<UserProfile>("/api/v1/users/profile");
    return response.data;
    
  },

  async updateProfile(data: UpdateProfileRequest): Promise<void> {
    await api.put("/api/v1/users/profile", data);
   
  },

  
};
