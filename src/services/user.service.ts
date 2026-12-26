import type { DocumentPickerAsset } from "expo-document-picker";
import { api } from "./api";

import type { UpdateProfileRequest, UserProfile } from "@/types/user";

// The photo endpoint always serves the current account.
export const profilePhotoPath = "/api/v1/users/profile/photo";

export const userService = {
  async getProfile(): Promise<UserProfile> {
    const response = await api.get<UserProfile>("/api/v1/users/profile");
    return response.data;
  },

  async getPhoto(): Promise<string> {
    const { data } = await api.get<Blob>(profilePhotoPath, { responseType: "blob" });
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(data);
    });
  },

  async savePhoto(asset: DocumentPickerAsset, replace: boolean) {
    const form = new FormData();
    if (asset.file) {
      form.append("file", asset.file);
    } else {
      // React Native FormData streams a local file from this descriptor.
      const file = {
        uri: asset.uri,
        name: asset.name,
        type: asset.mimeType || "application/octet-stream",
      };
      form.append("file", file as unknown as Blob);
    }
    // Phone photos can take longer than the default timeout on mobile networks.
    await api.request({ url: profilePhotoPath, method: replace ? "put" : "post", data: form, timeout: 60_000 });
  },

  async deletePhoto() {
    await api.delete(profilePhotoPath);
  },

  async updateProfile(data: UpdateProfileRequest): Promise<UserProfile> {
    const response = await api.put<UserProfile>("/api/v1/users/profile", data);
    return response.data;
  },
};
