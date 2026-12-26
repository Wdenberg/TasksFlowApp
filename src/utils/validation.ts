import { t } from "@/i18n";
export interface ValidationResult {
  isValid: boolean;
  message?: string;
}

export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
};

export const validateTaskTitle = (title: string): ValidationResult => {
  const value = title.trim();

  if (value.length < 3) {
    return {
      isValid: false,
      message: t("The title must be at least 3 characters long."),
    };
  }

  if (value.length > 100) {
    return {
      isValid: false,
      message: t("The title cannot exceed 100 characters."),
    };
  }

  return {
    isValid: true,
  };
};

export const validateTaskDescription = (
  description: string,
): ValidationResult => {
  if (description.length > 500) {
    return {
      isValid: false,
      message: t("The description cannot exceed 500 characters."),
    };
  }

  return {
    isValid: true,
  };
};

export const validateSubtaskTitle = (title: string): ValidationResult => {
  const value = title.trim();

  if (value.length < 3) {
    return {
      isValid: false,
      message: t("The subtask title must be at least 3 characters long."),
    };
  }

  if (value.length > 100) {
    return {
      isValid: false,
      message: t("The subtask title cannot exceed 100 characters."),
    };
  }

  return {
    isValid: true,
  };
};

export const validatePassword = (password: string): ValidationResult => {
  if (password.length < 8) {
    return {
      isValid: false,
      message: t("The password must be at least 8 characters long."),
    };
  }

  return {
    isValid: true,
  };
};

export const validateEmail = (email: string): ValidationResult => {
  if (!isValidEmail(email)) {
    return {
      isValid: false,
      message: t("Enter a valid email address."),
    };
  }

  return {
    isValid: true,
  };
};

export const validateDueDate = (dueDate: Date | null): ValidationResult => {
  if (!dueDate) return { isValid: true };
  const timestamp = dueDate.getTime();

  if (Number.isNaN(timestamp)) {
    return {
      isValid: false,
      message: t("The due date is invalid."),
    };
  }

  if (timestamp < Date.now()) {
    return { isValid: false, message: t("The due date must be in the present or future.") };
  }

  return { isValid: true };
};

export const validateRequiredText = (
  value: string,
  fieldName: string,
): ValidationResult => {
  if (!value.trim()) {
    return {
      isValid: false,
      message: `${fieldName} ${t("is required.")}`,
    };
  }

  return {
    isValid: true,
  };
};
