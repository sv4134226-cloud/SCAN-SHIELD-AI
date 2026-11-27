export type SectionId =
  | "scanner"
  | "payment"
  | "map"
  | "assistant"
  | "gmail"
  | "phone"
  | "history"
  | "safety"
  | "owner";

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export interface ScanResult {
  score: number;
  level: RiskLevel;
  findings: string[];
  tips: string[];
  entry?: HistoryItem;
}

export interface HistoryItem {
  id: string;
  type: string;
  item: string;
  score: number;
  level: RiskLevel;
  date: string;
}

export interface AppSettings {
  reminders: boolean;
  high: boolean;
  sensitivity: "standard" | "strict";
}

export interface StatusResponse {
  ok: boolean;
  aiEnabled: boolean;
  historyCount: number;
}

export interface AssistantResponse {
  reply: string;
  mode: "live-ai" | "built-in-guidance";
}

export interface RegionInfo {
  id: string;
  name: string;
  alerts: number;
  topPattern: string;
  description: string;
  label: string;
  labelX: number;
  labelY: number;
  path: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "bot";
  text: string;
}
