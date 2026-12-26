import axios from "axios";

import { authStorage } from "./auth-storage";
import { authEvents } from "./auth-events";
import type { ApiErrorResponse } from "@/types/api";

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ?? "http://100.77.212.18:8080";

export const VPN_URL = process.env.EXPO_PUBLIC_API_VPN_URL?.trim();

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 15_000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(async (config) => {
  if (["post", "put", "patch", "delete"].includes(config.method ?? "")) {
    const csrf = (baseURL: string | undefined, timeout = 15_000) =>
      api.get<{ token: string }>("/api/v1/auth/csrf", { baseURL, timeout });

    // Only retry the CSRF read. Cookies belong to the host that issued them.
    const newSession =
      config.url === "/api/v1/auth/login" || config.url === "/api/v1/auth/register";
    const primary = newSession ? API_BASE_URL : config.baseURL;
    const alternate = newSession && VPN_URL !== primary ? VPN_URL : undefined;
    const { data, config: route } = await csrf(primary, alternate ? 3000 : undefined)
      .catch((error: unknown) => {
        if (!alternate || !axios.isAxiosError(error) || error.response || axios.isCancel(error)) {
          throw error;
        }
        return csrf(alternate);
      });
    config.baseURL = route.baseURL;
    config.headers.set("X-XSRF-TOKEN", data.token);
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (
      axios.isAxiosError<ApiErrorResponse>(error) &&
      error.response?.status === 401 &&
      !error.config?.url?.startsWith("/api/v1/auth/")
    ) {
      await authStorage.forgetSession();

      authEvents.emitSessionExpired();
    }

    return Promise.reject(error);
  },
);
