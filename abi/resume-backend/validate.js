// middleware/validate.js
// ─────────────────────────────────────────────────────────────────────────────
// Lightweight request body validation helpers.
// Returns a 422 response with field-level errors if validation fails.
// ─────────────────────────────────────────────────────────────────────────────

'use strict';

/**
 * Builds a validation middleware from a schema map.
 *
 * Schema shape:
 *   { fieldName: { required?: bool, type?: 'string'|'number', min?: num, max?: num } }
 *
 * Example:
 *   validate({ name: { required: true, type: 'string' }, level: { type: 'number', min: 0, max: 1 } })
 *
 * @param {Object} schema
 * @returns {import('express').RequestHandler}
 */
function validate(schema) {
  return (req, res, next) => {
    const errors = [];

    for (const [field, rules] of Object.entries(schema)) {
      const val = req.body[field];

      if (rules.required && (val === undefined || val === null || val === '')) {
        errors.push({ field, message: `${field} is required` });
        continue;
      }

      if (val !== undefined && val !== null && val !== '') {
        if (rules.type === 'number') {
          const num = parseFloat(val);
          if (isNaN(num)) {
            errors.push({ field, message: `${field} must be a number` });
          } else {
            if (rules.min !== undefined && num < rules.min)
              errors.push({ field, message: `${field} must be >= ${rules.min}` });
            if (rules.max !== undefined && num > rules.max)
              errors.push({ field, message: `${field} must be <= ${rules.max}` });
          }
        }

        if (rules.type === 'string' && typeof val !== 'string') {
          errors.push({ field, message: `${field} must be a string` });
        }

        if (rules.maxLength && typeof val === 'string' && val.length > rules.maxLength) {
          errors.push({ field, message: `${field} must be at most ${rules.maxLength} characters` });
        }
      }
    }

    if (errors.length) {
      return res.status(422).json({ error: 'Validation failed', errors });
    }

    next();
  };
}

module.exports = validate;
