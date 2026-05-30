// Hardcoded ServiceNow instance for this demo. Change here if it ever moves.
export const SN_INSTANCE = 'https://dev387546.service-now.com';

const STORAGE_KEY = 'pulse_sn_creds';

export interface SnCreds {
  user: string;
  pass: string;
}

export function getCreds(): SnCreds | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SnCreds;
  } catch {
    return null;
  }
}

export function saveCreds(input: SnCreds): SnCreds {
  const creds: SnCreds = { user: input.user.trim(), pass: input.pass };
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(creds));
  return creds;
}

export function clearCreds(): void {
  sessionStorage.removeItem(STORAGE_KEY);
}

export function basicAuthHeader(creds: SnCreds): string {
  return `Basic ${btoa(`${creds.user}:${creds.pass}`)}`;
}
