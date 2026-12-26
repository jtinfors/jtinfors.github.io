// Renders the Utsikt page from utsikt/content.json in the "workshop" (Tinfors Creative) design.
// Swedish: /utsikt/?lang=sv
import { each, ICONS } from '../js/shared.js';
import { fonts, mark, shaving, endGrain, dovetail, rule, label, stamp } from '../themes/workshop/theme.js';

const LANGS = ['en', 'sv'];
const TOGGLES = ['doors', 'roof', 'evening', 'sizes'];
const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>`;

function viewer(t) {
  const toggle = (key) => `<button type="button" class="tool" data-toggle="${key}">${t[key][0]}</button>`;
  return `
  <div class="viewer">
    <div class="stage" role="application" tabindex="0" aria-label="${t.label}">
      <p class="label stage-note" role="status">${t.loading}</p>
    </div>
    <div class="viewer-bar">
      <div class="tools-row">${TOGGLES.map(toggle).join('')}</div>
      <div class="zoom">
        <button type="button" class="tool tool-icon" data-act="out" aria-label="${t.zoomOut}" title="${t.zoomOut}">${icon('M5 12h14')}</button>
        <button type="button" class="tool tool-icon" data-act="in" aria-label="${t.zoomIn}" title="${t.zoomIn}">${icon('M5 12h14M12 5v14')}</button>
        <button type="button" class="tool tool-icon" data-act="reset" aria-label="${t.reset}" title="${t.reset}">${icon('M5 9a8 8 0 1 1-1 5M5 4v5h5')}</button>
      </div>
    </div>
    <p class="label">${t.hint}</p>
  </div>`;
}

function render(t, site, lang) {
  const other = lang === 'sv' ? 'en' : 'sv';
  return `
  <header class="hero house-hero" id="top">
    ${endGrain('hero-grain')}
    ${shaving('var(--robin)', 'left:49%;top:9%;width:52px;transform:rotate(32deg)')}
    ${shaving('var(--tomato)', 'left:92%;top:36%;width:44px;transform:rotate(150deg)')}
    ${shaving('var(--mustard)', 'left:3%;top:44%;width:60px;transform:rotate(-18deg)')}
    <nav class="topbar">
      <a class="topbar-brand" href="../" aria-label="${site.company.name}">${mark({ cls: 'mark mark-sm' })}<span>${site.company.name}</span></a>
      <div class="topbar-links">
        <a class="wide" href="#look">${t.nav.look}</a>
        <a class="wide" href="#plan">${t.nav.plan}</a>
        <a href="#ask">${t.nav.ask}</a>
        <a href="?lang=${other}" lang="${other}" hreflang="${other}">${other === 'sv' ? 'Svenska' : 'English'}</a>
      </div>
    </nav>
    <div class="house-intro">
      <h1 class="display">${t.hero.heading}</h1>
      <div>
        <p class="house-lead">${t.hero.lead}</p>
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
          <img src="images/${i.image}.jpg" alt="${i.alt}" loading="lazy">
          <figcaption><h3 class="display">${i.title}</h3><p>${i.text}</p></figcaption>
        </figure>`)}
      </div>
      <p class="house-note">${t.look.note}</p>
    </section>

    <section class="section" id="plan">
      <div class="section-head">${label(`02 — ${t.plan.label}`)}<h2 class="display">${t.plan.heading}</h2></div>
      <div class="plan">
        <img src="images/plan.jpg" alt="${t.plan.alt}" loading="lazy">
        ${each(t.plan.rooms, ({ at: [x, y] }, i) => `<span class="dot" style="left:${x}%;top:${y}%" aria-hidden="true">${i + 1}</span>`)}
      </div>
      <p class="label plan-compass">${t.plan.compass}</p>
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
  const stage = document.querySelector('.stage');
  const buttons = Object.fromEntries([...document.querySelectorAll('[data-toggle]')].map((b) => [b.dataset.toggle, b]));
  const state = { open: {}, roof: false, evening: false, sizes: false };
  let view;

  const show = () => {
    const on = { ...state, doors: view.outside.some((d) => state.open[d]) };
    for (const [key, b] of Object.entries(buttons)) {
      b.innerHTML = t[key][+on[key]];
      b.classList.toggle('on', on[key]);
    }
    stage.classList.toggle('evening', state.evening);
    view.set(state);
  };

  try {
    const { createViewer } = await import('./viewer.js');
    view = await createViewer(stage, {
      model: 'utsikt.glb',
      onDoor: (d) => { state.open[d] = !state.open[d]; show(); },
    });
    stage.querySelector('.stage-note').remove();
    show();
  } catch (err) {
    console.error(err);
    document.querySelector('.viewer').classList.add('failed');
    for (const a of ['role', 'aria-label', 'tabindex']) stage.removeAttribute(a);
    stage.innerHTML = `<figure><img src="images/share.jpg" alt="${t.failedAlt}"><figcaption>${t.failed}</figcaption></figure>`;
    return;
  }
  for (const [key, b] of Object.entries(buttons)) {
    b.addEventListener('click', () => {
      if (key === 'doors') {
        const open = !view.outside.some((d) => state.open[d]);
        for (const d of view.outside) state.open[d] = open;
      } else state[key] = !state[key];
      show();
    });
  }
  document.querySelector('.zoom').addEventListener('click', (e) => {
    const act = e.target.closest('button')?.dataset.act;
    if (act === 'in') view.zoom(1 / 1.2);
    if (act === 'out') view.zoom(1.2);
    if (act === 'reset') view.reset();
  });
  stage.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: -0.25, ArrowRight: 0.25 }[e.key];
    if (!step) return;
    e.preventDefault();
    view.turn(step);
  });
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
  startViewer(t.viewer);
}

boot().catch((err) => {
  console.error(err);
  document.documentElement.classList.add('ready');
  document.body.innerHTML = '<p style="font-family:sans-serif;padding:2rem">Tinfors Creative — <a href="../">jenstinfors.com</a></p>';
});
