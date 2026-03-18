/* ============================================
   RESUME WEBSITE — app.js
   Interactive CV with localStorage Database
   ============================================ */

// ─── DATABASE LAYER ────────────────────────────
// localStorage acts as a persistent client-side
// key-value database. All CRUD operations go
// through the DB object below.
// ──────────────────────────────────────────────
const DB = {
  KEY: 'resume_db_v1',

  /** Read the full resume document from the DB */
  get() {
    const raw = localStorage.getItem(this.KEY);
    return raw ? JSON.parse(raw) : null;
  },

  /** Write the full resume document to the DB */
  save(data) {
    localStorage.setItem(this.KEY, JSON.stringify(data));
    toast('DB → Saved ' + new Date().toLocaleTimeString(), 'success');
    return data;
  },

  /**
   * Seed the database with default resume data
   * if no existing record is found.
   */
  initialize() {
    const existing = this.get();
    if (existing) {
      toast('DB → Loaded existing resume data', 'success');
      return existing;
    }

    const seed = {
      basics: {
        name: 'Alexandra Chen',
        tagline: 'Senior Product Designer crafting digital experiences that matter — from research to pixel-perfect execution.',
        about: 'I am a multidisciplinary designer with a passion for solving complex problems through thoughtful design. With over 8 years in the industry, I bridge the gap between user needs and business goals, creating products that are both beautiful and functional. I believe great design is invisible — it simply works.',
        status: 'Open to Senior & Lead opportunities',
        stats: [
          { value: '8+', label: 'Years Experience' },
          { value: '42',  label: 'Projects Shipped'  },
          { value: '12',  label: 'Awards Won'         },
          { value: '3M',  label: 'Users Reached'      }
        ]
      },
      experience: [
        {
          id: 1, company: 'Meridian Studio', role: 'Lead Product Designer',
          period: '2022 — Present', location: 'San Francisco, CA',
          description: 'Led design for a suite of enterprise tools used by 500K+ professionals. Built and mentored a team of 6 designers while establishing a comprehensive design system from scratch.',
          tags: 'Design Systems, Figma, User Research, Leadership'
        },
        {
          id: 2, company: 'Nova Health', role: 'Senior UX Designer',
          period: '2020 — 2022', location: 'Remote',
          description: 'Designed patient-facing features for a telehealth platform serving 1M+ users. Reduced appointment booking friction by 62% through iterative research-led redesign.',
          tags: 'Healthcare UX, Accessibility, A/B Testing, Prototyping'
        },
        {
          id: 3, company: 'Artifact Labs', role: 'UX/UI Designer',
          period: '2018 — 2020', location: 'New York, NY',
          description: 'Early-stage startup. Owned the full design process from concept to launch for two consumer products. Worked directly with the founding team to define product strategy.',
          tags: 'Startup, End-to-end Design, React Native, Branding'
        },
        {
          id: 4, company: 'Freelance', role: 'Visual & Brand Designer',
          period: '2016 — 2018', location: 'Various',
          description: 'Collaborated with 20+ clients across tech, fashion, and hospitality sectors on brand identity, digital marketing, and interactive experiences.',
          tags: 'Branding, Illustration, Print, Web'
        }
      ],
      skills: [
        {
          id: 1, category: 'Design',
          items: [
            { name: 'UI / Visual Design', level: 0.95 },
            { name: 'UX Research',         level: 0.90 },
            { name: 'Prototyping',          level: 0.88 },
            { name: 'Design Systems',       level: 0.92 }
          ]
        },
        {
          id: 2, category: 'Tools',
          items: [
            { name: 'Figma',          level: 0.98 },
            { name: 'Sketch',         level: 0.85 },
            { name: 'After Effects',  level: 0.75 },
            { name: 'Framer',         level: 0.80 }
          ]
        },
        {
          id: 3, category: 'Development',
          items: [
            { name: 'HTML / CSS',    level: 0.82 },
            { name: 'JavaScript',    level: 0.65 },
            { name: 'React',         level: 0.60 },
            { name: 'Tailwind CSS',  level: 0.75 }
          ]
        }
      ],
      education: [
        {
          id: 1,
          degree: 'MFA in Interaction Design',
          school: 'California College of the Arts',
          year: '2016',
          detail: "Thesis: \"Embodied Interaction in Ambient Computing Environments.\" Dean's List."
        },
        {
          id: 2,
          degree: 'BA in Graphic Design',
          school: 'Rhode Island School of Design',
          year: '2014',
          detail: 'Minor in Computer Science. Graduated with honors.'
        }
      ],
      contact: {
        intro: 'I am always interested in hearing about exciting new projects and opportunities. Whether you have a question or just want to say hello, my inbox is always open.',
        items: [
          { label: 'Email',    value: 'alex@example.com',         href: 'mailto:alex@example.com' },
          { label: 'LinkedIn', value: 'linkedin.com/in/alexchen', href: 'https://linkedin.com'    },
          { label: 'GitHub',   value: 'github.com/alexchen',      href: 'https://github.com'      },
          { label: 'Location', value: 'San Francisco, CA',        href: null                      }
        ]
      },
      messages: []
    };

    this.save(seed);
    return seed;
  }
};

