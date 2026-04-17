export type LogStatus = "SUCCESS" | "ERROR";

export interface ServiceSummary {
  serviceId: string;
  totalCalls: number;
  successRate: number;
  errorRate: number;
  averageResponseTimeMs: number;
}

export interface MetricsSummaryResponse {
  totalCalls: number;
  services: ServiceSummary[];
}

export interface LogEntry {
  requestId: string;
  serviceId: string;
  operation: string;
  durationMs: number;
  status: LogStatus;
  timestamp: string;
  params: unknown[];
  response: unknown;
  errorMessage: string | null;
  stackTrace: string | null;
}

export interface PaginatedLogsResponse {
  logs: LogEntry[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface LogFilters {
  service: string;
  status: string;
  from: string;
  to: string;
}

export interface SimulationResponse {
  message: string;
  totalCalls: number;
  successfulCalls: number;
  failedCalls: number;
}