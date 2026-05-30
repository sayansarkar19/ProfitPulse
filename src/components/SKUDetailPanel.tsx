import type { SKU, Signal } from '../types';
import { X, TrendingDown, AlertTriangle, Radio, Send, ExternalLink } from 'lucide-react';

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

const IMPACT_WEIGHT: Record<Signal['impact'], number> = {
  high: 12,
  medium: 6,
  low: 2,
};

const TYPE_LABEL: Record<Signal['type'], (commodity: string) => string> = {
  commodity: (c) => `${c} price volatility`,
  tariff: () => 'Tariff exposure',
  labor: () => 'Labor cost inflation',
  sentiment: () => 'Consumer sentiment shift',
};

// Match signals to a SKU. Primary path: exact commodity match. Fallback for
// legacy signals that don't have u_commodity populated: substring match on the
// message, plus tariff/labor signals which usually affect everyone.
function linkSignals(sku: SKU, signals: Signal[]): Signal[] {
  const commodity = sku.primaryCommodity.toLowerCase();
  return signals.filter((s) => {
    if (s.commodity && s.commodity.toLowerCase() === commodity) return true;
    if (!s.commodity) {
      return (
        s.message.toLowerCase().includes(commodity) ||
        s.type === 'tariff' ||
        s.type === 'labor'
      );
    }
    return false;
  });
}

interface Driver {
  label: string;
  weight: number;
  severity: 'high' | 'medium' | 'low';
}

function computeDrivers(sku: SKU, signals: Signal[]): Driver[] {
  if (signals.length === 0) return [];

  const totalsByType = new Map<Signal['type'], number>();
  for (const s of signals) {
    const w = (IMPACT_WEIGHT[s.impact] ?? 0) * Math.max(1, Math.abs(s.changePercent));
    totalsByType.set(s.type, (totalsByType.get(s.type) ?? 0) + w);
  }
  const grandTotal = Array.from(totalsByType.values()).reduce((a, b) => a + b, 0);
  if (grandTotal === 0) return [];

  return Array.from(totalsByType.entries())
    .map(([type, weight]) => {
      const pct = Math.round((weight / grandTotal) * 100);
      const severity: Driver['severity'] =
        pct >= 50 ? 'high' : pct >= 25 ? 'medium' : 'low';
      return {
        label: TYPE_LABEL[type](sku.primaryCommodity),
        weight: pct,
        severity,
      };
    })
    .sort((a, b) => b.weight - a.weight);
}

