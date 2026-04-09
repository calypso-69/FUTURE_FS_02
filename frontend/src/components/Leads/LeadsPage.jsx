// src/components/Leads/LeadsPage.jsx
import { useState, useEffect, useCallback } from 'react';
import { Search, Filter, Download, ChevronLeft, ChevronRight, SlidersHorizontal, Phone, Mail, Trash2, Edit2, Eye, MoreHorizontal } from 'lucide-react';
import { leadsAPI } from '../../api/client';
import { StatusBadge, PriorityBadge, SourceBadge } from './LeadBadge';
import LeadModal from './LeadModal';
import LeadDrawer from './LeadDrawer';
import { format } from 'date-fns';

const STATUSES   = ['', 'New', 'Contacted', 'Qualified', 'Converted', 'Lost'];
const PRIORITIES = ['', 'High', 'Medium', 'Low'];

export default function LeadsPage() {
  const [leads, setLeads] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({ search: '', status: '', priority: '', source: '', page: 1, limit: 10, sort: 'created_at', order: 'desc' });
  const [showFilters, setShowFilters] = useState(false);

  const [editLead, setEditLead] = useState(null);
  const [drawerLead, setDrawerLead] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await leadsAPI.list(filters);
      setLeads(data.leads);
      setTotal(data.total);
      setPages(data.pages);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchLeads(); }, [fetchLeads]);

  const setFilter = (k, v) => setFilters(p => ({ ...p, [k]: v, page: 1 }));

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await leadsAPI.delete(confirmDelete.id);
      setConfirmDelete(null);
      setDrawerLead(null);
      fetchLeads();
    } finally {
      setDeleting(false);
    }
  };

  const exportCSV = async () => {
    const { data } = await leadsAPI.exportCSV();
    const url = URL.createObjectURL(new Blob([data], { type: 'text/csv' }));
    const a = document.createElement('a'); a.href = url; a.download = 'leads.csv'; a.click();
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Search */}
        <div className="flex-1 min-w-52 relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input className="input pl-9" placeholder="Search by name, email, company..." value={filters.search} onChange={e => setFilter('search', e.target.value)} />
        </div>

        {/* Filter toggle */}
        <button onClick={() => setShowFilters(!showFilters)} className={`btn-ghost flex items-center gap-2 text-sm ${showFilters ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : ''}`}>
          <SlidersHorizontal size={15} /> Filters
        </button>

        {/* Export */}
        <button onClick={exportCSV} className="btn-ghost flex items-center gap-2 text-sm">
          <Download size={15} /> Export CSV
        </button>

        <div className="text-sm text-gray-500 ml-auto">{total} lead{total !== 1 ? 's' : ''}</div>
      </div>

      {/* Filter bar */}
      {showFilters && (
        <div className="glass border border-white/5 rounded-xl p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 animate-slide-up">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Status</label>
            <select className="input text-sm" value={filters.status} onChange={e => setFilter('status', e.target.value)}>
              {STATUSES.map(s => <option key={s} value={s}>{s || 'All Statuses'}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Priority</label>
            <select className="input text-sm" value={filters.priority} onChange={e => setFilter('priority', e.target.value)}>
              {PRIORITIES.map(p => <option key={p} value={p}>{p || 'All Priorities'}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Sort By</label>
            <select className="input text-sm" value={filters.sort} onChange={e => setFilter('sort', e.target.value)}>
              <option value="created_at">Date Created</option>
              <option value="updated_at">Last Updated</option>
              <option value="name">Name</option>
              <option value="value">Deal Value</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Order</label>
            <select className="input text-sm" value={filters.order} onChange={e => setFilter('order', e.target.value)}>
              <option value="desc">Newest First</option>
              <option value="asc">Oldest First</option>
            </select>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="glass border border-white/5 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/5 bg-obsidian-800/50">
                {['Lead', 'Status', 'Priority', 'Source', 'Value', 'Follow-up', ''].map(h => (
                  <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i} className="border-b border-white/5">
                    {Array(7).fill(0).map((_, j) => (
                      <td key={j} className="px-4 py-3.5">
                        <div className="h-4 bg-obsidian-700 rounded animate-pulse" style={{ width: `${60 + Math.random() * 40}%` }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : leads.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-16 text-gray-500 text-sm">No leads found. Try adjusting your filters.</td></tr>
              ) : leads.map(lead => (
                <tr
                  key={lead.id}
                  className="border-b border-white/5 hover:bg-white/2 transition-colors cursor-pointer group"
                  onClick={() => setDrawerLead(lead.id)}
                >
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-400/80 to-amber-700/80 flex items-center justify-center text-obsidian-900 font-bold text-sm flex-shrink-0">
                        {lead.name[0]}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-200 group-hover:text-white transition-colors">{lead.name}</p>
                        <p className="text-xs text-gray-500">{lead.company || lead.email || '—'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5"><StatusBadge status={lead.status} /></td>
                  <td className="px-4 py-3.5"><PriorityBadge priority={lead.priority} /></td>
                  <td className="px-4 py-3.5"><SourceBadge source={lead.source} /></td>
                  <td className="px-4 py-3.5">
                    <span className={`text-sm font-medium ${lead.value > 0 ? 'text-emerald-400' : 'text-gray-600'}`}>
                      {lead.value > 0 ? `₹${lead.value.toLocaleString('en-IN')}` : '—'}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-sm text-gray-400">
                    {lead.follow_up_at ? format(new Date(lead.follow_up_at), 'MMM d') : '—'}
                  </td>
                  <td className="px-4 py-3.5" onClick={e => e.stopPropagation()}>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      {lead.phone && <a href={`tel:${lead.phone}`} className="p-1.5 rounded-lg hover:bg-white/5 text-gray-500 hover:text-green-400 transition-colors"><Phone size={14} /></a>}
                      {lead.email && <a href={`mailto:${lead.email}`} className="p-1.5 rounded-lg hover:bg-white/5 text-gray-500 hover:text-blue-400 transition-colors"><Mail size={14} /></a>}
                      <button onClick={() => setEditLead(lead)} className="p-1.5 rounded-lg hover:bg-white/5 text-gray-500 hover:text-amber-400 transition-colors"><Edit2 size={14} /></button>
                      <button onClick={() => setConfirmDelete(lead)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-gray-500 hover:text-red-400 transition-colors"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-white/5">
            <p className="text-xs text-gray-500">Page {filters.page} of {pages}</p>
            <div className="flex gap-2">
              <button disabled={filters.page <= 1} onClick={() => setFilter('page', filters.page - 1)}
                className="p-1.5 rounded-lg bg-obsidian-800 border border-white/10 text-gray-400 hover:text-white disabled:opacity-30 transition-colors">
                <ChevronLeft size={16} />
              </button>
              <button disabled={filters.page >= pages} onClick={() => setFilter('page', filters.page + 1)}
                className="p-1.5 rounded-lg bg-obsidian-800 border border-white/10 text-gray-400 hover:text-white disabled:opacity-30 transition-colors">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {editLead && <LeadModal lead={editLead} onClose={() => setEditLead(null)} onSaved={() => { setEditLead(null); fetchLeads(); }} />}

      {drawerLead && (
        <LeadDrawer
          leadId={drawerLead}
          onClose={() => setDrawerLead(null)}
          onEdit={l => { setDrawerLead(null); setEditLead(l); }}
          onDelete={l => setConfirmDelete(l)}
          onRefresh={fetchLeads}
        />
      )}

      {/* Delete confirm */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={e => e.target === e.currentTarget && setConfirmDelete(null)}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <div className="relative glass border border-red-500/20 rounded-2xl p-6 w-full max-w-sm animate-slide-up">
            <h3 className="font-display font-bold text-white text-lg mb-2">Delete Lead</h3>
            <p className="text-sm text-gray-400 mb-5">Are you sure you want to delete <strong className="text-white">{confirmDelete.name}</strong>? This action cannot be undone.</p>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setConfirmDelete(null)} className="btn-ghost text-sm">Cancel</button>
              <button onClick={handleDelete} disabled={deleting} className="btn-danger text-sm flex items-center gap-2">
                {deleting ? <div className="w-4 h-4 border-2 border-red-400/30 border-t-red-400 rounded-full animate-spin" /> : null}
                Delete Lead
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
