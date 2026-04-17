import { useCallback, useEffect, useMemo, useState } from "react";
import LogsTable from "./components/LogsTable";
import ResponseTimeChart from "./components/ResponseTimeChart";
import ServiceCard from "./components/ServiceCard";
import { fetchLogs, fetchSummary, simulateLoad } from "./services/api";
import type {
  LogEntry,
  LogFilters,
  MetricsSummaryResponse,
  PaginatedLogsResponse,
  ServiceSummary,
} from "./types";

const EMPTY_FILTERS: LogFilters = {
  service: "",
  status: "",
  from: "",
  to: "",
};

const DEFAULT_SERVICES: ServiceSummary[] = [
  {
    serviceId: "inventory",
    totalCalls: 0,
    successRate: 0,
    errorRate: 0,
    averageResponseTimeMs: 0,
  },
  {
    serviceId: "orders",
    totalCalls: 0,
    successRate: 0,
    errorRate: 0,
    averageResponseTimeMs: 0,
  },
  {
    serviceId: "payments",
    totalCalls: 0,
    successRate: 0,
    errorRate: 0,
    averageResponseTimeMs: 0,
  },
];

export default function App() {
  const [summary, setSummary] = useState<MetricsSummaryResponse | null>(null);
  const [logsResponse, setLogsResponse] = useState<PaginatedLogsResponse | null>(null);
  const [draftFilters, setDraftFilters] = useState<LogFilters>({ ...EMPTY_FILTERS });
  const [appliedFilters, setAppliedFilters] = useState<LogFilters>({ ...EMPTY_FILTERS });
  const [logsLoading, setLogsLoading] = useState(false);
  const [simulateLoading, setSimulateLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const services = useMemo<ServiceSummary[]>(() => {
    if (summary?.services?.length) {
      return summary.services;
    }
    return DEFAULT_SERVICES;
  }, [summary]);

  const logs: LogEntry[] = logsResponse?.logs ?? [];

  const loadDashboard = useCallback(
    async (filters: LogFilters, showLoading = false) => {
      if (showLoading) {
        setLogsLoading(true);
      }

      try {
        const [summaryData, logsData] = await Promise.all([
          fetchSummary(),
          fetchLogs(filters, 0, 20),
        ]);

        setSummary(summaryData);
        setLogsResponse(logsData);
        setErrorMessage("");
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "No se pudo cargar el dashboard.";
        setErrorMessage(message);
      } finally {
        if (showLoading) {
          setLogsLoading(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    let isCancelled = false;

    const run = async () => {
      if (isCancelled) return;

      try {
        const [summaryData, logsData] = await Promise.all([
          fetchSummary(),
          fetchLogs(appliedFilters, 0, 20),
        ]);

        if (isCancelled) return;

        setSummary(summaryData);
        setLogsResponse(logsData);
        setErrorMessage("");
      } catch (error) {
        if (isCancelled) return;

        const message =
          error instanceof Error ? error.message : "No se pudo actualizar el dashboard.";
        setErrorMessage(message);
      }
    };

    const initialTimeoutId = window.setTimeout(() => {
      void run();
    }, 0);

    const intervalId = window.setInterval(() => {
      void run();
    }, 3000);

    return () => {
      isCancelled = true;
      window.clearTimeout(initialTimeoutId);
      window.clearInterval(intervalId);
    };
  }, [appliedFilters]);

  function handleFilterChange(field: keyof LogFilters, value: string) {
    setDraftFilters((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function handleApplyFilters() {
    setAppliedFilters({ ...draftFilters });
  }

  function handleClearFilters() {
    const cleared = { ...EMPTY_FILTERS };
    setDraftFilters(cleared);
    setAppliedFilters(cleared);
  }

  async function handleSimulateLoad() {
    try {
      setSimulateLoading(true);
      setErrorMessage("");
      setSuccessMessage("");

      const response = await simulateLoad();

      setSuccessMessage(
        `${response.message}: ${response.successfulCalls} exitosas y ${response.failedCalls} fallidas.`
      );

      await loadDashboard(appliedFilters, true);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "No se pudo simular la carga.";
      setErrorMessage(message);
    } finally {
      setSimulateLoading(false);
    }
  }

  return (
    <div className="app-shell">
      <header className="hero">
        <div>
          <p className="eyebrow">Sistema de monitoreo de microservicios</p>
          <h1>Dashboard con Proxy de auditoría y logging</h1>
          <p className="hero-text">
            Observabilidad en tiempo real para inventario, pedidos y pagos.
          </p>
        </div>

        <div className="hero-actions">
          <button
            className="primary-button"
            onClick={handleSimulateLoad}
            disabled={simulateLoading}
          >
            {simulateLoading ? "Simulando..." : "Simular carga"}
          </button>
        </div>
      </header>

      {successMessage && <div className="feedback success-message">{successMessage}</div>}
      {errorMessage && <div className="feedback error-message">{errorMessage}</div>}

      <section className="filters-panel">
        <div className="filters-header">
          <h2>Filtros de logs</h2>
          <span>Actualización automática cada 3 segundos</span>
        </div>

        <div className="filters-grid">
          <div className="field-group">
            <label>Servicio</label>
            <select
              value={draftFilters.service}
              onChange={(event) => handleFilterChange("service", event.target.value)}
            >
              <option value="">Todos</option>
              <option value="inventory">Inventario</option>
              <option value="orders">Pedidos</option>
              <option value="payments">Pagos</option>
            </select>
          </div>

          <div className="field-group">
            <label>Estado</label>
            <select
              value={draftFilters.status}
              onChange={(event) => handleFilterChange("status", event.target.value)}
            >
              <option value="">Todos</option>
              <option value="SUCCESS">SUCCESS</option>
              <option value="ERROR">ERROR</option>
            </select>
          </div>

          <div className="field-group">
            <label>Desde</label>
            <input
              type="datetime-local"
              value={draftFilters.from}
              onChange={(event) => handleFilterChange("from", event.target.value)}
            />
          </div>

          <div className="field-group">
            <label>Hasta</label>
            <input
              type="datetime-local"
              value={draftFilters.to}
              onChange={(event) => handleFilterChange("to", event.target.value)}
            />
          </div>
        </div>

        <div className="filter-actions">
          <button className="secondary-button" onClick={handleApplyFilters}>
            Aplicar filtros
          </button>
          <button className="ghost-button" onClick={handleClearFilters}>
            Limpiar
          </button>
        </div>
      </section>

      <section className="summary-section">
        <div className="summary-header">
          <h2>Resumen general</h2>
          <span>Total de llamadas: {summary?.totalCalls ?? 0}</span>
        </div>

        <div className="cards-grid">
          {services.map((service) => (
            <ServiceCard key={service.serviceId} summary={service} />
          ))}
        </div>
      </section>

      <ResponseTimeChart logs={logs} />
      <LogsTable logs={logs} loading={logsLoading} />
    </div>
  );
}