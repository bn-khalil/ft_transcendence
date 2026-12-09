export const BACK_URL = (
  import.meta.env.VITE_API_URL?.trim() ||
  (import.meta.env.DEV ? "https://localhost:5174" : window.location.origin)
).replace(/\/+$/, "");
