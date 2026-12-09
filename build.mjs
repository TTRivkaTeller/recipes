// Builds the website into _site/ from the recipe files in recipes/.
// Run with:  node build.mjs
import fs from 'node:fs';
import path from 'node:path';

const OUT = '_site';
const SITE_NAME = { en: 'My Cooking Collection', he: 'אוסף הבישולים שלי' };
const TAGLINE = { en: 'Recipes kids love to make and eat', he: 'מתכונים שילדים אוהבים להכין ולאכול' };
const CATS = {
  baking: { en: 'Baking', he: 'אפייה', tint: 'pink' },
  mains: { en: 'Main dishes', he: 'מנות עיקריות', tint: 'yellow' },
  sides: { en: 'Side dishes', he: 'תוספות', tint: 'teal' },
};

const ICON = {
  baking: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h16"/><path d="M5 20v-7h14v7"/><path d="M5 15c2.3 1.4 4.7 1.4 7 0s4.7-1.4 7 0"/><path d="M12 13V9"/><path d="M12 9c-1-1-1-2 0-3 1 1 1 2 0 3z"/></svg>',
  mains: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11h16v5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"/><path d="M2 11h2M20 11h2"/><path d="M9 7c0-1.2 1-1.2 1-2.4M14 7c0-1.2 1-1.2 1-2.4"/></svg>',
  sides: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19c0-8.5 6-14 14-14 0 8-5.5 14-14 14z"/><path d="M5 19l7-7"/></svg>',
  logo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 13h12v6a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z"/><path d="M6 13a4 4 0 0 1 1-7.9A5 5 0 0 1 17 5a4 4 0 0 1 1 8"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
  clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  level: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19V13M12 19V9M19 19V5"/></svg>',
  makes: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><circle cx="12" cy="16" r="3"/></svg>',
  print: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/></svg>',
  share: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/></svg>',
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
  chevron: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
};

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Text in both languages; CSS shows the one that matches the chosen language.
const bi = (o) => `<span class="t-en" lang="en">${esc(o.en)}</span><span class="t-he" lang="he" dir="rtl">${esc(o.he)}</span>`;
// The opposite pairing: shows the other language (used for small subtitles).
const biAlt = (o) => `<span class="x-en" lang="he" dir="rtl">${esc(o.he)}</span><span class="x-he" lang="en" dir="ltr">${esc(o.en)}</span>`;

// ---------- load recipes ----------
const recipes = fs.readdirSync('recipes').filter((f) => f.endsWith('.json')).map((f) => {
  const r = JSON.parse(fs.readFileSync(path.join('recipes', f), 'utf8'));
  r.id = r.id || f.replace(/\.json$/, '');
  if (!CATS[r.category]) throw new Error(`${f}: category must be one of ${Object.keys(CATS).join(', ')}`);
  return r;
}).sort((a, b) => (b.dateAdded || '').localeCompare(a.dateAdded || '') || a.id.localeCompare(b.id));

const isNew = (r) => r.dateAdded && (Date.now() - new Date(r.dateAdded)) / 864e5 < 60;

// ---------- page shell ----------
function page({ title, description, body, bodyClass = '' }) {
  return `<!doctype html>
<html lang="en" dir="ltr" data-lang="en">
<head>
<meta charset="utf-8">
<script>var p=location.pathname;if(location.hostname.slice(-10)==='github.io'&&p.slice(-1)!=='/'&&p.split('/').pop().indexOf('.')<0)location.replace(p+'/'+location.search+location.hash)</script>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta name="theme-color" content="#FF5C8A">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
<link rel="icon" href="assets/favicon.ico">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="assets/styles.css?v=${VERSION}">
<script>try{var l=localStorage.getItem('lang')||((navigator.language||'').slice(0,2)==='he'?'he':'en');document.documentElement.dataset.lang=l;document.documentElement.lang=l;document.documentElement.dir=l==='he'?'rtl':'ltr'}catch(e){}</script>
</head>
<body class="${bodyClass}">
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="bar wrap">
    <a class="brand" href="index.html">
      <span class="brand-mark">${ICON.logo}</span>
      <span class="brand-text"><b>${bi(SITE_NAME)}</b><small>${biAlt(SITE_NAME)}</small></span>
    </a>
    <nav class="top-nav" aria-label="Main">
      <a href="baking.html">${bi(CATS.baking)}</a>
      <a href="mains.html">${bi(CATS.mains)}</a>
      <a href="sides.html">${bi(CATS.sides)}</a>
      <a href="all-recipes.html">${bi({ en: 'All recipes', he: 'כל המתכונים' })}</a>
    </nav>
    <div class="bar-buttons">
      <a class="icon-btn" href="index.html#favourites" aria-label="My favourites">${ICON.heart}</a>
      <button class="lang-btn" type="button" data-lang-toggle><span class="t-en">עברית</span><span class="t-he">English</span></button>
    </div>
  </div>
  <div class="wrap search-wrap">
    <div class="search" role="search">
      ${ICON.search}
      <input type="search" id="search" autocomplete="off" aria-label="Search recipes or ingredients"
        data-ph-en="Search recipes or ingredients…" data-ph-he="חיפוש מתכון או מצרך…" placeholder="Search recipes or ingredients…">
      <div class="search-results" id="search-results" hidden></div>
    </div>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="site-footer">
  <div class="wrap">
    <p><b>${bi(SITE_NAME)}</b> · ${bi(TAGLINE)}</p>
    <p class="small t-en">These recipes have been collected and adapted over time from family, friends, cookbooks and websites. We may not remember every original source, but we're grateful to everyone who has shared them.</p>
    <p class="small t-he" dir="rtl">מתכונים אלה נאספו ועובדו במשך הזמן ממשפחה, חברים, ספרי בישול ואתרי אינטרנט. למרות שאיננו זוכרים את כל המקורות, אנו מודים לכל מי ששיתף אותם.</p>
    <p class="small">© ${new Date().getFullYear()} Rivka Teller et al.</p>
  </div>
</footer>
<script src="assets/app.js?v=${VERSION}" defer></script>
</body>
</html>
`;
}

