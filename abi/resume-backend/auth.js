// middleware/auth.js
// ─────────────────────────────────────────────────────────────────────────────
// Simple bearer-token auth guard for write operations.
// The token is set via ADMIN_TOKEN in .env
//
// Usage in routes:
//   const auth = require('../middleware/auth');
//   router.post('/', auth, handler);
//
// If ADMIN_TOKEN is not set, auth is skipped (dev/local mode).
// ─────────────────────────────────────────────────────────────────────────────

'use strict';

require('dotenv').config();

const ADMIN_TOKEN = process.env.ADMIN_TOKEN;

/**
 * @param {import('express').Request}  req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
function auth(req, res, next) {
  // Skip if no token configured (local / dev mode)
  if (!ADMIN_TOKEN) return next();

  const header = req.headers['authorization'] || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || token !== ADMIN_TOKEN) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Provide a valid Bearer token in the Authorization header.',
    });
  }

  next();
}

module.exports = auth;
