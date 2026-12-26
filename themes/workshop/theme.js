// "Workshop" — the Tinfors Creative brand identity: birch & walnut wood tones,
// milk-paint accents, the curl mark, dovetails, end grain, shavings and the rule.
import { each, period, fact, since, ICONS } from '../../js/shared.js';

export const fonts = ['https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Fraunces:ital,opsz,wght,SOFT,WONK@0,9..144,300..900,0..100,0..1;1,9..144,300..900,0..100,0..1&family=Instrument+Sans:wght@400..700&display=swap'];

// The curl: a lowercase t whose crossbar lifts off like a hand-plane shaving.
export const mark = ({ stem = 'var(--walnut)', curl = 'var(--tomato)', label = '', cls = 'mark' } = {}) => `
  <svg class="${cls}" viewBox="14 -4 128 142" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>
    <path d="M50 22 V98 Q50 126 78 126 H90" fill="none" stroke="${stem}" stroke-width="16" stroke-linecap="round"/>
    <path d="M24 56 H100 C124 56 136 34 128 18 C120 2 96 0 86 14 C78 26 86 40 100 38 C110 36 112 24 104 20" fill="none" stroke="${curl}" stroke-width="12" stroke-linecap="round"/>
  </svg>`;

// A single shaving, cut from the curl. Scattered, never in a grid.
export const shaving = (color, style) => `
  <svg class="shaving" aria-hidden="true" viewBox="0 0 60 50" style="${style}">
    <path d="M4 40 H30 C46 40 54 26 48 14 C42 4 28 4 24 14 C20 22 28 30 36 26" fill="none" stroke="${color}" stroke-width="6" stroke-linecap="round"/>
  </svg>`;

// End grain: rings sit slightly off-centre so they never look machined.
export const endGrain = (cls) => `
  <svg class="${cls}" aria-hidden="true" viewBox="0 0 520 520">
    <g fill="none" stroke="currentColor" stroke-width="3">
      <ellipse cx="260" cy="260" rx="22" ry="18"/><ellipse cx="256" cy="262" rx="52" ry="44"/>
      <ellipse cx="252" cy="265" rx="86" ry="76"/><ellipse cx="250" cy="268" rx="124" ry="110"/>
      <ellipse cx="247" cy="270" rx="160" ry="146"/><ellipse cx="244" cy="272" rx="200" ry="184"/>
      <ellipse cx="240" cy="274" rx="238" ry="222"/>
    </g>
  </svg>`;

export const dovetail = (cls = '') => `<div class="dovetail ${cls}" aria-hidden="true"></div>`;

// The rule: a tape-measure edge; the orange notch marks where we are.
export const rule = () => `
  <svg class="rule" aria-hidden="true">
    <defs><pattern id="ruler" width="50" height="56" patternUnits="userSpaceOnUse">
      <line x1="1" y1="20" x2="1" y2="52" stroke="#2A1E16" stroke-width="2"/>
      <line x1="11" y1="20" x2="11" y2="32" stroke="#2A1E16" stroke-width="1.5"/>
      <line x1="21" y1="20" x2="21" y2="32" stroke="#2A1E16" stroke-width="1.5"/>
      <line x1="26" y1="20" x2="26" y2="40" stroke="#2A1E16" stroke-width="1.5"/>
      <line x1="31" y1="20" x2="31" y2="32" stroke="#2A1E16" stroke-width="1.5"/>
      <line x1="41" y1="20" x2="41" y2="32" stroke="#2A1E16" stroke-width="1.5"/>
    </pattern></defs>
    <rect x="0" y="20" width="100%" height="2" fill="#2A1E16"/>
    <rect x="0" y="0" width="100%" height="56" fill="url(#ruler)"/>
    <polygon points="18,0 38,0 28,14" fill="#E0552F"/>
  </svg>`;

export const label = (text) => `<div class="label">${text}</div>`;

// Maker's mark stamp, used as the sign-off in the footer.
export const stamp = (c) => `
  <svg class="stamp" role="img" aria-label="${c.company.name} maker's mark" viewBox="0 0 180 180">
    <defs><path id="stampRing" d="M90,90 m-66,0 a66,66 0 1,1 132,0 a66,66 0 1,1 -132,0"/></defs>
    <circle cx="90" cy="90" r="84" fill="none" stroke="currentColor" stroke-width="3"/>
    <circle cx="90" cy="90" r="52" fill="none" stroke="currentColor" stroke-width="1.5"/>
    <text font-family="DM Mono, monospace" font-size="11" font-weight="500" letter-spacing="2.2" fill="currentColor"><textPath href="#stampRing">${c.company.name.toUpperCase()} · MADE BY HAND &amp; MACHINE ·</textPath></text>
    <g transform="translate(57.5,62) scale(0.42)">
      <path d="M50 22 V98 Q50 126 78 126 H90" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round"/>
      <path d="M24 56 H100 C124 56 136 34 128 18 C120 2 96 0 86 14 C78 26 86 40 100 38 C110 36 112 24 104 20" fill="none" stroke="var(--tomato)" stroke-width="12" stroke-linecap="round"/>
    </g>
  </svg>`;

const PILL_COLORS = ['tomato', 'oak', 'mustard', 'robin'];
const TILTS = [-3, 2, -2, 3, 1, -2, 2, -1];

const years = (e) => period(e, { sep: ' – ', ongoing: 'now' });