// ─── TOAST NOTIFICATIONS ───────────────────────
function toast(msg, type = 'success') {
  const log = document.getElementById('dbLog');
  const el  = document.createElement('div');
  el.className = `db-toast ${type}`;
  el.innerHTML  = `<span style="opacity:.5">›</span> ${msg}`;
  log.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

// ─── RENDER ENGINE ─────────────────────────────
// Takes the data object from DB and writes it
// into the DOM. Call render() after every save.
// ──────────────────────────────────────────────
let resumeData = {};

function render(data) {
  resumeData = data;
  const { basics, experience, skills, education, contact } = data;

  // — Hero ——————————————————————————————————————
  document.getElementById('bgName').textContent = basics.name.split(' ')[0].toUpperCase();
  document.getElementById('heroMeta').textContent = basics.status;
  document.getElementById('heroName').innerHTML =
    basics.name.split(' ').map((w, i) => i === 0 ? w : `<em>${w}</em>`).join(' ');
  document.getElementById('heroTagline').textContent = basics.tagline;

  const contactLinks = contact.items.filter(c => c.href && c.label !== 'Location');
  const locationItem = contact.items.find(c => c.label === 'Location');
  document.getElementById('heroContacts').innerHTML =
    contactLinks.map(c => `<a href="${c.href}">${c.label}: ${c.value}</a>`).join('') +
    (locationItem ? `<span>${locationItem.value}</span>` : '');

  // — About ——————————————————————————————————————
  document.getElementById('aboutText').textContent = basics.about;
  document.getElementById('aboutStats').innerHTML = basics.stats.map(s =>
    `<div class="stat-item">
       <div class="stat-num">${s.value}</div>
       <div class="stat-label">${s.label}</div>
     </div>`
  ).join('');

  // — Experience ————————————————————————————————
  document.getElementById('experienceList').innerHTML = experience.map(e =>
    `<div class="experience-item">
       <div class="exp-date">${e.period}<br>
         <span style="color:var(--border)">${e.location}</span>
       </div>
       <div>
         <div class="exp-company">${e.company}</div>
         <div class="exp-role">${e.role}</div>
         <p class="exp-desc">${e.description}</p>
         <div class="exp-tags">
           ${(e.tags || '').split(',').map(t => `<span class="tag">${t.trim()}</span>`).join('')}
         </div>
       </div>
     </div>`
  ).join('');

  // — Skills ————————————————————————————————————
  document.getElementById('skillsList').innerHTML = skills.map((cat, i) =>
    `<div class="skill-category" data-num="${String(i + 1).padStart(2, '0')}">
       <div class="skill-cat-title">${cat.category}</div>
       ${cat.items.map(skill =>
         `<div class="skill-item">
            <span>${skill.name}</span>
            <div class="skill-bar-wrap">
              <div class="skill-bar" style="width:${skill.level * 100}%"></div>
            </div>
          </div>`
       ).join('')}
     </div>`
  ).join('');

  // — Education —————————————————————————————————
  document.getElementById('educationList').innerHTML = education.map(e =>
    `<div class="edu-card">
       <div class="edu-year">${e.year}</div>
       <div class="edu-degree">${e.degree}</div>
       <div class="edu-school">${e.school}</div>
       <div class="edu-detail">${e.detail}</div>
     </div>`
  ).join('');

  // — Contact ———————————————————————————————————
  document.getElementById('contactIntro').textContent = contact.intro;
  document.getElementById('contactDetails').innerHTML = contact.items.map(c =>
    `<li>
       <span class="contact-label">${c.label}</span>
       ${c.href
         ? `<a href="${c.href}">${c.value}</a>`
         : `<span>${c.value}</span>`}
     </li>`
  ).join('');

  // — Footer ————————————————————————————————————
  document.getElementById('footerText').innerHTML =
    `${basics.name} &mdash; Interactive Resume &copy; ${new Date().getFullYear()}`;
}

// ─── SCROLL ANIMATIONS ─────────────────────────
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.1 });

