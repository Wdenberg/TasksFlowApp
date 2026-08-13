export const capitalize = (value: string): string => {
  if (!value) {
    return value;
  }

  return `${value.charAt(0).toUpperCase()}${value.slice(1)}`;
};

export const getInitials = (name: string): string => {
  const normalizedName = name.trim();

  if (!normalizedName) {
    return "";
  }

  const words = normalizedName.split(/\s+/);

  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }

  return `${words[0].charAt(0)}${words[words.length - 1].charAt(0)}`.toUpperCase();
};

export const formatTaskProgress = (percentage: number): string => {
  const normalized = Math.max(0, Math.min(100, percentage));

  return `${Math.round(normalized)}%`;
};
