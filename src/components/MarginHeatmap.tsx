import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import type { SKU } from '../types';

const statusColors = {
  safe: '#059669',
  watch: '#D97706',
  critical: '#DC2626',
};

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ payload: SKU }>;
}

function CustomTooltip({ active, payload }: TooltipProps) {
  if (!active || !payload || !payload.length) return null;
  const sku = payload[0].payload;
  return (
    <div className="bg-white border border-pulse-border rounded-lg p-3 shadow-pulse-card-hover">
      <p className="font-semibold text-sm text-pulse-text">{sku.name}</p>
      <p className="text-xs text-pulse-faint font-mono">{sku.id}</p>
      <div className="mt-2 space-y-1 text-xs">
        <p className="text-pulse-muted">Margin: <span className="font-semibold text-pulse-text">{sku.margin.toFixed(1)}%</span></p>
        <p className="text-pulse-muted">Risk Score: <span className="font-semibold text-pulse-text">{sku.riskScore}</span></p>
        <p className="text-pulse-muted">Commodity: <span className="text-pulse-text">{sku.primaryCommodity}</span></p>
      </div>
    </div>
  );
}

export default function MarginHeatmap({ skus }: { skus: SKU[] }) {
  return (
    <div className="bg-pulse-card rounded-xl border border-pulse-border shadow-pulse-card p-6">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h3 className="font-semibold text-pulse-text">Margin Health Heatmap</h3>
          <p className="text-xs text-pulse-muted">Risk vs. margin distribution across portfolio</p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-pulse-success" />
            <span className="text-pulse-muted">Safe</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-pulse-warning" />
            <span className="text-pulse-muted">Watch</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-pulse-danger" />
            <span className="text-pulse-muted">Critical</span>
          </div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={320}>
        <ScatterChart margin={{ top: 10, right: 20, bottom: 40, left: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
          <XAxis
            type="number"
            dataKey="riskScore"
            name="Risk Score"
            domain={[0, 100]}
            stroke="#64748B"
            tick={{ fontSize: 12, fill: '#64748B' }}
            label={{ value: 'Risk Score →', position: 'insideBottom', offset: -10, fill: '#64748B', fontSize: 12 }}
          />
          <YAxis
            type="number"
            dataKey="margin"
            name="Margin %"
            domain={[40, 90]}
            stroke="#64748B"
            tick={{ fontSize: 12, fill: '#64748B' }}
            label={{ value: 'Margin %', angle: -90, position: 'insideLeft', fill: '#64748B', fontSize: 12 }}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3', stroke: '#CBD5E1' }} />
          <Scatter data={skus}>
            {skus.map((sku) => (
              <Cell key={sku.id} fill={statusColors[sku.status]} />
            ))}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}
