import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { create } from "zustand";
import { portuguese } from "./messages";

type Locale = "pt-BR" | "en-US";
const key = "taskflow.language";

function initialLocale(): Locale {
  try {
    const saved = Platform.OS === "web"
      ? globalThis.localStorage?.getItem(key)
      : SecureStore.getItem(key);
    if (saved === "en-US") return saved;
  } catch {
    // Storage can be unavailable in private browsing.
  }
  return "pt-BR";
}

export const useLocale = create<Locale>(() => initialLocale());
export const getLocale = useLocale.getState;

export function setLocale(locale: Locale) {
  useLocale.setState(locale, true);
  try {
    if (Platform.OS === "web") globalThis.localStorage.setItem(key, locale);
    else SecureStore.setItem(key, locale);
  } catch {
    console.warn("TaskFlow: language preference could not be saved.");
  }
}

export type Message = keyof typeof portuguese;

export function t(message: Message): string {
  if (getLocale() === "pt-BR") return portuguese[message];
  if (message === "Completed task") return "Completed";
  if (message === "completed (one)") return "completed";
  return message;
}
