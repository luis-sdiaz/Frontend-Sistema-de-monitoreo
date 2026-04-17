import type { ServiceSummary } from "../types";

interface ServiceCardProps {
  summary: ServiceSummary;
}

const serviceNameMap: Record<string, string> = {
  inventory: "Inventario",
  orders: "Pedidos",
  payments: "Pagos",
};

function formatNumber(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

export default function ServiceCard({ summary }: ServiceCardProps) {
  const hasProblems = summary.errorRate > 15;

  return (
    <article className={`service-card ${hasProblems ? "service-card-danger" : ""}`}>
      <div className="service-card-header">
        <h3>{serviceNameMap[summary.serviceId] ?? summary.serviceId}</h3>
        <span className={`status-pill ${hasProblems ? "status-pill-danger" : "status-pill-ok"}`}>
          {hasProblems ? "Con problemas" : "Estable"}
        </span>
      </div>

      <div className="service-card-metrics">
        <div>
          <span className="metric-label">Total de llamadas</span>
          <strong>{summary.totalCalls}</strong>
        </div>

        <div>
          <span className="metric-label">Tasa de éxito</span>
          <strong>{formatNumber(summary.successRate)}%</strong>
        </div>

        <div>
          <span className="metric-label">Tasa de error</span>
          <strong>{formatNumber(summary.errorRate)}%</strong>
        </div>

        <div>
          <span className="metric-label">Tiempo promedio</span>
          <strong>{formatNumber(summary.averageResponseTimeMs)} ms</strong>
        </div>
      </div>
    </article>
  );
}