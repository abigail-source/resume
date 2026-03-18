// routes/stats.js
// ─────────────────────────────────────────────────────────────────────────────
// GET    /api/stats          — list all stats
// POST   /api/stats          — create a stat
// PUT    /api/stats/:id      — update a stat
// DELETE /api/stats/:id      — delete a stat
// PUT    /api/stats/reorder  — update sort_order for all stats
// ─────────────────────────────────────────────────────────────────────────────

'use strict';

const express  = require('express');
const db       = require('../db/database');
const auth     = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// GET /api/stats
router.get('/', (req, res, next) => {
  try {
    const rows = db.prepare('SELECT * FROM stats ORDER BY sort_order').all();
    res.json(rows);
  } catch (err) { next(err); }
});

// POST /api/stats
router.post(
  '/',
  auth,
  validate({
    value: { required: true, type: 'string', maxLength: 20 },
    label: { required: true, type: 'string', maxLength: 80 },
  }),
  (req, res, next) => {
    try {
      const { value, label } = req.body;
      const maxOrder = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM stats').get().m;
      const { lastInsertRowid } = db.prepare(
        'INSERT INTO stats (value, label, sort_order) VALUES (?, ?, ?)'
      ).run(value, label, maxOrder + 1);
      res.status(201).json({ id: lastInsertRowid, value, label, sort_order: maxOrder + 1 });
    } catch (err) { next(err); }
  }
);

// PUT /api/stats/:id
router.put(
  '/:id',
  auth,
  validate({
    value: { required: true, type: 'string', maxLength: 20 },
    label: { required: true, type: 'string', maxLength: 80 },
  }),
  (req, res, next) => {
    try {
      const { value, label } = req.body;
      const { changes } = db.prepare(
        'UPDATE stats SET value = ?, label = ? WHERE id = ?'
      ).run(value, label, req.params.id);
      if (!changes) return res.status(404).json({ error: 'Stat not found' });
      res.json({ id: Number(req.params.id), value, label });
    } catch (err) { next(err); }
  }
);

// DELETE /api/stats/:id
router.delete('/:id', auth, (req, res, next) => {
  try {
    const { changes } = db.prepare('DELETE FROM stats WHERE id = ?').run(req.params.id);
    if (!changes) return res.status(404).json({ error: 'Stat not found' });
    res.json({ message: 'Stat deleted', id: Number(req.params.id) });
  } catch (err) { next(err); }
});

// PUT /api/stats/reorder  — body: { order: [id, id, ...] }
router.put('/reorder', auth, (req, res, next) => {
  try {
    const { order } = req.body;
    if (!Array.isArray(order)) return res.status(422).json({ error: 'order must be an array of IDs' });
    const update = db.prepare('UPDATE stats SET sort_order = ? WHERE id = ?');
    db.transaction(() => order.forEach((id, i) => update.run(i + 1, id)))();
    res.json({ message: 'Reordered' });
  } catch (err) { next(err); }
});

module.exports = router;
