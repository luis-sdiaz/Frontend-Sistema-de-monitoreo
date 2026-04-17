import { useState } from "react";
import type { LogEntry } from "../types";

interface LogsTableProps {
  logs: LogEntry[];
  loading: boolean;
}

function formatDate(value: string): string {
  return new Date(value).toLocaleString("es-CO");
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined) {
    return "Sin datos";
  }

  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

export default function LogsTable({ logs, loading }: LogsTableProps) {
  const [expandedRequestId, setExpandedRequestId] = useState<string | null>(null);

  function toggleRow(requestId: string) {
    setExpandedRequestId((current) => (current === requestId ? null : requestId));
  }

  if (!loading && logs.length === 0) {
    return (
      <section className="panel">
        <div className="panel-header">
          <h2>Logs en tiempo real</h2>
        </div>
        <div className="empty-state">No hay logs para mostrar todavía.</div>
      </section>
    );
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <h2>Logs en tiempo real</h2>
        <span className="panel-badge">{loading ? "Actualizando..." : `${logs.length} registros`}</span>
      </div>

      <div className="table-wrapper">
        <table className="logs-table">
          <thead>
            <tr>
              <th>Request ID</th>
              <th>Servicio</th>
              <th>Operación</th>
              <th>Duración</th>
              <th>Estado</th>
              <th>Fecha</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => {
              const isExpanded = expandedRequestId === log.requestId;

              return (
                <FragmentRow
                  key={log.requestId}
                  log={log}
                  isExpanded={isExpanded}
                  onToggle={() => toggleRow(log.requestId)}
                />
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

interface FragmentRowProps {
  log: LogEntry;
  isExpanded: boolean;
  onToggle: () => void;
}

function FragmentRow({ log, isExpanded, onToggle }: FragmentRowProps) {
  return (
    <>
      <tr className="log-row" onClick={onToggle}>
        <td className="mono-cell">{log.requestId.slice(0, 8)}...</td>
        <td>{log.serviceId}</td>
        <td>{log.operation}</td>
        <td>{log.durationMs} ms</td>
        <td>
          <span className={`status-badge ${log.status === "SUCCESS" ? "success" : "error"}`}>
            {log.status}
          </span>
        </td>
        <td>{formatDate(log.timestamp)}</td>
      </tr>

      {isExpanded && (
        <tr className="details-row">
          <td colSpan={6}>
            <div className="log-details">
              <div>
                <h4>Parámetros de entrada</h4>
                <pre>{formatValue(log.params)}</pre>
              </div>

              <div>
                <h4>Respuesta completa</h4>
                <pre>{formatValue(log.response)}</pre>
              </div>

              {log.errorMessage && (
                <div>
                  <h4>Error</h4>
                  <pre>{log.errorMessage}</pre>
                </div>
              )}

              {log.stackTrace && (
                <div>
                  <h4>Stack trace resumido</h4>
                  <pre>{log.stackTrace}</pre>
                </div>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}