import { NavLink } from 'react-router-dom';
import { LayoutDashboard, AlertTriangle, Zap, Activity, Lightbulb } from 'lucide-react'; // Import Lightbulb icon

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/risk', icon: AlertTriangle, label: 'Risk Explorer' },
  { to: '/actions', icon: Zap, label: 'Action Center' },
  { to: '/product-idea', icon: Lightbulb, label: 'Product Idea' }, // New navigation item
];

export default function Sidebar() {
  return (
    <aside className="w-64 bg-pulse-card border-r border-gray-800 flex flex-col">
      {/* Logo Section */}
      <div className="p-6 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <Activity className="text-pulse-accent animate-pulse-slow" size={28} />
          <div>
            <h1 className="text-xl font-bold">ProfitPulse</h1>
            <p className="text-xs text-gray-400">Margin Intelligence</p>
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
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive
                  ? 'bg-pulse-accent/10 text-pulse-accent'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              }`
            }
          >
            <Icon size={20} />
            <span className="font-medium">{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Status Indicator at bottom */}
      <div className="p-4 border-t border-gray-800">
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <div className="w-2 h-2 bg-pulse-success rounded-full animate-pulse" />
          <span>Live • Connected to ServiceNow</span>
        </div>
      </div>
    </aside>
  );
}