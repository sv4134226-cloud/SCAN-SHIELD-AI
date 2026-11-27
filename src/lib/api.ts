import type {
  AppSettings,
  AssistantResponse,
  HistoryItem,
  ScanResult,
  StatusResponse,
} from "../types";

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  const data = (await response.json().catch(() => ({}))) as T & {
    error?: string;
  };

  if (!response.ok) {
    throw new Error(data.error || "Request failed");
  }
  return data;
}

export const api = {
  getStatus: () => request<StatusResponse>("/api/status"),
  getHistory: () => request<HistoryItem[]>("/api/history"),
  clearHistory: () =>
    request<{ ok: boolean }>("/api/history", { method: "DELETE" }),
  getSettings: () => request<AppSettings>("/api/settings"),
  saveSettings: (settings: AppSettings) =>
    request<AppSettings>("/api/settings", {
      method: "PUT",
      body: JSON.stringify(settings),
    }),
  scan: (payload: {
    text: string;
    type: "message" | "url";
    category: string;
  }) =>
    request<ScanResult>("/api/scan", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  askAssistant: (message: string) =>
    request<AssistantResponse>("/api/assistant", {
      method: "POST",
      body: JSON.stringify({ message }),
    }),
};

export function downloadJson(data: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}
