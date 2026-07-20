// Typed API client with automatic access-token refresh.
//
// On a 401, it attempts a single refresh using the stored refresh token and
// replays the original request once. If refresh fails, tokens are cleared and
// an ApiError is thrown so the UI can redirect to /login.

import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  setTokens,
} from "@/lib/auth";
import type {
  ChatMessage,
  ChatReply,
  Dashboard,
  DailyReview,
  Plan,
  PlanSummary,
  RoutineTemplate,
  Task,
  TokenPair,
  User,
} from "@/types";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:8000";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  auth?: boolean; // attach access token (default true)
  form?: boolean; // send body as x-www-form-urlencoded
}

async function parseError(res: Response): Promise<string> {
  try {
    const data = await res.json();
    if (typeof data.detail === "string") return data.detail;
    if (data.detail?.message) return data.detail.message as string;
    return JSON.stringify(data.detail ?? data);
  } catch {
    return res.statusText || "Request failed";
  }
}

async function tryRefresh(): Promise<boolean> {
  const refresh = getRefreshToken();
  if (!refresh) return false;
  const res = await fetch(`${BASE_URL}/api/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: refresh }),
  });
  if (!res.ok) return false;
  const data = (await res.json()) as { access_token: string };
  setTokens(data.access_token);
  return true;
}

async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, auth = true, form = false } = opts;

  const buildHeaders = (): HeadersInit => {
    const headers: Record<string, string> = {};
    if (auth) {
      const token = getAccessToken();
      if (token) headers["Authorization"] = `Bearer ${token}`;
    }
    if (body !== undefined && !form) headers["Content-Type"] = "application/json";
    if (form) headers["Content-Type"] = "application/x-www-form-urlencoded";
    return headers;
  };

  const buildBody = (): BodyInit | undefined => {
    if (body === undefined) return undefined;
    if (form) return new URLSearchParams(body as Record<string, string>).toString();
    return JSON.stringify(body);
  };

  const doFetch = () =>
    fetch(`${BASE_URL}${path}`, {
      method,
      headers: buildHeaders(),
      body: buildBody(),
    });

  let res = await doFetch();

  // Attempt one transparent refresh + replay on 401 for authed requests.
  if (res.status === 401 && auth) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      res = await doFetch();
    } else {
      clearTokens();
      throw new ApiError("Session expired. Please log in again.", 401);
    }
  }

  if (!res.ok) {
    throw new ApiError(await parseError(res), res.status);
  }

  if (res.status === 204) return undefined as T;
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

// ---- Auth ----
export const authApi = {
  register: (email: string, password: string, displayName?: string) =>
    request<User>("/api/auth/register", {
      method: "POST",
      auth: false,
      body: { email, password, display_name: displayName },
    }),

  login: (email: string, password: string) =>
    request<TokenPair>("/api/auth/login", {
      method: "POST",
      auth: false,
      form: true,
      body: { username: email, password },
    }),

  logout: (refreshToken: string) =>
    request<{ detail: string }>("/api/auth/logout", {
      method: "POST",
      auth: false,
      body: { refresh_token: refreshToken },
    }),

  me: () => request<User>("/api/auth/me"),
};

// ---- Plans & Tasks ----
export const planApi = {
  generate: (
    prompt: string,
    date?: string,
    force = false,
    carryForward: string[] = [],
  ) =>
    request<Plan>("/api/plans", {
      method: "POST",
      body: { prompt, date, force, carry_forward: carryForward },
    }),

  carryForward: (date?: string) =>
    request<Task[]>(
      `/api/plans/carry-forward${date ? `?date=${date}` : ""}`,
    ),

  replan: (planId: string, message?: string, currentTime?: string) =>
    request<Plan>(`/api/plans/${planId}/replan`, {
      method: "POST",
      body: { message, current_time: currentTime },
    }),

  review: (planId: string) =>
    request<DailyReview>(`/api/plans/${planId}/review`, { method: "POST" }),

  today: () => request<Plan | null>("/api/plans/today"),

  byDate: (date: string) => request<Plan | null>(`/api/plans/by-date/${date}`),

  byId: (id: string) => request<Plan>(`/api/plans/${id}`),

  setTaskStatus: (taskId: string, status: string) =>
    request<Plan>(`/api/tasks/${taskId}/status`, {
      method: "PATCH",
      body: { status },
    }),
};

// ---- Chat ----
export const chatApi = {
  messages: () => request<ChatMessage[]>("/api/chat/messages"),
  send: (message: string) =>
    request<ChatReply>("/api/chat", { method: "POST", body: { message } }),
};

// ---- Routines ----
export const routineApi = {
  list: () => request<RoutineTemplate[]>("/api/routines"),
  apply: (date: string, titles: string[]) =>
    request<Plan>("/api/routines/apply", {
      method: "POST",
      body: { date, titles },
    }),
};

// ---- Export ----
export const exportApi = {
  /** Fetch the weekly PDF as a Blob (with auth + one refresh retry). */
  weekPdf: async (): Promise<Blob> => {
    const doFetch = () => {
      const headers: Record<string, string> = {};
      const token = getAccessToken();
      if (token) headers["Authorization"] = `Bearer ${token}`;
      return fetch(`${BASE_URL}/api/export/week`, { headers });
    };

    let res = await doFetch();
    if (res.status === 401) {
      const refreshed = await tryRefresh();
      if (refreshed) res = await doFetch();
      else {
        clearTokens();
        throw new ApiError("Session expired. Please log in again.", 401);
      }
    }
    if (!res.ok) throw new ApiError(await parseError(res), res.status);
    return res.blob();
  },
};

// ---- Analytics ----
export const analyticsApi = {
  history: (days = 60) =>
    request<PlanSummary[]>(`/api/analytics/history?days=${days}`),

  dashboard: (trendDays = 7, windowDays = 30) =>
    request<Dashboard>(
      `/api/analytics/dashboard?trend_days=${trendDays}&window_days=${windowDays}`,
    ),
};

export { request };
