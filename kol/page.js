// Renders the Kol page from kol/content.json in the "workshop" (Tinfors Creative) design.
// Swedish: /kol/?lang=sv
import { each, ICONS } from '../js/shared.js';
import { fonts, mark, shaving, endGrain, dovetail, rule, label, stamp } from '../themes/workshop/theme.js';

const LANGS = ['en', 'sv'];
const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>`;

function viewer(t) {
  const toggle = (key) => `<button type="button" class="tool" data-toggle="${key}">${t[key][0]}</button>`;
  return `
  <div class="viewer">
    <div class="stage" role="application" tabindex="0" aria-label="${t.label}">
      <p class="label stage-note" role="status">${t.loading}</p>
    </div>
    <div class="zoom">
      <button type="button" class="tool tool-icon" data-act="out" aria-label="${t.zoomOut}" title="${t.zoomOut}">${icon('M5 12h14')}</button>
      <button type="button" class="tool tool-icon" data-act="in" aria-label="${t.zoomIn}" title="${t.zoomIn}">${icon('M5 12h14M12 5v14')}</button>
      <button type="button" class="tool tool-icon" data-act="reset" aria-label="${t.reset}" title="${t.reset}">${icon('M5 9a8 8 0 1 1-1 5M5 4v5h5')}</button>
    </div>
    <div class="tools-row">${['upper', 'lower', 'apart', 'sizes'].map(toggle).join('')}</div>
    <p class="label">${t.hint}</p>
  </div>`;
}

function order(t, shop, site, lang) {
  const price = shop.priceSek === null ? t.onRequest
    : new Intl.NumberFormat(lang === 'sv' ? 'sv-SE' : 'en-SE', { style: 'currency', currency: 'SEK', maximumFractionDigits: 0 }).format(shop.priceSek);
  const canBuy = shop.priceSek !== null && shop.paymentLink;
  return `
  <section class="section" id="order">
    <div class="card card-mustard order">
      ${shaving('var(--tomato)', 'right:44px;top:34px;width:62px;transform:rotate(18deg)')}
      <div>
        ${label(t.label)}
        <h2 class="display">${canBuy ? t.buy : t.ask}</h2>
      </div>
      <dl class="order-facts">
        <div><dt class="label">${t.price}</dt><dd>${price}${shop.priceSek === null ? '' : ` <small>${t.vat}</small>`}</dd></div>
        ${shop.deliveryWeeks === null ? '' : `<div><dt class="label">${t.delivery}</dt><dd>${t.weeks.replace('{n}', shop.deliveryWeeks)}</dd></div>`}
      </dl>
      ${canBuy ? `
      <form class="buy" action="${shop.paymentLink}" novalidate>
        <label class="check"><input type="checkbox" id="wall-ok"><span>${t.confirm}</span></label>
        <p class="buy-error" role="alert"></p>
        <button class="button">${t.buyButton}</button>
        <p class="order-small">${t.secure}
          ${shop.termsUrl ? ` <a href="${shop.termsUrl}">${t.terms}</a>` : ''}
          ${shop.privacyUrl ? ` <a href="${shop.privacyUrl}">${t.privacy}</a>` : ''}</p>
      </form>` : `
      <p><a class="button" href="${site.cta.url}">${t.askButton}</a></p>`}
    </div>
  </section>`;
}

function render(t, shop, site, lang) {
  const other = lang === 'sv' ? 'en' : 'sv';
  return `
  <header class="hero kol-hero" id="top">
    ${endGrain('hero-grain')}
    ${shaving('var(--robin)', 'left:49%;top:11%;width:52px;transform:rotate(32deg)')}
    ${shaving('var(--tomato)', 'left:88%;top:52%;width:44px;transform:rotate(150deg)')}
    ${shaving('var(--mustard)', 'left:8%;top:58%;width:60px;transform:rotate(-18deg)')}
    <nav class="topbar">
      <a class="topbar-brand" href="../" aria-label="${site.company.name}">${mark({ cls: 'mark mark-sm' })}<span>${site.company.name}</span></a>
      <div class="topbar-links">
        <a class="wide" href="#built">${t.nav.built}</a>
        <a class="wide" href="#size">${t.nav.size}</a>
        <a href="#order">${t.nav.order}</a>
        <a href="?lang=${other}" lang="${other}" hreflang="${other}">${other === 'sv' ? 'Svenska' : 'English'}</a>
      </div>
    </nav>
    <div class="kol-intro">
      <h1 class="display">${t.hero.heading}</h1>
      <div>
        <p class="kol-lead">${t.hero.lead}</p>
        <p class="motto">${t.hero.wink}</p>
      </div>
    </div>
    ${viewer(t.viewer)}
    ${dovetail('dovetail-hero')}
  </header>

  <main>
    <section class="section" id="built">
      <div class="section-head">${label(`01 — ${t.built.label}`)}<h2 class="display">${t.built.heading}</h2></div>
      <div class="joints">
        ${each(t.built.items, (i) => `
        <figure class="joint joint-${i.image}">
          <img src="images/${i.image}.jpg" alt="${i.alt}" loading="lazy">
          <figcaption><h3 class="display">${i.title}</h3><p>${i.text}</p></figcaption>
        </figure>`)}
      </div>
      <p class="kol-note">${t.built.note}</p>
    </section>

    <section class="section" id="size">
      <div class="section-head">${label(`02 — ${t.size.label}`)}<h2 class="display">${t.size.heading}</h2></div>
      ${rule()}
      <dl class="cutlist">${each(t.size.rows, ([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`)}</dl>
      <p class="label">${t.size.order}</p>
    </section>

    <section class="section" id="wall">
      <div class="card card-walnut wall">
        <div>${label(t.wall.label)}<h2 class="display">${t.wall.heading}</h2></div>
        <div>${each(t.wall.text, (p) => `<p>${p}</p>`)}</div>
      </div>
    </section>
    ${order(t.order, shop, site, lang)}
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
  const state = { upper: false, lower: false, apart: false, sizes: false };
  let view;

  const set = (change) => {
    Object.assign(state, change);
    for (const [key, b] of Object.entries(buttons)) {
      b.innerHTML = t[key][+state[key]];
      b.classList.toggle('on', state[key]);
    }
    view?.set(state);
  };
  const toggle = (key) => set({
    [key]: !state[key],
    // Taken apart, the drawers are already out and the outside size means nothing.
    ...(key === 'apart' ? { upper: false, lower: false, sizes: false } : { apart: false }),
  });

  try {
    const { createViewer } = await import('./viewer.js');
    view = await createViewer(stage, { model: 'kol.glb', onDrawer: toggle });
    stage.querySelector('.stage-note').remove();
    view.set(state);
  } catch (err) {
    console.error(err);
    document.querySelector('.viewer').classList.add('failed');
    stage.removeAttribute('role');
    stage.removeAttribute('aria-label');
    stage.removeAttribute('tabindex');
    stage.innerHTML = `<figure><img src="images/share.jpg" alt="${t.failedAlt}"><figcaption>${t.failed}</figcaption></figure>`;
    return;
  }
  for (const [key, b] of Object.entries(buttons)) b.addEventListener('click', () => toggle(key));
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
  const [site, kol] = await Promise.all(['../content.json', 'content.json'].map((u) => fetch(u).then((r) => r.json())));
  const t = kol[lang];
  for (const href of fonts) document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href }));

  document.documentElement.lang = lang;
  document.title = t.title;
  document.body.innerHTML = render(t, kol.shop, site, lang);
  document.documentElement.classList.add('ready');
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();

  document.querySelector('.buy')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (document.getElementById('wall-ok').checked) location.assign(kol.shop.paymentLink);
    else document.querySelector('.buy-error').innerHTML = t.order.confirmError;
  });
  startViewer(t.viewer);
}

boot().catch((err) => {
  console.error(err);
  document.documentElement.classList.add('ready');
  document.body.innerHTML = '<p style="font-family:sans-serif;padding:2rem">Tinfors Creative — <a href="../">jenstinfors.com</a></p>';
});
