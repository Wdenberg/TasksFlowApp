import { useEffect } from "react";
import { AppState, Platform } from "react-native";
import { useLocale } from "@/i18n";
import { syncReminders } from "@/services/reminders";
import { useAuthStore } from "@/stores/auth.store";
import { useTaskStore } from "@/stores/task.store";
import { useUserStore } from "@/stores/user.store";

export function useTaskReminders() {
  const locale = useLocale();
  const signedIn = useAuthStore((state) => state.isAuthenticated);
  const userId = useUserStore((state) => state.profile?.id);
  const tasks = useTaskStore((state) => state.allTasks);
  const synced = useTaskStore((state) => state.hasTaskSnapshot);

  useEffect(() => {
    if (signedIn && userId && synced) void syncReminders(userId, tasks);
  }, [signedIn, userId, synced, tasks, locale]);

  useEffect(() => {
    if (Platform.OS === "web" || !signedIn) return;
    let background = false;
    const listener = AppState.addEventListener("change", (state) => {
      if (state === "background") background = true;
      if (state !== "active" || !background) return;
      background = false;
      const store = useTaskStore.getState();
      if (!store.isMutating && !store.isLoading) void store.loadTasks(true);
    });
    return () => listener.remove();
  }, [signedIn]);
}
