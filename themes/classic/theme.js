// The original gold-header design with the typewriter buzzword heading.
import { each, period, fact, cta } from '../../js/shared.js';

export const stylesheets = ['https://unpkg.com/tachyons@4.10.0/css/tachyons.min.css'];
export const bodyClass = 'w-100 sans-serif bg-white';

export function render(c) {
  return `
  <main>
    <div>
      <article>
        <header class="bg-gold sans-serif">
          <div class="center pa4 ph7-l">
            <h3 class="bg-black-90 ph3 pv1 tracked-tight pointer f2 f1-m f-headline-l measure-narrow lh-title mv0">
              <span class="lh-copy white" id="heading"></span>
              <span class="blink font-light white">|</span>
            </h3>
          </div>
        </header>

        <div class="pa4 ph7-l georgia mw9-l center">
          <div class="intro-clearfix">
            <div class="intro-photo">
              <img src="${c.photo.src}" alt="${c.photo.alt}" />
            </div>
            ${each(c.intro, (p) => `<p class="f3 f3-ns lh-copy measure georgia">${p}</p>`)}
            <p class="f3 f3-ns lh-copy measure georgia">${fact(c)}</p>
          </div>

          <h2 class="f4 fw6 tracked ttu mt4">${c.leadership.heading}</h2>
          <ul class="f4 lh-copy measure">
            ${each(c.leadership.items, (i) => `<li>${i}</li>`)}
          </ul>

          <p class="f4 lh-copy measure b">${cta(c)}</p>

          <h2 id="cv">${c.cv.heading}</h2>

          ${each(c.cv.entries, (e) => `
          <article><a class="link dt w-100 bb b--black-10 pb2 mt2 dim blue" href="${e.url}"><div class="dtc w3"><img src="${e.logo}" class="db w-100" alt="" /></div><div class="dtc v-top pl2"><h1 class="f6 f5-ns fw6 lh-title black mv0">${e.company}</h1><h2 class="f6 fw4 mt2 mb0 black-60">${e.description}</h2><dl class="mt2 f6"><dt class="clip">span</dt><dd class="ml0">${period(e, { sep: ' - ', ongoing: '(ongoing)' })}</dd></dl></div></a></article>`)}
        </div>

        <footer class="pv4 ph3 ph5-ns tc">
          <a class="link hover-silver near-black dib v-mid h2 w2 mr3" href="${c.company.url}" title="${c.company.name} at Bolagsverket"><img src="${c.company.logo}" alt="${c.company.name}"></a>
          <a class="link hover-silver near-black dib v-mid mr3" href="${c.links.linkedin}" title="LinkedIn">LinkedIn</a>
          <a class="link near-black hover-silver dib v-mid mr3" href="${c.links.github}" title="GitHub">GitHub</a>
        </footer>
      </article>
    </div>
  </main>`;
}

// Typewriter heading cycling through shuffled buzzwords.
export function init(c) {
  const shuffle = (a) => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const buzzwords = shuffle([...c.buzzwords]);
  const heading = document.getElementById('heading');
  const blink = document.querySelector('.blink');
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const CHAR_DELAY = 40;
  const WORD_DELAY = 2300;
  let handle;

  const startBlink = () => {
    handle = setInterval(() => {
      blink.style.visibility = blink.style.visibility === 'hidden' ? 'visible' : 'hidden';
    }, 500);
  };
  const stopBlink = () => {
    blink.style.visibility = 'visible';
    clearInterval(handle);
  };

  let index = -1;
  async function replaceHeader() {
    index = (index + 1) % buzzwords.length;
    const next = buzzwords[index];
    stopBlink();
    while (heading.textContent.length > 0) {
      heading.textContent = heading.textContent.slice(0, -1);
      await sleep(CHAR_DELAY);
    }
    for (const ch of next) {
      heading.textContent += ch;
      await sleep(CHAR_DELAY);
    }
    startBlink();
    await sleep(WORD_DELAY);
    replaceHeader();
  }

  startBlink();
  setTimeout(replaceHeader, 4000);
}
