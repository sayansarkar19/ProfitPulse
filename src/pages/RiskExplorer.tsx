import { useEffect, useState } from 'react';
import SKUTable from '../components/SKUTable';
import RiskSummaryStrip from '../components/RiskSummaryStrip';
import SKUDetailPanel from '../components/SKUDetailPanel';
import { api } from '../api/servicenow';
import { mockSignals } from '../data/mockData';
import type { SKU } from '../types';
import { Search } from 'lucide-react';

export default function RiskExplorer() {
  const [skus, setSkus] = useState<SKU[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'critical' | 'watch' | 'safe'>('all');
  const [selectedSku, setSelectedSku] = useState<SKU | null>(null);

  useEffect(() => {
    async function loadData() {
      const data = await api.getSKUs();
      setSkus(data);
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
    return <div className="text-gray-400">Loading SKUs...</div>;
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Risk Explorer</h1>
        <p className="text-gray-400">Drill into SKU-level margin risk and exposure</p>
      </div>

      <RiskSummaryStrip skus={skus} />

      {/* Search + Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            placeholder="Search by SKU, product, or commodity..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-pulse-card border border-gray-800 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-pulse-accent"
          />
        </div>

        <div className="flex gap-2">
          {(['all', 'critical', 'watch', 'safe'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${
                filter === f
                  ? 'bg-pulse-accent text-pulse-bg'
                  : 'bg-pulse-card border border-gray-800 text-gray-400 hover:text-white'
              }`}
            >
              {f} <span className="opacity-60">({counts[f]})</span>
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
          <p className="text-xs text-gray-500 mt-4">
            Showing {filteredSkus.length} of {skus.length} SKUs
            {!selectedSku && ' • Click a row to see details'}
          </p>
        </div>

        {selectedSku && (
          <SKUDetailPanel
            sku={selectedSku}
            signals={mockSignals}
            onClose={() => setSelectedSku(null)}
          />
        )}
      </div>
    </div>
  );
}