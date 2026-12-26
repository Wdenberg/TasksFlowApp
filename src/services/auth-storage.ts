import * as SecureStore from "expo-secure-store";

// The API keeps credentials in HttpOnly cookies. Only remember explicit logins.
const SESSION_KEY = "taskflow.auth.session";

export const authStorage = {
  async getSessionRoute(): Promise<string | null> {
    return SecureStore.getItemAsync(SESSION_KEY);
  },

  async rememberSession(route: string): Promise<void> {
    await SecureStore.setItemAsync(SESSION_KEY, route);
  },

  async forgetSession(): Promise<void> {
    await SecureStore.deleteItemAsync(SESSION_KEY);
  },
};
