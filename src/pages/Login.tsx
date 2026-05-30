import { useState } from 'react';
import { Activity, Eye, EyeOff, ShieldAlert } from 'lucide-react';
import { saveCreds, basicAuthHeader, SN_INSTANCE, type SnCreds } from '../lib/auth';

interface Props {
  onLogin: (creds: SnCreds) => void;
}

export default function Login({ onLogin }: Props) {
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Display string without the protocol — looks tidier under the brand header.
  const instanceLabel = SN_INSTANCE.replace(/^https?:\/\//, '');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const creds = saveCreds({ user, pass });
      // Validate by hitting a trivial endpoint (1 row from sys_user).
      const res = await fetch(
        `${SN_INSTANCE}/api/now/table/sys_user?sysparm_limit=1&sysparm_fields=user_name`,
        {
          headers: {
            Accept: 'application/json',
            Authorization: basicAuthHeader(creds),
          },
        },
      );
      if (res.status === 401) {
        throw new Error('Invalid username or password.');
      }
      if (!res.ok) {
        throw new Error(`ServiceNow returned ${res.status}.`);
      }
      onLogin(creds);
    } catch (err) {
      if (err instanceof TypeError) {
        setError(
          "Couldn't reach the instance. Make sure CORS is enabled for http://localhost:5173 on /api/now/table/*.",
        );
      } else {
        setError(err instanceof Error ? err.message : 'Login failed.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-pulse-bg p-6">
      <div className="w-full max-w-md">
        {/* Brand header */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-pulse-accent to-cyan-400 flex items-center justify-center shadow-pulse-card-hover mb-4">
            <Activity className="text-white animate-pulse-slow" size={28} />
          </div>
          <h1 className="text-2xl font-bold text-pulse-text">ProfitPulse</h1>
          <p className="text-sm text-pulse-muted">Sign in to continue</p>
          <p className="text-xs text-pulse-faint mt-1 font-mono">{instanceLabel}</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-pulse-card rounded-2xl border border-pulse-border shadow-pulse-card p-6 space-y-4"
        >
          <div>
            <label htmlFor="user" className="block text-sm font-semibold text-pulse-text mb-1.5">
              Username
            </label>
            <input
              id="user"
              type="text"
              value={user}
              onChange={(e) => setUser(e.target.value)}
              required
              autoFocus
              autoComplete="username"
              className="w-full bg-white border border-pulse-border rounded-lg px-4 py-2.5 text-sm text-pulse-text placeholder:text-pulse-faint focus:outline-none focus:border-pulse-accent focus:ring-2 focus:ring-pulse-accent/20"
            />
          </div>

          <div>
            <label htmlFor="pass" className="block text-sm font-semibold text-pulse-text mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                id="pass"
                type={showPass ? 'text' : 'password'}
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                required
                autoComplete="current-password"
                className="w-full bg-white border border-pulse-border rounded-lg px-4 py-2.5 pr-10 text-sm text-pulse-text focus:outline-none focus:border-pulse-accent focus:ring-2 focus:ring-pulse-accent/20"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-pulse-muted hover:text-pulse-text"
                aria-label={showPass ? 'Hide password' : 'Show password'}
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-pulse-danger rounded-lg p-3 text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-pulse-accent hover:bg-cyan-700 text-white font-semibold text-sm rounded-lg py-2.5 flex items-center justify-center gap-2 transition-colors disabled:opacity-50 shadow-pulse-card"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Signing in...
              </>
            ) : (
              'Sign in'
            )}
          </button>

          <div className="flex items-start gap-2 text-xs text-pulse-muted pt-2 border-t border-pulse-border">
            <ShieldAlert size={14} className="text-pulse-warning shrink-0 mt-0.5" />
            <p>
              Credentials are stored in this browser tab only and cleared when you close it.
              For local demo use — do not enter production credentials.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
