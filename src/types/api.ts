export interface ApiErrorResponse {
  message?: string | string[] | Record<string, string>;
  error?: string;
  detail?: string;
  statusCode?: number;
}

export interface ApiErrorInfo {
  message: string;
  statusCode?: number;
}
