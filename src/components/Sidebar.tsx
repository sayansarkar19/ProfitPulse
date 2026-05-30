import { NavLink } from 'react-router-dom';
import { LayoutDashboard, AlertTriangle, Zap, Activity, Lightbulb, LogOut } from 'lucide-react';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/risk', icon: AlertTriangle, label: 'Risk Explorer' },
  { to: '/actions', icon: Zap, label: 'Action Center' },
  { to: '/product-idea', icon: Lightbulb, label: 'Product Idea' },
];

interface Props {
  instance: string;
  user: string;
  onLogout: () => void;
}

export default function Sidebar({ instance, user, onLogout }: Props) {
  // Strip protocol for a tidier display
  const instanceLabel = instance.replace(/^https?:\/\//, '');

  return (
    <aside className="w-64 bg-pulse-card border-r border-pulse-border flex flex-col">
      {/* Logo Section */}
      <div className="p-6 border-b border-pulse-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pulse-accent to-cyan-400 flex items-center justify-center shadow-pulse-card">
            <Activity className="text-white animate-pulse-slow" size={20} />
          </div>
          <div>
            <h1 className="text-lg font-bold text-pulse-text">ProfitPulse</h1>
            <p className="text-xs text-pulse-muted">Margin Intelligence</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors ${
                isActive
                  ? 'bg-pulse-accent-soft text-pulse-accent font-semibold'
                  : 'text-pulse-muted hover:bg-pulse-subtle hover:text-pulse-text'
              }`
            }
          >
            <Icon size={18} />
            <span className="text-sm">{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Connection + logout */}
      <div className="p-4 border-t border-pulse-border space-y-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-pulse-success font-medium">
            <div className="w-2 h-2 bg-pulse-success rounded-full animate-pulse" />
            <span>Connected</span>
          </div>
          <p className="text-xs text-pulse-muted truncate" title={instanceLabel}>
            {instanceLabel}
          </p>
          <p className="text-xs text-pulse-faint truncate" title={user}>
            {user}
          </p>
        </div>
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 text-xs font-medium text-pulse-muted hover:text-pulse-danger hover:bg-red-50 border border-pulse-border rounded-lg px-3 py-2 transition-colors"
        >
          <LogOut size={14} />
          Sign out
        </button>
      </div>
    </aside>
  );
}
