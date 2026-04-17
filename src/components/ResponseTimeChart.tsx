import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts";
import type { LogEntry } from "../types";

interface ResponseTimeChartProps {
  logs: LogEntry[];
}

interface ChartPoint {
  name: string;
  inventory: number | null;
  orders: number | null;
  payments: number | null;
}

export default function ResponseTimeChart({ logs }: ResponseTimeChartProps) {
  const chartData: ChartPoint[] = [...logs]
    .slice(0, 20)
    .reverse()
    .map((log, index) => ({
      name: `${index + 1}`,
      inventory: log.serviceId === "inventory" ? log.durationMs : null,
      orders: log.serviceId === "orders" ? log.durationMs : null,
      payments: log.serviceId === "payments" ? log.durationMs : null,
    }));

  return (
    <section className="panel chart-panel">
      <div className="panel-header">
        <h2>Tiempos de respuesta</h2>
        <span className="panel-badge">Últimas 20 llamadas</span>
      </div>

      <div className="chart-container">
        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="inventory" name="Inventario" stroke="#2563eb" strokeWidth={2} />
            <Line type="monotone" dataKey="orders" name="Pedidos" stroke="#16a34a" strokeWidth={2} />
            <Line type="monotone" dataKey="payments" name="Pagos" stroke="#dc2626" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}