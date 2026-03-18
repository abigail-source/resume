// routes/messages.js
// ─────────────────────────────────────────────────────────────────────────────
// POST /api/messages            — submit a contact message (public)
// GET  /api/messages            — list all messages (admin only)
// PUT  /api/messages/:id/read   — mark message as read (admin only)
// DELETE /api/messages/:id      — delete a message (admin only)
// ─────────────────────────────────────────────────────────────────────────────

'use strict';

const express  = require('express');
const db       = require('../db/database');
const auth     = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

/**
 * POST /api/messages
 * Public endpoint — anyone can submit a contact form message.
 * Rate limiting should be applied at the reverse-proxy level in production.
 */
router.post(
  '/',
  validate({
    name:    { required: true, type: 'string', maxLength: 120 },
    email:   { required: true, type: 'string', maxLength: 200 },
    message: { required: true, type: 'string', maxLength: 5000 },
  }),
  (req, res, next) => {
    try {
      const { name, email, message } = req.body;

      // Basic email format check
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(422).json({
          error: 'Validation failed',
          errors: [{ field: 'email', message: 'Invalid email address' }],
        });
      }

      const { lastInsertRowid } = db.prepare(`
        INSERT INTO messages (name, email, message)
        VALUES (?, ?, ?)
      `).run(name.trim(), email.trim().toLowerCase(), message.trim());

      const saved = db.prepare('SELECT * FROM messages WHERE id = ?').get(lastInsertRowid);
      res.status(201).json({
        message: 'Message received. Thank you!',
        data: { id: saved.id, created_at: saved.created_at },
      });
    } catch (err) { next(err); }
  }
);

/**
 * GET /api/messages
 * Admin-only — returns all messages, newest first.
 * Supports ?unread=true to filter unread messages.
 */
router.get('/', auth, (req, res, next) => {
  try {
    const filterUnread = req.query.unread === 'true';
    const sql = filterUnread
      ? 'SELECT * FROM messages WHERE read = 0 ORDER BY created_at DESC'
      : 'SELECT * FROM messages ORDER BY created_at DESC';
    res.json(db.prepare(sql).all());
  } catch (err) { next(err); }
});

/**
 * PUT /api/messages/:id/read
 * Marks a message as read.
 */
router.put('/:id/read', auth, (req, res, next) => {
  try {
    const { changes } = db.prepare(
      'UPDATE messages SET read = 1 WHERE id = ?'
    ).run(req.params.id);
    if (!changes) return res.status(404).json({ error: 'Message not found' });
    res.json({ id: Number(req.params.id), read: true });
  } catch (err) { next(err); }
});

/**
 * DELETE /api/messages/:id
 * Permanently deletes a message.
 */
router.delete('/:id', auth, (req, res, next) => {
  try {
    const { changes } = db.prepare('DELETE FROM messages WHERE id = ?').run(req.params.id);
    if (!changes) return res.status(404).json({ error: 'Message not found' });
    res.json({ message: 'Message deleted', id: Number(req.params.id) });
  } catch (err) { next(err); }
});

module.exports = router;
