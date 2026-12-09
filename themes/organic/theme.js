import { each, period, fact, cta, since, upper, footerLinks } from '../../js/shared.js';

export const fonts = ['https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,400;1,700;1,900&family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400;1,600&family=Courier+Prime:ital,wght@0,400;0,700;1,400&display=swap'];

const year = (e) => (e.end === null ? `${e.start}—` : period(e, { sep: '–' }));

// CV layout: first entry featured, second and last as wide cells, the rest as grid cells.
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
      ${wide(second, 'cv-cell-forest')}
      ${each(rest, (e) => `
      <a class="cv-cell" href="${e.url}">
        <div class="cv-cell-year">${year(e)}</div>
        <img class="cv-cell-logo" src="${e.logo}" alt="">
        <div class="cv-cell-company">${upper(e.company)}</div>
        <p class="cv-cell-desc">${e.description}</p>
      </a>`)}
      ${wide(last, 'cv-cell-bark')}
    </div>`;
}

export function render(c) {
  return `
  <div class="hero grain">
    <div class="hero-top">
      <div class="hero-name-block">
        <div class="hero-label">${c.company.name} · ${c.location} · Est. ${since(c)}</div>
        <span class="hero-name-jens">${c.name.first}</span>
        <span class="hero-name-tinfors">${c.name.last}</span>
        <a class="hero-cta" href="${c.cta.url}">${c.cta.text} →</a>
      </div>
      <div class="hero-photo-wrap">
        <div class="hero-photo-blob">
          <img src="${c.photo.src}" alt="${c.photo.alt}">
        </div>
      </div>
    </div>
    <div class="hero-bottom">
      <div class="hero-role">
        <strong>${c.role}</strong>
        ${[...c.skills, c.tagline].join(' · ')}
      </div>
      <div class="hero-years-wrap">
        <span class="hero-years-num">${c.experience}</span>
        <span class="hero-years-label">Years experience</span>
      </div>
    </div>
    <div class="hero-wave"></div>
  </div>

  <section class="bio-section">
    <div class="section-eyebrow">Profile</div>
    <div class="bio-grid">
      <div class="bio-text">
        ${each(c.intro, (p) => `<p>${p}</p>`)}
      </div>
      <div class="bio-aside">
        <div class="bio-aside-inner">
          <div class="bio-aside-label">On building</div>
          <div class="bio-aside-quote">${c.quote}</div>
          <div class="bio-fact">${fact(c)}</div>
        </div>
      </div>
    </div>
  </section>

  <div class="divider-to-dark"></div>

  <section class="leadership-section">
    <div class="leadership-head">
      <div class="section-eyebrow" style="color:var(--sage);">${c.leadership.heading}</div>
      <h2>Leadership</h2>
    </div>
    <div class="leadership-grid">
      ${each(c.leadership.items, (i) => `<div class="l-item"><span class="l-leaf"></span><span class="l-text">${i}</span></div>`)}
    </div>
    <p class="leadership-cta">${cta(c)}</p>
  </section>

  <div class="divider-to-light"></div>

  <section class="cv-section">
    <div class="section-eyebrow">${c.cv.heading}</div>
    <div class="cv-title">Selected<br><span>Work</span></div>
    ${cv(c.cv.entries)}
  </section>

  <footer>
    <div class="footer-monogram">${c.name.first[0]}${c.name.last[0].toLowerCase()}</div>
    <div class="footer-info">
      © ${c.company.name}<br>
      ${c.location}
    </div>
    <div class="footer-links">${footerLinks(c, { logoStyle: 'filter:brightness(4)' })}</div>
  </footer>`;
}