export default function SKUDetailPanel({ sku, signals, onClose }: Props) {
  // Margin trend stays mocked — we don't keep historical SKU snapshots yet.
  const trendData = [72, 71, 70, 69, 70, 68, 67, 68, sku.margin];
  const minTrend = Math.min(...trendData) - 2;
  const maxTrend = Math.max(...trendData) + 2;

  const linkedSignals = linkSignals(sku, signals);
  const visibleSignals = linkedSignals.slice(0, 5);
  const drivers = computeDrivers(sku, linkedSignals);

  const severityColor = {
    high: 'bg-pulse-danger',
    medium: 'bg-pulse-warning',
    low: 'bg-pulse-success',
  };

  return (
    <div className="bg-pulse-card border border-pulse-border rounded-xl overflow-hidden h-fit sticky top-6 shadow-pulse-card">
      {/* Header */}
      <div className="flex items-start justify-between p-5 border-b border-pulse-border">
        <div>
          <p className="text-xs font-mono text-pulse-faint mb-1">{sku.id}</p>
          <h3 className="text-lg font-bold text-pulse-text">{sku.name}</h3>
          <p className="text-xs text-pulse-muted mt-1">
            {sku.category} · {sku.primaryCommodity}
          </p>
        </div>
        <button
          onClick={onClose}
          className="text-pulse-muted hover:text-pulse-text p-1 rounded hover:bg-pulse-subtle transition-colors"
          aria-label="Close panel"
        >
          <X size={18} />
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-3 p-5 border-b border-pulse-border bg-pulse-subtle">
        <div>
          <p className="text-xs text-pulse-muted mb-1 font-medium">Margin</p>
          <p className="text-xl font-bold text-pulse-text">{sku.margin.toFixed(1)}%</p>
        </div>
        <div>
          <p className="text-xs text-pulse-muted mb-1 font-medium">Risk Score</p>
          <p className={`text-xl font-bold ${statusColors[sku.status]}`}>
            {sku.riskScore}
          </p>
        </div>
        <div>
          <p className="text-xs text-pulse-muted mb-1 font-medium">COGS</p>
          <p className="text-xl font-bold text-pulse-text">${sku.cogs.toFixed(2)}</p>
        </div>
      </div>

      {/* Margin Trend */}
      <div className="p-5 border-b border-pulse-border">
        <div className="flex items-center gap-2 mb-3">
          <TrendingDown size={14} className="text-pulse-danger" />
          <h4 className="text-sm font-semibold text-pulse-text">Margin Trend (90d)</h4>
        </div>
        <svg viewBox="0 0 300 80" className="w-full h-20">
          <polyline
            fill="none"
            stroke="#0891B2"
            strokeWidth="2"
            points={trendData
              .map((v, i) => {
                const x = (i / (trendData.length - 1)) * 300;
                const y = 80 - ((v - minTrend) / (maxTrend - minTrend)) * 70 - 5;
                return `${x},${y}`;
              })
              .join(' ')}
          />
          <circle
            cx="300"
            cy={80 - ((trendData[trendData.length - 1] - minTrend) / (maxTrend - minTrend)) * 70 - 5}
            r="3"
            fill="#0891B2"
          />
        </svg>
        <div className="flex justify-between text-xs text-pulse-faint mt-1">
          <span>90d ago</span>
          <span>Today</span>
        </div>
      </div>

      {/* Risk Drivers — derived from linked signals */}
      <div className="p-5 border-b border-pulse-border">
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle size={14} className="text-pulse-warning" />
          <h4 className="text-sm font-semibold text-pulse-text">Risk Drivers</h4>
          {drivers.length > 0 && (
            <span className="text-xs text-pulse-faint ml-auto">
              From {linkedSignals.length} signal{linkedSignals.length === 1 ? '' : 's'}
            </span>
          )}
        </div>
        {drivers.length > 0 ? (
          <div className="space-y-3">
            {drivers.map((driver) => (
              <div key={driver.label}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-700">{driver.label}</span>
                  <span className="text-pulse-muted font-medium">{driver.weight}%</span>
                </div>
                <div className="w-full h-1.5 bg-pulse-subtle rounded-full overflow-hidden">
                  <div
                    className={`h-full ${severityColor[driver.severity]}`}
                    style={{ width: `${driver.weight}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-pulse-faint">
            No active signals for {sku.primaryCommodity}. Run Refresh on the dashboard to fetch the latest.
          </p>
        )}
      </div>

      {/* Linked Signals */}
      <div className="p-5 border-b border-pulse-border">
        <div className="flex items-center gap-2 mb-3">
          <Radio size={14} className="text-pulse-accent" />
          <h4 className="text-sm font-semibold text-pulse-text">Linked Signals</h4>
          {linkedSignals.length > visibleSignals.length && (
            <span className="text-xs text-pulse-faint ml-auto">
              showing {visibleSignals.length} of {linkedSignals.length}
            </span>
          )}
        </div>
        {visibleSignals.length > 0 ? (
          <div className="space-y-2">
            {visibleSignals.map((signal) => (
              <div
                key={signal.id}
                className="text-xs bg-pulse-subtle border border-pulse-border rounded-lg p-2.5"
              >
                <p className="text-pulse-text mb-1">{signal.message}</p>
                <div className="flex justify-between items-center text-pulse-muted">
                  {signal.sourceUrl ? (
                    <a
                      href={signal.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-pulse-accent hover:underline inline-flex items-center gap-1 font-medium"
                      title={signal.sourceUrl}
                    >
                      {signal.source}
                      <ExternalLink size={10} />
                    </a>
                  ) : (
                    <span className="font-medium">{signal.source}</span>
                  )}
                  <span
                    className={
                      signal.changePercent > 0
                        ? 'text-pulse-danger font-semibold'
                        : 'text-pulse-success font-semibold'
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
          <p className="text-xs text-pulse-faint">No active signals for this SKU.</p>
        )}
      </div>

      {/* Action Button */}
      <div className="p-5">
        <button className="w-full bg-pulse-accent hover:bg-cyan-700 text-white font-semibold text-sm rounded-lg py-2.5 flex items-center justify-center gap-2 transition-colors shadow-pulse-card">
          <Send size={14} />
          Send to Action Center
        </button>
      </div>
    </div>
  );
}
