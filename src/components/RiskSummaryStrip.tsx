import type { SKU } from '../types';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface Props {
  skus: SKU[];
}

export default function RiskSummaryStrip({ skus }: Props) {
  const criticalCount = skus.filter((s) => s.status === 'critical').length;
  const watchCount = skus.filter((s) => s.status === 'watch').length;

  // Margin at risk = sum of (price * estimated_units * margin_loss) for critical+watch
  // Simplified: assume each at-risk SKU represents avg $150K exposure
  const marginAtRisk = (criticalCount * 220 + watchCount * 90) / 1000; // in $M

  const avgRiskScore =
    skus.length > 0
      ? Math.round(skus.reduce((sum, s) => sum + s.riskScore, 0) / skus.length)
      : 0;

  const cards = [
    {
      label: 'Critical SKUs',
      value: criticalCount.toString(),
      trend: '+2 this week',
      trendUp: true,
      trendBad: true,
      dotColor: 'bg-red-500',
    },
    {
      label: 'Watch SKUs',
      value: watchCount.toString(),
      trend: '-1 this week',
      trendUp: false,
      trendBad: false,
      dotColor: 'bg-amber-500',
    },
    {
      label: 'Margin at Risk',
      value: `$${marginAtRisk.toFixed(1)}M`,
      trend: '+$340K',
      trendUp: true,
      trendBad: true,
      dotColor: null,
    },
    {
      label: 'Avg Risk Score',
      value: avgRiskScore.toString(),
      trend: '+5 pts',
      trendUp: true,
      trendBad: true,
      dotColor: null,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {cards.map((card) => (
        <div
          key={card.label}
          className="bg-pulse-card border border-gray-800 rounded-lg p-5"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-gray-400">{card.label}</span>
            {card.dotColor && (
              <span className={`w-2 h-2 rounded-full ${card.dotColor}`} />
            )}
          </div>
          <div className="flex items-end justify-between">
            <span className="text-3xl font-bold">{card.value}</span>
            <span
              className={`flex items-center gap-1 text-xs font-medium ${
                card.trendBad ? 'text-red-400' : 'text-emerald-400'
              }`}
            >
              {card.trendUp ? (
                <TrendingUp size={12} />
              ) : (
                <TrendingDown size={12} />
              )}
              {card.trend}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}