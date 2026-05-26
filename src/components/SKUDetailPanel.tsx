import type { SKU, Signal } from '../types';
import { X, TrendingDown, AlertTriangle, Radio, Send } from 'lucide-react';

interface Props {
  sku: SKU;
  signals: Signal[];
  onClose: () => void;
}

const statusColors = {
  safe: 'text-pulse-success',
  watch: 'text-pulse-warning',
  critical: 'text-pulse-danger',
};

export default function SKUDetailPanel({ sku, signals, onClose }: Props) {
  // Mock margin trend data (last 90 days, 9 data points)
  const trendData = [72, 71, 70, 69, 70, 68, 67, 68, sku.margin];
  const minTrend = Math.min(...trendData) - 2;
  const maxTrend = Math.max(...trendData) + 2;

  // Mock risk drivers — in real app, computed from signals + SKU exposure
  const riskDrivers = [
    { label: `${sku.primaryCommodity} price volatility`, weight: 45, severity: 'high' },
    { label: 'Tariff exposure', weight: 25, severity: 'medium' },
    { label: 'Labor cost inflation', weight: 18, severity: 'medium' },
    { label: 'FX / currency risk', weight: 12, severity: 'low' },
  ];

  // Filter signals relevant to this SKU's commodity
  const linkedSignals = signals.filter((s) =>
    s.message.toLowerCase().includes(sku.primaryCommodity.toLowerCase()) ||
    s.type === 'tariff' ||
    s.type === 'labor'
  ).slice(0, 3);

  const severityColor = {
    high: 'bg-pulse-danger',
    medium: 'bg-pulse-warning',
    low: 'bg-pulse-success',
  };

  return (
    <div className="bg-pulse-card border border-gray-800 rounded-xl overflow-hidden h-fit sticky top-6">
      {/* Header */}
      <div className="flex items-start justify-between p-5 border-b border-gray-800">
        <div>
          <p className="text-xs font-mono text-gray-500 mb-1">{sku.id}</p>
          <h3 className="text-lg font-bold">{sku.name}</h3>
          <p className="text-xs text-gray-400 mt-1">
            {sku.category} • {sku.primaryCommodity}
          </p>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-white p-1"
          aria-label="Close panel"
        >
          <X size={18} />
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-3 p-5 border-b border-gray-800">
        <div>
          <p className="text-xs text-gray-400 mb-1">Margin</p>
          <p className="text-xl font-bold">{sku.margin.toFixed(1)}%</p>
        </div>
        <div>
          <p className="text-xs text-gray-400 mb-1">Risk Score</p>
          <p className={`text-xl font-bold ${statusColors[sku.status]}`}>
            {sku.riskScore}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-400 mb-1">COGS</p>
          <p className="text-xl font-bold">${sku.cogs.toFixed(2)}</p>
        </div>
      </div>

      {/* Margin Trend */}
      <div className="p-5 border-b border-gray-800">
        <div className="flex items-center gap-2 mb-3">
          <TrendingDown size={14} className="text-pulse-danger" />
          <h4 className="text-sm font-semibold">Margin Trend (90d)</h4>
        </div>
        <svg viewBox="0 0 300 80" className="w-full h-20">
          <polyline
            fill="none"
            stroke="#06b6d4"
            strokeWidth="2"
            points={trendData
              .map((v, i) => {
                const x = (i / (trendData.length - 1)) * 300;
                const y = 80 - ((v - minTrend) / (maxTrend - minTrend)) * 70 - 5;
                return `${x},${y}`;
              })
              .join(' ')}
          />
          {/* Last point dot */}
          <circle
            cx="300"
            cy={80 - ((trendData[trendData.length - 1] - minTrend) / (maxTrend - minTrend)) * 70 - 5}
            r="3"
            fill="#06b6d4"
          />
        </svg>
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>90d ago</span>
          <span>Today</span>
        </div>
      </div>

      {/* Risk Drivers */}
      <div className="p-5 border-b border-gray-800">
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle size={14} className="text-pulse-warning" />
          <h4 className="text-sm font-semibold">Risk Drivers</h4>
        </div>
        <div className="space-y-3">
          {riskDrivers.map((driver) => (
            <div key={driver.label}>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-300">{driver.label}</span>
                <span className="text-gray-500">{driver.weight}%</span>
              </div>
              <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden">
                <div
                  className={`h-full ${severityColor[driver.severity as keyof typeof severityColor]}`}
                  style={{ width: `${driver.weight}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Linked Signals */}
      <div className="p-5 border-b border-gray-800">
        <div className="flex items-center gap-2 mb-3">
          <Radio size={14} className="text-pulse-accent" />
          <h4 className="text-sm font-semibold">Linked Signals</h4>
        </div>
        {linkedSignals.length > 0 ? (
          <div className="space-y-2">
            {linkedSignals.map((signal) => (
              <div
                key={signal.id}
                className="text-xs bg-gray-800/30 border border-gray-800 rounded-lg p-2.5"
              >
                <p className="text-gray-200 mb-1">{signal.message}</p>
                <div className="flex justify-between text-gray-500">
                  <span>{signal.source}</span>
                  <span
                    className={
                      signal.changePercent > 0
                        ? 'text-pulse-danger'
                        : 'text-pulse-success'
                    }
                  >
                    {signal.changePercent > 0 ? '+' : ''}
                    {signal.changePercent}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-gray-500">No active signals for this SKU.</p>
        )}
      </div>

      {/* Action Button */}
      <div className="p-5">
        <button className="w-full bg-pulse-accent hover:bg-pulse-accent/90 text-pulse-bg font-semibold text-sm rounded-lg py-2.5 flex items-center justify-center gap-2 transition-colors">
          <Send size={14} />
          Send to Action Center
        </button>
      </div>
    </div>
  );
}