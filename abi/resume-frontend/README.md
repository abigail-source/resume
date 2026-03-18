# Interactive Resume Website

A fully self-contained, interactive online CV with a built-in admin editor
and localStorage-powered database. No server, no build tools, no dependencies.

---

## Project Structure

```
resume-website/
├── index.html     ← HTML shell & structure
├── style.css      ← All styling (CSS variables, layout, animations)
├── app.js         ← Database layer, render engine, editor logic
└── README.md      ← This file
```

---

## Getting Started

1. Unzip / place all four files in the same folder
2. Open `index.html` in any modern browser — that's it!

> No npm install, no server required. Works fully offline.

---

## Features

### Frontend
- Editorial luxury aesthetic — Playfair Display + DM Mono + Crimson Pro
- Full-page hero with animated ghost typography
- Scroll-triggered section reveals
- Animated skill progress bars
- Responsive layout (mobile + print/PDF ready)

### Database (localStorage)
- All resume data is stored as JSON in the browser's `localStorage`
- Survives page refreshes and browser restarts
- DB operations are shown as live toasts (bottom-right corner)
- Contact form messages are also persisted to the DB

### Admin Editor
- Click **"Edit Resume"** in the top-right corner
- Five tabs: Basics, Experience, Skills, Education, Contact
- Add/remove entries dynamically in every section
- Hit **"Save All Changes"** → data is written to the DB and the page re-renders instantly

---

## Customising Your Resume

1. Open the site in a browser
2. Click **Edit Resume** (top-right)
3. Fill in your real information across all tabs
4. Click **Save All Changes**

Your data is now stored locally and will appear every time you open the file.

### To reset / start fresh
Open your browser's DevTools → Application → Local Storage → delete the
key `resume_db_v1`.

---

## Exporting to PDF
Click the **Print PDF** button in the nav. The print stylesheet hides the
navigation and editor chrome so you get a clean document.

---

## Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Markup     | Semantic HTML5                      |
| Styling    | Vanilla CSS (custom properties)     |
| Logic      | Vanilla JavaScript (ES6+)           |
| Database   | `localStorage` (browser-native)     |
| Fonts      | Google Fonts (Playfair, DM Mono, Crimson Pro) |

---

## Browser Support
All modern browsers (Chrome, Firefox, Safari, Edge). Requires JavaScript enabled.
