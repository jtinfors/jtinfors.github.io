// "Tech" — a clean, light design that leads with the consulting offer:
// headline and call to action first, then services, background and experience.
import { each, period, ICONS } from '../../js/shared.js';

export const bodyClass = 'tech';

export const fonts = ['https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500&display=swap'];

// The mark: the {;} hexagon from favicon.ico, drawn as SVG so it stays sharp.
const mark = `
  <svg class="mark" viewBox="0 0 32 32" aria-hidden="true">
    <path d="M16 1.5 28.6 8.75v14.5L16 30.5 3.4 23.25V8.75Z" fill="currentColor"/>
    <text x="16" y="20.4" text-anchor="middle" fill="#fff" font-family="Geist Mono, ui-monospace, monospace" font-size="10.5" font-weight="500">{;}</text>
  </svg>`;

const arrow = `<svg class="arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const years = (e) => period(e, { sep: ' – ', ongoing: 'now' });
const pad = (i) => String(i + 1).padStart(2, '0');

// Short client names for the "worked with" strip (text before any " (" or " /").
const shortName = (e) => e.company.split(/ \(| \//)[0];

export function render(c) {
  const since = Math.min(...c.cv.entries.map((e) => Number(e.start)));
  const clients = [...new Set(c.cv.entries.map(shortName))];

  return `
  <nav class="nav">
    <div class="wrap nav-inner">
      <a class="brand" href="#top">${mark}<span>${c.name.full}</span></a>
      <div class="nav-links">
        <a href="#services">Services</a>
        <a href="#about">About</a>
        <a href="#experience">Experience</a>
        <a class="btn btn-sm" href="${c.cta.url}">${c.cta.button}</a>
      </div>
    </div>
  </nav>

  <header class="hero" id="top">
    <div class="wrap hero-inner">
      <div class="hero-text">
        <p class="status"><span class="dot"></span>${c.cta.text}</p>
        <h1>${c.headline}</h1>
        <p class="lead">${c.lead}</p>
        <div class="actions">
          <a class="btn" href="${c.cta.url}">${c.cta.button} ${arrow}</a>
          <a class="btn btn-ghost" href="#services">${c.services.heading}</a>
        </div>
      </div>
      <figure class="portrait">
        <div class="photo"><img src="${c.photo.src}" alt="${c.photo.alt}"></div>
        <figcaption>
          <strong>${c.name.full}</strong>
          <span>${c.role} · ${c.location}</span>
        </figcaption>
      </figure>
    </div>

    <div class="wrap">
      <dl class="stats">
        <div><dt>${c.experience}</dt><dd>years building software</dd></div>
        <div><dt>${since}</dt><dd>year my career started</dd></div>
        <div><dt>Millions</dt><dd>of users on platforms I&#39;ve built</dd></div>
        <div><dt>Web + mobile</dt><dd>full stack, end to end</dd></div>
      </dl>
      <div class="clients">
        <span class="kicker">Worked with</span>
        <ul>${each(clients, (n) => `<li>${n}</li>`)}</ul>
      </div>
    </div>
  </header>

  <main>
    <section class="section" id="services">
      <div class="wrap">
        <div class="section-head">
          <span class="kicker">// services</span>
          <h2>${c.services.heading}</h2>
          <p>${c.services.lead}</p>
        </div>
        <div class="services">
          ${each(c.services.items, (s, i) => `
          <article class="service">
            <span class="num">${pad(i)}</span>
            <h3>${s.title}</h3>
            <p>${s.text}</p>
          </article>`)}
        </div>
      </div>
    </section>

    <section class="section section-alt" id="about">
      <div class="wrap about">
        <div class="section-head">
          <span class="kicker">// about</span>
          <h2>How I work</h2>
          <ul class="skills">${each(c.skills, (s) => `<li>${s}</li>`)}</ul>
        </div>
        <div class="about-body">
          ${each(c.intro, (p) => `<p>${p}</p>`)}
          <h3>${c.leadership.heading}</h3>
          <ul class="checks">${each(c.leadership.items, (i) => `<li>${i}</li>`)}</ul>
        </div>
      </div>
    </section>

    <section class="section" id="experience">
      <div class="wrap">
        <div class="section-head">
          <span class="kicker">// experience</span>
          <h2>${c.cv.heading}</h2>
        </div>
        <ol class="timeline">
          ${each(c.cv.entries, (e) => `
          <li>
            <span class="when">${years(e)}</span>
            <div>
              <h3><a href="${e.url}">${e.company}</a></h3>
              <p>${e.description}</p>
            </div>
          </li>`)}
        </ol>
      </div>
    </section>

    <section class="contact" id="contact">
      <div class="wrap contact-inner">
        <div>
          <h2>${c.cta.heading}</h2>
          <p>${c.cta.body}</p>
        </div>
        <a class="btn btn-light" href="${c.cta.url}">${c.cta.button} ${arrow}</a>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="wrap footer-inner">
      <span>© ${new Date().getFullYear()} <a href="${c.company.url}">${c.company.name}</a> · ${c.location}</span>
      <span class="social">
        <a href="${c.links.linkedin}" title="LinkedIn">${ICONS.linkedin}</a>
        <a href="${c.links.github}" title="GitHub">${ICONS.github}</a>
      </span>
    </div>
  </footer>`;
}
