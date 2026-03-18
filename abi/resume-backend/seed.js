// db/seed.js
// ─────────────────────────────────────────────────────────────────────────────
// Populates the database with sample resume data.
// Run once with:  node db/seed.js
// Safe to re-run — clears existing rows before inserting.
// ─────────────────────────────────────────────────────────────────────────────

'use strict';

const db = require('./database');

console.log('Seeding database...\n');

db.transaction(() => {

  // ── basics ──────────────────────────────────────────────────────────────────
  db.prepare(`
    UPDATE basics SET
      name    = ?,
      tagline = ?,
      about   = ?,
      status  = ?
    WHERE id = 1
  `).run(
    'Alexandra Chen',
    'Senior Product Designer crafting digital experiences that matter — from research to pixel-perfect execution.',
    'I am a multidisciplinary designer with a passion for solving complex problems through thoughtful design. With over 8 years in the industry, I bridge the gap between user needs and business goals, creating products that are both beautiful and functional. I believe great design is invisible — it simply works.',
    'Open to Senior & Lead opportunities'
  );
  console.log('✓ basics');

  // ── stats ────────────────────────────────────────────────────────────────────
  db.prepare('DELETE FROM stats').run();
  const insertStat = db.prepare(
    'INSERT INTO stats (value, label, sort_order) VALUES (?, ?, ?)'
  );
  [
    ['8+', 'Years Experience', 1],
    ['42',  'Projects Shipped',  2],
    ['12',  'Awards Won',        3],
    ['3M',  'Users Reached',     4],
  ].forEach(row => insertStat.run(...row));
  console.log('✓ stats');

  // ── experience ───────────────────────────────────────────────────────────────
  db.prepare('DELETE FROM experience').run();
  const insertExp = db.prepare(`
    INSERT INTO experience (company, role, period, location, description, tags, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  [
    [
      'Meridian Studio', 'Lead Product Designer', '2022 — Present', 'San Francisco, CA',
      'Led design for a suite of enterprise tools used by 500K+ professionals. Built and mentored a team of 6 designers while establishing a comprehensive design system from scratch.',
      'Design Systems, Figma, User Research, Leadership', 1,
    ],
    [
      'Nova Health', 'Senior UX Designer', '2020 — 2022', 'Remote',
      'Designed patient-facing features for a telehealth platform serving 1M+ users. Reduced appointment booking friction by 62% through iterative research-led redesign.',
      'Healthcare UX, Accessibility, A/B Testing, Prototyping', 2,
    ],
    [
      'Artifact Labs', 'UX/UI Designer', '2018 — 2020', 'New York, NY',
      'Early-stage startup. Owned the full design process from concept to launch for two consumer products. Worked directly with the founding team to define product strategy.',
      'Startup, End-to-end Design, React Native, Branding', 3,
    ],
    [
      'Freelance', 'Visual & Brand Designer', '2016 — 2018', 'Various',
      'Collaborated with 20+ clients across tech, fashion, and hospitality sectors on brand identity, digital marketing, and interactive experiences.',
      'Branding, Illustration, Print, Web', 4,
    ],
  ].forEach(row => insertExp.run(...row));
  console.log('✓ experience');

  // ── skills ───────────────────────────────────────────────────────────────────
  db.prepare('DELETE FROM skills').run();
  db.prepare('DELETE FROM skill_categories').run();

  const insertCat  = db.prepare('INSERT INTO skill_categories (category, sort_order) VALUES (?, ?)');
  const insertSkill = db.prepare(`
    INSERT INTO skills (category_id, name, level, sort_order)
    VALUES (?, ?, ?, ?)
  `);

  const skillData = [
    {
      category: 'Design', order: 1,
      items: [
        { name: 'UI / Visual Design', level: 0.95 },
        { name: 'UX Research',         level: 0.90 },
        { name: 'Prototyping',          level: 0.88 },
        { name: 'Design Systems',       level: 0.92 },
      ],
    },
    {
      category: 'Tools', order: 2,
      items: [
        { name: 'Figma',         level: 0.98 },
        { name: 'Sketch',        level: 0.85 },
        { name: 'After Effects', level: 0.75 },
        { name: 'Framer',        level: 0.80 },
      ],
    },
    {
      category: 'Development', order: 3,
      items: [
        { name: 'HTML / CSS',   level: 0.82 },
        { name: 'JavaScript',   level: 0.65 },
        { name: 'React',        level: 0.60 },
        { name: 'Tailwind CSS', level: 0.75 },
      ],
    },
  ];

  skillData.forEach(({ category, order, items }) => {
    const { lastInsertRowid: catId } = insertCat.run(category, order);
    items.forEach((item, i) => insertSkill.run(catId, item.name, item.level, i + 1));
  });
  console.log('✓ skills');

  // ── education ────────────────────────────────────────────────────────────────
  db.prepare('DELETE FROM education').run();
  const insertEdu = db.prepare(`
    INSERT INTO education (degree, school, year, detail, sort_order)
    VALUES (?, ?, ?, ?, ?)
  `);
  [
    [
      'MFA in Interaction Design',
      'California College of the Arts',
      '2016',
      "Thesis: \"Embodied Interaction in Ambient Computing Environments.\" Dean's List.",
      1,
    ],
    [
      'BA in Graphic Design',
      'Rhode Island School of Design',
      '2014',
      'Minor in Computer Science. Graduated with honors.',
      2,
    ],
  ].forEach(row => insertEdu.run(...row));
  console.log('✓ education');

  // ── contact ──────────────────────────────────────────────────────────────────
  db.prepare(`
    UPDATE contact_info SET intro = ? WHERE id = 1
  `).run(
    'I am always interested in hearing about exciting new projects and opportunities. Whether you have a question or just want to say hello, my inbox is always open.'
  );

  db.prepare('DELETE FROM contact_items').run();
  const insertContact = db.prepare(`
    INSERT INTO contact_items (label, value, href, sort_order)
    VALUES (?, ?, ?, ?)
  `);
  [
    ['Email',    'alex@example.com',         'mailto:alex@example.com', 1],
    ['LinkedIn', 'linkedin.com/in/alexchen', 'https://linkedin.com',    2],
    ['GitHub',   'github.com/alexchen',      'https://github.com',      3],
    ['Location', 'San Francisco, CA',        null,                      4],
  ].forEach(row => insertContact.run(...row));
  console.log('✓ contact');

})();

console.log('\n✅ Database seeded successfully!');
process.exit(0);
