import { t, getLocale } from "@/i18n";
export const isDateInPast = (date: string): boolean => {
  const timestamp = Date.parse(date);

  if (Number.isNaN(timestamp)) {
    return false;
  }

  return timestamp < Date.now();
};

export const formatDate = (value: string, locale = getLocale()): string => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return t("Invalid date");
  }

  return new Intl.DateTimeFormat(locale, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

export const formatDateTime = (value: string, locale = getLocale()): string => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return t("Invalid date");
  }

  return new Intl.DateTimeFormat(locale, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};
