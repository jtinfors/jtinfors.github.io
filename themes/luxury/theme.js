import { each, period, fact, cta, since, footerLinks } from '../../js/shared.js';

export const fonts = ['https://fonts.googleapis.com/css2?family=Cormorant:ital,wght@0,300;0,500;0,700;1,300;1,500;1,700&family=Jost:ital,wght@0,200;0,300;0,400;1,300&display=swap'];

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
            <div class="cv-cell-company">${e.company}</div>
            <p class="cv-cell-desc">${e.description}</p>
          </div>
        </a>`;
  return `
      <a class="cv-featured" href="${first.url}">
        <div class="cv-feat-meta">
          <span class="cv-feat-year">${year(first)}</span>
          <img class="cv-feat-logo" src="${first.logo}" alt="">
        </div>
        <div>
          <div class="cv-feat-company">${first.company}</div>
          <p class="cv-feat-desc">${first.description}</p>
        </div>
      </a>

      <div class="cv-grid">
        ${wide(second, 'cv-cell-dark')}
        ${each(rest, (e) => `
        <a class="cv-cell" href="${e.url}">
          <div class="cv-cell-year">${year(e)}</div>
          <img class="cv-cell-logo" src="${e.logo}" alt="">
          <div class="cv-cell-company">${e.company}</div>
          <p class="cv-cell-desc">${e.description}</p>
        </a>`)}
        ${wide(last, 'cv-cell-noir')}
      </div>`;
}

export function render(c) {
  return `
  <div class="hero">
    <div class="hero-left">
      <div class="hero-provenance">${c.company.name} &nbsp;·&nbsp; ${c.location} &nbsp;·&nbsp; Est. ${since(c)}</div>

      <div class="hero-name-block">
        <span class="hero-first">${c.name.first}</span>
        <div class="hero-hairline"></div>
        <span class="hero-last">${c.name.last}</span>
      </div>

      <div class="hero-bottom">
        <div class="hero-role">
          <strong>${c.role}</strong>
          ${c.skills.join(' &nbsp;·&nbsp; ')}<br>
          ${c.tagline}
        </div>
        <a class="hero-cta" href="${c.cta.url}">${c.cta.text}</a>
      </div>
    </div>

    <div class="hero-right">
      <img src="${c.photo.src}" alt="${c.photo.alt}">
      <div class="hero-years">
        <span class="hero-years-num">${c.experience}</span>
        <span class="hero-years-label">Years</span>
      </div>
    </div>
  </div>

  <section class="bio-section">
    <div class="section-inner">
      <div class="section-header">
        <span class="section-num">01</span>
        <div class="section-divider"></div>
        <h2 class="section-title">Profile</h2>
      </div>
      <div class="bio-grid">
        <div class="bio-text">
          ${each(c.intro, (p) => `<p>${p}</p>`)}
        </div>
        <div class="bio-aside">
          <div class="bio-aside-label">On building</div>
          <div class="bio-aside-quote">${c.quote}</div>
          <div class="bio-fact">${fact(c)}</div>
        </div>
      </div>
    </div>
  </section>

  <section class="leadership-section">
    <div class="section-inner">
      <div class="section-header">
        <span class="section-num" style="color:var(--gold);">02</span>
        <div class="section-divider"></div>
        <h2 class="section-title section-title-light">${c.leadership.heading}</h2>
      </div>
      <div class="leadership-grid">
        ${each(c.leadership.items, (i) => `<div class="l-item"><span class="l-dash">—</span><span class="l-text">${i}</span></div>`)}
      </div>
      <p class="leadership-cta">${cta(c)}</p>
    </div>
  </section>

  <section class="cv-section">
    <div class="section-inner">
      <div class="section-header">
        <span class="section-num">03</span>
        <div class="section-divider"></div>
        <h2 class="section-title">${c.cv.heading}</h2>
      </div>
      ${cv(c.cv.entries)}
    </div>
  </section>

  <footer>
    <div class="footer-inner">
      <div class="footer-monogram">${c.name.first[0]}${c.name.last[0].toLowerCase()}</div>
      <div class="footer-info">
        © ${c.company.name}<br>
        ${c.location}
      </div>
      <div class="footer-links">${footerLinks(c, { logoStyle: 'filter:brightness(4) opacity(0.6)' })}</div>
    </div>
  </footer>`;
}