// ---------- pieces ----------
function tile(r, cls = '') {
  const c = CATS[r.category];
  if (r.image) return `<div class="tile ${cls} tint-${c.tint}"><img src="${esc(r.image)}" alt="" loading="lazy"></div>`;
  return `<div class="tile ${cls} tint-${c.tint}">${ICON[r.category]}</div>`;
}

function card(r) {
  return `<a class="card" href="${r.id}.html" data-cat="${r.category}">
  ${tile(r)}${isNew(r) ? `<span class="badge">${bi({ en: 'New', he: 'חדש' })}</span>` : ''}
  <span class="card-title">${bi(r.title)}</span>
  <span class="card-sub">${biAlt(r.title)}</span>
</a>`;
}

function row(r) {
  return `<a class="row" href="${r.id}.html">
  <span class="row-sq tint-${CATS[r.category].tint}">${ICON[r.category]}</span>
  <span class="row-text"><b>${bi(r.title)}</b><small>${biAlt(r.title)}</small></span>
  <span class="row-go">${ICON.chevron}</span>
</a>`;
}

// ---------- home ----------
function home() {
  const newest = recipes[0];
  const easy = recipes.filter((r) => /easy/i.test(r.level?.en || '')).slice(0, 8);
  const counts = Object.fromEntries(Object.keys(CATS).map((k) => [k, recipes.filter((r) => r.category === k).length]));
  const body = `
<div class="wrap home">
  <section class="hello">
    <h1>${bi({ en: 'What are we cooking today?', he: 'מה מבשלים היום?' })}</h1>
    <p>${bi(TAGLINE)}</p>
  </section>

  <div class="home-grid">
    <a class="feature" href="${newest.id}.html">
      ${tile(newest, 'big')}
      <div class="feature-text">
        <span class="pill-dark">${bi({ en: 'Newest', he: 'הכי חדש' })}</span>
        <span class="feature-title">${bi(newest.title)}</span>
        <span class="feature-desc">${bi(newest.description)}</span>
      </div>
    </a>
    <div class="side-col">
      <div class="cats">
        ${Object.entries(CATS).map(([k, c]) => `<a class="cat tint-${c.tint}" href="${k}.html">${ICON[k]}<b>${bi(c)}</b><small>${bi({ en: `${counts[k]} recipes`, he: `${counts[k]} מתכונים` })}</small></a>`).join('\n        ')}
      </div>
    </div>
  </div>

  <section class="shelf" id="favourites" hidden>
    <div class="shelf-head"><h2>${bi({ en: 'My favourites', he: 'המועדפים שלי' })}</h2></div>
    <div class="scroller" data-favourites></div>
  </section>

  <section class="shelf">
    <div class="shelf-head"><h2>${bi({ en: 'Easy for little chefs', he: 'קל לשפים קטנים' })}</h2><a href="all-recipes.html">${bi({ en: 'All', he: 'הכל' })}</a></div>
    <div class="scroller">${easy.map(card).join('\n')}</div>
  </section>

  <section class="recent">
    <h2>${bi({ en: 'Recently added', he: 'נוספו לאחרונה' })}</h2>
    <div class="rows">${recipes.slice(0, 8).map(row).join('\n')}</div>
    <a class="more" href="all-recipes.html">${bi({ en: `See all ${recipes.length} recipes`, he: `לכל ${recipes.length} המתכונים` })}</a>
  </section>
</div>`;
  return page({ title: `${SITE_NAME.en} | ${SITE_NAME.he}`, description: `${TAGLINE.en}. ${TAGLINE.he}.`, body, bodyClass: 'is-home' });
}

