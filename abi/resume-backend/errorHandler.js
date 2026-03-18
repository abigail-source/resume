// middleware/errorHandler.js
// ─────────────────────────────────────────────────────────────────────────────
// Central error handler — must be registered LAST in server.js with four args.
// Catches anything passed to next(err).
// ─────────────────────────────────────────────────────────────────────────────

'use strict';

/**
 * @param {Error} err
 * @param {import('express').Request}  req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} _next
 */
function errorHandler(err, req, res, _next) {
  const status  = err.status  || 500;
  const message = err.message || 'Internal Server Error';

  // Log the full stack in development
  if (process.env.NODE_ENV !== 'production') {
    console.error('[ERROR]', err.stack || err);
  }

  res.status(status).json({
    error:   status >= 500 ? 'Internal Server Error' : message,
    message: status >= 500 ? 'Something went wrong. Please try again.' : message,
  });
}

module.exports = errorHandler;
