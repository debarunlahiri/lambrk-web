export interface ApiErrorResponse {
  type?: string;
  title?: string;
  status: number;
  detail?: string;
  timestamp?: string;
  fieldErrors?: Record<string, string>;
  message?: string;
  error?: string | { message?: string };
}
