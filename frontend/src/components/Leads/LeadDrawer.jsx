// src/components/Leads/LeadDrawer.jsx
import { useState, useEffect } from 'react';
import { X, Mail, Phone, Building2, Calendar, Edit2, Trash2, MessageSquare, PhoneCall, Video, Send } from 'lucide-react';
import { leadsAPI, notesAPI } from '../../api/client';
import { StatusBadge, PriorityBadge, SourceBadge } from './LeadBadge';
import { format } from 'date-fns';

const NOTE_TYPES = [
  { key: 'note', label: 'Note', icon: MessageSquare },
  { key: 'call', label: 'Call', icon: PhoneCall },
  { key: 'meeting', label: 'Meeting', icon: Video },
  { key: 'email', label: 'Email', icon: Send },
];

export default function LeadDrawer({ leadId, onClose, onEdit, onDelete, onRefresh }) {
  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [noteText, setNoteText] = useState('');
  const [noteType, setNoteType] = useState('note');
  const [addingNote, setAddingNote] = useState(false);

  const fetchLead = async () => {
    setLoading(true);
    try {
      const { data } = await leadsAPI.get(leadId);
      setLead(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLead(); }, [leadId]);

  const submitNote = async () => {
    if (!noteText.trim()) return;
    setAddingNote(true);
    try {
      await notesAPI.create({ lead_id: leadId, content: noteText, type: noteType });
      setNoteText('');
      fetchLead();
      onRefresh?.();
    } finally {
      setAddingNote(false);
    }
  };

  const deleteNote = async (noteId) => {
    await notesAPI.delete(noteId);
    fetchLead();
  };

  const noteTypeIcon = (type) => {
    const map = { note: MessageSquare, call: PhoneCall, meeting: Video, email: Send };
    const Icon = map[type] || MessageSquare;
    const colors = { note: 'text-blue-400', call: 'text-green-400', meeting: 'text-purple-400', email: 'text-orange-400' };
    return <Icon size={13} className={colors[type] || 'text-gray-400'} />;
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 flex">
      <div className="absolute inset-0 -left-[100vw] bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full sm:w-[480px] bg-obsidian-850 border-l border-white/10 shadow-card flex flex-col animate-slide-in overflow-hidden">
        {loading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="flex gap-1">{[0,1,2].map(i=><div key={i} className="w-2 h-2 rounded-full bg-amber-500 animate-bounce" style={{animationDelay:`${i*.15}s`}}/>)}</div>
          </div>
        ) : !lead ? null : (
          <>
            {/* Header */}
            <div className="p-5 border-b border-white/5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-amber-700 flex items-center justify-center text-obsidian-900 font-bold text-lg flex-shrink-0">
                    {lead.name[0]}
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-white text-lg">{lead.name}</h2>
                    {lead.company && <p className="text-sm text-gray-400">{lead.company}</p>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => onEdit(lead)} className="p-2 rounded-xl hover:bg-white/5 text-gray-400 hover:text-amber-400 transition-colors"><Edit2 size={16} /></button>
                  <button onClick={() => onDelete(lead)} className="p-2 rounded-xl hover:bg-red-500/10 text-gray-400 hover:text-red-400 transition-colors"><Trash2 size={16} /></button>
                  <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/5 text-gray-400 hover:text-white transition-colors"><X size={18} /></button>
                </div>
              </div>

              {/* Badges */}
              <div className="flex flex-wrap gap-2 mt-3">
                <StatusBadge status={lead.status} />
                <PriorityBadge priority={lead.priority} />
                <SourceBadge source={lead.source} />
              </div>
            </div>

            {/* Scrollable body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* Contact info */}
              <div className="glass border border-white/5 rounded-xl p-4 space-y-3">
                {lead.email && (
                  <a href={`mailto:${lead.email}`} className="flex items-center gap-3 text-sm text-gray-300 hover:text-amber-400 transition-colors">
                    <Mail size={15} className="text-gray-500" /> {lead.email}
                  </a>
                )}
                {lead.phone && (
                  <a href={`tel:${lead.phone}`} className="flex items-center gap-3 text-sm text-gray-300 hover:text-amber-400 transition-colors">
                    <Phone size={15} className="text-gray-500" /> {lead.phone}
                  </a>
                )}
                {lead.follow_up_at && (
                  <div className="flex items-center gap-3 text-sm text-gray-400">
                    <Calendar size={15} className="text-gray-500" /> Follow-up: {format(new Date(lead.follow_up_at), 'MMM d, yyyy')}
                  </div>
                )}
                {lead.value > 0 && (
                  <div className="flex items-center gap-3 text-sm">
                    <span className="text-gray-500">₹</span>
                    <span className="text-emerald-400 font-medium">₹{lead.value.toLocaleString('en-IN')}</span>
                  </div>
                )}
              </div>

              {/* Tags */}
              {lead.tags?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {lead.tags.map(tag => (
                    <span key={tag} className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-xs text-gray-300">#{tag}</span>
                  ))}
                </div>
              )}

              {/* Notes section */}
              <div>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Communication Log</h3>

                {/* Add note */}
                <div className="glass border border-white/5 rounded-xl p-3 mb-4">
                  <div className="flex gap-2 mb-2">
                    {NOTE_TYPES.map(({ key, label, icon: Icon }) => (
                      <button
                        key={key}
                        onClick={() => setNoteType(key)}
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${noteType === key ? 'bg-amber-500/15 text-amber-400 border border-amber-500/20' : 'text-gray-500 hover:text-gray-300'}`}
                      >
                        <Icon size={12} /> {label}
                      </button>
                    ))}
                  </div>
                  <textarea
                    value={noteText}
                    onChange={e => setNoteText(e.target.value)}
                    placeholder="Add a note, log a call, or record a meeting..."
                    rows={3}
                    className="input resize-none text-sm mb-2"
                    onKeyDown={e => e.key === 'Enter' && e.ctrlKey && submitNote()}
                  />
                  <div className="flex justify-end">
                    <button onClick={submitNote} disabled={addingNote || !noteText.trim()} className="btn-primary text-xs py-2 px-4">
                      {addingNote ? 'Saving...' : 'Add Note'}
                    </button>
                  </div>
                </div>

                {/* Notes list */}
                <div className="space-y-3">
                  {lead.notes?.map(note => (
                    <div key={note.id} className="group glass border border-white/5 rounded-xl p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          {noteTypeIcon(note.type)}
                          <span className="text-xs text-gray-500 capitalize">{note.type}</span>
                          <span className="text-xs text-gray-600">·</span>
                          <span className="text-xs text-gray-600">{format(new Date(note.created_at), 'MMM d, h:mm a')}</span>
                        </div>
                        <button onClick={() => deleteNote(note.id)} className="opacity-0 group-hover:opacity-100 text-gray-600 hover:text-red-400 transition-all">
                          <X size={13} />
                        </button>
                      </div>
                      <p className="text-sm text-gray-300 mt-2 leading-relaxed">{note.content}</p>
                    </div>
                  ))}
                  {!lead.notes?.length && (
                    <div className="text-center py-8 text-gray-600 text-sm">No notes yet — add your first one above</div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
