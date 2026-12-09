import { each, period, fact, cta, upper, footerLinks } from '../../js/shared.js';

export const fonts = ['https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400;1,700&family=Spectral:ital,wght@0,300;0,400;0,600;1,300;1,400;1,600&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&display=swap'];

const year = (e) => (e.end === null ? `${e.start}<br>ongoing` : period(e, { sep: '<br>– ' }));

export function render(c) {
  const rule = [...c.skills, `${c.experience} Years Experience`, c.cta.text];
  return `
  <div class="folio">
    <span class="folio-left">Portfolio &amp; ${c.cv.heading}</span>
    <span class="folio-center">A profile in technology &amp; craft</span>
    <span class="folio-right" id="current-date"></span>
  </div>

  <header class="masthead">
    <p class="masthead-kicker">${c.role} · ${c.location}</p>
    <div class="masthead-name">${upper(c.name.first)} <em>${upper(c.name.last)}</em></div>
    <div class="masthead-rule">
      <div class="masthead-rule-inner">
        ${rule.map((r) => `<span>${r}</span>`).join('<span class="dot">◆</span>')}
      </div>
    </div>
  </header>

  <section class="feature">
    <div class="feature-layout">
      <div class="feature-body">
        ${each(c.intro, (p) => `<p>${p}</p>`)}
        <p>${fact(c)}</p>
      </div>
      <div class="feature-sidebar">
        <div class="portrait">
          <div class="portrait-flag">
            <span>${c.name.full}</span>
            <span>${c.location}</span>
          </div>
          <img src="${c.photo.src}" alt="${c.photo.alt}">
          <p class="portrait-caption">${c.role}. ${c.tagline}.</p>
        </div>
      </div>
    </div>
  </section>

  <section class="leadership">
    <div class="section-head">
      <h2>${c.leadership.heading}</h2>
    </div>
    <div class="leadership-grid">
      ${each(c.leadership.items, (i) => `<div class="leadership-item">${i}</div>`)}
    </div>
    <p class="cta">${cta(c)}</p>
  </section>

  <section class="cv">
    <div class="section-head">
      <h2>${c.cv.heading}</h2>
    </div>
    <div class="cv-entries">
      ${each(c.cv.entries, (e) => `
      <a class="cv-entry" href="${e.url}">
        <div class="cv-year${e.end === null ? ' cv-year-active' : ''}">${year(e)}</div>
        <img class="cv-logo" src="${e.logo}" alt="">
        <div>
          <div class="cv-company">${e.company}</div>
          <p class="cv-desc">${e.description}</p>
        </div>
      </a>`)}
    </div>
  </section>

  <div class="ornament">◆ &nbsp; ◆ &nbsp; ◆</div>

  <footer>
    <div class="footer-colophon">
      © ${c.company.name}<br>
      ${c.location}
    </div>
    <div class="footer-links">${footerLinks(c)}</div>
  </footer>`;
}

export function init() {
  const now = new Date();
  document.getElementById('current-date').textContent =
    now.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}
