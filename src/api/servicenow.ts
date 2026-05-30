import type { SKU, Signal, ActionLog, KPI } from '../types';
import { getCreds, basicAuthHeader, SN_INSTANCE } from '../lib/auth';

interface SnEnvelope<T> {
  result: T;
}

interface SnSku {
  sys_id: string;
  u_sku_id: string;
  u_name: string;
  u_category: string;
  u_cogs: string;
  u_price: string;
  u_margin: string;
  u_risk_score: string;
  u_primary_commodity: string;
  u_status: string;
}

interface SnSignal {
  u_signal_id: string;
  u_source: string;
  u_source_url?: string;
  u_type: string;
  u_message: string;
  u_impact: string;
  u_change_percent: string;
  u_commodity?: string;
  sys_created_on: string;
}

interface SnAction {
  u_action_id: string;
  u_trigger: string;
  u_action: string;
  u_status: string;
  u_affected_skus: string;
  sys_created_on: string;
}

function requireCreds() {
  const creds = getCreds();
  if (!creds) throw new Error('Not signed in to ServiceNow.');
  return creds;
}

async function snFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const creds = requireCreds();
  const url = `${SN_INSTANCE}/api/now/table/${path}`;
  let res: Response;
  try {
    res = await fetch(url, {
      ...init,
      headers: {
        Accept: 'application/json',
        Authorization: basicAuthHeader(creds),
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        ...(init.headers ?? {}),
      },
    });
  } catch (err) {
    if (err instanceof TypeError) {
      throw new Error(
        "Couldn't reach ServiceNow. Check the instance URL and that CORS is enabled for this origin on /api/now/table/*.",
      );
    }
    throw err;
  }
  if (res.status === 401) {
    throw new Error('ServiceNow rejected the credentials (401). Sign out and back in.');
  }
  if (!res.ok) {
    throw new Error(`ServiceNow ${res.status}: ${await res.text()}`);
  }
  return res;
}

async function snGet<T>(path: string): Promise<T> {
  const res = await snFetch(path);
  const json = (await res.json()) as SnEnvelope<T>;
  return json.result;
}

async function snPost<T>(path: string, body: unknown): Promise<T> {
  const res = await snFetch(path, { method: 'POST', body: JSON.stringify(body) });
  const json = (await res.json()) as SnEnvelope<T>;
  return json.result;
}

// We use PUT (not PATCH) for partial updates: ServiceNow's Table API accepts
// PUT with a partial body and leaves unsent fields untouched, and PUT is in the
// CORS allowlist by default while PATCH would need an extra rule.
async function snPut<T>(path: string, body: unknown): Promise<T> {
  const res = await snFetch(path, { method: 'PUT', body: JSON.stringify(body) });
  const json = (await res.json()) as SnEnvelope<T>;
  return json.result;
}

function relativeTime(iso: string): string {
  const then = new Date(iso.replace(' ', 'T') + 'Z').getTime();
  const diffMs = Date.now() - then;
  const min = Math.round(diffMs / 60_000);
  if (min < 1) return 'just now';
  if (min < 60) return `${min} min ago`;
  const hr = Math.round(min / 60);
  if (hr < 24) return `${hr} hr ago`;
  const day = Math.round(hr / 24);
  return `${day}d ago`;
}

function toSKU(r: SnSku): SKU {
  return {
    sysId: r.sys_id,
    id: r.u_sku_id,
    name: r.u_name,
    category: r.u_category,
    cogs: Number(r.u_cogs),
    price: Number(r.u_price),
    margin: Number(r.u_margin),
    riskScore: Number(r.u_risk_score),
    primaryCommodity: r.u_primary_commodity,
    status: r.u_status as SKU['status'],
  };
}

function toSignal(r: SnSignal): Signal {
  return {
    id: r.u_signal_id,
    source: r.u_source,
    sourceUrl: r.u_source_url || undefined,
    type: r.u_type as Signal['type'],
    message: r.u_message,
    impact: r.u_impact as Signal['impact'],
    timestamp: relativeTime(r.sys_created_on),
    changePercent: Number(r.u_change_percent),
    commodity: r.u_commodity || undefined,
  };
}

function toAction(r: SnAction): ActionLog {
  return {
    id: r.u_action_id,
    trigger: r.u_trigger,
    action: r.u_action,
    status: r.u_status as ActionLog['status'],
    timestamp: relativeTime(r.sys_created_on),
    affectedSKUs: Number(r.u_affected_skus),
  };
}

// KPIs derived from live SKU data. Trend values are placeholders — real trends
// would need historical snapshots we don't keep yet.
function computeKPIs(skus: SKU[]): KPI[] {
  const avgMargin =
    skus.length === 0
      ? 0
      : skus.reduce((s, k) => s + k.margin, 0) / skus.length;
  const atRisk = skus.filter((s) => s.status !== 'safe').length;
  const critical = skus.filter((s) => s.status === 'critical').length;
  const protectedM = (critical * 0.5).toFixed(1);

  return [
    { label: 'Margin Health',    value: `${avgMargin.toFixed(1)}%`, change: -2.1, trend: 'down' },
    { label: 'At-Risk SKUs',     value: String(atRisk),             change: 8,    trend: 'up'   },
    { label: 'Protected Margin', value: `$${protectedM}M`,          change: 12,   trend: 'up'   },
  ];
}

export const api = {
  getSKUs: async (): Promise<SKU[]> => {
    const rows = await snGet<SnSku[]>('u_pulse_sku?sysparm_limit=200');
    return rows.map(toSKU);
  },

  getSignals: async (): Promise<Signal[]> => {
    const rows = await snGet<SnSignal[]>(
      'u_pulse_signal?sysparm_limit=50&sysparm_query=ORDERBYDESCsys_created_on',
    );
    return rows.map(toSignal);
  },

  getActions: async (): Promise<ActionLog[]> => {
    const rows = await snGet<SnAction[]>(
      'u_pulse_action?sysparm_limit=50&sysparm_query=ORDERBYDESCsys_created_on',
    );
    return rows.map(toAction);
  },

  getKPIs: async (): Promise<KPI[]> => {
    const skus = await api.getSKUs();
    return computeKPIs(skus);
  },

  updateSku: async (
    sysId: string,
    fields: { riskScore?: number; status?: SKU['status'] },
  ): Promise<SKU> => {
    const payload: Record<string, unknown> = {};
    if (fields.riskScore !== undefined) payload.u_risk_score = fields.riskScore;
    if (fields.status !== undefined) payload.u_status = fields.status;
    return toSKU(await snPut<SnSku>(`u_pulse_sku/${sysId}`, payload));
  },

  createSignal: async (signal: Omit<Signal, 'timestamp'>): Promise<Signal> => {
    const created = await snPost<SnSignal>('u_pulse_signal', {
      u_signal_id: signal.id,
      u_source: signal.source,
      u_source_url: signal.sourceUrl ?? '',
      u_type: signal.type,
      u_message: signal.message,
      u_impact: signal.impact,
      u_change_percent: signal.changePercent,
      u_commodity: signal.commodity ?? '',
    });
    return toSignal(created);
  },

  triggerAction: async (skuId: string) => {
    const newId = `ACT-${Date.now().toString(36).toUpperCase()}`;
    const created = await snPost<SnAction>('u_pulse_action', {
      u_action_id: newId,
      u_trigger: `Manual override — ${skuId}`,
      u_action: 'RFQ dispatched to 5 alternate suppliers via ServiceNow',
      u_status: 'in-progress',
      u_affected_skus: 3,
    });
    return { success: true, message: `Action ${created.u_action_id} created` };
  },
};
