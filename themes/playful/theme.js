import { each, period, fact, cta, upper, footerLinks } from '../../js/shared.js';

export const fonts = ['https://fonts.googleapis.com/css2?family=Lilita+One&family=Nunito:ital,wght@0,300;0,400;0,600;0,700;0,800;1,400&display=swap'];

const year = (e) => (e.end === null ? `${e.start}—` : period(e, { sep: '–' }));
const ICONS = ['🎯', '🔬', '🏗️', '🤝', '🌱', '📺'];
const CELL_COLORS = 'abcdefg';

// CV layout: first entry featured, second and last as wide dark cells, the rest as colourful cells.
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
      ${each(rest, (e, i) => `
      <a class="cv-cell cv-cell-${CELL_COLORS[i % CELL_COLORS.length]}" href="${e.url}">
        <div class="cv-cell-year">${year(e)}</div>
        <img class="cv-cell-logo" src="${e.logo}" alt="">
        <div class="cv-cell-company">${upper(e.company)}</div>
        <p class="cv-cell-desc">${e.description}</p>
      </a>`)}
      ${wide(last, 'cv-cell-ericsson')}
    </div>`;
}

export function render(c) {
  const last = upper(c.name.last);
  return `
  <div class="hero">
    <div class="hero-left">
      <div class="hero-topline">
        <span class="hero-badge-label">${c.company.name} · ${c.location}</span>
      </div>

      <div class="hero-jens">${upper(c.name.first)}</div>

      <div class="hero-tiles" title="${last}">
        ${each([...last], (ch, i) => `<span class="tile t-${(i % 7) + 1}">${ch}</span>`)}
      </div>

      <div class="hero-bottom-row">
        <div class="hero-role-text">
          <strong>${c.role}</strong>
          ${c.skills.join(' · ')}<br>
          ${c.tagline}
        </div>
        <a class="hero-cta" href="${c.cta.url}">${c.cta.linkText}</a>
      </div>
    </div>

    <div class="hero-right">
      <div style="position:relative; display:inline-block;">
        <span class="deco-star deco-star-1">✦</span>
        <div class="hero-photo">
          <img src="${c.photo.src}" alt="${c.photo.alt}">
        </div>
        <div class="hero-years-badge">
          <span class="hero-years-num">${c.experience}</span>
          <span class="hero-years-label">years</span>
        </div>
        <span class="deco-star deco-star-2">★</span>
        <span class="deco-star deco-star-3">✦</span>
      </div>
    </div>
  </div>

  <section class="bio-section">
    <div class="section-label"><span class="section-label-dot"></span>Profile</div>
    <h2 class="section-h2">Who's this guy?</h2>
    <div class="bio-grid">
      <div class="bio-card-main">
        <div class="bio-text">
          ${each(c.intro, (p) => `<p>${p}</p>`)}
        </div>
      </div>
      <div class="bio-right">
        <div class="bio-quote-card">
          <div class="bio-quote-label">My philosophy</div>
          <div class="bio-quote-text">${c.quote}</div>
        </div>
        <div class="bio-fact-card">${fact(c)}</div>
      </div>
    </div>
  </section>

  <section class="leadership-section">
    <div class="section-label"><span class="section-label-dot"></span>${c.leadership.heading}</div>
    <h2 class="section-h2">Leadership</h2>
    <div class="leadership-grid">
      ${each(c.leadership.items, (item, i) => `
      <div class="l-card">
        <span class="l-card-icon">${ICONS[i % ICONS.length]}</span>
        <span class="l-card-text">${item}</span>
      </div>`)}
    </div>
    <p class="leadership-cta">${cta(c)}</p>
  </section>

  <section class="cv-section">
    <div class="section-label"><span class="section-label-dot"></span>${c.cv.heading}</div>
    <h2 class="section-h2">Selected Work</h2>
    ${cv(c.cv.entries)}
  </section>

  <footer>
    <div class="footer-monogram">${c.name.first[0]}${c.name.last[0]}</div>
    <div class="footer-info">
      © ${c.company.name}<br>
      ${c.location}
    </div>
    <div class="footer-links">${footerLinks(c, { logoStyle: 'filter:grayscale(1)' })}</div>
  </footer>`;
}
