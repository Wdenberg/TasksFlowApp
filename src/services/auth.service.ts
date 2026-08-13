import { api } from "./api";
import { authStorage } from "./auth-storage";
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
} from "@/types/auth";

export const authService = {
  async register(data: RegisterRequest): Promise<void> {
    await api.post("/api/v1/auth/register", data);
  },

  async login(data: LoginRequest): Promise<LoginResponse> {
    const response = await api.post<LoginResponse>("/api/v1/auth/login", data);

    await authStorage.setToken(response.data.token);
    return response.data;
  },

  async logout(): Promise<void> {
    await authStorage.removeToken();
  },

  async getStoredToken(): Promise<string | null> {
    return authStorage.getToken();
  },
};
