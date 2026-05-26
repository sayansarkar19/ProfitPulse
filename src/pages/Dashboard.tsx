import { useEffect, useState } from 'react';
import KPICard from '../components/KPICard';
import SignalTicker from '../components/SignalTicker';
import MarginHeatmap from '../components/MarginHeatmap';
import { api } from '../api/servicenow';
import type { KPI, Signal, SKU } from '../types';

export default function Dashboard() {
  const [kpis, setKpis] = useState<KPI[]>([]);
  const [signals, setSignals] = useState<Signal[]>([]);
  const [skus, setSkus] = useState<SKU[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const [kpisData, signalsData, skusData] = await Promise.all([
        api.getKPIs(),
        api.getSignals(),
        api.getSKUs(),
      ]);
      setKpis(kpisData);
      setSignals(signalsData);
      setSkus(skusData);
      setLoading(false);
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-gray-400">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Executive Dashboard</h1>
        <p className="text-gray-400">Real-time margin intelligence across your portfolio</p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {kpis.map((kpi) => (
          <KPICard key={kpi.label} kpi={kpi} />
        ))}
      </div>

      {/* Heatmap + Signal Ticker side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MarginHeatmap skus={skus} />
        <SignalTicker signals={signals} />
      </div>
    </div>
  );
}