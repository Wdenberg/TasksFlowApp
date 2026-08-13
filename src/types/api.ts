export interface ApiErrorResponse {
  message?: string | string[];
  error?: string;
  statusCode?: number;
}

export interface ApiErrorInfo {
  message: string;
  statusCode?: number;
}
