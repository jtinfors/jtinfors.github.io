// "Latent grain" — craft meets generation. A seeded flow field draws wood grain,
// the portrait is Atkinson-dithered to 1-bit, and the intro streams in like model output.
import { each, period, cta, footerLinks } from '../../js/shared.js';

export const fonts = ['https://fonts.googleapis.com/css2?family=Gloock&family=JetBrains+Mono:wght@400;500&family=Newsreader:ital,opsz,wght@0,6..72,300;0,6..72,400;0,6..72,500;1,6..72,300;1,6..72,400&display=swap'];

const SEED = Math.floor(Math.random() * 99999);
const ACTIVATIONS = [94, 81, 88, 73, 66, 90];

const section = (idx, tag, heading = '') => `
    <header class="sec">
      <span class="sec-idx">${idx}</span>
      <span class="sec-tag">// ${tag}</span>
      ${heading ? `<h2>${heading}</h2>` : ''}
    </header>`;

export function render(c) {
  return `
  <div class="lt">
    <section class="hero">
      <canvas class="grain" aria-hidden="true"></canvas>
      <div class="hero-inner">
        <div class="hero-text">
          <p class="prompt"><span class="prompt-sym">›</span> ${c.company.name} · ${c.location} · seed ${SEED}</p>
          <h1 class="name"><span>${c.name.first}</span><span class="name-last">${c.name.last}<i class="dot"></i></span></h1>
          <p class="role">${c.role}</p>
          <p class="gen"><span class="gen-label">generating</span> <span class="gen-out" id="gen-out"></span><span class="caret"></span></p>
          <ul class="tokens">${each(c.skills, (s) => `<li>${s}</li>`)}<li class="tok-years">${c.experience} yrs</li></ul>
          <a class="hero-cta" href="${c.cta.url}">${c.cta.linkText} <span>→</span></a>
        </div>
        <figure class="portrait">
          <div class="portrait-frame">
            <img src="${c.photo.src}" alt="${c.photo.alt}">
            <canvas class="dither" aria-hidden="true"></canvas>
          </div>
          <figcaption>fig. 1 — portrait</figcaption>
        </figure>
      </div>
    </section>

    <main class="body">
      <section class="intro">
        ${section('01', 'context')}
        <div class="intro-text stream">
          ${each(c.intro, (p) => `<p>${p}</p>`)}
        </div>
        <p class="fact"><span class="fact-mark">/*</span> <em>${c.randomFact.label}</em> ${c.randomFact.text} <span class="fact-mark">*/</span></p>
      </section>

      <blockquote class="quote"><span class="q-mark">“</span>${c.quote}</blockquote>

      <section class="layers">
        ${section('02', 'layers', c.leadership.heading)}
        <ol class="layer-list">
          ${each(c.leadership.items, (item, i) => `
          <li>
            <span class="layer-id">layer_${String(i + 1).padStart(2, '0')}</span>
            <span class="layer-text">${item}</span>
            <span class="layer-act" style="--act:${ACTIVATIONS[i % ACTIVATIONS.length]}%"></span>
          </li>`)}
        </ol>
        <p class="cta">${cta(c)}</p>
      </section>

      <section class="runs">
        ${section('03', 'training data', c.cv.heading)}
        <div class="run-list">
          ${each(c.cv.entries, (e) => `
          <a class="run${e.end === null ? ' run-live' : ''}" href="${e.url}">
            <span class="run-year">${period(e, { sep: ' → ', ongoing: 'now' })}</span>
            <span class="run-body">
              <span class="run-company">${e.company}</span>
              <span class="run-desc">${e.description}</span>
            </span>
            <img class="run-logo" src="${e.logo}" alt="">
          </a>`)}
        </div>
      </section>
    </main>

    <footer class="foot">
      <div class="foot-info">
        <span>© ${c.company.name} · ${c.location}</span>
        <span class="foot-seed">grain seed ${SEED} — generated fresh on every visit</span>
      </div>
      <div class="foot-links">${footerLinks(c)}</div>
    </footer>
  </div>`;
}

/* ── seeded randomness + value noise ───────────────────────── */

function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeNoise(rand) {
  const size = 256;
  const grid = Array.from({ length: size * size }, rand);
  const at = (x, y) => grid[((y & 255) << 8) | (x & 255)];
  const fade = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = fade(x - xi), yf = fade(y - yi);
    const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1);
    return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
  };
}

/* ── wood grain ─────────────────────────────────────────────
   Each line keeps its own track y0 and is displaced, never integrated, so lines
   can't converge or cross: a slow shared wave, plus knots that push lines apart
   with d' = sqrt(d² + r²·g(x)) (monotonic in d). Knots get growth rings. */

