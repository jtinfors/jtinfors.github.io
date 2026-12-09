import { each, period, fact, cta, since, footerLinks } from '../../js/shared.js';

export const fonts = ['https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,700;0,9..144,900;1,9..144,400;1,9..144,700&family=Karla:wght@300;400;500;600&display=swap'];

const year = (e) => (e.end === null ? `${e.start} —` : period(e, { sep: ' –<br>' }));

export function render(c) {
  return `
  <section class="hero">
    <div class="hero-photo-panel">
      <img src="${c.photo.src}" alt="${c.photo.alt}">
    </div>

    <div class="hero-credentials">
      <div class="hero-top">
        <div class="hero-label">${c.company.name}</div>
        <div class="hero-country">${c.location}<br>${c.cta.text}</div>
      </div>

      <div class="hero-middle">
        <span class="hero-years">${c.experience}</span>
        <span class="hero-years-label">Years of experience</span>
        <div class="hero-name">
          ${c.name.first}<br><em>${c.name.last}</em>
        </div>
      </div>

      <div class="hero-bottom">
        <p class="hero-role">
          ${c.role}<br>
          ${c.skills.join(' · ')}<br>
          ${c.tagline}
        </p>
        <a class="hero-cta" href="${c.cta.url}">
          ${c.cta.linkText} <span class="hero-cta-arrow">→</span>
        </a>
      </div>
    </div>
  </section>

  <section class="section bio-section">
    <div class="section-inner">
      <div class="section-eyebrow">Profile</div>
      <div class="bio-layout">
        <div class="bio-text">
          ${each(c.intro, (p) => `<p>${p}</p>`)}
          <p>${fact(c)}</p>
        </div>

        <div class="bio-sidebar">
          <div class="bio-fact">
            <div class="bio-fact-label">On craft</div>
            <blockquote>"${c.quote}"</blockquote>
          </div>

          <div class="bio-stat-row">
            <div class="bio-stat">
              <span class="bio-stat-num">${c.experience}</span>
              <span class="bio-stat-label">Years</span>
            </div>
            <div class="bio-stat">
              <span class="bio-stat-num">${since(c)}</span>
              <span class="bio-stat-label">Since</span>
            </div>
            <div class="bio-stat">
              <span class="bio-stat-num">${c.cv.entries.length}</span>
              <span class="bio-stat-label">Organisations</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="section roles-section">
    <div class="section-inner">
      <div class="section-eyebrow">${c.leadership.heading}</div>
      <div class="roles-grid">
        ${each(c.leadership.items, (i) => `
        <div class="role-item">
          <span class="role-arrow">→</span>
          <span class="role-text">${i}</span>
        </div>`)}
      </div>
      <p class="cta-line">${cta(c)}</p>
    </div>
  </section>

  <section class="section cv-section">
    <div class="section-inner">
      <div class="section-eyebrow">${c.cv.heading}</div>
      ${each(c.cv.entries, (e) => `
      <a class="cv-entry" href="${e.url}">
        <div class="cv-year${e.end === null ? ' active' : ''}">${year(e)}</div>
        <img class="cv-logo" src="${e.logo}" alt="">
        <div>
          <div class="cv-company">${e.company}</div>
          <p class="cv-desc">${e.description}</p>
        </div>
      </a>`)}
    </div>
  </section>

  <footer>
    <div class="footer-copy">
      © ${c.company.name}<br>
      ${c.location}
    </div>
    <div class="footer-links">${footerLinks(c)}</div>
  </footer>`;
}
