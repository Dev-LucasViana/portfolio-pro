/* Utilidades */
const $ = (sel, ctx=document) => ctx.querySelector(sel);
const $$ = (sel, ctx=document) => Array.from(ctx.querySelectorAll(sel));

function setTheme(mode) {
  const root = document.documentElement;
  if (mode === 'system') {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    root.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
  } else {
    root.setAttribute('data-theme', mode);
  }
}

function persistTheme(mode) {
  localStorage.setItem('portfolio_theme', mode);
}

function loadTheme() {
  const stored = localStorage.getItem('portfolio_theme');
  if (stored) return stored;
  return (window.PORTFOLIO_DATA?.settings?.theme) || 'system';
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  persistTheme(next);
}

/* Reveal on scroll */
function setupReveal() {
  const items = $$('.reveal');
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });
  items.forEach(i => io.observe(i));
}

/* Render helpers */
function textToParagraphs(el, text) {
  if (!text) return;
  const parts = Array.isArray(text) ? text : (''+text).split('\n');
  el.innerHTML = parts.map(p => `<p>${p}</p>`).join('');
}

function renderChips(el, items=[]) {
  el.innerHTML = items.map(x => `<li>${x}</li>`).join('');
}

function renderSkills(list, items) {
  list.innerHTML = items.map(s => `<li><span>${s.name || s}</span><small>${s.level ? s.level : ''}</small></li>`).join('');
}

function renderCerts(list, items) {
  list.innerHTML = items.map(c => `<li><a href="${c.url||'#'}" target="_blank" rel="noopener">${c.name}</a> — <small>${c.issuer||''} ${c.year?('· '+c.year):''}</small></li>`).join('');
}

function renderProjects(grid, items) {
  grid.innerHTML = items.map(p => `
    <article class="project card">
      <div class="thumb">${p.image ? `<img src="${p.image}" alt="${p.title}">` : ''}</div>
      <h3>${p.title}</h3>
      <p class="muted">${p.summary}</p>
      <div class="meta">${(p.tags||[]).map(t=>`<span>${t}</span>`).join('')}</div>
      <div style="display:flex; gap:.5rem; margin-top:.5rem;">
        ${p.links?.demo ? `<a class="btn btn--outline" href="${p.links.demo}" target="_blank" rel="noopener">Demo</a>`: ''}
        ${p.links?.repo ? `<a class="btn" href="${p.links.repo}" target="_blank" rel="noopener">Código</a>`: ''}
      </div>
    </article>
  `).join('');
}

function renderTimeline(el, items) {
  el.innerHTML = items.map(i => `
    <article class="item card">
      <div class="when">${i.start} — ${i.end || 'Atual'} ${i.location ? '· ' + i.location : ''}</div>
      <h3>${i.role || i.course} ${i.company ? '· ' + i.company : i.school ? '· ' + i.school : ''}</h3>
      <ul>${(i.details||[]).map(d=>`<li>${d}</li>`).join('')}</ul>
    </article>
  `).join('');
}

function renderSocial(list, items) {
  list.innerHTML = items.map(s => `<li><a target="_blank" rel="noopener" href="${s.url}">${s.name}</a></li>`).join('');
}

function renderContactLinks(list, items) {
  list.innerHTML = items.map(c => `<li><a href="${c.href}" target="_blank" rel="noopener">${c.label}: ${c.value}</a></li>`).join('');
}

/* Contact form (no backend): open mailto) */
function setupContactForm() {
  const form = $('#contactForm');
  const msg = $('#contactMsg');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const name = data.get('name');
    const email = data.get('email');
    const body = encodeURIComponent(data.get('message'));
    const href = `mailto:${window.PORTFOLIO_DATA?.profile?.email}?subject=Contato do portfólio — ${name} (${email})&body=${body}`;
    window.location.href = href;
    msg.textContent = 'Abrindo seu app de email…';
  });
}

/* Menu mobile */
function setupMenu() {
  const btn = $('#menuToggle');
  const list = $('#siteNav');
  btn.addEventListener('click', () => {
    const open = list.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
}

/* Boot */
document.addEventListener('DOMContentLoaded', () => {
  // theme
  setTheme(loadTheme());
  $('#themeToggle').addEventListener('click', toggleTheme);

  setupReveal();
  setupContactForm();
  setupMenu();

  const d = window.PORTFOLIO_DATA;

  // Brand + hero
  $('#brandName').textContent = d.profile.name;
  $('#footerName').textContent = d.profile.name;
  $('#brandRole').textContent = d.profile.role;
  $('#heroName').textContent = d.profile.name;
  $('#heroRole').textContent = `${d.profile.role} • ${d.profile.location}`;
  $('#heroBio').textContent = d.profile.bio;
  $('#profilePhoto').src = d.profile.photo || $('#profilePhoto').src;
  $('#btnCV').href = d.profile.cvUrl || '#';
  $('#btnContato').href = '#contato';
  renderSocial($('#socialList'), d.profile.social);
  $('#year').textContent = new Date().getFullYear();

  // Sobre
  textToParagraphs($('#aboutText'), d.profile.bio);
  renderChips($('#highlights'), d.profile.highlights);

  // Skills
  renderSkills($('#hardSkills'), d.skills.hard);
  renderSkills($('#softSkills'), d.skills.soft.map(s => ({name:s})));
  renderSkills($('#languages'), d.skills.languages);
  renderCerts($('#certs'), d.skills.certifications);

  // Projetos
  renderProjects($('#projectGrid'), d.projects);

  // Experiência / Educação
  renderTimeline($('#timelineExp'), d.experience);
  renderTimeline($('#timelineEdu'), d.education);

  // Contato
  renderContactLinks($('#contactLinks'), d.contact.links);
});