function drawGrain(canvas, reduced) {
  const ctx = canvas.getContext('2d');
  let frame;

  function run() {
    cancelAnimationFrame(frame);
    const rand = mulberry32(SEED);
    const noise = makeNoise(rand);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const knots = Array.from({ length: 2 + Math.floor(rand() * 2) }, () => ({
      x: w * (0.08 + rand() * 0.84), y: h * (0.12 + rand() * 0.76), r: 26 + rand() * 46,
    }));

    // Knot push is measured in track space (y0 - k.y), so it never flips sign along a line.
    const wave = (x, y0) => y0 + (noise(x * 0.0022, y0 * 0.0016) - 0.5) * 90 + Math.sin(x * 0.004 + y0 * 0.002) * 10;
    const lineY = (x, y0) => {
      let y = wave(x, y0);
      for (const k of knots) {
        const g = Math.exp(-(((x - k.x) / (k.r * 2.4)) ** 2));
        const d = y0 - k.y;
        y += Math.sign(d || 1) * (Math.sqrt(d * d + k.r * k.r * g * 1.6) - Math.abs(d));
      }
      return y;
    };

    const spacing = 5.5;
    const tracks = [];
    for (let y0 = -120; y0 < h + 120; y0 += spacing * (0.6 + rand() * 0.8)) tracks.push(y0);

    const strokeLine = (y0) => {
      const accent = rand() < 0.02;
      ctx.beginPath();
      for (let x = -10; x <= w + 10; x += 4) {
        const y = lineY(x, y0);
        x === -10 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = accent ? 'rgba(255, 74, 28, 0.6)' : `rgba(22, 19, 15, ${0.06 + rand() * 0.11})`;
      ctx.lineWidth = accent ? 1.1 : 0.5 + rand() * 0.7;
      ctx.stroke();
    };

    const drawKnots = () => {
      for (const k of knots) {
        const kx = k.x, ky = wave(k.x, k.y);
        for (let ring = 1; ring <= 5; ring++) {
          const rr = (k.r * 1.15 * ring) / 5;
          ctx.beginPath();
          ctx.ellipse(kx, ky, rr * 1.9, rr, 0, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(22, 19, 15, ${0.08 + ring * 0.025})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.ellipse(kx, ky, k.r * 0.32, k.r * 0.17, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(22, 19, 15, 0.22)';
        ctx.fill();
      }
    };

    let i = 0;
    const perFrame = reduced ? tracks.length : 5;
    const step = () => {
      for (let n = 0; n < perFrame && i < tracks.length; n++, i++) strokeLine(tracks[i]);
      if (i < tracks.length) frame = requestAnimationFrame(step);
      else drawKnots();
    };
    step();
  }

  run();
  let t;
  let lastW = canvas.clientWidth;
  window.addEventListener('resize', () => {
    clearTimeout(t);
    t = setTimeout(() => { if (canvas.clientWidth !== lastW) { lastW = canvas.clientWidth; run(); } }, 200);
  });
}

/* ── 1-bit portrait ────────────────────────────────────────── */

function dither(canvas, src) {
  const img = new Image();
  img.onload = () => {
    const W = 170, H = Math.round(W * 5 / 4);           // 4:5 frame
    const aspect = W / H;
    let sw = img.width, sh = img.width / aspect;
    if (sh > img.height) { sh = img.height; sw = sh * aspect; }
    const sx = img.width - sw;                          // face sits at the right edge
    const sy = (img.height - sh) * 0.3;
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
    const data = ctx.getImageData(0, 0, W, H);
    const px = data.data;
    const g = new Float32Array(W * H);
    for (let i = 0; i < W * H; i++) {
      const l = 0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2];
      g[i] = Math.min(255, Math.max(0, (l - 128) * 1.4 + 120)); // more contrast, slightly darker
    }
    const spread = [[1, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [0, 2]];
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        const v = g[i] < 128 ? 0 : 255;
        const err = (g[i] - v) / 8;
        g[i] = v;
        for (const [dx, dy] of spread) {
          const nx = x + dx, ny = y + dy;
          if (nx >= 0 && nx < W && ny < H) g[ny * W + nx] += err;
        }
      }
    }
    for (let i = 0; i < W * H; i++) {
      const dark = g[i] === 0;
      px[i * 4] = dark ? 22 : 239; px[i * 4 + 1] = dark ? 19 : 234; px[i * 4 + 2] = dark ? 15 : 224;
      px[i * 4 + 3] = 255;
    }
    ctx.putImageData(data, 0, 0);
    canvas.classList.add('ready');
  };
  img.src = src;
}

/* ── token streaming ───────────────────────────────────────── */

function tokenize(root) {
  let n = 0;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const frag = document.createDocumentFragment();
    for (const part of node.textContent.split(/(\s+)/)) {
      if (!part) continue;
      if (/^\s+$/.test(part)) { frag.append(part); continue; }
      const span = document.createElement('span');
      span.className = 'tok';
      span.style.setProperty('--i', n++);
      span.textContent = part;
      frag.append(span);
    }
    node.replaceWith(frag);
  }
}

/* ── "generating" buzzword ticker ──────────────────────────── */

function ticker(el, words, reduced) {
  const list = [...words].sort(() => Math.random() - 0.5);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  if (reduced) { el.textContent = list[0]; return; }
  (async () => {
    for (let k = 0; ; k = (k + 1) % list.length) {
      for (const ch of list[k]) { el.textContent += ch; await sleep(38 + Math.random() * 40); }
      await sleep(2200);
      while (el.textContent) { el.textContent = el.textContent.slice(0, -1); await sleep(18); }
      await sleep(250);
    }
  })();
}

export function init(c) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  drawGrain(document.querySelector('.lt .grain'), reduced);
  dither(document.querySelector('.lt .dither'), c.photo.src);
  ticker(document.getElementById('gen-out'), c.buzzwords, reduced);

  const stream = document.querySelector('.lt .stream');
  if (reduced || !('IntersectionObserver' in window)) return;
  tokenize(stream);
  stream.classList.add('armed');
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) { stream.classList.add('streamed'); io.disconnect(); }
  }, { rootMargin: '0px 0px -15% 0px' });
  io.observe(stream);
}
