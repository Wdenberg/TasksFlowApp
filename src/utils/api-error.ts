import axios from "axios";
import type { ApiErrorInfo, ApiErrorResponse } from "@/types/api";

const DEFAULT_ERROR_MESSAGE =
  "Não foi possível concluir a operação. Tente novamente.";

export const getApiError = (error: unknown): ApiErrorInfo => {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return {
      message: DEFAULT_ERROR_MESSAGE,
    };
  }

  const responseData = error.response?.data;
  const statusCode = error.response?.status;
 

  if (typeof responseData?.message === "string") {
    return {
      message: responseData.message,
      statusCode,
    };
  }

  if (Array.isArray(responseData?.message)) {
    return {
      message: responseData.message.join(" "),
      statusCode,
    };
  }

  if (typeof responseData?.error === "string") {
    return {
      message: responseData.error,
      statusCode,
    };
  }

  if (!error.response) {
    return {
      message: "Não foi possível conectar ao servidor. Verifique sua internet.",
    };
  }

  if (statusCode === 401) {
    return {
      message: "Sua sessão expirou. Faça login novamente.",
      statusCode,
    };
  }

  if (statusCode === 403) {
    return {
      message: "Você não possui permissão para realizar esta ação.",
      statusCode,
    };
  }

  if (statusCode !== undefined && statusCode >= 500) {
    return {
      message: "O servidor apresentou um problema. Tente novamente mais tarde.",
      statusCode,
    };
  }

  return {
    message: DEFAULT_ERROR_MESSAGE,
    statusCode,
  };

  
};
