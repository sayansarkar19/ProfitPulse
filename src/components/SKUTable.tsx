import type { SKU } from '../types';

const statusConfig = {
  safe: { label: 'Safe', color: 'bg-emerald-50 text-pulse-success border-emerald-200' },
  watch: { label: 'Watch', color: 'bg-amber-50 text-pulse-warning border-amber-200' },
  critical: { label: 'Critical', color: 'bg-red-50 text-pulse-danger border-red-200' },
};

function RiskBar({ score }: { score: number }) {
  const color =
    score >= 70 ? 'bg-pulse-danger' :
    score >= 40 ? 'bg-pulse-warning' :
    'bg-pulse-success';

  return (
    <div className="flex items-center gap-2">
      <div className="w-24 h-2 bg-pulse-subtle rounded-full overflow-hidden">
        <div
          className={`h-full ${color} transition-all`}
          style={{ width: `${score}%` }}
        />
      </div>
      <span className="text-sm font-semibold w-8 text-pulse-text">{score}</span>
    </div>
  );
}

interface Props {
  skus: SKU[];
  selectedId?: string | null;
  onSelect?: (sku: SKU) => void;
}

export default function SKUTable({ skus, selectedId, onSelect }: Props) {
  return (
    <div className="bg-pulse-card rounded-xl border border-pulse-border shadow-pulse-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-pulse-subtle border-b border-pulse-border">
            <tr>
              <th className="text-left text-xs font-semibold text-pulse-muted uppercase tracking-wider px-6 py-3">SKU</th>
              <th className="text-left text-xs font-semibold text-pulse-muted uppercase tracking-wider px-6 py-3">Product</th>
              <th className="text-left text-xs font-semibold text-pulse-muted uppercase tracking-wider px-6 py-3">Category</th>
              <th className="text-left text-xs font-semibold text-pulse-muted uppercase tracking-wider px-6 py-3">Commodity</th>
              <th className="text-right text-xs font-semibold text-pulse-muted uppercase tracking-wider px-6 py-3">Margin</th>
              <th className="text-left text-xs font-semibold text-pulse-muted uppercase tracking-wider px-6 py-3">Risk Score</th>
              <th className="text-left text-xs font-semibold text-pulse-muted uppercase tracking-wider px-6 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-pulse-border">
            {skus.map((sku) => {
              const isSelected = sku.id === selectedId;
              return (
                <tr
                  key={sku.id}
                  onClick={() => onSelect?.(sku)}
                  className={`transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-pulse-accent-soft border-l-2 border-l-pulse-accent'
                      : 'hover:bg-pulse-subtle'
                  }`}
                >
                  <td className="px-6 py-4 text-sm font-mono text-pulse-muted">{sku.id}</td>
                  <td className="px-6 py-4 text-sm font-medium text-pulse-text">{sku.name}</td>
                  <td className="px-6 py-4 text-sm text-pulse-muted">{sku.category}</td>
                  <td className="px-6 py-4 text-sm text-pulse-muted">{sku.primaryCommodity}</td>
                  <td className="px-6 py-4 text-sm text-right font-semibold text-pulse-text">{sku.margin.toFixed(1)}%</td>
                  <td className="px-6 py-4"><RiskBar score={sku.riskScore} /></td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${statusConfig[sku.status].color}`}>
                      {statusConfig[sku.status].label}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
