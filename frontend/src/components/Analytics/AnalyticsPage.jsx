// src/components/Analytics/AnalyticsPage.jsx
import { useEffect, useState } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend
} from 'recharts';
import { analyticsAPI } from '../../api/client';

const STATUS_COLORS  = { New: '#3b82f6', Contacted: '#8b5cf6', Qualified: '#f59e0b', Converted: '#10b981', Lost: '#ef4444' };
const PRIORITY_COLORS = { High: '#ef4444', Medium: '#f59e0b', Low: '#6b7280' };

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-obsidian-800 border border-white/10 rounded-xl p-3 shadow-card text-sm">
      <p className="text-gray-400 mb-1 text-xs">{label}</p>
      {payload.map((p, i) => <p key={i} style={{ color: p.color }}>{p.name}: <strong>{p.value}</strong></p>)}
    </div>
  );
};

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsAPI.dashboard().then(r => setData(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="flex gap-1">{[0,1,2].map(i=><div key={i} className="w-2 h-2 rounded-full bg-amber-500 animate-bounce" style={{animationDelay:`${i*.15}s`}}/>)}</div>
    </div>
  );
  if (!data) return null;

  const { stats, charts } = data;
  const convRate = parseFloat(stats.conversionRate);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Conversion Rate', value: `${convRate}%`, color: convRate > 30 ? 'text-emerald-400' : 'text-amber-400' },
          { label: 'Pipeline Value', value: `₹${(stats.pipelineValue/1000).toFixed(1)}K`, color: 'text-blue-400' },
          { label: 'Won Revenue', value: `₹${(stats.totalValue/1000).toFixed(1)}K`, color: 'text-emerald-400' },
          { label: 'Qualified Leads', value: stats.qualified, color: 'text-amber-400' },
        ].map(kpi => (
          <div key={kpi.label} className="glass border border-white/5 rounded-2xl p-5 text-center">
            <p className={`text-3xl font-display font-bold ${kpi.color}`}>{kpi.value}</p>
            <p className="text-sm text-gray-400 mt-1">{kpi.label}</p>
          </div>
        ))}
      </div>

      {/* Monthly Trend */}
      <div className="glass border border-white/5 rounded-2xl p-5">
        <h3 className="font-semibold text-gray-100 mb-1">Monthly Pipeline Trend</h3>
        <p className="text-xs text-gray-500 mb-5">Total leads vs conversions over last 6 months</p>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={charts.monthlyTrend}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1a1d27" />
            <XAxis dataKey="month" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Legend formatter={v => <span className="text-gray-400 text-xs">{v}</span>} />
            <Line type="monotone" dataKey="total"     name="Total Leads"   stroke="#3b82f6" strokeWidth={2} dot={{ r: 4, fill: '#3b82f6' }} />
            <Line type="monotone" dataKey="converted" name="Converted"     stroke="#10b981" strokeWidth={2} dot={{ r: 4, fill: '#10b981' }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Two charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Status Distribution */}
        <div className="glass border border-white/5 rounded-2xl p-5">
          <h3 className="font-semibold text-gray-100 mb-1">Lead Status Distribution</h3>
          <p className="text-xs text-gray-500 mb-4">Breakdown across all pipeline stages</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={charts.statusDist}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1d27" />
              <XAxis dataKey="status" tick={{ fill: '#9ca3af', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" name="Leads" radius={[6, 6, 0, 0]}>
                {charts.statusDist.map((entry, i) => (
                  <Cell key={i} fill={STATUS_COLORS[entry.status] || '#6b7280'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Source Distribution */}
        <div className="glass border border-white/5 rounded-2xl p-5">
          <h3 className="font-semibold text-gray-100 mb-1">Lead Sources</h3>
          <p className="text-xs text-gray-500 mb-4">Where your leads come from</p>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={charts.sourceDist} dataKey="count" nameKey="source" cx="50%" cy="50%" outerRadius={85} paddingAngle={3} label={({ source, percent }) => `${source} ${(percent*100).toFixed(0)}%`} labelLine={false}>
                {charts.sourceDist.map((_, i) => (
                  <Cell key={i} fill={['#f59e0b','#3b82f6','#8b5cf6','#10b981','#ef4444','#ec4899'][i % 6]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Priority & funnel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Priority */}
        <div className="glass border border-white/5 rounded-2xl p-5">
          <h3 className="font-semibold text-gray-100 mb-4">Priority Distribution</h3>
          <div className="space-y-4">
            {charts.priorityDist.map(p => {
              const pct = Math.round((p.count / stats.total) * 100) || 0;
              const colors = { High: 'bg-red-500', Medium: 'bg-amber-500', Low: 'bg-gray-500' };
              return (
                <div key={p.priority}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-gray-300">{p.priority}</span>
                    <span className="text-gray-400">{p.count} ({pct}%)</span>
                  </div>
                  <div className="h-2 bg-obsidian-700 rounded-full overflow-hidden">
                    <div className={`h-full ${colors[p.priority] || 'bg-gray-500'} rounded-full transition-all duration-700`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Conversion Funnel */}
        <div className="glass border border-white/5 rounded-2xl p-5">
          <h3 className="font-semibold text-gray-100 mb-4">Pipeline Funnel</h3>
          <div className="space-y-3">
            {[
              { label: 'Total Leads',  count: stats.total,     color: 'bg-blue-500' },
              { label: 'Contacted',    count: stats.contacted, color: 'bg-purple-500' },
              { label: 'Qualified',    count: stats.qualified, color: 'bg-amber-500' },
              { label: 'Converted',   count: stats.converted, color: 'bg-emerald-500' },
            ].map(stage => {
              const pct = stats.total > 0 ? Math.round((stage.count / stats.total) * 100) : 0;
              return (
                <div key={stage.label} className="flex items-center gap-3">
                  <span className="text-xs text-gray-500 w-24 shrink-0">{stage.label}</span>
                  <div className="flex-1 h-6 bg-obsidian-700 rounded-lg overflow-hidden">
                    <div className={`h-full ${stage.color} opacity-80 rounded-lg flex items-center pl-2 transition-all duration-700`} style={{ width: `${pct}%` }}>
                      {pct > 10 && <span className="text-xs font-bold text-white">{stage.count}</span>}
                    </div>
                  </div>
                  <span className="text-xs text-gray-500 w-10 text-right">{pct}%</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
