import { each, period, fact, cta, upper, footerLinks } from '../../js/shared.js';

export const fonts = ['https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Mono:ital,wght@0,300;0,400;0,500;1,300;1,400&display=swap'];

export function render(c) {
  return `
  <div class="page-wrap">

    <div class="topbar">
      <span>${c.company.name}<span class="dot">◆</span>${c.name.full}</span>
      <span>${c.meta.domain}</span>
    </div>

    <header>
      <div class="name-block">
        <span class="name-first">${upper(c.name.first)}</span>
        <span class="name-last">${upper(c.name.last)}</span>
      </div>
      <div class="header-rule">
        <div class="header-role">${c.role}</div>
        <div class="header-meta">
          ${c.location}&nbsp;// ${c.experience} Years<br>
          ${c.cta.text}
        </div>
      </div>
    </header>

    <section class="bio">
      <div class="bio-grid">
        <div class="bio-text">
          ${each(c.intro, (p) => `<p>${p}</p>`)}
          <p>${fact(c)}</p>
        </div>
        <div class="bio-photo-wrap">
          <div class="bio-photo-label">${c.name.full}</div>
          <img src="${c.photo.src}" alt="${c.photo.alt}">
          <div class="bio-photo-caption">${c.location} // ${c.role}</div>
        </div>
      </div>
    </section>

    <section class="leadership">
      <div class="section-label">${c.leadership.heading}</div>
      <div class="leadership-grid">
        ${each(c.leadership.items, (i) => `<div class="leadership-item">${i}</div>`)}
      </div>
      <p class="cta">${cta(c)}</p>
    </section>

    <section class="cv">
      <div class="section-label">${c.cv.heading}</div>
      <div class="cv-list">
        ${each(c.cv.entries, (e) => `
        <a class="cv-entry" href="${e.url}">
          <div class="cv-year${e.end === null ? ' cv-year-current' : ''}">${period(e, { sep: '<br>– ' }).replace(/<br>–$/, '<br>—')}</div>
          <div class="cv-body">
            <div class="cv-head">
              <img class="cv-logo" src="${e.logo}" alt="">
              <span class="cv-company">${e.company}</span>
            </div>
            <p class="cv-desc">${e.description}</p>
          </div>
        </a>`)}
      </div>
    </section>

    <footer>
      <div class="footer-left">
        © ${c.company.name}<br>
        ${c.location}
      </div>
      <div class="footer-links">${footerLinks(c)}</div>
    </footer>

  </div>`;
}
