// src/components/Dashboard/DashboardPage.jsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { Users, TrendingUp, Target, DollarSign, AlertCircle, CheckSquare, Clock, ArrowRight, Activity } from 'lucide-react';
import { analyticsAPI } from '../../api/client';
import StatCard from './StatCard';
import { format, parseISO } from 'date-fns';

const STATUS_COLORS = {
  New: '#3b82f6', Contacted: '#8b5cf6', Qualified: '#f59e0b', Converted: '#10b981', Lost: '#ef4444'
};
const PRIORITY_COLORS = { High: '#ef4444', Medium: '#f59e0b', Low: '#6b7280' };

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-obsidian-800 border border-white/10 rounded-xl p-3 shadow-card">
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-sm font-medium" style={{ color: p.color }}>
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  );
};

const ActivityIcon = ({ action }) => {
  const map = {
    created_lead: { icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    updated_status: { icon: TrendingUp, color: 'text-amber-400', bg: 'bg-amber-500/10' },
    added_note: { icon: Activity, color: 'text-purple-400', bg: 'bg-purple-500/10' },
    deleted_lead: { icon: AlertCircle, color: 'text-red-400', bg: 'bg-red-500/10' },
  };
  const m = map[action] || map.created_lead;
  const Icon = m.icon;
  return (
    <div className={`w-8 h-8 rounded-lg ${m.bg} flex items-center justify-center flex-shrink-0`}>
      <Icon size={14} className={m.color} />
    </div>
  );
};

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([analyticsAPI.dashboard(), analyticsAPI.activities(12)])
      .then(([dash, acts]) => {
        setData(dash.data);
        setActivities(acts.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="flex gap-1">
        {[0,1,2].map(i => (
          <div key={i} className="w-2 h-2 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: `${i*0.15}s` }} />
        ))}
      </div>
    </div>
  );

  if (!data) return null;

  const { stats, charts, upcomingFollowUps } = data;

  // Fill gaps in weekly trend
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const key = d.toISOString().split('T')[0];
    const found = charts.weekTrend.find(t => t.date === key);
    return { date: format(d, 'EEE'), count: found?.count || 0 };
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Leads"    value={stats.total}          icon={Users}      color="blue"    trend={12} />
        <StatCard title="Converted"      value={stats.converted}      icon={Target}     color="emerald" trend={8} />
        <StatCard title="Conversion Rate" value={`${stats.conversionRate}%`} icon={TrendingUp} color="amber" />
        <StatCard title="Revenue Won"    value={`₹${(stats.totalValue/1000).toFixed(0)}K`} icon={DollarSign} color="purple" trend={15} />
      </div>

      {/* Secondary stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass border border-white/5 rounded-2xl p-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-500/10 flex items-center justify-center"><Users size={16} className="text-blue-400" /></div>
          <div><p className="text-xs text-gray-500">New Leads</p><p className="text-lg font-bold text-white">{stats.newLeads}</p></div>
        </div>
        <div className="glass border border-white/5 rounded-2xl p-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-purple-500/10 flex items-center justify-center"><Activity size={16} className="text-purple-400" /></div>
          <div><p className="text-xs text-gray-500">Contacted</p><p className="text-lg font-bold text-white">{stats.contacted}</p></div>
        </div>
        <div className="glass border border-white/5 rounded-2xl p-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-500/10 flex items-center justify-center"><Clock size={16} className="text-amber-400" /></div>
          <div><p className="text-xs text-gray-500">Overdue Follow-ups</p><p className="text-lg font-bold text-amber-400">{stats.overdueFollowUps}</p></div>
        </div>
        <div className="glass border border-white/5 rounded-2xl p-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-500/10 flex items-center justify-center"><CheckSquare size={16} className="text-emerald-400" /></div>
          <div><p className="text-xs text-gray-500">Open Tasks</p><p className="text-lg font-bold text-white">{stats.pendingTasks}</p></div>
        </div>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Area chart — weekly trend */}
        <div className="lg:col-span-2 glass border border-white/5 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-semibold text-gray-100">Lead Activity</h3>
              <p className="text-xs text-gray-500">New leads this week</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={last7}>
              <defs>
                <linearGradient id="amberGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="count" name="Leads" stroke="#f59e0b" strokeWidth={2} fill="url(#amberGrad)" dot={{ fill: '#f59e0b', r: 4 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart — status distribution */}
        <div className="glass border border-white/5 rounded-2xl p-5">
          <h3 className="font-semibold text-gray-100 mb-1">Status Mix</h3>
          <p className="text-xs text-gray-500 mb-4">Current pipeline</p>
          <ResponsiveContainer width="100%" height={170}>
            <PieChart>
              <Pie data={charts.statusDist} dataKey="count" nameKey="status" cx="50%" cy="50%" innerRadius={50} outerRadius={70} paddingAngle={3}>
                {charts.statusDist.map((entry, i) => (
                  <Cell key={i} fill={STATUS_COLORS[entry.status] || '#6b7280'} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {charts.statusDist.map(s => (
              <div key={s.status} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ background: STATUS_COLORS[s.status] }} />
                  <span className="text-gray-400">{s.status}</span>
                </div>
                <span className="text-gray-300 font-medium">{s.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Source bar chart */}
        <div className="glass border border-white/5 rounded-2xl p-5">
          <h3 className="font-semibold text-gray-100 mb-1">Lead Sources</h3>
          <p className="text-xs text-gray-500 mb-4">Where leads come from</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={charts.sourceDist} layout="vertical">
              <XAxis type="number" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis dataKey="source" type="category" tick={{ fill: '#9ca3af', fontSize: 12 }} axisLine={false} tickLine={false} width={80} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" name="Leads" fill="#f59e0b" radius={[0, 6, 6, 0]} opacity={0.85} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Activity feed */}
        <div className="glass border border-white/5 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-gray-100">Recent Activity</h3>
              <p className="text-xs text-gray-500">Latest actions</p>
            </div>
            <Link to="/leads" className="text-xs text-amber-500 hover:text-amber-400 flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="space-y-3 overflow-y-auto max-h-56">
            {activities.slice(0, 8).map(act => (
              <div key={act.id} className="flex items-start gap-3">
                <ActivityIcon action={act.action} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-300 leading-snug">{act.description}</p>
                  <p className="text-xs text-gray-600 mt-0.5">
                    {format(new Date(act.created_at), 'MMM d, h:mm a')}
                  </p>
                </div>
              </div>
            ))}
            {activities.length === 0 && <p className="text-sm text-gray-500 text-center py-8">No activity yet</p>}
          </div>
        </div>
      </div>

      {/* Upcoming follow-ups */}
      {upcomingFollowUps.length > 0 && (
        <div className="glass border border-amber-500/20 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Clock size={16} className="text-amber-400" />
            <h3 className="font-semibold text-amber-400">Upcoming Follow-ups</h3>
            <span className="ml-auto text-xs text-gray-500">Next 7 days</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {upcomingFollowUps.map((f, i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-obsidian-800/50 rounded-xl border border-white/5">
                <div className="w-8 h-8 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-400 font-bold text-sm flex-shrink-0">
                  {f.name[0]}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-200 truncate">{f.name}</p>
                  <p className="text-xs text-gray-500">{format(new Date(f.follow_up_at), 'MMM d, h:mm a')}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