// ---------- list pages ----------
function list(active) {
  const heading = active ? CATS[active] : { en: 'All recipes', he: 'כל המתכונים' };
  const chips = [['all', { en: 'All', he: 'הכל' }, 'all-recipes.html'], ...Object.entries(CATS).map(([k, c]) => [k, c, `${k}.html`])];
  const body = `
<div class="wrap list">
  <h1>${bi(heading)}</h1>
  <nav class="chips" aria-label="Categories">
    ${chips.map(([k, c, href]) => {
      const n = k === 'all' ? recipes.length : recipes.filter((r) => r.category === k).length;
      const on = (active || 'all') === k;
      return `<a class="chip${on ? ' on' : ''}" href="${href}"${on ? ' aria-current="page"' : ''}>${bi(c)} <span class="n">${n}</span></a>`;
    }).join('\n    ')}
  </nav>
  <div class="grid">${recipes.filter((r) => !active || r.category === active).map(card).join('\n')}</div>
</div>`;
  return page({ title: `${heading.en} | ${heading.he} — ${SITE_NAME.en}`, description: `${heading.en} — ${TAGLINE.en}`, body });
}

// ---------- recipe page ----------
function paragraphs(text, lang) {
  return String(text || '').split('\n').filter(Boolean).map((t) => `<p>${esc(t)}</p>`).join('');
}

function ingredientBlock(groups, lang, id) {
  let n = 0;
  return groups.map((g) => `
      ${g.heading ? `<h3>${esc(g.heading)}</h3>` : ''}
      <ul class="ings">
        ${g.items.map((it) => { n++; return `<li><label><input type="checkbox" data-tick="${id}-${lang}-${n}"><span class="box" aria-hidden="true"></span><span class="ing" data-orig="${esc(it)}">${esc(it)}</span></label></li>`; }).join('\n        ')}
      </ul>`).join('');
}

function stepsBlock(steps, lang) {
  return `<ol class="steps">${steps.map((s, i) => `
        <li><span class="num n${i % 4}">${i + 1}</span><div class="step-text">${paragraphs(s, lang)}</div></li>`).join('')}
      </ol>`;
}

function recipePage(r) {
  const c = CATS[r.category];
  const langBlock = (lang) => `
  <div class="lang-block only-${lang}" lang="${lang}" dir="${lang === 'he' ? 'rtl' : 'ltr'}">
    <section class="ingredients panel">
      <div class="panel-head">
        <h2>${lang === 'he' ? 'מצרכים' : 'Ingredients'}</h2>
        <div class="scale" role="group" aria-label="${lang === 'he' ? 'כמות' : 'Amount'}" dir="ltr">
          <button type="button" data-scale="0.5">×½</button><button type="button" data-scale="1" class="on">×1</button><button type="button" data-scale="2">×2</button><button type="button" data-scale="3">×3</button>
        </div>
      </div>
      <p class="hint no-print">${lang === 'he' ? 'סמנו כל מצרך שהכנתם' : 'Tick off each ingredient as you get it ready'}</p>
      ${ingredientBlock(r.ingredients[lang] || [], lang, r.id)}
    </section>
    <section class="method">
      <h2>${lang === 'he' ? 'שלבי הכנה' : 'Steps'}</h2>
      ${stepsBlock(r.steps[lang] || [], lang)}
    </section>
    ${r.tips?.[lang] ? `<section class="tip"><h2>${lang === 'he' ? 'טיפ' : 'Tip'}</h2>${paragraphs(r.tips[lang], lang)}</section>` : ''}
  </div>`;

  const body = `
<article class="recipe" data-id="${r.id}">
  <div class="recipe-hero">
    ${tile(r, 'hero')}
    <a class="back-btn no-print" href="${r.category}.html" aria-label="Back">${ICON.back}</a>
  </div>
  <div class="wrap recipe-wrap">
    <section class="intro">
      <a class="eyebrow" href="${r.category}.html">${bi(c)}</a>
      <h1>${bi(r.title)}</h1>
      <p class="sub-title">${biAlt(r.title)}</p>
      <p class="desc">${bi(r.description)}</p>
      <div class="facts">
        ${r.time?.en ? `<div class="fact tint-yellow">${ICON.clock}<span>${bi(r.time)}</span></div>` : ''}
        ${r.level?.en ? `<div class="fact tint-teal">${ICON.level}<span>${bi(r.level)}</span></div>` : ''}
        ${r.makes?.en ? `<div class="fact tint-pink">${ICON.makes}<span data-makes>${bi(r.makes)}</span></div>` : ''}
      </div>
      <div class="actions no-print">
        <button type="button" class="btn-primary" data-print>${ICON.print}${bi({ en: 'Print', he: 'הדפסה' })}</button>
        <button type="button" class="btn" data-share>${ICON.share}${bi({ en: 'Share', he: 'שיתוף' })}</button>
        <button type="button" class="btn fav" data-fav="${r.id}" aria-pressed="false">${ICON.heart}${bi({ en: 'Favourite', he: 'מועדף' })}</button>
      </div>
    </section>
    <div class="recipe-body">${langBlock('en')}${langBlock('he')}</div>
    <p class="print-foot">${esc(SITE_NAME.en)} · ${esc(SITE_NAME.he)}</p>
  </div>
</article>`;
  return page({ title: `${r.title.en} | ${r.title.he} — ${SITE_NAME.en}`, description: r.description?.en || '', body, bodyClass: 'is-recipe' });
}

