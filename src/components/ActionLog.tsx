import type { ActionLog } from '../types';
import { CheckCircle2, Clock, Loader2, Zap } from 'lucide-react';

const statusConfig = {
  pending: {
    label: 'Pending',
    icon: Clock,
    color: 'text-pulse-warning bg-pulse-warning/10 border-pulse-warning/30',
  },
  'in-progress': {
    label: 'In Progress',
    icon: Loader2,
    color: 'text-pulse-accent bg-pulse-accent/10 border-pulse-accent/30',
    animate: true,
  },
  completed: {
    label: 'Completed',
    icon: CheckCircle2,
    color: 'text-pulse-success bg-pulse-success/10 border-pulse-success/30',
  },
};

export default function ActionLogList({ actions }: { actions: ActionLog[] }) {
  return (
    <div className="space-y-3">
      {actions.map((action) => {
        const config = statusConfig[action.status];
        const Icon = config.icon;
        return (
          <div
            key={action.id}
            className="bg-pulse-card rounded-xl border border-gray-800 p-5 hover:border-pulse-accent/50 transition-colors"
          >
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-lg bg-pulse-accent/10 border border-pulse-accent/30">
                <Zap size={20} className="text-pulse-accent" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4 mb-2">
                  <div>
                    <p className="text-xs text-gray-400 mb-1">Triggered by</p>
                    <h3 className="font-semibold">{action.trigger}</h3>
                  </div>
                  <span
                    className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border ${config.color}`}
                  >
                    <Icon size={12} className={'animate' in config && config.animate ? 'animate-spin' : ''} />
                    {config.label}
                  </span>
                </div>

                <p className="text-sm text-gray-300 mb-3">{action.action}</p>

                <div className="flex items-center gap-4 text-xs text-gray-400">
                  <span>{action.timestamp}</span>
                  <span>•</span>
                  <span>{action.affectedSKUs} SKU{action.affectedSKUs > 1 ? 's' : ''} affected</span>
                  <span>•</span>
                  <span className="font-mono">{action.id}</span>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}