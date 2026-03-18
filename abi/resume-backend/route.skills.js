// routes/skills.js
// ─────────────────────────────────────────────────────────────────────────────
// GET    /api/skills                        — all categories with nested items
// POST   /api/skills/categories             — create a category
// PUT    /api/skills/categories/:id         — update a category name
// DELETE /api/skills/categories/:id         — delete category + its skills
// POST   /api/skills/categories/:id/items   — add a skill to a category
// PUT    /api/skills/items/:id              — update a skill
// DELETE /api/skills/items/:id             — delete a skill
// ─────────────────────────────────────────────────────────────────────────────

'use strict';

const express  = require('express');
const db       = require('../db/database');
const auth     = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

/** Returns all categories with their nested skill items. */
function getAllSkills() {
  const cats = db.prepare('SELECT * FROM skill_categories ORDER BY sort_order').all();
  return cats.map(cat => ({
    ...cat,
    items: db.prepare(
      'SELECT id, name, level FROM skills WHERE category_id = ? ORDER BY sort_order'
    ).all(cat.id),
  }));
}

// GET /api/skills
router.get('/', (req, res, next) => {
  try { res.json(getAllSkills()); }
  catch (err) { next(err); }
});

// ─── Categories ───────────────────────────────────────────────────────────────

// POST /api/skills/categories
router.post(
  '/categories',
  auth,
  validate({ category: { required: true, type: 'string', maxLength: 80 } }),
  (req, res, next) => {
    try {
      const { category } = req.body;
      const maxOrder = db.prepare(
        'SELECT COALESCE(MAX(sort_order), 0) AS m FROM skill_categories'
      ).get().m;
      const { lastInsertRowid } = db.prepare(
        'INSERT INTO skill_categories (category, sort_order) VALUES (?, ?)'
      ).run(category, maxOrder + 1);
      res.status(201).json({ id: lastInsertRowid, category, items: [] });
    } catch (err) { next(err); }
  }
);

// PUT /api/skills/categories/:id
router.put(
  '/categories/:id',
  auth,
  validate({ category: { required: true, type: 'string', maxLength: 80 } }),
  (req, res, next) => {
    try {
      const { changes } = db.prepare(
        'UPDATE skill_categories SET category = ? WHERE id = ?'
      ).run(req.body.category, req.params.id);
      if (!changes) return res.status(404).json({ error: 'Category not found' });
      res.json({ id: Number(req.params.id), category: req.body.category });
    } catch (err) { next(err); }
  }
);

// DELETE /api/skills/categories/:id  (cascade deletes child skills via FK)
router.delete('/categories/:id', auth, (req, res, next) => {
  try {
    const { changes } = db.prepare(
      'DELETE FROM skill_categories WHERE id = ?'
    ).run(req.params.id);
    if (!changes) return res.status(404).json({ error: 'Category not found' });
    res.json({ message: 'Category and its skills deleted', id: Number(req.params.id) });
  } catch (err) { next(err); }
});

// ─── Skill Items ──────────────────────────────────────────────────────────────

// POST /api/skills/categories/:id/items
router.post(
  '/categories/:id/items',
  auth,
  validate({
    name:  { required: true, type: 'string', maxLength: 100 },
    level: { required: true, type: 'number', min: 0, max: 1 },
  }),
  (req, res, next) => {
    try {
      const catId = req.params.id;
      const cat   = db.prepare('SELECT id FROM skill_categories WHERE id = ?').get(catId);
      if (!cat) return res.status(404).json({ error: 'Category not found' });

      const { name, level } = req.body;
      const maxOrder = db.prepare(
        'SELECT COALESCE(MAX(sort_order), 0) AS m FROM skills WHERE category_id = ?'
      ).get(catId).m;

      const { lastInsertRowid } = db.prepare(
        'INSERT INTO skills (category_id, name, level, sort_order) VALUES (?, ?, ?, ?)'
      ).run(catId, name, parseFloat(level), maxOrder + 1);

      res.status(201).json({ id: lastInsertRowid, category_id: Number(catId), name, level: parseFloat(level) });
    } catch (err) { next(err); }
  }
);

// PUT /api/skills/items/:id
router.put(
  '/items/:id',
  auth,
  validate({
    name:  { required: true, type: 'string', maxLength: 100 },
    level: { required: true, type: 'number', min: 0, max: 1  },
  }),
  (req, res, next) => {
    try {
      const { name, level } = req.body;
      const { changes } = db.prepare(
        'UPDATE skills SET name = ?, level = ? WHERE id = ?'
      ).run(name, parseFloat(level), req.params.id);
      if (!changes) return res.status(404).json({ error: 'Skill not found' });
      res.json({ id: Number(req.params.id), name, level: parseFloat(level) });
    } catch (err) { next(err); }
  }
);

// DELETE /api/skills/items/:id
router.delete('/items/:id', auth, (req, res, next) => {
  try {
    const { changes } = db.prepare('DELETE FROM skills WHERE id = ?').run(req.params.id);
    if (!changes) return res.status(404).json({ error: 'Skill not found' });
    res.json({ message: 'Skill deleted', id: Number(req.params.id) });
  } catch (err) { next(err); }
});

module.exports = router;
