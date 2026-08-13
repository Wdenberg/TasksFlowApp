import axios from "axios";

import { authStorage } from "./auth-storage";
import { authEvents } from "./auth-events";
import type { ApiErrorResponse } from "@/types/api";

const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ?? "https://task-api-9vu0.onrender.com";

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15_000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(async (config) => {
  const token = await authStorage.getToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

 
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (
      axios.isAxiosError<ApiErrorResponse>(error) &&
      error.response?.status === 401
      
    ) {
      await authStorage.removeToken();

      authEvents.emitSessionExpired();
      
    }

    return Promise.reject(error);
  },
);
