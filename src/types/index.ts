// Shared types mirroring the backend Pydantic schemas.

export type Priority = "high" | "medium" | "low";
export type Category =
  | "study"
  | "work"
  | "health"
  | "personal"
  | "break"
  | "other";
export type TaskStatus = "pending" | "done" | "skipped" | "partial";
export type AiTag = "urgent" | "deep-work" | "routine";
export type PlanSource = "generated" | "replanned";

export interface User {
  id: string;
  email: string;
  display_name: string | null;
  created_at: string;
}

export interface Task {
  id: string;
  title: string;
  start_time: string; // "HH:MM:SS"
  end_time: string;
  priority: Priority;
  category: Category;
  ai_tag: AiTag | null;
  notes: string | null;
  status: TaskStatus;
  order_index: number;
}

export interface DailyReview {
  id: string;
  plan_id: string;
  went_well: string;
  to_improve: string;
  created_at: string;
}

export interface Plan {
  id: string;
  date: string; // "YYYY-MM-DD"
  summary: string;
  source: PlanSource;
  completion_score: number; // 0..1
  created_at: string;
  updated_at: string;
  tasks: Task[];
  review: DailyReview | null;
}

export interface TokenPair {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

// ---- Analytics ----
export interface PlanSummary {
  plan_id: string;
  date: string; // "YYYY-MM-DD"
  summary: string;
  completion_score: number; // 0..1
  done_count: number;
  total_count: number;
}

export interface TrendPoint {
  date: string;
  score: number; // 0..1
}

export interface CategoryCount {
  category: Category;
  count: number;
}

export interface HourCount {
  hour: number; // 0..23
  count: number;
}

export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  created_at: string;
}

export interface ChatReply {
  user_message: ChatMessage;
  assistant_message: ChatMessage;
}

export interface RoutineTemplate {
  title: string;
  category: Category;
  priority: Priority;
  start_time: string; // "HH:MM:SS"
  end_time: string;
  days_present: number;
  window_days: number;
}

export interface Dashboard {
  trend: TrendPoint[];
  skipped_categories: CategoryCount[];
  productive_hours: HourCount[];
  streak: number;
  days_planned: number;
  avg_completion: number; // 0..1
  best_hour: number | null;
}