document.querySelectorAll('.section').forEach(s => observer.observe(s));

function scrollTo(id) {
  document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
}

// ─── CONTACT FORM ──────────────────────────────
function handleContact(e) {
  e.preventDefault();
  const msg = {
    id:      Date.now(),
    name:    document.getElementById('cName').value,
    email:   document.getElementById('cEmail').value,
    message: document.getElementById('cMsg').value,
    date:    new Date().toISOString()
  };

  const data = DB.get();
  data.messages = data.messages || [];
  data.messages.push(msg);
  DB.save(data);
  toast(`DB → Message from ${msg.name} saved`, 'success');

  document.getElementById('formSuccess').style.display = 'block';
  e.target.reset();
  setTimeout(() => { document.getElementById('formSuccess').style.display = 'none'; }, 5000);
}

// ─── EDITOR ────────────────────────────────────
function openEditor() {
  resumeData = DB.get();
  populateEditor(resumeData);
  document.getElementById('editorModal').classList.add('active');
}

function closeEditor() {
  document.getElementById('editorModal').classList.remove('active');
}

function switchTab(tab) {
  const tabs = ['basics', 'experience', 'skills', 'education', 'contact'];
  document.querySelectorAll('.editor-tab').forEach((t, i) =>
    t.classList.toggle('active', tabs[i] === tab));
  document.querySelectorAll('.editor-panel').forEach(p =>
    p.classList.toggle('active', p.id === 'panel-' + tab));
}

