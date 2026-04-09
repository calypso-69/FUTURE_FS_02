// src/components/Calendar/CalendarPage.jsx
import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { leadsAPI } from '../../api/client';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, isSameDay } from 'date-fns';
import { StatusBadge } from '../Leads/LeadBadge';

export default function CalendarPage() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [leads, setLeads] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    leadsAPI.list({ limit: 200 }).then(r => setLeads(r.data.leads.filter(l => l.follow_up_at)));
  }, []);

  const days = eachDayOfInterval({ start: startOfMonth(currentMonth), end: endOfMonth(currentMonth) });
  const startDay = startOfMonth(currentMonth).getDay();

  const leadsOnDay = (day) => leads.filter(l => isSameDay(new Date(l.follow_up_at), day));
  const selectedLeads = selected ? leadsOnDay(selected) : [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 animate-fade-in">
      {/* Calendar */}
      <div className="lg:col-span-2 glass border border-white/5 rounded-2xl p-5">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display font-bold text-white text-xl">{format(currentMonth, 'MMMM yyyy')}</h2>
          <div className="flex gap-2">
            <button onClick={() => setCurrentMonth(d => new Date(d.getFullYear(), d.getMonth()-1, 1))} className="p-2 rounded-xl hover:bg-white/5 text-gray-400 hover:text-white transition-colors">
              <ChevronLeft size={18} />
            </button>
            <button onClick={() => setCurrentMonth(new Date())} className="px-3 py-1.5 rounded-xl text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-amber-500/20 transition-colors">
              Today
            </button>
            <button onClick={() => setCurrentMonth(d => new Date(d.getFullYear(), d.getMonth()+1, 1))} className="p-2 rounded-xl hover:bg-white/5 text-gray-400 hover:text-white transition-colors">
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 mb-2">
          {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => (
            <div key={d} className="text-center text-xs font-semibold text-gray-500 py-2">{d}</div>
          ))}
        </div>

        {/* Days grid */}
        <div className="grid grid-cols-7 gap-1">
          {Array(startDay).fill(null).map((_, i) => <div key={`empty-${i}`} />)}
          {days.map(day => {
            const dayLeads = leadsOnDay(day);
            const isSelected = selected && isSameDay(day, selected);
            return (
              <button
                key={day.toISOString()}
                onClick={() => setSelected(isSelected ? null : day)}
                className={`aspect-square rounded-xl flex flex-col items-center justify-start p-1.5 transition-all text-sm
                  ${isToday(day) ? 'bg-amber-500/20 border border-amber-500/40 text-amber-400 font-bold' :
                    isSelected ? 'bg-blue-500/20 border border-blue-500/30 text-blue-300' :
                    'hover:bg-white/5 text-gray-400 hover:text-gray-200'}
                `}
              >
                <span>{format(day, 'd')}</span>
                {dayLeads.length > 0 && (
                  <div className="flex gap-0.5 mt-0.5 flex-wrap justify-center">
                    {dayLeads.slice(0, 3).map((_, i) => (
                      <div key={i} className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                    ))}
                    {dayLeads.length > 3 && <span className="text-xs text-amber-400 leading-none">+{dayLeads.length-3}</span>}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sidebar — selected day or all upcoming */}
      <div className="glass border border-white/5 rounded-2xl p-5">
        <h3 className="font-semibold text-gray-100 mb-1 flex items-center gap-2">
          <Calendar size={16} className="text-amber-400" />
          {selected ? format(selected, 'MMM d, yyyy') : 'Upcoming Follow-ups'}
        </h3>
        <p className="text-xs text-gray-500 mb-4">{selected ? `${selectedLeads.length} follow-up(s)` : 'Next 30 days'}</p>

        <div className="space-y-3 overflow-y-auto max-h-96">
          {(selected ? selectedLeads : leads.slice(0, 15)).map(lead => (
            <div key={lead.id} className="p-3 rounded-xl bg-obsidian-800/50 border border-white/5 hover:border-white/10 transition-colors">
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400/70 to-amber-700/70 flex items-center justify-center text-obsidian-900 font-bold text-xs flex-shrink-0">
                  {lead.name[0]}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-200 truncate">{lead.name}</p>
                  {lead.company && <p className="text-xs text-gray-500 truncate">{lead.company}</p>}
                  <p className="text-xs text-amber-400 mt-1">{format(new Date(lead.follow_up_at), 'MMM d, h:mm a')}</p>
                </div>
                <StatusBadge status={lead.status} />
              </div>
            </div>
          ))}
          {selected && selectedLeads.length === 0 && (
            <p className="text-center text-gray-500 text-sm py-8">No follow-ups on this day</p>
          )}
        </div>
      </div>
    </div>
  );
}
