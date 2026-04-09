// src/components/Leads/LeadModal.jsx
import { useState, useEffect } from 'react';
import { X, User, Mail, Phone, Building2, Tag, DollarSign, Calendar, FileText } from 'lucide-react';
import { leadsAPI } from '../../api/client';

const STATUSES   = ['New', 'Contacted', 'Qualified', 'Converted', 'Lost'];
const PRIORITIES = ['High', 'Medium', 'Low'];
const SOURCES    = ['Website', 'Instagram', 'Facebook', 'Referral', 'Walk-in', 'Cold Call', 'Manual'];

export default function LeadModal({ lead, onClose, onSaved }) {
  const isEdit = !!lead;
  const [form, setForm] = useState({
    name: '', email: '', phone: '', company: '',
    status: 'New', priority: 'Medium', source: 'Manual',
    value: '', notes: '',
    ...(lead || {}),
    tags: Array.isArray(lead?.tags) ? lead.tags.join(', ') : (lead?.tags || ''),
    follow_up_at: lead?.follow_up_at ? lead.follow_up_at.split('T')[0] : '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.name.trim()) return setError('Name is required');
    setLoading(true);
    setError('');
    try {
      const payload = {
        ...form,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
        value: parseFloat(form.value) || 0,
      };
      if (isEdit) await leadsAPI.update(lead.id, payload);
      else await leadsAPI.create(payload);
      onSaved();
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  // Trap focus + close on Esc
  useEffect(() => {
    const handler = e => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div className="relative w-full max-w-2xl bg-obsidian-850 border border-white/10 rounded-2xl shadow-card max-h-[90vh] overflow-y-auto animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/5">
          <div>
            <h2 className="font-display font-bold text-white text-xl">{isEdit ? 'Edit Lead' : 'Add New Lead'}</h2>
            <p className="text-sm text-gray-500 mt-0.5">{isEdit ? 'Update lead information' : 'Fill in the details below'}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/5 text-gray-400 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-sm text-red-400">{error}</div>
          )}

          {/* Row 1 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Full Name *</label>
              <div className="relative">
                <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input className="input pl-9" placeholder="Priya Sharma" value={form.name} onChange={e => set('name', e.target.value)} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Email</label>
              <div className="relative">
                <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input className="input pl-9" type="email" placeholder="priya@example.com" value={form.email} onChange={e => set('email', e.target.value)} />
              </div>
            </div>
          </div>

          {/* Row 2 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Phone</label>
              <div className="relative">
                <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input className="input pl-9" placeholder="+91 98765 43210" value={form.phone} onChange={e => set('phone', e.target.value)} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Company</label>
              <div className="relative">
                <Building2 size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input className="input pl-9" placeholder="Acme Corp" value={form.company} onChange={e => set('company', e.target.value)} />
              </div>
            </div>
          </div>

          {/* Row 3 — Status / Priority / Source */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Status', key: 'status', options: STATUSES },
              { label: 'Priority', key: 'priority', options: PRIORITIES },
              { label: 'Source', key: 'source', options: SOURCES },
            ].map(({ label, key, options }) => (
              <div key={key}>
                <label className="block text-xs font-medium text-gray-400 mb-1.5">{label}</label>
                <select className="input" value={form[key]} onChange={e => set(key, e.target.value)}>
                  {options.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
            ))}
          </div>

          {/* Row 4 — Value / Follow-up */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Deal Value (₹)</label>
              <div className="relative">
                <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input className="input pl-9" type="number" placeholder="50000" value={form.value} onChange={e => set('value', e.target.value)} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Follow-up Date</label>
              <div className="relative">
                <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input className="input pl-9" type="date" value={form.follow_up_at} onChange={e => set('follow_up_at', e.target.value)} />
              </div>
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5">Tags (comma separated)</label>
            <div className="relative">
              <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input className="input pl-9" placeholder="enterprise, saas, priority" value={form.tags} onChange={e => set('tags', e.target.value)} />
            </div>
          </div>

          {/* Notes — only for new lead */}
          {!isEdit && (
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Initial Note</label>
              <div className="relative">
                <FileText size={14} className="absolute left-3 top-3.5 text-gray-500" />
                <textarea className="input pl-9 resize-none" rows={3} placeholder="First contact details, requirements..." value={form.notes} onChange={e => set('notes', e.target.value)} />
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-ghost text-sm">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary text-sm min-w-24 flex items-center justify-center gap-2">
              {loading ? (
                <div className="w-4 h-4 border-2 border-obsidian-900/30 border-t-obsidian-900 rounded-full animate-spin" />
              ) : (isEdit ? 'Save Changes' : 'Add Lead')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
