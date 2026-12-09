import { each, period, cta, since, upper, footerLinks } from '../../js/shared.js';

export const fonts = ['https://fonts.googleapis.com/css2?family=Anton&family=Space+Mono:ital,wght@0,400;0,700;1,400&family=Libre+Baskerville:ital,wght@0,400;1,400&display=swap'];

const year = (e) => (e.end === null ? `${e.start}—` : period(e, { sep: '–' }));

// CV layout: first entry featured, second and last as wide dark cells, the rest as grid cells.
function cv(entries) {
  const [first, second, ...rest] = entries;
  const last = rest.pop();
  const wide = (e, cls) => `
      <a class="${cls}" href="${e.url}">
        <div>
          <div class="cv-cell-year">${year(e)}</div>
          <img class="cv-cell-logo" src="${e.logo}" alt="">
        </div>
        <div>
          <div class="cv-cell-company">${upper(e.company)}</div>
          <p class="cv-cell-desc">${e.description}</p>
        </div>
      </a>`;
  return `
    <a class="cv-featured" href="${first.url}">
      <div>
        <div class="cv-feat-year">${year(first)}</div>
        <img class="cv-feat-logo" src="${first.logo}" alt="">
      </div>
      <div>
        <div class="cv-feat-company">${upper(first.company)}</div>
        <p class="cv-feat-desc">${first.description}</p>
      </div>
    </a>

    <div class="cv-grid">
      ${wide(second, 'cv-cell-dark')}
      ${each(rest, (e) => `
      <a class="cv-cell" href="${e.url}">
        <div class="cv-cell-year">${year(e)}</div>
        <img class="cv-cell-logo" src="${e.logo}" alt="">
        <div class="cv-cell-company">${upper(e.company)}</div>
        <p class="cv-cell-desc">${e.description}</p>
      </a>`)}
      ${wide(last, 'cv-cell-ericsson')}
    </div>`;
}

export function render(c) {
  const [cvFirst, ...cvRest] = c.cv.heading.split(' ');
  return `
  <div class="hero">
    <div class="hero-block"></div>

    <div class="hero-photo">
      <img src="${c.photo.src}" alt="${c.photo.alt}">
    </div>

    <div class="hero-jens">${upper(c.name.first)}</div>
    <div class="hero-tinfors">${upper(c.name.last)}</div>
    <div class="hero-rule"></div>
    <div class="hero-vertical">${upper(`${c.company.name} · ${c.location} · Est. ${since(c)}`)}</div>

    <div class="hero-meta">
      <div class="hero-role-text">
        <strong>${c.role}</strong>
        <span>${[...c.skills, c.tagline].join(' · ')}</span>
      </div>
      <div class="hero-years-block">
        <span class="hero-years-num">${c.experience}</span>
        <span class="hero-years-label">Years</span>
      </div>
      <a class="hero-cta-btn" href="${c.cta.url}">
        ${c.cta.linkText} →
      </a>
    </div>
  </div>

  <section class="bio-section">
    <div class="bio-label-bar">
      <span class="big">PROFILE</span>
      <span class="small">${c.name.full} · ${c.role} · ${c.location}</span>
    </div>
    <div class="bio-body">
      <div class="bio-text">
        ${each(c.intro, (p) => `<p>${p}</p>`)}
      </div>
      <div class="bio-accent">
        <div class="bio-accent-eyebrow">On building</div>
        <div class="bio-accent-quote">${upper(c.quote)}</div>
        <div class="bio-fact-box">${upper(c.randomFact.label)} ${c.randomFact.text}</div>
      </div>
    </div>
  </section>

  <section class="leadership-section">
    <div class="leadership-head">
      <h2>LEADERSHIP</h2>
      <span class="sub">${c.leadership.heading}</span>
    </div>
    <div class="leadership-grid">
      ${each(c.leadership.items, (i) => `<div class="l-item"><span class="l-arrow">→</span><span class="l-text">${i}</span></div>`)}
    </div>
    <p class="leadership-cta">${cta(c)}</p>
  </section>

  <section class="cv-section">
    <div class="cv-title">${upper(cvFirst)}<br><span>${upper(cvRest.join(' '))}</span></div>
    ${cv(c.cv.entries)}
  </section>

  <footer>
    <div class="footer-monogram">${c.name.first[0]}${c.name.last[0]}</div>
    <div class="footer-info">
      © ${c.company.name}<br>
      ${c.location}
    </div>
    <div class="footer-links">${footerLinks(c, { logoStyle: 'filter:brightness(4)' })}</div>
  </footer>`;
}
