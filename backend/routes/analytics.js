// routes/analytics.js — Dashboard analytics and chart data
const express = require('express');
const router = express.Router();
const db = require('../models/db');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

// GET /api/analytics/dashboard — Main stats
router.get('/dashboard', (req, res) => {
  const userId = req.user.id;

  // Core counts
  const total = db.prepare('SELECT COUNT(*) as count FROM leads WHERE user_id = ?').get(userId).count;
  const converted = db.prepare("SELECT COUNT(*) as count FROM leads WHERE user_id = ? AND status = 'Converted'").get(userId).count;
  const qualified = db.prepare("SELECT COUNT(*) as count FROM leads WHERE user_id = ? AND status = 'Qualified'").get(userId).count;
  const newLeads = db.prepare("SELECT COUNT(*) as count FROM leads WHERE user_id = ? AND status = 'New'").get(userId).count;
  const contacted = db.prepare("SELECT COUNT(*) as count FROM leads WHERE user_id = ? AND status = 'Contacted'").get(userId).count;
  const lost = db.prepare("SELECT COUNT(*) as count FROM leads WHERE user_id = ? AND status = 'Lost'").get(userId).count;

  const totalValue = db.prepare("SELECT SUM(value) as total FROM leads WHERE user_id = ? AND status = 'Converted'").get(userId).total || 0;
  const pipelineValue = db.prepare("SELECT SUM(value) as total FROM leads WHERE user_id = ? AND status NOT IN ('Converted', 'Lost')").get(userId).total || 0;

  const conversionRate = total > 0 ? ((converted / total) * 100).toFixed(1) : 0;

  // Overdue follow-ups
  const overdueFollowUps = db.prepare("SELECT COUNT(*) as count FROM leads WHERE user_id = ? AND follow_up_at < CURRENT_TIMESTAMP AND status NOT IN ('Converted', 'Lost')").get(userId).count;

  // Status distribution for pie chart
  const statusDist = db.prepare("SELECT status, COUNT(*) as count FROM leads WHERE user_id = ? GROUP BY status").all(userId);

  // Priority distribution
  const priorityDist = db.prepare("SELECT priority, COUNT(*) as count FROM leads WHERE user_id = ? GROUP BY priority").all(userId);

  // Source distribution
  const sourceDist = db.prepare("SELECT source, COUNT(*) as count FROM leads WHERE user_id = ? GROUP BY source ORDER BY count DESC LIMIT 6").all(userId);

  // Last 7 days trend (new leads per day)
  const weekTrend = db.prepare(`
    SELECT DATE(created_at) as date, COUNT(*) as count
    FROM leads WHERE user_id = ?
    AND created_at >= DATE('now', '-6 days')
    GROUP BY DATE(created_at)
    ORDER BY date ASC
  `).all(userId);

  // Monthly trend (last 6 months)
  const monthlyTrend = db.prepare(`
    SELECT strftime('%Y-%m', created_at) as month,
           COUNT(*) as total,
           SUM(CASE WHEN status = 'Converted' THEN 1 ELSE 0 END) as converted
    FROM leads WHERE user_id = ?
    AND created_at >= DATE('now', '-6 months')
    GROUP BY month
    ORDER BY month ASC
  `).all(userId);

  // Pending tasks
  const pendingTasks = db.prepare("SELECT COUNT(*) as count FROM tasks WHERE user_id = ? AND completed = 0").get(userId).count;

  // Upcoming follow-ups (next 7 days)
  const upcomingFollowUps = db.prepare(`
    SELECT l.name, l.follow_up_at, l.status, l.priority
    FROM leads l
    WHERE l.user_id = ?
    AND l.follow_up_at BETWEEN CURRENT_TIMESTAMP AND DATE('now', '+7 days')
    ORDER BY l.follow_up_at ASC
    LIMIT 5
  `).all(userId);

  res.json({
    stats: { total, converted, qualified, newLeads, contacted, lost, conversionRate, totalValue, pipelineValue, overdueFollowUps, pendingTasks },
    charts: { statusDist, priorityDist, sourceDist, weekTrend, monthlyTrend },
    upcomingFollowUps,
  });
});

// GET /api/analytics/activities — Activity feed for dashboard
router.get('/activities', (req, res) => {
  const { limit = 15 } = req.query;
  const activities = db.prepare(`
    SELECT a.*, l.name as lead_name, l.status as lead_status
    FROM activities a
    LEFT JOIN leads l ON l.id = a.lead_id
    WHERE a.user_id = ?
    ORDER BY a.created_at DESC
    LIMIT ?
  `).all(req.user.id, parseInt(limit));
  res.json(activities);
});

module.exports = router;
