import { each, period, fact, cta, footerLinks } from '../../js/shared.js';

export const fonts = ['https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600&display=swap'];

export function render(c) {
  return `
  <header class="site-header">
    <div class="header-text">
      <div class="name">${c.name.full}</div>
      <div class="tagline">
        ${c.role}<br>
        ${c.location} · ${c.experience} years · ${c.cta.text}
      </div>
    </div>
    <div class="portrait">
      <img src="${c.photo.src}" alt="${c.photo.alt}">
    </div>
  </header>

  <section class="bio">
    ${each(c.intro, (p) => `<p>${p}</p>`)}
    <p>${fact(c)}</p>
    <p class="cta">${cta(c)}</p>
  </section>

  <section>
    <h2>${c.leadership.heading}</h2>
    <ul class="list">
      ${each(c.leadership.items, (i) => `<li>${i}</li>`)}
    </ul>
  </section>

  <section>
    <h2>${c.cv.heading}</h2>
    ${each(c.cv.entries, (e) => `
    <a class="cv-entry" href="${e.url}">
      <div class="cv-year">${period(e)}</div>
      <div>
        <div class="cv-logo-row">
          <img class="cv-logo" src="${e.logo}" alt="">
          <span class="cv-company">${e.company}</span>
        </div>
        <p class="cv-desc">${e.description}</p>
      </div>
    </a>`)}
  </section>

  <footer>
    <div class="footer-left">
      © ${c.company.name}<br>
      ${c.location}
    </div>
    <div class="footer-links">${footerLinks(c)}</div>
  </footer>`;
}
