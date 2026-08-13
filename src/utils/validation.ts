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
      message: "O título deve ter pelo menos 3 caracteres.",
    };
  }

  if (value.length > 100) {
    return {
      isValid: false,
      message: "O título deve ter no máximo 100 caracteres.",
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
      message: "A descrição deve ter no máximo 500 caracteres.",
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
      message: "O título da subtarefa deve ter pelo menos 3 caracteres.",
    };
  }

  if (value.length > 100) {
    return {
      isValid: false,
      message: "O título da subtarefa deve ter no máximo 100 caracteres.",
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
      message: "A senha deve ter pelo menos 8 caracteres.",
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
      message: "Digite um e-mail válido.",
    };
  }

  return {
    isValid: true,
  };
};

export const validateDueDate = (dueDate: string): ValidationResult => {
  const timestamp = Date.parse(dueDate);

  if (Number.isNaN(timestamp)) {
    return {
      isValid: false,
      message: "A data de vencimento é inválida.",
    };
  }

  return {
    isValid: true,
  };
};

export const validateRequiredText = (
  value: string,
  fieldName: string,
): ValidationResult => {
  if (!value.trim()) {
    return {
      isValid: false,
      message: `${fieldName} é obrigatório.`,
    };
  }

  return {
    isValid: true,
  };
};
