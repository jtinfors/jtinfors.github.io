// Renders the apartment page from lagenhet/content.json in the "workshop" (Tinfors Creative) design.
// Swedish: /lagenhet/?lang=sv
import { each, ICONS } from '../js/shared.js';
import { fonts, mark, shaving, endGrain, dovetail, rule, label, stamp } from '../themes/workshop/theme.js';

const LANGS = ['en', 'sv'];
const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function viewer(t) {
  const act = (name, title, d) => `<button type="button" class="tool tool-icon" data-act="${name}" aria-label="${title}" title="${title}">${icon(d)}</button>`;
  return `
  <div class="viewer">
    <div class="stage loading" role="application" tabindex="0" aria-label="${t.label}">
      <img class="stage-poster" src="images/above.jpg" alt="">
      <p class="label stage-note" role="status">${t.loading}</p>
    </div>
    <div class="viewer-bar">
      <div class="tools-row" role="group">
        <button type="button" class="tool on" data-room="" aria-pressed="true">${t.above}</button>
        ${each(Object.entries(t.rooms), ([id, name]) => `<button type="button" class="tool" data-room="${id}" aria-pressed="false">${name}</button>`)}
      </div>
      <div class="zoom">
        ${act('out', t.zoomOut, 'M5 12h14')}
        ${act('in', t.zoomIn, 'M5 12h14M12 5v14')}
        ${act('reset', t.reset, 'M5 9a8 8 0 1 1-1 5M5 4v5h5')}
        ${act('full', t.full[0], 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5')}
      </div>
    </div>
    <div class="viewer-foot">
      <button type="button" class="tool tool-main" data-act="furniture">${t.furniture[1]}</button>
      <p class="label" data-hint aria-live="polite">${t.hintAbove}</p>
    </div>
  </div>`;
}

// The same picture twice, empty and furnished, with a handle to pull between them.
const compare = (i, t) => `
  <div class="compare" style="--x:50%">
    <img src="images/${i.image}-furnished.jpg" alt="${i.alt}" loading="lazy">
    <img class="compare-empty" src="images/${i.image}-empty.jpg" alt="" loading="lazy">
    <span class="compare-tag" aria-hidden="true">${t.empty}</span>
    <span class="compare-tag compare-tag-right" aria-hidden="true">${t.furnished}</span>
    <span class="compare-line" aria-hidden="true">${icon('M8 7l-5 5 5 5M16 7l5 5-5 5')}</span>
    <input type="range" min="0" max="100" value="50" aria-label="${t.compare}">
  </div>`;

const picture = (i, t) => {
  if (i.compare) return compare(i, t);
  if (i.images) return each(i.images, (src, n) => `<img src="images/${src}.jpg" alt="${i.alts[n]}" loading="lazy">`);
  return `<img src="images/${i.image}.jpg" alt="${i.alt}" loading="lazy">`;
};

