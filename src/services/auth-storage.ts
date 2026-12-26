import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

// Only the API address is persisted.
const SESSION_KEY = "taskflow.auth.session";

export const authStorage = {
  async getSessionRoute(): Promise<string | null> {
    if (Platform.OS === "web") return globalThis.localStorage?.getItem(SESSION_KEY) ?? null;
    return SecureStore.getItemAsync(SESSION_KEY);
  },

  async rememberSession(route: string): Promise<void> {
    if (Platform.OS === "web") return globalThis.localStorage.setItem(SESSION_KEY, route);
    await SecureStore.setItemAsync(SESSION_KEY, route);
  },

  async forgetSession(): Promise<void> {
    if (Platform.OS === "web") return globalThis.localStorage.removeItem(SESSION_KEY);
    await SecureStore.deleteItemAsync(SESSION_KEY);
  },
};
