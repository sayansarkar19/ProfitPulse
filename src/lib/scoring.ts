import type { SKU } from '../types';
import type { LiveSignal } from './signals';

const IMPACT_WEIGHT: Record<LiveSignal['impact'], number> = {
  high: 12,
  medium: 6,
  low: 2,
};

export interface SkuScoreUpdate {
  sku: SKU;
  newRiskScore: number;
  newStatus: SKU['status'];
  delta: number;
}

function statusFromScore(score: number): SKU['status'] {
  if (score >= 70) return 'critical';
  if (score >= 40) return 'watch';
  return 'safe';
}

/**
 * For each SKU, sum the impact-weighted signed deltas of any signals that
 * mention its primary commodity, then clamp the resulting score to [0, 100]
 * and re-derive its status.
 *
 * Sign convention follows the Signal type: positive `changePercent` means
 * "bad for margin" (cost up / demand down), so it pushes risk up. Negative
 * pushes risk down.
 *
 * Returns only SKUs whose score actually changed.
 */
export function computeScoreUpdates(
  skus: SKU[],
  signals: LiveSignal[],
): SkuScoreUpdate[] {
  // Group signals by commodity (lowercased) for O(1) lookup per SKU
  const byCommodity = new Map<string, LiveSignal[]>();
  for (const s of signals) {
    const key = s.commodity.trim().toLowerCase();
    if (!key) continue;
    const arr = byCommodity.get(key) ?? [];
    arr.push(s);
    byCommodity.set(key, arr);
  }

  const updates: SkuScoreUpdate[] = [];

  for (const sku of skus) {
    const relevant = byCommodity.get(sku.primaryCommodity.trim().toLowerCase());
    if (!relevant || relevant.length === 0) continue;

    let delta = 0;
    for (const sig of relevant) {
      const weight = IMPACT_WEIGHT[sig.impact] ?? 0;
      const sign = sig.changePercent >= 0 ? 1 : -1;
      delta += weight * sign;
    }
    if (delta === 0) continue;

    const newScore = Math.max(0, Math.min(100, sku.riskScore + delta));
    if (newScore === sku.riskScore) continue;

    updates.push({
      sku,
      newRiskScore: newScore,
      newStatus: statusFromScore(newScore),
      delta: newScore - sku.riskScore, // post-clamp actual delta
    });
  }

  return updates;
}
