// server.js
// ─────────────────────────────────────────────────────────────────────────────
// Entry point for the Resume Website REST API
//
// Start dev server:   npm run dev
// Start production:   npm start
// Seed the database:  npm run seed
// ─────────────────────────────────────────────────────────────────────────────

'use strict';

require('dotenv').config();

const express      = require('express');
const cors         = require('cors');
const path         = require('path');
const errorHandler = require('./middleware/errorHandler');

// Import all route modules
const resumeRoutes     = require('./routes/resume');
const statsRoutes      = require('./routes/stats');
const experienceRoutes = require('./routes/experience');
const skillsRoutes     = require('./routes/skills');
const educationRoutes  = require('./routes/education');
const contactRoutes    = require('./routes/contact');
const messagesRoutes   = require('./routes/messages');

const app  = express();
const PORT = process.env.PORT || 3001;

// ─── CORS ─────────────────────────────────────────────────────────────────────
const allowedOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map(o => o.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (curl, Postman, same-origin)
    if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    callback(new Error(`CORS: origin ${origin} not allowed`));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ─── BODY PARSERS ─────────────────────────────────────────────────────────────
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// ─── REQUEST LOGGER (dev) ─────────────────────────────────────────────────────
if (process.env.NODE_ENV !== 'production') {
  app.use((req, _res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
  });
}

// ─── HEALTH CHECK ─────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({
    status:  'ok',
    uptime:  process.uptime(),
    time:    new Date().toISOString(),
    version: process.env.npm_package_version || '1.0.0',
  });
});

// ─── API ROUTES ───────────────────────────────────────────────────────────────
app.use('/api/resume',     resumeRoutes);     // GET full resume doc + basics CRUD
app.use('/api/stats',      statsRoutes);      // stats CRUD
app.use('/api/experience', experienceRoutes); // experience CRUD
app.use('/api/skills',     skillsRoutes);     // skills + categories CRUD
app.use('/api/education',  educationRoutes);  // education CRUD
app.use('/api/contact',    contactRoutes);    // contact info + items CRUD
app.use('/api/messages',   messagesRoutes);   // contact form submissions

// ─── API DOCS (inline) ────────────────────────────────────────────────────────
app.get('/api', (_req, res) => {
  res.json({
    name:        'Resume Website API',
    version:     '1.0.0',
    description: 'REST API for the Interactive Resume Website',
    endpoints: {
      'GET  /health':                          'Health check',
      'GET  /api/resume':                      'Full resume document',
      'GET  /api/basics':                      'Basic info',
      'PUT  /api/basics':                      'Update basics (auth)',
      'GET  /api/stats':                       'All stats',
      'POST /api/stats':                       'Create stat (auth)',
      'PUT  /api/stats/:id':                   'Update stat (auth)',
      'DEL  /api/stats/:id':                   'Delete stat (auth)',
      'GET  /api/experience':                  'All experience entries',
      'POST /api/experience':                  'Create entry (auth)',
      'PUT  /api/experience/:id':              'Update entry (auth)',
      'DEL  /api/experience/:id':              'Delete entry (auth)',
      'GET  /api/skills':                      'All skill categories + items',
      'POST /api/skills/categories':           'Create category (auth)',
      'PUT  /api/skills/categories/:id':       'Update category (auth)',
      'DEL  /api/skills/categories/:id':       'Delete category (auth)',
      'POST /api/skills/categories/:id/items': 'Add skill item (auth)',
      'PUT  /api/skills/items/:id':            'Update skill item (auth)',
      'DEL  /api/skills/items/:id':            'Delete skill item (auth)',
      'GET  /api/education':                   'All education entries',
      'POST /api/education':                   'Create entry (auth)',
      'PUT  /api/education/:id':               'Update entry (auth)',
      'DEL  /api/education/:id':               'Delete entry (auth)',
      'GET  /api/contact':                     'Contact info + items',
      'PUT  /api/contact/intro':               'Update intro text (auth)',
      'POST /api/contact/items':               'Add contact item (auth)',
      'PUT  /api/contact/items/:id':           'Update contact item (auth)',
      'DEL  /api/contact/items/:id':           'Delete contact item (auth)',
      'POST /api/messages':                    'Submit contact form message (public)',
      'GET  /api/messages':                    'List all messages (auth)',
      'PUT  /api/messages/:id/read':           'Mark message read (auth)',
      'DEL  /api/messages/:id':               'Delete message (auth)',
    },
  });
});

// ─── 404 HANDLER ──────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ error: 'Not Found', message: 'That endpoint does not exist.' });
});

// ─── GLOBAL ERROR HANDLER ─────────────────────────────────────────────────────
// Must be the last middleware registered (four-argument signature).
app.use(errorHandler);

// ─── START ────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log('');
  console.log('  ┌─────────────────────────────────────────┐');
  console.log(`  │  Resume API running on port ${PORT}        │`);
  console.log(`  │  http://localhost:${PORT}/api              │`);
  console.log(`  │  http://localhost:${PORT}/health           │`);
  console.log('  └─────────────────────────────────────────┘');
  console.log('');
});

module.exports = app; // for testing
