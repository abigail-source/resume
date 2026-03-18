# Resume Website — Backend API

A REST API built with **Node.js + Express + SQLite** (via `better-sqlite3`).
No cloud database required — the SQLite file lives right in the project folder.

---

## Project Structure

```
resume-backend/
├── server.js                  ← Express app entry point
├── package.json
├── .env                       ← Environment variables (copy from .env.example)
├── .env.example
├── .gitignore
│
├── db/
│   ├── database.js            ← DB connection + schema migration (auto-runs)
│   └── seed.js                ← Seed script (sample resume data)
│
├── middleware/
│   ├── auth.js                ← Bearer token guard for write endpoints
│   ├── validate.js            ← Request body validator
│   └── errorHandler.js        ← Central error handler
│
└── routes/
    ├── resume.js              ← GET /api/resume (full doc), /api/basics
    ├── stats.js               ← /api/stats  CRUD
    ├── experience.js          ← /api/experience  CRUD
    ├── skills.js              ← /api/skills  (categories + items)  CRUD
    ├── education.js           ← /api/education  CRUD
    ├── contact.js             ← /api/contact  CRUD
    └── messages.js            ← /api/messages  (contact form submissions)
```

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env — set your ADMIN_TOKEN

# 3. Seed the database with sample data
npm run seed

# 4. Start the server
npm run dev      # development (auto-restarts with nodemon)
npm start        # production
```

The API will be available at **http://localhost:3001**

---

## Environment Variables

| Variable       | Default                          | Description                              |
|----------------|----------------------------------|------------------------------------------|
| `PORT`         | `3001`                           | Port the server listens on               |
| `DB_PATH`      | `./db/resume.sqlite`             | Path to the SQLite database file         |
| `CORS_ORIGINS` | *(empty)*                        | Comma-separated allowed frontend origins |
| `ADMIN_TOKEN`  | *(empty = auth disabled)*        | Bearer token for write endpoints         |

---

## API Reference

### Authentication
Write endpoints (`POST`, `PUT`, `DELETE`) require a Bearer token:
```
Authorization: Bearer your-secret-token-here
```
Set `ADMIN_TOKEN` in `.env`. If left blank, auth is disabled (dev mode).

---

### Endpoints

#### Full Resume
| Method | Path          | Auth | Description                         |
|--------|---------------|------|-------------------------------------|
| GET    | `/api/resume` | —    | Full resume as one nested JSON doc  |
| GET    | `/api/basics` | —    | Basics row + stats array            |
| PUT    | `/api/basics` | ✓    | Update basics                       |

#### Stats
| Method | Path              | Auth | Description      |
|--------|-------------------|------|------------------|
| GET    | `/api/stats`      | —    | List all stats   |
| POST   | `/api/stats`      | ✓    | Create stat      |
| PUT    | `/api/stats/:id`  | ✓    | Update stat      |
| DELETE | `/api/stats/:id`  | ✓    | Delete stat      |

#### Experience
| Method | Path                    | Auth | Description        |
|--------|-------------------------|------|--------------------|
| GET    | `/api/experience`       | —    | List all entries   |
| GET    | `/api/experience/:id`   | —    | Get single entry   |
| POST   | `/api/experience`       | ✓    | Create entry       |
| PUT    | `/api/experience/:id`   | ✓    | Update entry       |
| DELETE | `/api/experience/:id`   | ✓    | Delete entry       |

#### Skills
| Method | Path                                | Auth | Description           |
|--------|-------------------------------------|------|-----------------------|
| GET    | `/api/skills`                       | —    | All categories+items  |
| POST   | `/api/skills/categories`            | ✓    | Create category       |
| PUT    | `/api/skills/categories/:id`        | ✓    | Update category       |
| DELETE | `/api/skills/categories/:id`        | ✓    | Delete category       |
| POST   | `/api/skills/categories/:id/items`  | ✓    | Add skill to category |
| PUT    | `/api/skills/items/:id`             | ✓    | Update skill item     |
| DELETE | `/api/skills/items/:id`             | ✓    | Delete skill item     |

#### Education
| Method | Path                  | Auth | Description      |
|--------|-----------------------|------|------------------|
| GET    | `/api/education`      | —    | List all entries |
| GET    | `/api/education/:id`  | —    | Get single entry |
| POST   | `/api/education`      | ✓    | Create entry     |
| PUT    | `/api/education/:id`  | ✓    | Update entry     |
| DELETE | `/api/education/:id`  | ✓    | Delete entry     |

#### Contact
| Method | Path                       | Auth | Description          |
|--------|----------------------------|------|----------------------|
| GET    | `/api/contact`             | —    | Contact info + items |
| PUT    | `/api/contact/intro`       | ✓    | Update intro text    |
| POST   | `/api/contact/items`       | ✓    | Add contact item     |
| PUT    | `/api/contact/items/:id`   | ✓    | Update contact item  |
| DELETE | `/api/contact/items/:id`   | ✓    | Delete contact item  |

#### Messages (Contact Form)
| Method | Path                        | Auth | Description             |
|--------|-----------------------------|------|-------------------------|
| POST   | `/api/messages`             | —    | Submit message (public) |
| GET    | `/api/messages`             | ✓    | List all messages       |
| PUT    | `/api/messages/:id/read`    | ✓    | Mark as read            |
| DELETE | `/api/messages/:id`         | ✓    | Delete message          |

---

## Example Requests

```bash
# Get the full resume
curl http://localhost:3001/api/resume

# Submit a contact message (public)
curl -X POST http://localhost:3001/api/messages \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane","email":"jane@example.com","message":"Hello!"}'

# Add an experience entry (requires auth)
curl -X POST http://localhost:3001/api/experience \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer changeme-supersecret-token" \
  -d '{
    "company": "Acme Corp",
    "role": "Senior Engineer",
    "period": "2023 — Present",
    "location": "Remote",
    "description": "Built cool things.",
    "tags": "Node.js, React, AWS"
  }'

# Read all unread messages
curl http://localhost:3001/api/messages?unread=true \
  -H "Authorization: Bearer changeme-supersecret-token"
```

---

## Connecting the Frontend

Update `app.js` in the frontend to fetch from the API instead of `localStorage`:

```js
// Replace DB.initialize() with:
const data = await fetch('http://localhost:3001/api/resume').then(r => r.json());
render(data);

// Replace DB.save() with:
await fetch('http://localhost:3001/api/basics', {
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer your-token'
  },
  body: JSON.stringify(resumeData.basics)
});
```

---

## Tech Stack

| Layer      | Technology       |
|------------|------------------|
| Runtime    | Node.js 18+      |
| Framework  | Express 4        |
| Database   | SQLite 3         |
| SQLite lib | better-sqlite3   |
| Auth       | Bearer token     |
| Config     | dotenv           |
