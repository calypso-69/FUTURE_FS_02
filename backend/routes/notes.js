// routes/notes.js — Notes, Activities, Tasks
const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../models/db');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

// ── NOTES ─────────────────────────────────────────────────────────────────────

// POST /api/notes — Add note to a lead
router.post('/', (req, res) => {
  const { lead_id, content, type = 'note' } = req.body;
  if (!lead_id || !content) return res.status(400).json({ error: 'lead_id and content required' });

  // Verify lead belongs to user
  const lead = db.prepare('SELECT id, name FROM leads WHERE id = ? AND user_id = ?').get(lead_id, req.user.id);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });

  const id = uuidv4();
  db.prepare('INSERT INTO notes (id, lead_id, content, type, user_id) VALUES (?, ?, ?, ?, ?)').run(id, lead_id, content, type, req.user.id);

  // Log activity
  const typeLabels = { note: 'note', call: 'call log', email: 'email', meeting: 'meeting note' };
  db.prepare('INSERT INTO activities (id, lead_id, user_id, action, description) VALUES (?, ?, ?, ?, ?)').run(
    uuidv4(), lead_id, req.user.id, 'added_note',
    `Added ${typeLabels[type] || 'note'} for "${lead.name}"`
  );

  // Update lead updated_at
  db.prepare('UPDATE leads SET updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(lead_id);

  const note = db.prepare('SELECT * FROM notes WHERE id = ?').get(id);
  res.status(201).json(note);
});

// DELETE /api/notes/:id
router.delete('/:id', (req, res) => {
  const note = db.prepare('SELECT * FROM notes WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!note) return res.status(404).json({ error: 'Note not found' });

  db.prepare('DELETE FROM notes WHERE id = ?').run(req.params.id);
  res.json({ message: 'Note deleted' });
});

// ── ACTIVITIES ────────────────────────────────────────────────────────────────

// GET /api/activities — Recent activity feed
router.get('/activities', (req, res) => {
  const { limit = 20 } = req.query;
  const activities = db.prepare(`
    SELECT a.*, l.name as lead_name
    FROM activities a
    LEFT JOIN leads l ON l.id = a.lead_id
    WHERE a.user_id = ?
    ORDER BY a.created_at DESC
    LIMIT ?
  `).all(req.user.id, parseInt(limit));
  res.json(activities);
});

// ── TASKS ─────────────────────────────────────────────────────────────────────

// GET /api/tasks
router.get('/tasks', (req, res) => {
  const tasks = db.prepare(`
    SELECT t.*, l.name as lead_name
    FROM tasks t
    LEFT JOIN leads l ON l.id = t.lead_id
    WHERE t.user_id = ?
    ORDER BY t.due_date ASC
  `).all(req.user.id);
  res.json(tasks);
});

// POST /api/tasks
router.post('/tasks', (req, res) => {
  const { lead_id, title, due_date, priority = 'Medium' } = req.body;
  if (!title) return res.status(400).json({ error: 'Title required' });

  const id = uuidv4();
  db.prepare('INSERT INTO tasks (id, lead_id, user_id, title, due_date, priority) VALUES (?, ?, ?, ?, ?, ?)').run(id, lead_id, req.user.id, title, due_date, priority);

  const task = db.prepare('SELECT t.*, l.name as lead_name FROM tasks t LEFT JOIN leads l ON l.id = t.lead_id WHERE t.id = ?').get(id);
  res.status(201).json(task);
});

// PATCH /api/tasks/:id/complete
router.patch('/tasks/:id/complete', (req, res) => {
  const { completed } = req.body;
  db.prepare('UPDATE tasks SET completed = ? WHERE id = ? AND user_id = ?').run(completed ? 1 : 0, req.params.id, req.user.id);
  res.json({ message: 'Task updated' });
});

// DELETE /api/tasks/:id
router.delete('/tasks/:id', (req, res) => {
  db.prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  res.json({ message: 'Task deleted' });
});

module.exports = router;
