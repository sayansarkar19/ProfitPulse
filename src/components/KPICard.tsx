import { TrendingUp, TrendingDown } from 'lucide-react';
import type { KPI } from '../types';

export default function KPICard({ kpi }: { kpi: KPI }) {
  const isPositive = kpi.trend === 'up';
  const colorClass = isPositive ? 'text-pulse-success' : 'text-pulse-danger';
  const bgClass = isPositive ? 'bg-emerald-50' : 'bg-red-50';

  return (
    <div className="bg-pulse-card rounded-xl p-6 border border-pulse-border shadow-pulse-card hover:shadow-pulse-card-hover transition-shadow">
      <p className="text-sm text-pulse-muted mb-2 font-medium">{kpi.label}</p>
      <div className="flex items-end justify-between">
        <h2 className="text-3xl font-bold text-pulse-text">{kpi.value}</h2>
        <div className={`flex items-center gap-1 px-2 py-1 rounded-md ${bgClass} ${colorClass}`}>
          {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
          <span className="text-xs font-semibold">
            {kpi.change > 0 ? '+' : ''}{kpi.change}%
          </span>
        </div>
      </div>
    </div>
  );
}