function populateEditor(data) {
  const { basics, experience, skills, education, contact } = data;

  // — Basics ————————————————————————————————————
  document.getElementById('e-name').value    = basics.name;
  document.getElementById('e-tagline').value = basics.tagline;
  document.getElementById('e-about').value   = basics.about;
  document.getElementById('e-status').value  = basics.status;

  document.getElementById('stats-editor').innerHTML = '';
  basics.stats.forEach((s, i) => {
    document.getElementById('stats-editor').innerHTML +=
      `<div class="entry-block" style="display:grid;grid-template-columns:1fr 2fr auto;gap:0.8rem;align-items:center;margin-bottom:0.5rem">
         <input class="editor-input" placeholder="Value" value="${s.value}"
                oninput="resumeData.basics.stats[${i}].value=this.value">
         <input class="editor-input" placeholder="Label" value="${s.label}"
                oninput="resumeData.basics.stats[${i}].label=this.value">
         <button class="btn-remove" onclick="removeStat(${i})">Remove</button>
       </div>`;
  });

  // — Experience ————————————————————————————————
  document.getElementById('exp-editor').innerHTML = '';
  experience.forEach((e, i) => {
    document.getElementById('exp-editor').innerHTML +=
      `<div class="entry-block">
         <div class="entry-block-header">
           <span class="entry-block-title">Experience ${i + 1}</span>
           <button class="btn-remove" onclick="removeExperience(${i})">Remove</button>
         </div>
         <div class="editor-field"><label class="editor-label">Company</label>
           <input class="editor-input" value="${e.company}" oninput="resumeData.experience[${i}].company=this.value"></div>
         <div class="editor-field"><label class="editor-label">Role / Title</label>
           <input class="editor-input" value="${e.role}" oninput="resumeData.experience[${i}].role=this.value"></div>
         <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.8rem">
           <div class="editor-field"><label class="editor-label">Period</label>
             <input class="editor-input" value="${e.period}" oninput="resumeData.experience[${i}].period=this.value"></div>
           <div class="editor-field"><label class="editor-label">Location</label>
             <input class="editor-input" value="${e.location}" oninput="resumeData.experience[${i}].location=this.value"></div>
         </div>
         <div class="editor-field"><label class="editor-label">Description</label>
           <textarea class="editor-textarea" rows="3" oninput="resumeData.experience[${i}].description=this.value">${e.description}</textarea></div>
         <div class="editor-field"><label class="editor-label">Tags (comma separated)</label>
           <input class="editor-input" value="${e.tags}" oninput="resumeData.experience[${i}].tags=this.value"></div>
       </div>`;
  });

  // — Skills ————————————————————————————————————
  document.getElementById('skills-editor').innerHTML = '';
  skills.forEach((cat, ci) => {
    const itemsHtml = cat.items.map((item, ii) =>
      `<div style="display:grid;grid-template-columns:2fr 1fr auto;gap:0.5rem;align-items:center;margin-bottom:0.4rem">
         <input class="editor-input" placeholder="Skill name" value="${item.name}"
                oninput="resumeData.skills[${ci}].items[${ii}].name=this.value">
         <input class="editor-input" type="number" min="0" max="1" step="0.05" value="${item.level}"
                oninput="resumeData.skills[${ci}].items[${ii}].level=parseFloat(this.value)" placeholder="0.0–1.0">
         <button class="btn-remove" onclick="removeSkillItem(${ci},${ii})">×</button>
       </div>`
    ).join('');

    document.getElementById('skills-editor').innerHTML +=
      `<div class="entry-block">
         <div class="entry-block-header">
           <span class="entry-block-title">Category ${ci + 1}</span>
           <button class="btn-remove" onclick="removeSkillCategory(${ci})">Remove</button>
         </div>
         <div class="editor-field"><label class="editor-label">Category Name</label>
           <input class="editor-input" value="${cat.category}" oninput="resumeData.skills[${ci}].category=this.value"></div>
         <div class="editor-label" style="margin-bottom:0.5rem;">Skills (level 0.0–1.0)</div>
         <div id="skill-items-${ci}">${itemsHtml}</div>
         <button class="btn-add" style="margin-top:0.5rem" onclick="addSkillItem(${ci})">+ Add Skill</button>
       </div>`;
  });

  // — Education —————————————————————————————————
  document.getElementById('edu-editor').innerHTML = '';
  education.forEach((e, i) => {
    document.getElementById('edu-editor').innerHTML +=
      `<div class="entry-block">
         <div class="entry-block-header">
           <span class="entry-block-title">Education ${i + 1}</span>
           <button class="btn-remove" onclick="removeEducation(${i})">Remove</button>
         </div>
         <div class="editor-field"><label class="editor-label">Degree</label>
           <input class="editor-input" value="${e.degree}" oninput="resumeData.education[${i}].degree=this.value"></div>
         <div style="display:grid;grid-template-columns:2fr 1fr;gap:0.8rem">
           <div class="editor-field"><label class="editor-label">School</label>
             <input class="editor-input" value="${e.school}" oninput="resumeData.education[${i}].school=this.value"></div>
           <div class="editor-field"><label class="editor-label">Year</label>
             <input class="editor-input" value="${e.year}" oninput="resumeData.education[${i}].year=this.value"></div>
         </div>
         <div class="editor-field"><label class="editor-label">Details / Achievements</label>
           <textarea class="editor-textarea" rows="2" oninput="resumeData.education[${i}].detail=this.value">${e.detail}</textarea></div>
       </div>`;
  });

  // — Contact ———————————————————————————————————
  document.getElementById('e-contactintro').value = contact.intro;
  document.getElementById('contact-editor').innerHTML = '';
  contact.items.forEach((item, i) => {
    document.getElementById('contact-editor').innerHTML +=
      `<div class="entry-block" style="display:grid;grid-template-columns:1fr 2fr 2fr auto;gap:0.8rem;align-items:center;margin-bottom:0.5rem">
         <input class="editor-input" placeholder="Label" value="${item.label}"
                oninput="resumeData.contact.items[${i}].label=this.value">
         <input class="editor-input" placeholder="Display value" value="${item.value}"
                oninput="resumeData.contact.items[${i}].value=this.value">
         <input class="editor-input" placeholder="URL (or blank)" value="${item.href || ''}"
                oninput="resumeData.contact.items[${i}].href=this.value||null">
         <button class="btn-remove" onclick="removeContactItem(${i})">Remove</button>
       </div>`;
  });
}

