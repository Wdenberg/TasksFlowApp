import { createApiClient } from "./api-client";
import { authStorage } from "./auth-storage";
import { authEvents } from "./auth-events";

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ?? "http://100.77.212.18:8080";

export const VPN_URL = process.env.EXPO_PUBLIC_API_VPN_URL?.trim();

export const sessionClient = createApiClient(API_BASE_URL, VPN_URL, async () => {
  authEvents.emitSessionExpired();
  await authStorage.forgetSession();
});

export const api = sessionClient.api;
