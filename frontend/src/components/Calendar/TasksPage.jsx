// src/components/Calendar/TasksPage.jsx
import { useEffect, useState } from 'react';
import { CheckSquare, Square, Trash2, Plus, Clock, AlertCircle } from 'lucide-react';
import { tasksAPI, leadsAPI } from '../../api/client';
import { format, isPast, isToday } from 'date-fns';

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: '', lead_id: '', due_date: '', priority: 'Medium' });
  const [adding, setAdding] = useState(false);

  const fetchAll = async () => {
    const [t, l] = await Promise.all([tasksAPI.list(), leadsAPI.list({ limit: 100 })]);
    setTasks(t.data);
    setLeads(l.data.leads);
    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, []);

  const toggle = async (task) => {
    await tasksAPI.complete(task.id, !task.completed);
    fetchAll();
  };

  const deleteTask = async (id) => {
    await tasksAPI.delete(id);
    fetchAll();
  };

  const addTask = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setAdding(true);
    await tasksAPI.create(form);
    setForm({ title: '', lead_id: '', due_date: '', priority: 'Medium' });
    setAdding(false);
    fetchAll();
  };

  const grouped = {
    overdue:   tasks.filter(t => !t.completed && t.due_date && isPast(new Date(t.due_date)) && !isToday(new Date(t.due_date))),
    today:     tasks.filter(t => !t.completed && t.due_date && isToday(new Date(t.due_date))),
    upcoming:  tasks.filter(t => !t.completed && (!t.due_date || !isPast(new Date(t.due_date)))),
    completed: tasks.filter(t => t.completed),
  };

  const TaskRow = ({ task }) => (
    <div className={`flex items-center gap-3 p-3 rounded-xl border transition-all group ${task.completed ? 'opacity-50 border-white/5 bg-obsidian-800/30' : 'border-white/5 bg-obsidian-800/50 hover:border-white/10'}`}>
      <button onClick={() => toggle(task)} className="text-gray-500 hover:text-amber-400 transition-colors flex-shrink-0">
        {task.completed ? <CheckSquare size={18} className="text-emerald-500" /> : <Square size={18} />}
      </button>
      <div className="flex-1 min-w-0">
        <p className={`text-sm ${task.completed ? 'line-through text-gray-500' : 'text-gray-200'}`}>{task.title}</p>
        <div className="flex items-center gap-2 mt-0.5">
          {task.lead_name && <span className="text-xs text-gray-500">{task.lead_name}</span>}
          {task.due_date && (
            <span className={`text-xs flex items-center gap-1 ${isPast(new Date(task.due_date)) && !task.completed ? 'text-red-400' : 'text-gray-500'}`}>
              <Clock size={10} /> {format(new Date(task.due_date), 'MMM d')}
            </span>
          )}
        </div>
      </div>
      <span className={`text-xs px-2 py-0.5 rounded-md border ${task.priority === 'High' ? 'priority-high' : task.priority === 'Low' ? 'priority-low' : 'priority-medium'}`}>{task.priority}</span>
      <button onClick={() => deleteTask(task.id)} className="opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-red-500/10 text-gray-600 hover:text-red-400 transition-all">
        <Trash2 size={14} />
      </button>
    </div>
  );

  const Section = ({ title, tasks, icon: Icon, color }) => tasks.length === 0 ? null : (
    <div>
      <div className={`flex items-center gap-2 mb-3 text-xs font-semibold uppercase tracking-wider ${color}`}>
        <Icon size={13} /> {title} ({tasks.length})
      </div>
      <div className="space-y-2">{tasks.map(t => <TaskRow key={t.id} task={t} />)}</div>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      {/* Add task form */}
      <form onSubmit={addTask} className="glass border border-white/5 rounded-2xl p-5">
        <h3 className="font-semibold text-gray-100 mb-4 flex items-center gap-2"><Plus size={16} className="text-amber-400" /> Add Task</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
          <input className="input sm:col-span-2" placeholder="Task title..." value={form.title} onChange={e => setForm(p=>({...p,title:e.target.value}))} />
          <select className="input" value={form.lead_id} onChange={e => setForm(p=>({...p,lead_id:e.target.value}))}>
            <option value="">No lead linked</option>
            {leads.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
          <input className="input" type="date" value={form.due_date} onChange={e => setForm(p=>({...p,due_date:e.target.value}))} />
          <select className="input" value={form.priority} onChange={e => setForm(p=>({...p,priority:e.target.value}))}>
            {['High','Medium','Low'].map(p => <option key={p}>{p}</option>)}
          </select>
          <button type="submit" disabled={adding} className="btn-primary text-sm">{adding ? 'Adding...' : 'Add Task'}</button>
        </div>
      </form>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="flex gap-1">{[0,1,2].map(i=><div key={i} className="w-2 h-2 rounded-full bg-amber-500 animate-bounce" style={{animationDelay:`${i*.15}s`}}/>)}</div>
        </div>
      ) : (
        <div className="space-y-6">
          <Section title="Overdue" tasks={grouped.overdue} icon={AlertCircle} color="text-red-400" />
          <Section title="Today" tasks={grouped.today} icon={Clock} color="text-amber-400" />
          <Section title="Upcoming" tasks={grouped.upcoming} icon={CheckSquare} color="text-blue-400" />
          <Section title="Completed" tasks={grouped.completed} icon={CheckSquare} color="text-gray-500" />
          {tasks.length === 0 && <p className="text-center text-gray-500 py-16 text-sm">No tasks yet. Add your first task above.</p>}
        </div>
      )}
    </div>
  );
}
