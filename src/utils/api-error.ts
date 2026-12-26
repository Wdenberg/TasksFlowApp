import { t } from "@/i18n";
import axios from "axios";
import type { ApiErrorInfo, ApiErrorResponse } from "@/types/api";

const defaultErrorMessage = () =>
  t("Could not complete the action. Please try again.");

export const getApiError = (error: unknown): ApiErrorInfo => {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return {
      message: defaultErrorMessage(),
    };
  }

  const responseData = error.response?.data;
  const statusCode = error.response?.status;

  if (statusCode === 401 && error.config?.url === "/api/v1/auth/login") {
    return {
      message: t("Sign-in failed. Check your email and password."),
      statusCode,
    };
  }

  if (!error.response) {
    return {
      message: t("Could not connect to the server. Check your internet connection."),
    };
  }

  if (statusCode === 401) {
    return {
      message: t("Your session expired. Sign in again."),
      statusCode,
    };
  }

  if (statusCode === 403) {
    return {
      message: t("You do not have permission to perform this action."),
      statusCode,
    };
  }

  if (statusCode !== undefined && statusCode >= 500) {
    return {
      message: t("The server encountered a problem. Please try again later."),
      statusCode,
    };
  }

  // The API reports an email that is already registered as a 400 without a body.
  if (statusCode === 400 && !responseData &&
      (error.config?.url === "/api/v1/auth/register" || error.config?.url === "/api/v1/users/profile")) {
    return { message: t("This email is already in use."), statusCode };
  }

  if (typeof responseData?.detail === "string") {
    return { message: responseData.detail, statusCode };
  }

  if (typeof responseData?.message === "string") {
    return {
      message: responseData.message,
      statusCode,
    };
  }

  if (responseData?.message && typeof responseData.message === "object") {
    const messages = Object.values(responseData.message).filter(value => typeof value === "string");
    if (messages.length) return { message: messages.join(" "), statusCode };
  }

  if (typeof responseData?.error === "string") {
    return {
      message: responseData.error,
      statusCode,
    };
  }

  return {
    message: defaultErrorMessage(),
    statusCode,
  };
};