// ---------- search index ----------
function searchIndex() {
  const words = (r, lang) => (r.ingredients[lang] || []).flatMap((g) => g.items).join(' · ');
  return recipes.map((r) => ({ id: r.id, c: r.category, t: r.title, i: { en: words(r, 'en'), he: words(r, 'he') } }));
}

// ---------- write ----------
const VERSION = Date.now().toString(36);
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
for (const f of fs.readdirSync('assets')) fs.copyFileSync(path.join('assets', f), path.join(OUT, 'assets', f));
const write = (name, html) => fs.writeFileSync(path.join(OUT, name), html);
write('index.html', home());
write('all-recipes.html', list(null));
for (const k of Object.keys(CATS)) write(`${k}.html`, list(k));
for (const r of recipes) write(`${r.id}.html`, recipePage(r));
write('search.json', JSON.stringify(searchIndex()));
write('404.html', page({ title: 'Not found', description: '', body: `<div class="wrap list"><h1>${bi({ en: 'Oops — that page isn’t here', he: 'אופס — הדף הזה לא קיים' })}</h1><p><a href="index.html">${bi({ en: 'Back to all the recipes', he: 'חזרה לכל המתכונים' })}</a></p></div>` }));
if (fs.existsSync('CNAME')) fs.copyFileSync('CNAME', path.join(OUT, 'CNAME'));
// ---------- installable app (Android: Chrome menu → Install app) + offline ----------
fs.writeFileSync(path.join(OUT, 'manifest.webmanifest'), JSON.stringify({
  id: './',
  name: SITE_NAME.en,
  short_name: 'My Cooking',
  description: `${TAGLINE.en} | ${TAGLINE.he}`,
  lang: 'en',
  start_url: './',
  scope: './',
  display: 'standalone',
  background_color: '#FFFFFF',
  theme_color: '#FF5C8A',
  icons: [
    { src: 'assets/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: 'assets/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: 'assets/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
}, null, 2));

// The service worker keeps a copy of every page on the phone so recipes work without internet.
// VERSION changes on every build, so a new site version replaces the old copies.
fs.writeFileSync(path.join(OUT, 'sw.js'), `// Generated by build.mjs — do not edit by hand.
const CACHE = 'recipes-${VERSION}';
const CORE = ['./', 'index.html', 'all-recipes.html', 'baking.html', 'mains.html', 'sides.html', 'search.json',
  'manifest.webmanifest', 'assets/styles.css?v=${VERSION}', 'assets/app.js?v=${VERSION}', 'assets/favicon.ico',
  'assets/icon-192.png', 'assets/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.allSettled(CORE.map((u) => cache.add(u)));
    try {
      const idx = await (await fetch('search.json')).json();
      await Promise.allSettled(idx.map((r) => cache.add(r.id + '.html')));
    } catch (err) {}
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE && k.startsWith('recipes-')) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isFont = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (url.origin !== location.origin && !isFont) return;
  if (req.mode === 'navigate') {
    // pages: show the saved copy straight away (works offline) and refresh it in the background
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const hit = await cache.match(req, { ignoreSearch: true });
      const fresh = fetch(req).then((res) => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => null);
      return hit || (await fresh) || (await cache.match('index.html')) || Response.error();
    })());
    return;
  }
  // everything else: the saved copy if we have one, otherwise fetch it and keep it
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req);
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
      return res;
    } catch (err) { return Response.error(); }
  })());
});
`);
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
console.log(`Built ${recipes.length} recipes into ${OUT}/`);
