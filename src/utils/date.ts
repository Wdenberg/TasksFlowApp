export const toISOString = (date: Date): string => {
  return date.toISOString();
};

export const isDateInPast = (date: string): boolean => {
  const timestamp = Date.parse(date);

  if (Number.isNaN(timestamp)) {
    return false;
  }

  return timestamp < Date.now();
};

export const formatDate = (value: string, locale = "pt-BR"): string => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Data inválida";
  }

  return new Intl.DateTimeFormat(locale, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

export const formatDateTime = (value: string, locale = "pt-BR"): string => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Data inválida";
  }

  return new Intl.DateTimeFormat(locale, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};
