// src/components/Leads/LeadBadge.jsx
export function StatusBadge({ status }) {
  const map = {
    New:       'badge-new',
    Contacted: 'badge-contacted',
    Qualified: 'badge-qualified',
    Converted: 'badge-converted',
    Lost:      'badge-lost',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-medium ${map[status] || 'badge-new'}`}>
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const map = { High: 'priority-high', Medium: 'priority-medium', Low: 'priority-low' };
  const dots = { High: 'bg-red-400', Medium: 'bg-amber-400', Low: 'bg-gray-400' };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-xs font-medium ${map[priority] || 'priority-medium'}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dots[priority]}`} />
      {priority}
    </span>
  );
}

export function SourceBadge({ source }) {
  const colors = {
    Instagram: 'bg-pink-500/15 text-pink-400 border-pink-500/20',
    Facebook:  'bg-blue-500/15 text-blue-400 border-blue-500/20',
    Website:   'bg-cyan-500/15 text-cyan-400 border-cyan-500/20',
    Referral:  'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
    'Walk-in': 'bg-orange-500/15 text-orange-400 border-orange-500/20',
    'Cold Call': 'bg-purple-500/15 text-purple-400 border-purple-500/20',
    Manual:    'bg-gray-500/15 text-gray-400 border-gray-500/20',
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs border ${colors[source] || colors.Manual}`}>
      {source}
    </span>
  );
}
