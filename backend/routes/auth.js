// routes/auth.js — Login, Register, Profile
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const db = require('../models/db');
const { authenticate, JWT_SECRET } = require('../middleware/auth');

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password)
    return res.status(400).json({ error: 'All fields required' });

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) return res.status(409).json({ error: 'Email already registered' });

  const hashed = await bcrypt.hash(password, 10);
  const id = uuidv4();

  db.prepare('INSERT INTO users (id, name, email, password) VALUES (?, ?, ?, ?)').run(id, name, email, hashed);

  // Seed some demo data for new users
  seedDemoData(id);

  const token = jwt.sign({ id, name, email }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id, name, email, role: 'admin' } });
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

  const token = jwt.sign({ id: user.id, name: user.name, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

// GET /api/auth/me
router.get('/me', authenticate, (req, res) => {
  const user = db.prepare('SELECT id, name, email, role, created_at FROM users WHERE id = ?').get(req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

// ── Demo Data Seeder ─────────────────────────────────────────────────────────
function seedDemoData(userId) {
  const leads = [
    { name: 'Priya Sharma', email: 'priya@techcorp.com', phone: '+91 98765 43210', company: 'TechCorp India', status: 'Converted', priority: 'High', source: 'Referral', value: 85000, tags: '["enterprise","tech"]' },
    { name: 'Rahul Mehta', email: 'rahul@startupx.io', phone: '+91 87654 32109', company: 'StartupX', status: 'Qualified', priority: 'High', source: 'Website', value: 45000, tags: '["startup","saas"]' },
    { name: 'Ananya Krishnan', email: 'ananya@designhub.com', phone: '+91 76543 21098', company: 'DesignHub', status: 'Contacted', priority: 'Medium', source: 'Instagram', value: 25000, tags: '["design","smb"]' },
    { name: 'Vikram Singh', email: 'vikram@logistics.in', phone: '+91 65432 10987', company: 'FastLog India', status: 'New', priority: 'Medium', source: 'Cold Call', value: 60000, tags: '["logistics"]' },
    { name: 'Deepa Nair', email: 'deepa@finance.com', phone: '+91 54321 09876', company: 'FinServ Ltd', status: 'Converted', priority: 'High', source: 'Facebook', value: 120000, tags: '["finance","enterprise"]' },
    { name: 'Arjun Patel', email: 'arjun@retail.com', phone: '+91 43210 98765', company: 'RetailMax', status: 'Lost', priority: 'Low', source: 'Walk-in', value: 15000, tags: '["retail"]' },
    { name: 'Sneha Gupta', email: 'sneha@edtech.io', phone: '+91 32109 87654', company: 'EduTech Labs', status: 'New', priority: 'High', source: 'Website', value: 35000, tags: '["edtech","startup"]' },
    { name: 'Karan Joshi', email: 'karan@healthcare.com', phone: '+91 21098 76543', company: 'HealthFirst', status: 'Contacted', priority: 'Medium', source: 'Referral', value: 90000, tags: '["health","enterprise"]' },
  ];

  const insert = db.prepare(`INSERT INTO leads (id, name, email, phone, company, status, priority, source, value, tags, user_id, follow_up_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);

  const leadIds = leads.map(lead => {
    const id = uuidv4();
    const followUp = new Date(Date.now() + Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString();
    insert.run(id, lead.name, lead.email, lead.phone, lead.company, lead.status, lead.priority, lead.source, lead.value, lead.tags, userId, followUp);
    return { id, ...lead };
  });

  // Seed activities
  const actInsert = db.prepare('INSERT INTO activities (id, lead_id, user_id, action, description) VALUES (?, ?, ?, ?, ?)');
  leadIds.forEach(lead => {
    actInsert.run(uuidv4(), lead.id, userId, 'created_lead', `Lead "${lead.name}" was added to the system`);
  });

  // Seed tasks
  const taskInsert = db.prepare('INSERT INTO tasks (id, lead_id, user_id, title, due_date, priority) VALUES (?, ?, ?, ?, ?, ?)');
  const tasks = ['Follow up call', 'Send proposal', 'Product demo', 'Contract review', 'Onboarding call'];
  leadIds.slice(0, 5).forEach((lead, i) => {
    const due = new Date(Date.now() + (i + 1) * 24 * 60 * 60 * 1000).toISOString();
    taskInsert.run(uuidv4(), lead.id, userId, `${tasks[i]} — ${lead.name}`, due, lead.priority);
  });
}

module.exports = router;
