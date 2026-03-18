// routes/resume.js
// ─────────────────────────────────────────────────────────────────────────────
// GET  /api/resume         — full resume document (all tables joined)
// GET  /api/basics         — basics row only
// PUT  /api/basics         — update the basics singleton
// ─────────────────────────────────────────────────────────────────────────────

'use strict';

const express  = require('express');
const db       = require('../db/database');
const auth     = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Assembles the full resume document from all tables. */
function getFullResume() {
  const basics = db.prepare('SELECT * FROM basics WHERE id = 1').get();
  const stats  = db.prepare('SELECT id, value, label FROM stats ORDER BY sort_order').all();

  const experience = db.prepare(
    'SELECT id, company, role, period, location, description, tags FROM experience ORDER BY sort_order'
  ).all();

  // Fetch skill categories with their items nested
  const categories = db.prepare(
    'SELECT id, category FROM skill_categories ORDER BY sort_order'
  ).all();
  const skills = categories.map(cat => ({
    ...cat,
    items: db.prepare(
      'SELECT id, name, level FROM skills WHERE category_id = ? ORDER BY sort_order'
    ).all(cat.id),
  }));

  const education = db.prepare(
    'SELECT id, degree, school, year, detail FROM education ORDER BY sort_order'
  ).all();

  const contactInfo  = db.prepare('SELECT * FROM contact_info WHERE id = 1').get();
  const contactItems = db.prepare(
    'SELECT id, label, value, href FROM contact_items ORDER BY sort_order'
  ).all();

  return {
    basics: { ...basics, stats },
    experience,
    skills,
    education,
    contact: {
      intro: contactInfo?.intro || '',
      items: contactItems,
    },
  };
}

// ─── Routes ───────────────────────────────────────────────────────────────────

/**
 * GET /api/resume
 * Returns the full resume as a single JSON object.
 * Used by the frontend to hydrate the page on load.
 */
router.get('/', (req, res, next) => {
  try {
    res.json(getFullResume());
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/basics
 * Returns only the basics row + stats array.
 */
router.get('/basics', (req, res, next) => {
  try {
    const basics = db.prepare('SELECT * FROM basics WHERE id = 1').get();
    const stats  = db.prepare('SELECT id, value, label FROM stats ORDER BY sort_order').all();
    res.json({ ...basics, stats });
  } catch (err) {
    next(err);
  }
});

/**
 * PUT /api/basics
 * Updates the singleton basics row.
 * Body: { name, tagline, about, status }
 */
router.put(
  '/basics',
  auth,
  validate({
    name:    { required: true, type: 'string', maxLength: 120 },
    tagline: { required: true, type: 'string', maxLength: 300 },
    about:   { required: true, type: 'string' },
    status:  { type: 'string', maxLength: 200 },
  }),
  (req, res, next) => {
    try {
      const { name, tagline, about, status = '' } = req.body;
      db.prepare(
        'UPDATE basics SET name = ?, tagline = ?, about = ?, status = ? WHERE id = 1'
      ).run(name, tagline, about, status);
      res.json({ message: 'Basics updated', data: { name, tagline, about, status } });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
