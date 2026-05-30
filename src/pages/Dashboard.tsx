import { useEffect, useState } from 'react';
import KPICard from '../components/KPICard';
import SignalTicker from '../components/SignalTicker';
import MarginHeatmap from '../components/MarginHeatmap';
import { api } from '../api/servicenow';
import { fetchLiveSignals } from '../lib/signals';
import { computeScoreUpdates } from '../lib/scoring';
import type { KPI, Signal, SKU } from '../types';

export default function Dashboard() {
  const [kpis, setKpis] = useState<KPI[]>([]);
  const [signals, setSignals] = useState<Signal[]>([]);
  const [skus, setSkus] = useState<SKU[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState<string | null>(null);
  const [refreshNote, setRefreshNote] = useState<string | null>(null);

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

  async function handleRefresh() {
    setRefreshing(true);
    setRefreshError(null);
    setRefreshNote(null);
    try {
      // 1) Distinct commodities → Gemini search → live signals
      const commodities = Array.from(
        new Set(skus.map((s) => s.primaryCommodity).filter(Boolean)),
      );
      const live = await fetchLiveSignals(commodities);

      // 2) Persist new signals to ServiceNow
      const signalWrites = await Promise.allSettled(
        live.map(async (s) => {
          const payload = {
            id: s.id,
            source: s.source,
            sourceUrl: s.sourceUrl,
            type: s.type,
            message: s.message,
            impact: s.impact,
            changePercent: s.changePercent,
            commodity: s.commodity,
          };
          console.info(`[signals] POST ${s.id} sourceUrl=${s.sourceUrl ?? '(none)'}`);
          const saved = await api.createSignal(payload);
          if (s.sourceUrl && !saved.sourceUrl) {
            console.warn(
              `[signals] ${s.id}: sent URL but ServiceNow returned empty. ` +
                `Likely cause: u_source_url field is missing from the table. Re-run setup.gs.js.`,
            );
          }
          return saved;
        }),
      );
      const signalFailures = signalWrites.filter((w) => w.status === 'rejected').length;

      // 3) Compute SKU risk-score deltas from these signals and PATCH affected SKUs
      const scoreUpdates = computeScoreUpdates(skus, live);
      console.info(
        `[scoring] ${scoreUpdates.length} SKU(s) reweighted: ` +
          scoreUpdates
            .map((u) => `${u.sku.id}(${u.sku.riskScore}→${u.newRiskScore})`)
            .join(', '),
      );

      const skuWrites = await Promise.allSettled(
        scoreUpdates
          .filter((u) => u.sku.sysId)
          .map((u) =>
            api.updateSku(u.sku.sysId as string, {
              riskScore: u.newRiskScore,
              status: u.newStatus,
            }),
          ),
      );
      const skuFailures = skuWrites.filter((w) => w.status === 'rejected').length;

      // 4) Re-read everything from ServiceNow so the dashboard reflects truth
      const [refreshedSignals, refreshedSkus] = await Promise.all([
        api.getSignals(),
        api.getSKUs(),
      ]);
      setSignals(refreshedSignals);
      setSkus(refreshedSkus);
      // KPIs are derived from SKUs — recompute from the new set
      setKpis(await api.getKPIs());

      // 5) Inline summary
      const noteParts = [
        `${live.length - signalFailures} new signal${live.length - signalFailures === 1 ? '' : 's'}`,
        `${scoreUpdates.length - skuFailures} SKU${scoreUpdates.length - skuFailures === 1 ? '' : 's'} reweighted`,
      ];
      if (signalFailures + skuFailures > 0) {
        setRefreshError(
          `${signalFailures} signal write(s) and ${skuFailures} SKU update(s) failed — see console.`,
        );
      } else {
        setRefreshNote(noteParts.join(' · '));
      }
    } catch (err) {
      setRefreshError(err instanceof Error ? err.message : 'Refresh failed.');
    } finally {
      setRefreshing(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-pulse-muted">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-pulse-text mb-2">Executive Dashboard</h1>
        <p className="text-pulse-muted">Real-time margin intelligence across your portfolio</p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {kpis.map((kpi) => (
          <KPICard key={kpi.label} kpi={kpi} />
        ))}
      </div>

      {/* Heatmap + Signal Ticker side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MarginHeatmap skus={skus} />
        <SignalTicker
          signals={signals}
          onRefresh={handleRefresh}
          refreshing={refreshing}
          refreshError={refreshError}
          refreshNote={refreshNote}
        />
      </div>
    </div>
  );
}
