// Token storage helpers (localStorage-based, per the chosen auth strategy).
// Centralized so we never sprinkle localStorage keys across the app.

const ACCESS_KEY = "planpilot.access";
const REFRESH_KEY = "planpilot.refresh";

const isBrowser = typeof window !== "undefined";

export function getAccessToken(): string | null {
  return isBrowser ? window.localStorage.getItem(ACCESS_KEY) : null;
}

export function getRefreshToken(): string | null {
  return isBrowser ? window.localStorage.getItem(REFRESH_KEY) : null;
}

export function setTokens(access: string, refresh?: string): void {
  if (!isBrowser) return;
  window.localStorage.setItem(ACCESS_KEY, access);
  if (refresh) window.localStorage.setItem(REFRESH_KEY, refresh);
}

export function clearTokens(): void {
  if (!isBrowser) return;
  window.localStorage.removeItem(ACCESS_KEY);
  window.localStorage.removeItem(REFRESH_KEY);
}
