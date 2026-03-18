// routes/contact.js
// ─────────────────────────────────────────────────────────────────────────────
// GET  /api/contact               — contact intro + all items
// PUT  /api/contact/intro         — update intro text
// POST /api/contact/items         — add a contact item
// PUT  /api/contact/items/:id     — update a contact item
// DELETE /api/contact/items/:id   — delete a contact item
// ─────────────────────────────────────────────────────────────────────────────

'use strict';

const express  = require('express');
const db       = require('../db/database');
const auth     = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// GET /api/contact
router.get('/', (req, res, next) => {
  try {
    const info  = db.prepare('SELECT * FROM contact_info WHERE id = 1').get();
    const items = db.prepare(
      'SELECT id, label, value, href FROM contact_items ORDER BY sort_order'
    ).all();
    res.json({ intro: info?.intro || '', items });
  } catch (err) { next(err); }
});

// PUT /api/contact/intro
router.put(
  '/intro',
  auth,
  validate({ intro: { required: true, type: 'string' } }),
  (req, res, next) => {
    try {
      db.prepare('UPDATE contact_info SET intro = ? WHERE id = 1').run(req.body.intro);
      res.json({ intro: req.body.intro });
    } catch (err) { next(err); }
  }
);

// POST /api/contact/items
router.post(
  '/items',
  auth,
  validate({
    label: { required: true, type: 'string', maxLength: 60  },
    value: { required: true, type: 'string', maxLength: 200 },
    href:  { type: 'string', maxLength: 300 },
  }),
  (req, res, next) => {
    try {
      const { label, value, href = null } = req.body;
      const maxOrder = db.prepare(
        'SELECT COALESCE(MAX(sort_order), 0) AS m FROM contact_items'
      ).get().m;
      const { lastInsertRowid } = db.prepare(
        'INSERT INTO contact_items (label, value, href, sort_order) VALUES (?, ?, ?, ?)'
      ).run(label, value, href || null, maxOrder + 1);
      res.status(201).json({ id: lastInsertRowid, label, value, href: href || null });
    } catch (err) { next(err); }
  }
);

// PUT /api/contact/items/:id
router.put(
  '/items/:id',
  auth,
  validate({
    label: { required: true, type: 'string', maxLength: 60  },
    value: { required: true, type: 'string', maxLength: 200 },
    href:  { type: 'string', maxLength: 300 },
  }),
  (req, res, next) => {
    try {
      const { label, value, href = null } = req.body;
      const { changes } = db.prepare(
        'UPDATE contact_items SET label = ?, value = ?, href = ? WHERE id = ?'
      ).run(label, value, href || null, req.params.id);
      if (!changes) return res.status(404).json({ error: 'Contact item not found' });
      res.json({ id: Number(req.params.id), label, value, href: href || null });
    } catch (err) { next(err); }
  }
);

// DELETE /api/contact/items/:id
router.delete('/items/:id', auth, (req, res, next) => {
  try {
    const { changes } = db.prepare('DELETE FROM contact_items WHERE id = ?').run(req.params.id);
    if (!changes) return res.status(404).json({ error: 'Contact item not found' });
    res.json({ message: 'Contact item deleted', id: Number(req.params.id) });
  } catch (err) { next(err); }
});

module.exports = router;
