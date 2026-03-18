// db/database.js
// ─────────────────────────────────────────────────────────────────────────────
// Opens (or creates) the SQLite database file, runs the schema migration,
// and exports a single shared `db` connection for all route handlers.
//
// Uses better-sqlite3 which is synchronous — no callbacks or promises needed.
// ─────────────────────────────────────────────────────────────────────────────

'use strict';

const path    = require('path');
const fs      = require('fs');
const Database = require('better-sqlite3');
require('dotenv').config();

const DB_PATH = process.env.DB_PATH || './db/resume.sqlite';
const resolved = path.resolve(DB_PATH);

// Ensure the directory exists before opening the file
fs.mkdirSync(path.dirname(resolved), { recursive: true });

const db = new Database(resolved, {
  // Log every executed SQL statement in development
  verbose: process.env.NODE_ENV !== 'production' ? console.log : null,
});

// Enable WAL mode for better concurrent read performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// ─── SCHEMA ───────────────────────────────────────────────────────────────────
// Run as a transaction so the whole schema is applied atomically on first boot.
db.transaction(() => {

  // ── basics ──────────────────────────────────────────────────────────────────
  db.exec(`
    CREATE TABLE IF NOT EXISTS basics (
      id       INTEGER PRIMARY KEY CHECK (id = 1),  -- singleton row
      name     TEXT    NOT NULL DEFAULT '',
      tagline  TEXT    NOT NULL DEFAULT '',
      about    TEXT    NOT NULL DEFAULT '',
      status   TEXT    NOT NULL DEFAULT ''
    );

    -- Ensure the singleton row always exists
    INSERT OR IGNORE INTO basics (id, name, tagline, about, status)
    VALUES (1, '', '', '', '');
  `);

  // ── stats ────────────────────────────────────────────────────────────────────
  db.exec(`
    CREATE TABLE IF NOT EXISTS stats (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      value     TEXT    NOT NULL,
      label     TEXT    NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );
  `);

  // ── experience ───────────────────────────────────────────────────────────────
  db.exec(`
    CREATE TABLE IF NOT EXISTS experience (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      company     TEXT    NOT NULL,
      role        TEXT    NOT NULL,
      period      TEXT    NOT NULL,
      location    TEXT    NOT NULL DEFAULT '',
      description TEXT    NOT NULL DEFAULT '',
      tags        TEXT    NOT NULL DEFAULT '',   -- comma-separated
      sort_order  INTEGER NOT NULL DEFAULT 0
    );
  `);

  // ── skill_categories ────────────────────────────────────────────────────────
  db.exec(`
    CREATE TABLE IF NOT EXISTS skill_categories (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      category   TEXT    NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );
  `);

  // ── skills ───────────────────────────────────────────────────────────────────
  db.exec(`
    CREATE TABLE IF NOT EXISTS skills (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL REFERENCES skill_categories(id) ON DELETE CASCADE,
      name        TEXT    NOT NULL,
      level       REAL    NOT NULL DEFAULT 0.5 CHECK (level >= 0 AND level <= 1),
      sort_order  INTEGER NOT NULL DEFAULT 0
    );
  `);

  // ── education ────────────────────────────────────────────────────────────────
  db.exec(`
    CREATE TABLE IF NOT EXISTS education (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      degree     TEXT    NOT NULL,
      school     TEXT    NOT NULL,
      year       TEXT    NOT NULL,
      detail     TEXT    NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );
  `);

  // ── contact_info ─────────────────────────────────────────────────────────────
  db.exec(`
    CREATE TABLE IF NOT EXISTS contact_info (
      id       INTEGER PRIMARY KEY CHECK (id = 1),  -- singleton row
      intro    TEXT NOT NULL DEFAULT ''
    );

    INSERT OR IGNORE INTO contact_info (id, intro) VALUES (1, '');
  `);

  // ── contact_items ────────────────────────────────────────────────────────────
  db.exec(`
    CREATE TABLE IF NOT EXISTS contact_items (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      label      TEXT    NOT NULL,
      value      TEXT    NOT NULL,
      href       TEXT,                              -- nullable
      sort_order INTEGER NOT NULL DEFAULT 0
    );
  `);

  // ── messages ─────────────────────────────────────────────────────────────────
  db.exec(`
    CREATE TABLE IF NOT EXISTS messages (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      name       TEXT    NOT NULL,
      email      TEXT    NOT NULL,
      message    TEXT    NOT NULL,
      read       INTEGER NOT NULL DEFAULT 0,        -- 0 = unread, 1 = read
      created_at TEXT    NOT NULL DEFAULT (datetime('now'))
    );
  `);

})();

console.log(`✓ Database ready at ${resolved}`);

module.exports = db;