export function render(c) {
  const [lead, ...rest] = c.cv.entries;
  return `
  <header class="hero">
    ${endGrain('hero-grain')}
    ${shaving('var(--mustard)', 'left:62%;top:14%;width:72px;transform:rotate(-18deg)')}
    ${shaving('var(--robin)', 'left:78%;top:78%;width:56px;transform:rotate(32deg)')}
    ${shaving('var(--tomato)', 'left:44%;top:9%;width:44px;transform:rotate(150deg)')}

    <nav class="topbar">
      <a class="topbar-brand" href="#top" aria-label="${c.name.full}">${mark({ cls: 'mark mark-sm' })}<span>${c.company.name}</span></a>
      <div class="topbar-links">
        <a href="#profile">Profile</a>
        <a href="#cv">CV</a>
        <a href="${c.cta.url}">Contact</a>
      </div>
    </nav>

    <div class="hero-body" id="top">
      <div class="hero-lockup">
        ${mark({ cls: 'mark mark-hero', label: `${c.company.name} mark` })}
        <div>
          <h1 class="display hero-name">${c.name.first.toLowerCase()}<br>${c.name.last.toLowerCase()}</h1>
          <div class="hero-role">${c.role}</div>
        </div>
      </div>
      <figure class="hero-photo">
        <img src="${c.photo.src}" alt="${c.photo.alt}">
      </figure>
    </div>

    <div class="hero-foot">
      <p class="motto">${c.motto}</p>
      <div class="label hero-meta">${c.location} · ${c.experience} years at the bench<br>${c.tagline}</div>
    </div>
    ${dovetail('dovetail-hero')}
  </header>

  <main>
    <section class="section profile" id="profile">
      <div class="section-head">
        ${label('01 — Profile')}
        <h2 class="display">Hi, I build with AI.</h2>
      </div>
      <div class="profile-grid">
        <div class="prose">${each(c.intro, (p) => `<p>${p}</p>`)}</div>
        <aside class="card card-walnut">
          ${label('On building')}
          <blockquote class="display quote">“${c.quote}”</blockquote>
          <p class="fact">${fact(c)}</p>
        </aside>
      </div>
    </section>

    <section class="section tools">
      <div class="section-head">
        ${label('02 — Tools on the bench')}
        <h2 class="display">What I work with</h2>
      </div>
      <ul class="pills">
        ${each(c.buzzwords, (b, i) => `<li class="pill pill-${PILL_COLORS[i % PILL_COLORS.length]}" style="--tilt:${TILTS[i % TILTS.length]}deg"></li>`)}
      </ul>
    </section>

    <section class="section lead">
      <div class="section-head">
        ${label('03 — How I work')}
        <h2 class="display">${c.leadership.heading}</h2>
      </div>
      <div class="lead-grid">
        <ol class="rules">
          ${each(c.leadership.items, (item, i) => `<li><span class="num">${String(i + 1).padStart(2, '0')}</span><span>${item}</span></li>`)}
        </ol>
        <a class="card card-mustard cta" href="${c.cta.url}">
          ${shaving('var(--tomato)', 'right:36px;top:30px;width:62px;transform:rotate(18deg)')}
          ${shaving('var(--birch)', 'right:118px;top:86px;width:40px;transform:rotate(-70deg)')}
          ${label('From the bench')}
          <span class="display cta-text">${c.cta.text}.</span>
          <span class="cta-foot"><span class="cta-link">${c.cta.linkText} →</span>${mark({ cls: 'mark mark-xs' })}</span>
        </a>
      </div>
    </section>

    <section class="section cv" id="cv">
      <div class="section-head">
        ${label(`04 — ${c.cv.heading}`)}
        <h2 class="display">Since ${since(c)}</h2>
      </div>
      ${rule()}
      <a class="card entry entry-lead" href="${lead.url}">
        <img class="entry-logo" src="${lead.logo}" alt="">
        <div>
          <div class="label">${years(lead)}</div>
          <h3 class="display entry-name">${lead.company}</h3>
          <p>${lead.description}</p>
        </div>
      </a>
      <div class="entries">
        ${each(rest, (e) => `
        <a class="card entry" href="${e.url}">
          <div class="entry-top">
            <img class="entry-logo" src="${e.logo}" alt="">
            <div class="label">${years(e)}</div>
          </div>
          <h3 class="display entry-name">${e.company}</h3>
          <p>${e.description}</p>
        </a>`)}
      </div>
    </section>
  </main>

  <footer class="footer">
    ${dovetail('dovetail-footer')}
    ${endGrain('footer-grain')}
    <div class="footer-inner">
      <div class="footer-sign">
        ${stamp(c)}
        <div>
          <p class="display footer-name">${c.name.full}</p>
          <div class="label">${c.role} · ${c.location}</div>
        </div>
      </div>
      <div class="footer-links">
        <a href="${c.links.linkedin}" title="LinkedIn">${ICONS.linkedin}<span>LinkedIn</span></a>
        <a href="${c.links.github}" title="GitHub">${ICONS.github}<span>GitHub</span></a>
        <a href="${c.company.url}" title="${c.company.name} at Bolagsverket">${mark({ cls: 'mark mark-icon', stem: 'currentColor' })}<span>${c.company.name}</span></a>
      </div>
    </div>
  </footer>`;
}

// Buzzwords are plain text: set them with textContent.
export function init(c) {
  document.querySelectorAll('.pill').forEach((el, i) => { el.textContent = c.buzzwords[i]; });
}
