import type { SKU } from '../types';

const statusConfig = {
  safe: { label: 'Safe', color: 'bg-pulse-success/10 text-pulse-success border-pulse-success/30' },
  watch: { label: 'Watch', color: 'bg-pulse-warning/10 text-pulse-warning border-pulse-warning/30' },
  critical: { label: 'Critical', color: 'bg-pulse-danger/10 text-pulse-danger border-pulse-danger/30' },
};

function RiskBar({ score }: { score: number }) {
  const color =
    score >= 70 ? 'bg-pulse-danger' :
    score >= 40 ? 'bg-pulse-warning' :
    'bg-pulse-success';

  return (
    <div className="flex items-center gap-2">
      <div className="w-24 h-2 bg-gray-800 rounded-full overflow-hidden">
        <div
          className={`h-full ${color} transition-all`}
          style={{ width: `${score}%` }}
        />
      </div>
      <span className="text-sm font-semibold w-8">{score}</span>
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
    <div className="bg-pulse-card rounded-xl border border-gray-800 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-800/30 border-b border-gray-800">
            <tr>
              <th className="text-left text-xs font-medium text-gray-400 uppercase tracking-wider px-6 py-3">SKU</th>
              <th className="text-left text-xs font-medium text-gray-400 uppercase tracking-wider px-6 py-3">Product</th>
              <th className="text-left text-xs font-medium text-gray-400 uppercase tracking-wider px-6 py-3">Category</th>
              <th className="text-left text-xs font-medium text-gray-400 uppercase tracking-wider px-6 py-3">Commodity</th>
              <th className="text-right text-xs font-medium text-gray-400 uppercase tracking-wider px-6 py-3">Margin</th>
              <th className="text-left text-xs font-medium text-gray-400 uppercase tracking-wider px-6 py-3">Risk Score</th>
              <th className="text-left text-xs font-medium text-gray-400 uppercase tracking-wider px-6 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {skus.map((sku) => {
              const isSelected = sku.id === selectedId;
              return (
                <tr
                  key={sku.id}
                  onClick={() => onSelect?.(sku)}
                  className={`transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-pulse-accent/10 border-l-2 border-l-pulse-accent'
                      : 'hover:bg-gray-800/30'
                  }`}
                >
                  <td className="px-6 py-4 text-sm font-mono text-gray-400">{sku.id}</td>
                  <td className="px-6 py-4 text-sm font-medium">{sku.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-400">{sku.category}</td>
                  <td className="px-6 py-4 text-sm text-gray-400">{sku.primaryCommodity}</td>
                  <td className="px-6 py-4 text-sm text-right font-semibold">{sku.margin.toFixed(1)}%</td>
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