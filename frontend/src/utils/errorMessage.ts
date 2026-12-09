import { isAxiosError } from "axios";

export function getErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError<{ message?: unknown }>(error)) {
    const message = error.response?.data?.message;
    if (typeof message === "string" && message) return message;
  }
  if (typeof error === "object" && error && "message" in error && typeof error.message === "string") {
    return error.message || fallback;
  }
  return typeof error === "string" && error ? error : fallback;
}
