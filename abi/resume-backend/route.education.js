// routes/education.js
// ─────────────────────────────────────────────────────────────────────────────
// GET    /api/education        — list all entries
// POST   /api/education        — create entry
// GET    /api/education/:id    — get single entry
// PUT    /api/education/:id    — update entry
// DELETE /api/education/:id    — delete entry
// ─────────────────────────────────────────────────────────────────────────────

'use strict';

const express  = require('express');
const db       = require('../db/database');
const auth     = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

const COLS = 'id, degree, school, year, detail, sort_order';

// GET /api/education
router.get('/', (req, res, next) => {
  try {
    res.json(db.prepare(`SELECT ${COLS} FROM education ORDER BY sort_order`).all());
  } catch (err) { next(err); }
});

// GET /api/education/:id
router.get('/:id', (req, res, next) => {
  try {
    const row = db.prepare(`SELECT ${COLS} FROM education WHERE id = ?`).get(req.params.id);
    if (!row) return res.status(404).json({ error: 'Education entry not found' });
    res.json(row);
  } catch (err) { next(err); }
});

// POST /api/education
router.post(
  '/',
  auth,
  validate({
    degree: { required: true, type: 'string', maxLength: 200 },
    school: { required: true, type: 'string', maxLength: 200 },
    year:   { required: true, type: 'string', maxLength: 10  },
    detail: { type: 'string' },
  }),
  (req, res, next) => {
    try {
      const { degree, school, year, detail = '' } = req.body;
      const maxOrder = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM education').get().m;
      const { lastInsertRowid } = db.prepare(`
        INSERT INTO education (degree, school, year, detail, sort_order)
        VALUES (?, ?, ?, ?, ?)
      `).run(degree, school, year, detail, maxOrder + 1);
      res.status(201).json(
        db.prepare(`SELECT ${COLS} FROM education WHERE id = ?`).get(lastInsertRowid)
      );
    } catch (err) { next(err); }
  }
);

// PUT /api/education/:id
router.put(
  '/:id',
  auth,
  validate({
    degree: { required: true, type: 'string', maxLength: 200 },
    school: { required: true, type: 'string', maxLength: 200 },
    year:   { required: true, type: 'string', maxLength: 10  },
    detail: { type: 'string' },
  }),
  (req, res, next) => {
    try {
      const { degree, school, year, detail = '' } = req.body;
      const { changes } = db.prepare(`
        UPDATE education SET degree = ?, school = ?, year = ?, detail = ? WHERE id = ?
      `).run(degree, school, year, detail, req.params.id);
      if (!changes) return res.status(404).json({ error: 'Education entry not found' });
      res.json(db.prepare(`SELECT ${COLS} FROM education WHERE id = ?`).get(req.params.id));
    } catch (err) { next(err); }
  }
);

// DELETE /api/education/:id
router.delete('/:id', auth, (req, res, next) => {
  try {
    const { changes } = db.prepare('DELETE FROM education WHERE id = ?').run(req.params.id);
    if (!changes) return res.status(404).json({ error: 'Education entry not found' });
    res.json({ message: 'Education entry deleted', id: Number(req.params.id) });
  } catch (err) { next(err); }
});

module.exports = router;
