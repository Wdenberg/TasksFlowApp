import { Platform } from "react-native";
import { api, sessionClient, API_BASE_URL, VPN_URL } from "./api";
import { userService } from "./user.service";
import { authStorage } from "./auth-storage";
import type { DeviceSession, LoginRequest, RegisterRequest } from "@/types/auth";

export const authService = {
  async register(data: RegisterRequest): Promise<void> {
    await sessionClient.register(data);
  },

  async login(data: LoginRequest) {
    const route = await sessionClient.login(data, "TaskFlow - " + Platform.OS);
    try {
      const profile = await userService.getProfile();
      await authStorage.rememberSession(route);
      return profile;
    } catch (error) {
      sessionClient.reset();
      await authStorage.forgetSession();
      throw error;
    }
  },

  async logout(): Promise<void> {
    try {
      await sessionClient.logout();
    } finally {
      await authStorage.forgetSession();
    }
  },

  async listDevices(): Promise<DeviceSession[]> {
    return (await api.get<DeviceSession[]>("/api/v1/auth/devices")).data;
  },

  async revokeDevice(id: string) {
    await api.delete("/api/v1/auth/devices/" + encodeURIComponent(id));
  },

  async logoutAll() {
    await api.post("/api/v1/auth/logout-all");
    sessionClient.reset();
    await authStorage.forgetSession();
  },

  async restoreSession(): Promise<boolean> {
    const saved = await authStorage.getSessionRoute();
    // Older sessions stored only "active" and used the primary address.
    const route = saved === "active" ? API_BASE_URL : saved;
    if (!route || (route !== API_BASE_URL && route !== VPN_URL)) return false;
    await sessionClient.restore(route);
    return true;
  },
};
