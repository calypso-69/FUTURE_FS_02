// src/components/Layout/Sidebar.jsx
import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, BarChart3, Calendar, CheckSquare, Settings, LogOut, Zap, ChevronRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/leads',     icon: Users,           label: 'Leads' },
  { to: '/analytics', icon: BarChart3,       label: 'Analytics' },
  { to: '/tasks',     icon: CheckSquare,     label: 'Tasks' },
  { to: '/calendar',  icon: Calendar,        label: 'Calendar' },
];

export default function Sidebar({ collapsed, setCollapsed }) {
  const { user, logout } = useAuth();

  return (
    <aside
      className={`relative flex flex-col h-screen bg-obsidian-950 border-r border-white/5 transition-all duration-300 ${collapsed ? 'w-16' : 'w-60'}`}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/5">
        <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center shadow-glow-amber">
          <Zap size={16} className="text-obsidian-900" />
        </div>
        {!collapsed && (
          <div className="animate-fade-in">
            <span className="font-display font-bold text-white text-lg leading-none">CRM</span>
            <span className="font-display text-amber-500 text-lg leading-none"> Pro</span>
          </div>
        )}
      </div>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-6 w-6 h-6 rounded-full bg-obsidian-800 border border-white/10
                   flex items-center justify-center text-gray-400 hover:text-amber-400 transition-colors z-10"
      >
        <ChevronRight size={12} className={`transition-transform duration-300 ${collapsed ? '' : 'rotate-180'}`} />
      </button>

      {/* Nav */}
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        {!collapsed && (
          <p className="px-3 mb-3 text-xs font-semibold text-gray-600 uppercase tracking-widest">Navigation</p>
        )}
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group
               ${isActive
                 ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                 : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
               }`
            }
            title={collapsed ? label : undefined}
          >
            {({ isActive }) => (
              <>
                <Icon size={18} className={`flex-shrink-0 ${isActive ? 'text-amber-400' : ''}`} />
                {!collapsed && <span className="animate-fade-in">{label}</span>}
                {!collapsed && isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-amber-400" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User profile */}
      <div className="p-3 border-t border-white/5">
        <div className={`flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 transition-colors ${collapsed ? 'justify-center' : ''}`}>
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-obsidian-900 font-bold text-sm">
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0 animate-fade-in">
              <p className="text-sm font-medium text-gray-200 truncate">{user?.name}</p>
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>
          )}
          {!collapsed && (
            <button onClick={logout} title="Logout" className="text-gray-500 hover:text-red-400 transition-colors">
              <LogOut size={16} />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
