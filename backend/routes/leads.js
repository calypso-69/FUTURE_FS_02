// routes/leads.js — Full CRUD for leads with search, filter, pagination, CSV export
const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../models/db');
const { authenticate } = require('../middleware/auth');

// All routes require authentication
router.use(authenticate);

// ── GET /api/leads — List with search, filter, pagination ────────────────────
router.get('/', (req, res) => {
  const { search, status, priority, source, page = 1, limit = 10, sort = 'created_at', order = 'desc' } = req.query;
  const userId = req.user.id;
  const offset = (parseInt(page) - 1) * parseInt(limit);

  let conditions = ['l.user_id = ?'];
  let params = [userId];

  if (search) {
    conditions.push('(l.name LIKE ? OR l.email LIKE ? OR l.company LIKE ? OR l.phone LIKE ?)');
    const s = `%${search}%`;
    params.push(s, s, s, s);
  }
  if (status) { conditions.push('l.status = ?'); params.push(status); }
  if (priority) { conditions.push('l.priority = ?'); params.push(priority); }
  if (source) { conditions.push('l.source = ?'); params.push(source); }

  const where = conditions.join(' AND ');
  const allowedSort = ['created_at', 'updated_at', 'name', 'value', 'status'];
  const sortCol = allowedSort.includes(sort) ? sort : 'created_at';
  const sortDir = order === 'asc' ? 'ASC' : 'DESC';

  const leads = db.prepare(`
    SELECT l.*, 
           COUNT(n.id) as note_count,
           (SELECT COUNT(*) FROM tasks t WHERE t.lead_id = l.id AND t.completed = 0) as open_tasks
    FROM leads l
    LEFT JOIN notes n ON n.lead_id = l.id
    WHERE ${where}
    GROUP BY l.id
    ORDER BY l.${sortCol} ${sortDir}
    LIMIT ? OFFSET ?
  `).all(...params, parseInt(limit), offset);

  const total = db.prepare(`SELECT COUNT(*) as count FROM leads l WHERE ${where}`).get(...params).count;

  // Parse JSON fields
  const parsed = leads.map(l => ({ ...l, tags: JSON.parse(l.tags || '[]') }));

  res.json({ leads: parsed, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
});

// ── GET /api/leads/:id — Single lead with notes ──────────────────────────────
router.get('/:id', (req, res) => {
  const lead = db.prepare('SELECT * FROM leads WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });

  const notes = db.prepare('SELECT * FROM notes WHERE lead_id = ? ORDER BY created_at DESC').all(req.params.id);
  const tasks = db.prepare('SELECT * FROM tasks WHERE lead_id = ? ORDER BY due_date ASC').all(req.params.id);

  res.json({ ...lead, tags: JSON.parse(lead.tags || '[]'), notes, tasks });
});

// ── POST /api/leads — Create lead ────────────────────────────────────────────
router.post('/', (req, res) => {
  const { name, email, phone, company, status = 'New', priority = 'Medium', source = 'Manual', tags = [], value = 0, follow_up_at, notes: initialNote } = req.body;

  if (!name) return res.status(400).json({ error: 'Name is required' });

  const id = uuidv4();
  db.prepare(`
    INSERT INTO leads (id, name, email, phone, company, status, priority, source, tags, value, follow_up_at, user_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, name, email, phone, company, status, priority, source, JSON.stringify(tags), value, follow_up_at, req.user.id);

  // Log activity
  db.prepare('INSERT INTO activities (id, lead_id, user_id, action, description) VALUES (?, ?, ?, ?, ?)').run(
    uuidv4(), id, req.user.id, 'created_lead', `Lead "${name}" was created`
  );

  // Add initial note if provided
  if (initialNote) {
    db.prepare('INSERT INTO notes (id, lead_id, content, type, user_id) VALUES (?, ?, ?, ?, ?)').run(
      uuidv4(), id, initialNote, 'note', req.user.id
    );
  }

  const lead = db.prepare('SELECT * FROM leads WHERE id = ?').get(id);
  res.status(201).json({ ...lead, tags: JSON.parse(lead.tags) });
});

// ── PUT /api/leads/:id — Update lead ─────────────────────────────────────────
router.put('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM leads WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!existing) return res.status(404).json({ error: 'Lead not found' });

  const { name, email, phone, company, status, priority, source, tags, value, follow_up_at, assigned_to } = req.body;

  db.prepare(`
    UPDATE leads SET
      name = COALESCE(?, name),
      email = COALESCE(?, email),
      phone = COALESCE(?, phone),
      company = COALESCE(?, company),
      status = COALESCE(?, status),
      priority = COALESCE(?, priority),
      source = COALESCE(?, source),
      tags = COALESCE(?, tags),
      value = COALESCE(?, value),
      follow_up_at = COALESCE(?, follow_up_at),
      assigned_to = COALESCE(?, assigned_to),
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ? AND user_id = ?
  `).run(name, email, phone, company, status, priority, source, tags ? JSON.stringify(tags) : null, value, follow_up_at, assigned_to, req.params.id, req.user.id);

  // Log status change activity
  if (status && status !== existing.status) {
    db.prepare('INSERT INTO activities (id, lead_id, user_id, action, description, meta) VALUES (?, ?, ?, ?, ?, ?)').run(
      uuidv4(), req.params.id, req.user.id, 'updated_status',
      `Status changed from "${existing.status}" to "${status}" for ${existing.name}`,
      JSON.stringify({ from: existing.status, to: status })
    );
  }

  const updated = db.prepare('SELECT * FROM leads WHERE id = ?').get(req.params.id);
  res.json({ ...updated, tags: JSON.parse(updated.tags || '[]') });
});

// ── DELETE /api/leads/:id ─────────────────────────────────────────────────────
router.delete('/:id', (req, res) => {
  const lead = db.prepare('SELECT * FROM leads WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });

  db.prepare('DELETE FROM leads WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);

  db.prepare('INSERT INTO activities (id, lead_id, user_id, action, description) VALUES (?, ?, ?, ?, ?)').run(
    uuidv4(), null, req.user.id, 'deleted_lead', `Lead "${lead.name}" was deleted`
  );

  res.json({ message: 'Lead deleted successfully' });
});

// ── GET /api/leads/export/csv — Export as CSV ────────────────────────────────
router.get('/export/csv', (req, res) => {
  const leads = db.prepare('SELECT * FROM leads WHERE user_id = ? ORDER BY created_at DESC').all(req.user.id);

  const headers = ['Name', 'Email', 'Phone', 'Company', 'Status', 'Priority', 'Source', 'Value', 'Tags', 'Follow Up', 'Created'];
  const rows = leads.map(l => [
    l.name, l.email, l.phone, l.company, l.status, l.priority, l.source, l.value,
    JSON.parse(l.tags || '[]').join(';'), l.follow_up_at, l.created_at
  ]);

  const csv = [headers, ...rows].map(r => r.map(v => `"${v ?? ''}"`).join(',')).join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="leads_export.csv"');
  res.send(csv);
});

module.exports = router;
