import type {
  LogFilters,
  MetricsSummaryResponse,
  PaginatedLogsResponse,
  SimulationResponse,
} from "../types";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080";

function normalizeDateTimeValue(value: string): string {
  if (!value) return value;
  return value.length === 16 ? `${value}:00` : value;
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || "Request failed");
  }

  return response.json() as Promise<T>;
}

export async function fetchSummary(): Promise<MetricsSummaryResponse> {
  const response = await fetch(`${API_BASE_URL}/api/metrics/summary`);
  return handleResponse<MetricsSummaryResponse>(response);
}

export async function fetchLogs(
  filters: LogFilters,
  page = 0,
  size = 20
): Promise<PaginatedLogsResponse> {
  const params = new URLSearchParams();

  if (filters.service) params.set("service", filters.service);
  if (filters.status) params.set("status", filters.status);
  if (filters.from) params.set("from", normalizeDateTimeValue(filters.from));
  if (filters.to) params.set("to", normalizeDateTimeValue(filters.to));

  params.set("page", String(page));
  params.set("size", String(size));

  const response = await fetch(
    `${API_BASE_URL}/api/metrics/logs?${params.toString()}`
  );

  return handleResponse<PaginatedLogsResponse>(response);
}

export async function simulateLoad(): Promise<SimulationResponse> {
  const response = await fetch(`${API_BASE_URL}/api/metrics/simulate-load`, {
    method: "POST",
  });

  return handleResponse<SimulationResponse>(response);
}