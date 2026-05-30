import { AlertCircle, TrendingUp, Users, MessageSquare, RefreshCw, ExternalLink } from 'lucide-react';
import type { Signal } from '../types';

const iconMap = {
  commodity: TrendingUp,
  tariff: AlertCircle,
  labor: Users,
  sentiment: MessageSquare,
};

const impactColor = {
  high: 'text-pulse-danger bg-red-50 border-red-200',
  medium: 'text-pulse-warning bg-amber-50 border-amber-200',
  low: 'text-pulse-success bg-emerald-50 border-emerald-200',
};

interface Props {
  signals: Signal[];
  onRefresh?: () => void;
  refreshing?: boolean;
  refreshError?: string | null;
  refreshNote?: string | null;
}

export default function SignalTicker({ signals, onRefresh, refreshing, refreshError, refreshNote }: Props) {
  return (
    <div className="bg-pulse-card rounded-xl border border-pulse-border shadow-pulse-card">
      <div className="p-4 border-b border-pulse-border flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-pulse-text">Live Signal Feed</h3>
          <p className="text-xs text-pulse-muted">External market intelligence</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-pulse-success font-medium">
            <div className="w-2 h-2 bg-pulse-success rounded-full animate-pulse" />
            <span>Live</span>
          </div>
          {onRefresh && (
            <button
              onClick={onRefresh}
              disabled={refreshing}
              className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-pulse-accent-soft text-pulse-accent border border-cyan-200 hover:bg-cyan-100 transition-colors disabled:opacity-60"
            >
              <RefreshCw
                size={12}
                className={refreshing ? 'animate-spin' : ''}
              />
              {refreshing ? 'Refreshing…' : 'Refresh'}
            </button>
          )}
        </div>
      </div>

      {refreshError && (
        <div className="px-4 py-2 bg-red-50 border-b border-red-200 text-xs text-pulse-danger">
          {refreshError}
        </div>
      )}

      {refreshNote && !refreshError && (
        <div className="px-4 py-2 bg-emerald-50 border-b border-emerald-200 text-xs text-pulse-success font-medium">
          {refreshNote}
        </div>
      )}

      <div className="divide-y divide-pulse-border max-h-96 overflow-y-auto">
        {signals.map((signal) => {
          const Icon = iconMap[signal.type];
          return (
            <div key={signal.id} className="p-4 hover:bg-pulse-subtle transition-colors">
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-lg border ${impactColor[signal.impact]}`}>
                  <Icon size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-pulse-text">{signal.message}</p>
                  <div className="flex items-center gap-2 mt-1 text-xs text-pulse-muted">
                    {signal.sourceUrl ? (
                      <a
                        href={signal.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-pulse-accent hover:underline inline-flex items-center gap-1"
                        title={signal.sourceUrl}
                      >
                        {signal.source}
                        <ExternalLink size={10} />
                      </a>
                    ) : (
                      <span className="font-medium">{signal.source}</span>
                    )}
                    <span>·</span>
                    <span>{signal.timestamp}</span>
                  </div>
                </div>
                <span className={`text-sm font-semibold ${
                  signal.changePercent > 0 ? 'text-pulse-danger' : 'text-pulse-success'
                }`}>
                  {signal.changePercent > 0 ? '+' : ''}{signal.changePercent}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
