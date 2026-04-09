// src/components/Layout/AppLayout.jsx
import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import LeadModal from '../Leads/LeadModal';

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [showAddLead, setShowAddLead] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-obsidian-900">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header onAddLead={() => setShowAddLead(true)} />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet context={{ openAddLead: () => setShowAddLead(true) }} />
        </main>
      </div>

      {showAddLead && (
        <LeadModal onClose={() => setShowAddLead(false)} onSaved={() => setShowAddLead(false)} />
      )}
    </div>
  );
}
