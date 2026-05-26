import { AlertCircle, TrendingUp, Users, MessageSquare } from 'lucide-react';
import type { Signal } from '../types';

const iconMap = {
  commodity: TrendingUp,
  tariff: AlertCircle,
  labor: Users,
  sentiment: MessageSquare,
};

const impactColor = {
  high: 'text-pulse-danger bg-pulse-danger/10 border-pulse-danger/30',
  medium: 'text-pulse-warning bg-pulse-warning/10 border-pulse-warning/30',
  low: 'text-pulse-success bg-pulse-success/10 border-pulse-success/30',
};

export default function SignalTicker({ signals }: { signals: Signal[] }) {
  return (
    <div className="bg-pulse-card rounded-xl border border-gray-800">
      <div className="p-4 border-b border-gray-800 flex items-center justify-between">
        <div>
          <h3 className="font-semibold">Live Signal Feed</h3>
          <p className="text-xs text-gray-400">External market intelligence</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-pulse-success">
          <div className="w-2 h-2 bg-pulse-success rounded-full animate-pulse" />
          <span>Live</span>
        </div>
      </div>

      <div className="divide-y divide-gray-800 max-h-96 overflow-y-auto">
        {signals.map((signal) => {
          const Icon = iconMap[signal.type];
          return (
            <div key={signal.id} className="p-4 hover:bg-gray-800/30 transition-colors">
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-lg border ${impactColor[signal.impact]}`}>
                  <Icon size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm">{signal.message}</p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                    <span>{signal.source}</span>
                    <span>•</span>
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