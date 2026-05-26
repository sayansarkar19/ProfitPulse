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
  safe: '#10B981',
  watch: '#F59E0B',
  critical: '#EF4444',
};

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ payload: SKU }>;
}

function CustomTooltip({ active, payload }: TooltipProps) {
  if (!active || !payload || !payload.length) return null;
  const sku = payload[0].payload;
  return (
    <div className="bg-pulse-bg border border-gray-700 rounded-lg p-3 shadow-xl">
      <p className="font-semibold text-sm">{sku.name}</p>
      <p className="text-xs text-gray-400 font-mono">{sku.id}</p>
      <div className="mt-2 space-y-1 text-xs">
        <p>Margin: <span className="font-semibold text-white">{sku.margin.toFixed(1)}%</span></p>
        <p>Risk Score: <span className="font-semibold text-white">{sku.riskScore}</span></p>
        <p>Commodity: <span className="text-gray-300">{sku.primaryCommodity}</span></p>
      </div>
    </div>
  );
}

export default function MarginHeatmap({ skus }: { skus: SKU[] }) {
  return (
    <div className="bg-pulse-card rounded-xl border border-gray-800 p-6">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h3 className="font-semibold">Margin Health Heatmap</h3>
          <p className="text-xs text-gray-400">Risk vs. margin distribution across portfolio</p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-pulse-success" />
            <span className="text-gray-400">Safe</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-pulse-warning" />
            <span className="text-gray-400">Watch</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-pulse-danger" />
            <span className="text-gray-400">Critical</span>
          </div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={320}>
        <ScatterChart margin={{ top: 10, right: 20, bottom: 40, left: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
          <XAxis
            type="number"
            dataKey="riskScore"
            name="Risk Score"
            domain={[0, 100]}
            stroke="#6b7280"
            tick={{ fontSize: 12 }}
            label={{ value: 'Risk Score →', position: 'insideBottom', offset: -10, fill: '#6b7280', fontSize: 12 }}
          />
          <YAxis
            type="number"
            dataKey="margin"
            name="Margin %"
            domain={[40, 90]}
            stroke="#6b7280"
            tick={{ fontSize: 12 }}
            label={{ value: 'Margin %', angle: -90, position: 'insideLeft', fill: '#6b7280', fontSize: 12 }}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3', stroke: '#374151' }} />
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