// src/components/Layout/Header.jsx
import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Search, Bell, Menu, Plus } from 'lucide-react';

const PAGE_TITLES = {
  '/dashboard': { title: 'Dashboard', sub: 'Overview of your pipeline' },
  '/leads':     { title: 'Leads',     sub: 'Manage your prospects' },
  '/analytics': { title: 'Analytics', sub: 'Insights & trends' },
  '/tasks':     { title: 'Tasks',     sub: 'Your to-do list' },
  '/calendar':  { title: 'Calendar',  sub: 'Upcoming follow-ups' },
};

export default function Header({ onAddLead, notificationCount = 0 }) {
  const location = useLocation();
  const page = PAGE_TITLES[location.pathname] || { title: 'CRM Pro', sub: '' };
  const [searchFocused, setSearchFocused] = useState(false);

  return (
    <header className="h-16 flex items-center justify-between px-6 border-b border-white/5 bg-obsidian-900/80 backdrop-blur-md sticky top-0 z-30">
      {/* Page title */}
      <div>
        <h1 className="font-display font-bold text-white text-xl">{page.title}</h1>
        {page.sub && <p className="text-xs text-gray-500 mt-0.5">{page.sub}</p>}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <div className={`flex items-center gap-2 bg-obsidian-800 border rounded-xl px-3 py-2 transition-all duration-200 ${searchFocused ? 'border-amber-500/50 shadow-glow-amber w-64' : 'border-white/10 w-48'}`}>
          <Search size={15} className="text-gray-500 flex-shrink-0" />
          <input
            type="text"
            placeholder="Search leads..."
            className="bg-transparent text-sm text-gray-300 placeholder-gray-600 outline-none w-full"
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
          />
        </div>

        {/* Notifications */}
        <button className="relative p-2 rounded-xl bg-obsidian-800 border border-white/10 text-gray-400 hover:text-amber-400 transition-colors">
          <Bell size={18} />
          {notificationCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-500 text-obsidian-900 text-xs font-bold flex items-center justify-center">
              {notificationCount}
            </span>
          )}
        </button>

        {/* Add Lead CTA */}
        <button onClick={onAddLead} className="btn-primary flex items-center gap-2 text-sm">
          <Plus size={16} />
          Add Lead
        </button>
      </div>
    </header>
  );
}
