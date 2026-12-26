import { api, API_BASE_URL, VPN_URL } from "./api";
import { userService } from "./user.service";
import { authStorage } from "./auth-storage";
import type { LoginRequest, RegisterRequest } from "@/types/auth";

export const authService = {
  async register(data: RegisterRequest): Promise<void> {
    await api.post("/api/v1/auth/register", data);
  },

  async login(data: LoginRequest) {
    const { config } = await api.post("/api/v1/auth/login", data);
    const route = config.baseURL ?? API_BASE_URL;
    api.defaults.baseURL = route;
    const profile = await userService.getProfile();
    await authStorage.rememberSession(route);
    return profile;
  },

  async logout(): Promise<void> {
    await authStorage.forgetSession();
    await api.post("/api/v1/auth/logout");
  },

  async restoreSession(): Promise<boolean> {
    const saved = await authStorage.getSessionRoute();
    // Older sessions stored only "active" and used the primary address.
    const route = saved === "active" ? API_BASE_URL : saved;
    if (!route || (route !== API_BASE_URL && route !== VPN_URL)) return false;
    api.defaults.baseURL = route;
    await api.post("/api/v1/auth/refresh");
    return true;
  },
};
