// routes/experience.js
// ─────────────────────────────────────────────────────────────────────────────
// GET    /api/experience          — list all entries
// POST   /api/experience          — create an entry
// GET    /api/experience/:id      — get single entry
// PUT    /api/experience/:id      — update an entry
// DELETE /api/experience/:id      — delete an entry
// ─────────────────────────────────────────────────────────────────────────────

'use strict';

const express  = require('express');
const db       = require('../db/database');
const auth     = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

const COLS = 'id, company, role, period, location, description, tags, sort_order';

// GET /api/experience
router.get('/', (req, res, next) => {
  try {
    res.json(db.prepare(`SELECT ${COLS} FROM experience ORDER BY sort_order`).all());
  } catch (err) { next(err); }
});

// GET /api/experience/:id
router.get('/:id', (req, res, next) => {
  try {
    const row = db.prepare(`SELECT ${COLS} FROM experience WHERE id = ?`).get(req.params.id);
    if (!row) return res.status(404).json({ error: 'Experience entry not found' });
    res.json(row);
  } catch (err) { next(err); }
});

// POST /api/experience
router.post(
  '/',
  auth,
  validate({
    company:     { required: true, type: 'string', maxLength: 120 },
    role:        { required: true, type: 'string', maxLength: 120 },
    period:      { required: true, type: 'string', maxLength: 80  },
    location:    { type: 'string', maxLength: 120 },
    description: { type: 'string' },
    tags:        { type: 'string' },
  }),
  (req, res, next) => {
    try {
      const { company, role, period, location = '', description = '', tags = '' } = req.body;
      const maxOrder = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM experience').get().m;
      const { lastInsertRowid } = db.prepare(`
        INSERT INTO experience (company, role, period, location, description, tags, sort_order)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(company, role, period, location, description, tags, maxOrder + 1);

      res.status(201).json(
        db.prepare(`SELECT ${COLS} FROM experience WHERE id = ?`).get(lastInsertRowid)
      );
    } catch (err) { next(err); }
  }
);

// PUT /api/experience/:id
router.put(
  '/:id',
  auth,
  validate({
    company:     { required: true, type: 'string', maxLength: 120 },
    role:        { required: true, type: 'string', maxLength: 120 },
    period:      { required: true, type: 'string', maxLength: 80  },
    location:    { type: 'string', maxLength: 120 },
    description: { type: 'string' },
    tags:        { type: 'string' },
  }),
  (req, res, next) => {
    try {
      const { company, role, period, location = '', description = '', tags = '' } = req.body;
      const { changes } = db.prepare(`
        UPDATE experience
        SET company = ?, role = ?, period = ?, location = ?, description = ?, tags = ?
        WHERE id = ?
      `).run(company, role, period, location, description, tags, req.params.id);

      if (!changes) return res.status(404).json({ error: 'Experience entry not found' });
      res.json(db.prepare(`SELECT ${COLS} FROM experience WHERE id = ?`).get(req.params.id));
    } catch (err) { next(err); }
  }
);

// DELETE /api/experience/:id
router.delete('/:id', auth, (req, res, next) => {
  try {
    const { changes } = db.prepare('DELETE FROM experience WHERE id = ?').run(req.params.id);
    if (!changes) return res.status(404).json({ error: 'Experience entry not found' });
    res.json({ message: 'Experience deleted', id: Number(req.params.id) });
  } catch (err) { next(err); }
});

module.exports = router;
