import { TrendingUp, TrendingDown } from 'lucide-react';
import type { KPI } from '../types';

export default function KPICard({ kpi }: { kpi: KPI }) {
  const isPositive = kpi.trend === 'up';
  const colorClass = isPositive ? 'text-pulse-success' : 'text-pulse-danger';

  return (
    <div className="bg-pulse-card rounded-xl p-6 border border-gray-800 hover:border-pulse-accent/50 transition-colors">
      <p className="text-sm text-gray-400 mb-2">{kpi.label}</p>
      <div className="flex items-end justify-between">
        <h2 className="text-3xl font-bold">{kpi.value}</h2>
        <div className={`flex items-center gap-1 ${colorClass}`}>
          {isPositive ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
          <span className="text-sm font-medium">
            {kpi.change > 0 ? '+' : ''}{kpi.change}%
          </span>
        </div>
      </div>
    </div>
  );
}