function render(t, site, lang) {
  const other = lang === 'sv' ? 'en' : 'sv';
  return `
  <header class="hero flat-hero" id="top">
    ${endGrain('hero-grain')}
    ${shaving('var(--robin)', 'left:52%;top:8%;width:52px;transform:rotate(32deg)')}
    ${shaving('var(--tomato)', 'left:93%;top:34%;width:44px;transform:rotate(150deg)')}
    ${shaving('var(--mustard)', 'left:2%;top:46%;width:60px;transform:rotate(-18deg)')}
    <nav class="topbar">
      <a class="topbar-brand" href="../" aria-label="${site.company.name}">${mark({ cls: 'mark mark-sm' })}<span>${site.company.name}</span></a>
      <div class="topbar-links">
        <a class="wide" href="#look">${t.nav.look}</a>
        <a class="wide" href="#plan">${t.nav.plan}</a>
        <a href="#ask">${t.nav.ask}</a>
        <a href="?lang=${other}" lang="${other}" hreflang="${other}">${other === 'sv' ? 'Svenska' : 'English'}</a>
      </div>
    </nav>
    <div class="flat-intro">
      <h1 class="display">${t.hero.heading}</h1>
      <div>
        <p class="flat-lead">${t.hero.lead}</p>
        <p class="motto">${t.hero.wink}</p>
      </div>
    </div>
    ${viewer(t.viewer)}
    ${dovetail('dovetail-hero')}
  </header>

  <main>
    <section class="section" id="look">
      <div class="section-head">${label(`01 — ${t.look.label}`)}<h2 class="display">${t.look.heading}</h2></div>
      <div class="views">
        ${each(t.look.items, (i) => `
        <figure class="view view-${i.image}">
          ${picture(i, t.look)}
          <figcaption><h3 class="display">${i.title}</h3><p>${i.text}</p></figcaption>
        </figure>`)}
      </div>
      <p class="flat-note">${t.look.note}</p>
    </section>

    <section class="section" id="plan">
      <div class="section-head">${label(`02 — ${t.plan.label}`)}<h2 class="display">${t.plan.heading}</h2></div>
      <div class="plan">
        <img src="images/plan.jpg" width="1382" height="935" alt="${t.plan.alt}" loading="lazy">
        ${each(t.plan.rooms, ({ id, name, at: [x, y] }, i) => `<button type="button" class="dot" data-go="${id}" style="left:${x}%;top:${y}%" aria-label="${t.plan.go}: ${name}">${i + 1}</button>`)}
      </div>
      <p class="label plan-hint">${t.plan.hint}</p>
      <ol class="rooms">${each(t.plan.rooms, (r, i) => `<li><span class="dot" aria-hidden="true">${i + 1}</span><span><strong>${r.name}</strong> ${r.text}</span></li>`)}</ol>
    </section>

    <section class="section" id="size">
      <div class="section-head">${label(`03 — ${t.size.label}`)}<h2 class="display">${t.size.heading}</h2></div>
      ${rule()}
      <dl class="cutlist">${each(t.size.rows, ([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`)}</dl>
    </section>

    <section class="section" id="before">
      <div class="card card-walnut before">
        <div>${label(t.before.label)}<h2 class="display">${t.before.heading}</h2></div>
        <div>${each(t.before.text, (p) => `<p>${p}</p>`)}</div>
      </div>
    </section>

    <section class="section" id="ask">
      <div class="card card-mustard ask">
        ${shaving('var(--tomato)', 'right:44px;top:34px;width:62px;transform:rotate(18deg)')}
        ${label(t.ask.label)}
        <h2 class="display">${t.ask.heading}</h2>
        <p>${t.ask.text}</p>
        <a class="button" href="${site.cta.url}">${t.ask.button}</a>
      </div>
    </section>
  </main>

  <footer class="footer">
    ${dovetail('dovetail-footer')}
    ${endGrain('footer-grain')}
    <div class="footer-inner">
      <div class="footer-sign">
        ${stamp(site)}
        <div><p class="display footer-name">${site.name.full}</p><div class="label">${site.company.name} · ${site.location}</div></div>
      </div>
      <div class="footer-links">
        <a href="${site.links.linkedin}">${ICONS.linkedin}<span>LinkedIn</span></a>
        <a href="${site.links.github}">${ICONS.github}<span>GitHub</span></a>
        <a href="${site.company.url}">${mark({ cls: 'mark mark-icon', stem: 'currentColor' })}<span>${site.company.name}</span></a>
      </div>
    </div>
  </footer>`;
}

async function startViewer(t) {
  const box = document.querySelector('.viewer');
  const stage = box.querySelector('.stage');
  const note = stage.querySelector('.stage-note');
  const roomButtons = [...box.querySelectorAll('[data-room]')];
  const act = (name) => box.querySelector(`[data-act="${name}"]`);
  let furnished = true;
  let view;

  const showRoom = (room) => {
    for (const b of roomButtons) {
      const on = b.dataset.room === room;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
    }
    stage.classList.toggle('inside', Boolean(room));
    box.querySelector('[data-hint]').innerHTML = room ? t.hintInside : t.hintAbove;
  };

  try {
    const { createViewer } = await import('./viewer.js');
    view = await createViewer(stage, {
      base: 'model/',
      onRoom: showRoom,
      onProgress: (p) => { note.textContent = `${t.loading} · ${Math.round(p * 100)} %`; },
    });
    stage.classList.remove('loading');
    note.remove();
  } catch (err) {
    console.error(err);
    box.classList.add('failed');
    for (const a of ['role', 'aria-label', 'tabindex']) stage.removeAttribute(a);
    stage.classList.remove('loading');
    stage.innerHTML = `<figure><img src="images/above.jpg" alt="${t.failedAlt}"><figcaption>${t.failed}</figcaption></figure>`;
    for (const b of document.querySelectorAll('[data-go]')) b.disabled = true;
    return;
  }

  // The buttons sit below the model, so bring the whole of it back into view.
  const look = () => stage.scrollIntoView({ block: 'nearest' });
  for (const b of roomButtons) b.addEventListener('click', () => { view.go(b.dataset.room); look(); });
  act('furniture').addEventListener('click', (e) => {
    furnished = !furnished;
    e.currentTarget.innerHTML = t.furniture[+furnished];
    view.furnish(furnished);
    look();
  });
  act('in').addEventListener('click', () => view.zoom(1 / 1.2));
  act('out').addEventListener('click', () => view.zoom(1.2));
  act('reset').addEventListener('click', () => view.reset());

  const full = act('full');
  if (box.requestFullscreen) {
    full.addEventListener('click', () => (document.fullscreenElement ? document.exitFullscreen() : box.requestFullscreen()).catch(console.error));
    document.addEventListener('fullscreenchange', () => {
      full.title = t.full[+Boolean(document.fullscreenElement)];
      full.setAttribute('aria-label', full.title);
    });
  } else full.hidden = true; // iPhones have no full screen for page elements.

  // The numbers on the floor plan lead into the 3D model.
  for (const b of document.querySelectorAll('[data-go]')) {
    b.addEventListener('click', () => {
      view.go(b.dataset.go);
      box.scrollIntoView({ block: 'nearest' });
      stage.focus({ preventScroll: true });
    });
  }
}

function startCompare() {
  for (const el of document.querySelectorAll('.compare')) {
    el.querySelector('input').addEventListener('input', (e) => el.style.setProperty('--x', `${e.target.value}%`));
  }
}

async function boot() {
  const asked = new URLSearchParams(location.search).get('lang');
  const lang = LANGS.includes(asked) ? asked : 'en';
  const [site, content] = await Promise.all(['../content.json', 'content.json'].map((u) => fetch(u).then((r) => r.json())));
  const t = content[lang];
  for (const href of fonts) document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href }));

  document.documentElement.lang = lang;
  document.title = t.title;
  document.body.innerHTML = render(t, site, lang);
  document.documentElement.classList.add('ready');
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
  startCompare();
  startViewer(t.viewer);
}

boot().catch((err) => {
  console.error(err);
  document.documentElement.classList.add('ready');
  document.body.innerHTML = '<p style="font-family:sans-serif;padding:2rem">Tinfors Creative — <a href="../">jenstinfors.com</a></p>';
});
