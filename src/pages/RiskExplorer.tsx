import { useEffect, useState } from 'react';
import SKUTable from '../components/SKUTable';
import RiskSummaryStrip from '../components/RiskSummaryStrip';
import SKUDetailPanel from '../components/SKUDetailPanel';
import { api } from '../api/servicenow';
import type { SKU, Signal } from '../types';
import { Search } from 'lucide-react';

export default function RiskExplorer() {
  const [skus, setSkus] = useState<SKU[]>([]);
  const [signals, setSignals] = useState<Signal[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'critical' | 'watch' | 'safe'>('all');
  const [selectedSku, setSelectedSku] = useState<SKU | null>(null);

  useEffect(() => {
    async function loadData() {
      const [skuData, signalData] = await Promise.all([
        api.getSKUs(),
        api.getSignals(),
      ]);
      setSkus(skuData);
      setSignals(signalData);
      setLoading(false);
    }
    loadData();
  }, []);

  const filteredSkus = skus.filter((sku) => {
    const matchesSearch =
      sku.name.toLowerCase().includes(search.toLowerCase()) ||
      sku.id.toLowerCase().includes(search.toLowerCase()) ||
      sku.primaryCommodity.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || sku.status === filter;
    return matchesSearch && matchesFilter;
  });

  const counts = {
    all: skus.length,
    critical: skus.filter((s) => s.status === 'critical').length,
    watch: skus.filter((s) => s.status === 'watch').length,
    safe: skus.filter((s) => s.status === 'safe').length,
  };

  if (loading) {
    return <div className="text-pulse-muted">Loading SKUs...</div>;
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-pulse-text mb-2">Risk Explorer</h1>
        <p className="text-pulse-muted">Drill into SKU-level margin risk and exposure</p>
      </div>

      <RiskSummaryStrip skus={skus} />

      {/* Search + Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-pulse-faint" />
          <input
            type="text"
            placeholder="Search by SKU, product, or commodity..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-pulse-card border border-pulse-border rounded-lg pl-10 pr-4 py-2.5 text-sm text-pulse-text placeholder:text-pulse-faint shadow-pulse-card focus:outline-none focus:border-pulse-accent focus:ring-2 focus:ring-pulse-accent/20"
          />
        </div>

        <div className="flex gap-2">
          {(['all', 'critical', 'watch', 'safe'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${
                filter === f
                  ? 'bg-pulse-accent text-white shadow-pulse-card'
                  : 'bg-pulse-card border border-pulse-border text-pulse-muted hover:text-pulse-text hover:border-pulse-accent'
              }`}
            >
              {f} <span className="opacity-70">({counts[f]})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Table + Detail Panel split layout */}
      <div className={`grid gap-6 ${selectedSku ? 'grid-cols-1 lg:grid-cols-[1fr_380px]' : 'grid-cols-1'}`}>
        <div>
          <SKUTable
            skus={filteredSkus}
            selectedId={selectedSku?.id}
            onSelect={(sku) => setSelectedSku(sku)}
          />
          <p className="text-xs text-pulse-faint mt-4">
            Showing {filteredSkus.length} of {skus.length} SKUs
            {!selectedSku && ' · Click a row to see details'}
          </p>
        </div>

        {selectedSku && (
          <SKUDetailPanel
            sku={selectedSku}
            signals={signals}
            onClose={() => setSelectedSku(null)}
          />
        )}
      </div>
    </div>
  );
}
