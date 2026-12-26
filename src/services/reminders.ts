import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { t } from "@/i18n";
import type { Task } from "@/types/task";
import { planReminders, type ReminderHistory } from "@/utils/reminders";

const channelId = "taskflow-reminders";
const prefix = channelId + "-";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

async function canNotify() {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(channelId, {
      name: t("Task reminders"),
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  const permission = await Notifications.getPermissionsAsync();
  if (permission.status === "undetermined" && permission.canAskAgain) {
    return (await Notifications.requestPermissionsAsync()).granted;
  }
  return permission.granted;
}

async function reconcile(userId: string | null, tasks: Task[]) {
  const pending = (await Notifications.getAllScheduledNotificationsAsync())
    .filter((item) => item.identifier.startsWith(prefix));
  const key = prefix + userId;
  const saved = userId ? await AsyncStorage.getItem(key) : null;
  const previous: ReminderHistory = saved ? JSON.parse(saved) : {};
  const pendingIds = new Set(pending.map((item) => item.identifier.slice(prefix.length)));
  const { reminders, history } = planReminders(tasks, previous, Date.now(), pendingIds);
  const allowed = reminders.length > 0 && await canNotify();
  // Prioritize the nearest reminders and leave space for OS scheduling limits.
  const queue = allowed ? reminders.slice(0, Platform.OS === "ios" ? 60 : 450) : [];
  const wanted = new Set(queue.map((item) => prefix + item.id));

  for (const item of pending) {
    if (!wanted.has(item.identifier)) {
      await Notifications.cancelScheduledNotificationAsync(item.identifier);
    }
  }

  for (const item of queue) {
    const identifier = prefix + item.id;
    const title = item.kind === "task"
      ? t("Task due within an hour")
      : t("Subtask pending for 20 hours");
    const existing = pending.find((request) => request.identifier === identifier);
    if (existing?.content.data?.at === item.at && existing.content.title === title &&
        existing.content.body === item.body) {
      history[item.id].scheduled = true;
      continue;
    }
    try {
      await Notifications.scheduleNotificationAsync({
        identifier,
        content: {
          title, body: item.body, sound: "default",
          data: { taskId: item.taskId, at: item.at },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          channelId,
          date: new Date(Math.max(Date.now() + 1500, item.at)),
        },
      });
      history[item.id].scheduled = true;
    } catch (error) {
      console.warn("Could not schedule Task Flow reminder", error);
    }
  }
  if (userId) await AsyncStorage.setItem(key, JSON.stringify(history));
}

// Serialize refreshes, mutations and logout so an older sync cannot overwrite a newer one.
let sync = Promise.resolve();
export function syncReminders(userId: string | null, tasks: Task[]) {
  sync = sync.then(() => reconcile(userId, tasks)).catch((error) => {
    console.warn("Could not sync Task Flow reminders", error);
  });
  return sync;
}