// — Save ——————————————————————————————————————
function saveAll() {
  // Sync plain text fields (not oninput-bound) to resumeData
  resumeData.basics.name         = document.getElementById('e-name').value;
  resumeData.basics.tagline      = document.getElementById('e-tagline').value;
  resumeData.basics.about        = document.getElementById('e-about').value;
  resumeData.basics.status       = document.getElementById('e-status').value;
  resumeData.contact.intro       = document.getElementById('e-contactintro').value;

  DB.save(resumeData);
  render(resumeData);

  const notice = document.getElementById('saveNotice');
  notice.style.display = 'inline';
  setTimeout(() => notice.style.display = 'none', 3000);
}

// — Add / Remove helpers ——————————————————————
function addStat() {
  resumeData.basics.stats.push({ value: '0', label: 'New Stat' });
  populateEditor(resumeData); switchTab('basics');
}
function removeStat(i) {
  resumeData.basics.stats.splice(i, 1);
  populateEditor(resumeData); switchTab('basics');
}

function addExperience() {
  resumeData.experience.unshift({
    id: Date.now(), company: 'Company Name', role: 'Role Title',
    period: '2024 — Present', location: 'City, Country',
    description: 'Describe your responsibilities and achievements here.',
    tags: 'Skill, Skill, Skill'
  });
  populateEditor(resumeData); switchTab('experience');
}
function removeExperience(i) {
  resumeData.experience.splice(i, 1);
  populateEditor(resumeData); switchTab('experience');
}

function addSkillCategory() {
  resumeData.skills.push({ id: Date.now(), category: 'New Category', items: [{ name: 'New Skill', level: 0.8 }] });
  populateEditor(resumeData); switchTab('skills');
}
function removeSkillCategory(i) {
  resumeData.skills.splice(i, 1);
  populateEditor(resumeData); switchTab('skills');
}
function addSkillItem(ci) {
  resumeData.skills[ci].items.push({ name: 'New Skill', level: 0.7 });
  populateEditor(resumeData); switchTab('skills');
}
function removeSkillItem(ci, ii) {
  resumeData.skills[ci].items.splice(ii, 1);
  populateEditor(resumeData); switchTab('skills');
}

function addEducation() {
  resumeData.education.push({ id: Date.now(), degree: 'Degree Name', school: 'Institution', year: '2024', detail: 'Details here.' });
  populateEditor(resumeData); switchTab('education');
}
function removeEducation(i) {
  resumeData.education.splice(i, 1);
  populateEditor(resumeData); switchTab('education');
}

function addContactItem() {
  resumeData.contact.items.push({ label: 'Label', value: 'Value', href: null });
  populateEditor(resumeData); switchTab('contact');
}
function removeContactItem(i) {
  resumeData.contact.items.splice(i, 1);
  populateEditor(resumeData); switchTab('contact');
}

// Close modal when clicking the backdrop
document.getElementById('editorModal').addEventListener('click', function (e) {
  if (e.target === this) closeEditor();
});

// ─── INIT ──────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  const data = DB.initialize();
  render(data);
});
