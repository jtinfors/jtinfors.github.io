// Renders content.json with the site design (the "tech" theme).
// Older themes can still be previewed with ?theme=<name>, e.g. https://jenstinfors.com/?theme=brutalist

export const DEFAULT_THEME = 'tech';

export const THEMES = [
  'tech',
  'workshop',
  'classic',
  'brutalist',
  'editorial',
  'green',
  'luxury',
  'maximalist',
  'minimalist',
  'organic',
  'playful',
  'latent',
];

function pickTheme() {
  const requested = new URLSearchParams(location.search).get('theme');
  if (THEMES.includes(requested)) return requested;
  return DEFAULT_THEME;
}

function addStylesheet(href) {
  return new Promise((resolve) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.onload = link.onerror = resolve;
    document.head.appendChild(link);
  });
}

async function boot() {
  const name = pickTheme();
  const [content, theme] = await Promise.all([
    fetch('content.json').then((r) => r.json()),
    import(`../themes/${name}/theme.js`),
  ]);

  // Web fonts load in the background (font-display: swap); wait only for layout CSS.
  (theme.fonts || []).forEach(addStylesheet);
  await Promise.all([...(theme.stylesheets || []), `themes/${name}/style.css`].map(addStylesheet));

  document.title = content.meta.title;
  document.documentElement.dataset.theme = name;
  document.body.className = theme.bodyClass || '';
  document.body.innerHTML = theme.render(content);
  theme.init?.(content);
  document.documentElement.classList.add('ready');
}

boot().catch((err) => {
  console.error(err);
  document.documentElement.classList.add('ready');
  document.body.innerHTML = '<p style="font-family:sans-serif;padding:2rem">Jens Tinfors — <a href="https://www.linkedin.com/in/jenstinfors/">LinkedIn</a></p>';
});
