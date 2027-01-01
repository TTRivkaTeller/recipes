// Builds the website into _site/ from the recipe files in recipes/.
// Run with:  node build.mjs
import fs from 'node:fs';
import path from 'node:path';

const OUT = '_site';
const SITE_NAME = { en: 'My Cooking Collection', he: 'אוסף הבישולים שלי' };
const SITE_URL = 'https://mycookingcollection.com';
const HOLIDAYS = JSON.parse(fs.readFileSync('holidays.json', 'utf8'));
const HOL_BY = {};
for (const h of HOLIDAYS) for (const id of h.recipes) (HOL_BY[id] ||= []).push(h);
const HE_KIND = { baking: 'מתכון אפייה לילדים', mains: 'מתכון לארוחה משפחתית', sides: 'מתכון לתוספת קלה' };
const HE_KEYS = { baking: ['אפייה עם ילדים', 'מתכוני אפייה לילדים', 'עוגות ועוגיות לילדים'], mains: ['בישול עם ילדים', 'ארוחות משפחתיות', 'מנות עיקריות לילדים'], sides: ['בישול עם ילדים', 'תוספות קלות', 'סלטים ותוספות לילדים'] };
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
  logo: '<svg viewBox="0 -0.95 24 24" aria-hidden="true"><path d="M6 13.2h12l-1.5 6.6a1.6 1.6 0 0 1-1.6 1.3H9.1a1.6 1.6 0 0 1-1.6-1.3z"/><path d="M9.3 13.2l.7 7.9M12 13.2v7.9M14.7 13.2l-.7 7.9"/><path d="M6 13.2a3.6 3.6 0 0 1 .9-7.1A5 5 0 0 1 17.1 6.1a3.6 3.6 0 0 1 .9 7.1"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  holiday: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/><path d="M12 12.6l1.1 2.2 2.4.3-1.75 1.7.4 2.4L12 18.1l-2.15 1.1.4-2.4-1.75-1.7 2.4-.3z" fill="currentColor" stroke-width="1"/></svg>',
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
// every label shows both languages together: English, then Hebrew
const bi = (o) => `<span class="bi"><span class="t-en" lang="en">${esc(o.en)}</span><span class="t-he" lang="he" dir="rtl">${esc(o.he)}</span></span>`;
// a title with its description: English block, then the Hebrew block under it (right to left), titles equally bold
const pairBlock = (title, desc, tag = 'h1', cls = '') => `<div class="lp ${cls}${desc ? ' has-desc' : ''}">
  <${tag} class="lp-title lp-t-en" lang="en" dir="ltr">${esc(title.en)}</${tag}>
  <${tag} class="lp-title lp-t-he" lang="he" dir="rtl">${esc(title.he)}</${tag}>${desc ? `
  <p class="lp-desc lp-d-en" lang="en" dir="ltr">${esc(desc.en || '')}</p>
  <p class="lp-desc lp-d-he" lang="he" dir="rtl">${esc(desc.he || '')}</p>` : ''}
</div>`;
const enT = (o) => `<span class="t-en" lang="en">${esc(o.en)}</span>`;
// The opposite pairing: shows the other language (used for small subtitles).
const biAlt = (o) => `<span lang="he" dir="rtl">${esc(o.he)}</span>`;

// ---------- load recipes ----------
const recipes = fs.readdirSync('recipes').filter((f) => f.endsWith('.json')).map((f) => {
  const r = JSON.parse(fs.readFileSync(path.join('recipes', f), 'utf8'));
  r.id = r.id || f.replace(/\.json$/, '');
  if (!CATS[r.category]) throw new Error(`${f}: category must be one of ${Object.keys(CATS).join(', ')}`);
  return r;
}).sort((a, b) => (b.dateAdded || '').localeCompare(a.dateAdded || '') || a.id.localeCompare(b.id));

const isNew = (r) => r.dateAdded && (Date.now() - new Date(r.dateAdded)) / 864e5 < 60;

// ---------- page shell ----------
function page({ title, description, body, bodyClass = '', path = null, image = '', jsonld = null, type = 'website' }) {
  const url = path === null ? '' : SITE_URL + '/' + path;
  const img = SITE_URL + '/' + (image || 'assets/images/sprinkle-cookies.jpg');
  const seo = (path === null ? '<meta name="robots" content="noindex">\n' : `<link rel="canonical" href="${url}">
<meta property="og:url" content="${url}">
`) + `<meta property="og:type" content="${type}">
<meta property="og:site_name" content="${esc(SITE_NAME.en)} | ${esc(SITE_NAME.he)}">
<meta property="og:image" content="${img}">
<meta property="og:image:width" content="1152"><meta property="og:image:height" content="864">
<meta property="og:locale" content="en_GB"><meta property="og:locale:alternate" content="he_IL">
<meta name="twitter:card" content="summary_large_image">
` + (jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>\n` : '');
  return `<!doctype html>
<html lang="en" dir="ltr" data-lang="bi">
<head>
<meta charset="utf-8">
<script>var p=location.pathname;if(location.hostname.slice(-10)==='github.io'&&p.slice(-1)!=='/'&&p.split('/').length===2)location.replace(p+'/'+location.search+location.hash)</script>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
${seo}<meta name="theme-color" content="#FF5C8A">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png?v=${VERSION}">
<link rel="icon" href="assets/favicon.ico?v=${VERSION}" sizes="any">
<link rel="icon" href="assets/favicon.svg?v=${VERSION}" type="image/svg+xml">
<link rel="preload" href="assets/fredoka-latin.woff2" as="font" type="font/woff2" crossorigin>
<style>${CSS}</style>
<!-- MailerLite Universal (newsletter sign-up form, set up in MailerLite) -->
<script>
// loads after the page has finished, so it never slows the first view
window.ml=window.ml||function(){(ml.q=ml.q||[]).push(arguments)};ml('account','1247851');
addEventListener('load',function(){setTimeout(function(){var s=document.createElement('script');s.async=1;s.src='https://assets.mailerlite.com/js/universal.js';document.head.appendChild(s)},1500)});
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-DDYP31SHQL');addEventListener('load',function(){setTimeout(function(){var s=document.createElement('script');s.async=1;s.src='https://www.googletagmanager.com/gtag/js?id=G-DDYP31SHQL';document.head.appendChild(s)},800)});
</script>
<!-- End MailerLite Universal -->
</head>
<body class="${bodyClass}">
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="bar wrap">
    <a class="brand" href="./">
      <span class="brand-mark">${ICON.logo}</span>
      <span class="brand-text"><b>${enT(SITE_NAME)}</b><small>${biAlt(SITE_NAME)}</small></span>
    </a>
    <div class="bar-search">
    <div class="search" role="search">
        ${ICON.search}
        <input type="search" id="search" autocomplete="off" aria-label="Search recipes or ingredients"
          placeholder="Search · חיפוש">
        <div class="search-results" id="search-results" hidden></div>
      </div>
    </div>
    <nav class="top-nav" aria-label="Main">
      <a href="./?cat=baking">${bi(CATS.baking)}</a>
      <a href="./?cat=mains">${bi(CATS.mains)}</a>
      <a href="./?cat=sides">${bi(CATS.sides)}</a>
      <a href="./">${bi({ en: 'All recipes', he: 'כל המתכונים' })}</a>
    </nav>
    <div class="bar-buttons">
      <a class="icon-btn hol-btn" href="holidays">${bi({ en: 'Holidays', he: 'חגים' })}</a>
      <a class="icon-btn" href="./#favourites" aria-label="My favourites">${ICON.heart}</a>
    </div>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="site-footer">
  <div class="wrap foot">
    <div class="foot-en" lang="en" dir="ltr">
      <p class="foot-name">${esc(SITE_NAME.en)}</p>
      <p class="foot-tag">${esc(TAGLINE.en)}</p>
      <p class="small">These recipes have been collected and adapted over time from family, friends, cookbooks and websites. We may not remember every original source, but we're grateful to everyone who has shared them.</p>
    </div>
    <div class="foot-he" lang="he" dir="rtl">
      <p class="foot-name">${esc(SITE_NAME.he)}</p>
      <p class="foot-tag">${esc(TAGLINE.he)}</p>
      <p class="small">מתכונים אלה נאספו ועובדו במשך הזמן ממשפחה, חברים, ספרי בישול ואתרי אינטרנט. למרות שאיננו זוכרים את כל המקורות, אנו מודים לכל מי ששיתף אותם.</p>
    </div>
    <p class="foot-copy small">© ${new Date().getFullYear()} a justryt production - justryt.co.il</p>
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
  if (r.image) return `<div class="tile ${cls} tint-${c.tint}"><img src="${esc(r.image)}" alt="${esc(r.title.en)} · ${esc(r.title.he)}" loading="lazy"></div>`;
  return `<div class="tile ${cls} tint-${c.tint}">${ICON[r.category]}</div>`;
}

const HOL_DATES = {
  'rosh-hashana': ['2026-09-12', '2027-10-02', '2028-09-21', '2029-09-10', '2030-09-28'],
  chanukah: ['2026-12-05', '2027-12-25', '2028-12-13', '2029-12-02', '2030-12-21'],
  purim: ['2027-03-23', '2028-03-12', '2029-03-01', '2030-03-19'],
  pesach: ['2027-04-22', '2028-04-11', '2029-03-31', '2030-04-18'],
  shavuot: ['2027-06-11', '2028-05-31', '2029-05-20', '2030-06-07'],
};
function holCards(h) { return h.recipes.map((id) => recipes.find((r) => r.id === id)).filter(Boolean); }
function holTitle(h) { return { en: `${h.title.en} recipes`, he: `מתכונים ל${h.title.he}` }; }
function holidaysPage(sel) {
  const pills = HOLIDAYS.map((h) => `<a class="f-cat hol-pill${sel && sel.id === h.id ? ' on' : ''}" href="${h.id}" data-hol="${h.id}" aria-pressed="${!!sel && sel.id === h.id}"><span class="f-name">${bi(h.title)}</span><span class="n">${holCards(h).length}</span></a>`).join('\n        ');
  const sections = HOLIDAYS.map((h) => `<section class="hol-sec" data-hol-sec="${h.id}"${(sel ? sel.id !== h.id : h !== HOLIDAYS[0]) ? ' hidden' : ''}>
    ${pairBlock(holTitle(h), h.description, sel && sel.id === h.id ? 'h1' : 'h2', 'lp-recipe lp-hol')}
    <div class="desk-grid" data-view="list">${holCards(h).map(card).join('\n')}</div>
  </section>`).join('\n');
  const body = `<div class="wrap hol-page"${sel ? '' : ` data-hol-auto='${JSON.stringify(HOL_DATES)}'`}>
    <div class="desk-tools">
      <div class="f-cats hol-pills" role="group" aria-label="Holidays · חגים">
        ${pills}
      </div>
      ${VIEW_TOGGLE}
    </div>
    ${sections}
  </div>`;
  if (!sel) return page({ title: `מתכונים לחגים ולשבת לילדים | Holiday recipes for kids – ${SITE_NAME.en}`, description: 'מתכונים לשבת, ראש השנה, חנוכה, פורים, פסח ושבועות – להכנה עם ילדים, בעברית ובאנגלית. · Holiday recipes for kids in English and Hebrew.', body, bodyClass: 'is-list is-hol', path: 'holidays' });
  const t = holTitle(sel), list = holCards(sel);
  return page({ title: `${t.he} לילדים | ${t.en} for kids – ${SITE_NAME.en}`, description: `${t.he} לילדים: ${sel.description.he} · ${sel.description.en}`, body, bodyClass: 'is-list is-hol', path: sel.id,
    image: list.find((r) => r.image)?.image, jsonld: { '@context': 'https://schema.org', '@type': 'ItemList', name: `${t.en} · ${t.he}`, itemListElement: list.map((r, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_URL}/${r.id}` })) } });
}

const CUISINE = {
  Jewish: ['bagels', 'brownie-hamantaschen', 'chocolate-babka', 'classic-chicken-soup', 'grape-juice-chicken', 'homemade-donuts', 'honey-cake', 'kneidelach', 'potato-kugel', 'potato-latkes', 'tastiest-spelt-challah', 'unstuffed-cabbage'],
  Yemenite: ['yemenite-meat-soup'], 'Middle Eastern': ['resek-tomato-dip', 'cherry-tomato-olive-salad'],
  Italian: ['lasagna', 'pizza-dough', 'quick-focaccia', 'courgettes-tomato-sauce'], Japanese: ['sushi-rice'], Indian: ['chicken-curry'],
  French: ['whole-wheat-crepes', 'basic-meringues'], British: ['shepherds-pie'], Swedish: ['swedish-sticky-chocolate-cake'],
};
const CUISINE_OF = {};
for (const [c, ids] of Object.entries(CUISINE)) for (const id of ids) CUISINE_OF[id] = c;
const stepName = (t) => { const first = t.split(/(?<=[.!?])\s/)[0].replace(/[.!?]+$/, ''); return first.length <= 60 ? first : first.slice(0, 57).replace(/\s+\S*$/, '') + '…'; };

function recipeLd(r) {
  const n = minutes(r);
  const ld = {
    '@context': 'https://schema.org', '@type': 'Recipe',
    name: r.title.en, alternateName: r.title.he,
    description: [r.description?.en, r.description?.he].filter(Boolean).join(' · '),
    url: `${SITE_URL}/${r.id}`,
    datePublished: r.dateAdded,
    author: { '@type': 'Organization', name: SITE_NAME.en, url: SITE_URL + '/' },
    recipeCategory: CATS[r.category]?.en,
    keywords: [r.title.he, r.title.en, 'מתכון לילדים', 'מתכונים לילדים', ...(HE_KEYS[r.category] || []), 'מתכון בעברית ובאנגלית', 'kids recipe', 'family recipe', 'bilingual recipe'].join(', '),
    recipeCuisine: r.cuisine || CUISINE_OF[r.id] || 'American',
    inLanguage: ['en', 'he'],
    recipeYield: r.makes?.en || undefined,
    recipeIngredient: (r.ingredients?.en || []).flatMap((g) => g.items),
    recipeInstructions: (r.steps?.en || []).map((t, i) => ({ '@type': 'HowToStep', position: i + 1, name: stepName(t), text: t, url: `${SITE_URL}/${r.id}#step-${i + 1}` })),
  };
  if (r.image) ld.image = [`${SITE_URL}/${r.image}`];
  if (n) ld.totalTime = `PT${Math.floor(n / 60) ? Math.floor(n / 60) + 'H' : ''}${n % 60 ? (n % 60) + 'M' : ''}`;
  return ld;
}

function minutes(r) {
  const t = r.time?.en || '';
  const h = t.match(/([\d.]+)\s*hour/), m = t.match(/(\d+)\s*min/);
  return Math.round((h ? parseFloat(h[1]) * 60 : 0) + (m ? parseInt(m[1], 10) : 0));
}
function timeBucket(r) { const n = minutes(r); return !n ? '' : n <= 30 ? 'short' : n <= 60 ? 'mid' : 'long'; }
function meta(r) {
  const bits = [r.time, r.level].filter((x) => x?.en);
  if (!bits.length) return '';
  return `<span class="card-meta bi"><span class="t-en" lang="en">${bits.map((b) => esc(b.en)).join(' · ')}</span><span class="t-he" lang="he" dir="rtl">${bits.map((b) => esc(b.he || b.en)).join(' · ')}</span></span>`;
}
const VIEW_TOGGLE = `<div class="view-toggle" role="group" aria-label="View · תצוגה">
  <button type="button" data-view-btn="list" aria-pressed="true" aria-label="List view · תצוגת רשימה"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>
  <button type="button" data-view-btn="grid" aria-pressed="false" aria-label="Big tiles · אריחים גדולים"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg></button>
</div>`;

function card(r) {
  return `<a class="card" href="${r.id}" data-id="${r.id}" data-cat="${r.category}" data-level="${esc((r.level?.en || '').toLowerCase())}" data-time="${timeBucket(r)}">
  ${tile(r)}${isNew(r) ? `<span class="badge">${bi({ en: 'New', he: 'חדש' })}</span>` : ''}
  <span class="card-title">${enT(r.title)}</span>
  <span class="card-sub">${biAlt(r.title)}</span>
  ${meta(r)}
</a>`;
}

function row(r) {
  return `<a class="row" href="${r.id}">
  <span class="row-sq tint-${CATS[r.category].tint}">${ICON[r.category]}</span>
  <span class="row-text"><b>${enT(r.title)}</b><small>${biAlt(r.title)}</small></span>
  <span class="row-go">${ICON.chevron}</span>
</a>`;
}

// ---------- home ----------
function home() {
  const newest = recipes[0];
  const easy = recipes.filter((r) => /easy/i.test(r.level?.en || '')).slice(0, 8);
  const counts = Object.fromEntries(Object.keys(CATS).map((k) => [k, recipes.filter((r) => r.category === k).length]));
  const levels = [['very easy', { en: 'Very easy', he: 'קל מאוד' }], ['easy', { en: 'Easy', he: 'קל' }], ['medium', { en: 'Medium', he: 'בינוני' }]]
    .filter(([k]) => recipes.some((r) => (r.level?.en || '').toLowerCase() === k));
  const times = [['short', { en: 'Under 30 min', he: 'עד חצי שעה' }], ['mid', { en: 'Under an hour', he: 'עד שעה' }], ['long', { en: 'Longer', he: 'יותר משעה' }]];
  const catBtn = (k, label, n, on) => `<button type="button" class="f-cat${on ? ' on' : ''}${k !== 'all' ? ' tint-' + CATS[k].tint + '-on' : ''}" data-f-cat="${k}" aria-pressed="${on}"><span class="f-name">${bi(label)}</span><span class="n">${n}</span></button>`;
  const desk = `
<div class="wrap home-desk">
  <aside class="filters" aria-label="${'Filters'}">
    <button type="button" class="f-fav" data-f-fav hidden aria-pressed="false">${ICON.heart}<span class="f-name">${bi({ en: 'My favourites', he: 'המועדפים שלי' })}</span></button>
  </aside>
  <div class="desk-main">
    ${pairBlock(TAGLINE, null, 'h1', 'desk-hello tag-only')}
    <div class="desk-head"><h2 data-f-heading>${bi({ en: 'All recipes', he: 'כל המתכונים' })}</h2><span class="desk-count bi"><span class="t-en" lang="en"><b data-n>${recipes.length}</b> recipes</span><span class="t-he" lang="he" dir="rtl"><b data-n>${recipes.length}</b> מתכונים</span></span></div>
    <div class="desk-tools">
      <div class="f-cats" role="group" aria-label="Categories">
        ${catBtn('all', { en: 'All recipes', he: 'כל המתכונים' }, recipes.length, true)}
        ${Object.entries(CATS).map(([k, c]) => catBtn(k, c, counts[k], false)).join('\n        ')}
      </div>
      ${VIEW_TOGGLE}
    </div>
    <div class="desk-grid" data-view="list">${recipes.map(card).join('\n')}</div>
    <div class="desk-empty" data-f-empty hidden>
      <div class="de-card" data-empty-filter><div class="de-en" lang="en" dir="ltr"><b>No recipes match</b><span>Try fewer filters.</span></div><div class="de-he" lang="he" dir="rtl"><b>אין מתכונים מתאימים</b><span>נסו פחות סינונים.</span></div></div>
      <div class="de-card" data-empty-fav hidden>${ICON.heart}<div class="de-en" lang="en" dir="ltr"><b>No favourites yet</b><span>Tap the heart on any recipe to save it here.</span></div><div class="de-he" lang="he" dir="rtl"><b>עדיין אין מועדפים</b><span>לחצו על הלב במתכון כדי לשמור אותו כאן.</span></div></div>
    </div>
  </div>
</div>`;
  const body = desk;
  return page({ title: `${SITE_NAME.he} | ${SITE_NAME.en} – מתכונים לילדים בעברית ובאנגלית`, description: `${TAGLINE.he}: מתכונים קלים לבישול ואפייה עם ילדים, בעברית ובאנגלית זה לצד זה. ${TAGLINE.en}, in English and Hebrew side by side.`, body, bodyClass: 'is-home', path: '', jsonld: { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME.en, alternateName: SITE_NAME.he, url: SITE_URL + '/', inLanguage: ['he', 'en'], description: 'מתכונים לילדים בעברית ובאנגלית · Bilingual recipes kids love to make and eat' } });
}

// ---------- list pages ----------
function redirectPage(cat) {
  const to = cat ? `./?cat=${cat}` : './';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(SITE_NAME.en)}</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${to}"><script>location.replace(${JSON.stringify(to)});</script></head><body><p><a href="${to}">${esc(SITE_NAME.en)} · ${esc(SITE_NAME.he)}</a></p></body></html>`;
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
  const he = (t) => `<span lang="he" dir="rtl">${t}</span>`;
  const en = (t) => `<span lang="en" dir="ltr">${t}</span>`;
  let n = 0;
  const ingGroups = (r.ingredients.en || []).map((g, gi) => {
    const hg = (r.ingredients.he || [])[gi] || { items: [] };
    return `
      ${g.heading || hg.heading ? `<h3 class="bi-pair">${en(esc(g.heading || ''))}${he(esc(hg.heading || ''))}</h3>` : ''}
      <ul class="bi-ings">
        ${g.items.map((it, i) => { n++; return `<li><label><input type="checkbox" data-tick="${r.id}-${n}"><span class="box" aria-hidden="true"></span><span class="ing" lang="en" dir="ltr" data-orig="${esc(it)}">${esc(it)}</span><span class="ing" lang="he" dir="rtl" data-orig="${esc(hg.items[i] || '')}">${esc(hg.items[i] || '')}</span></label></li>`; }).join('\n        ')}
      </ul>`;
  }).join('');
  const steps = (r.steps.en || []).map((st, i) => `
        <li id="step-${i + 1}"><div class="bi-en" lang="en" dir="ltr">${paragraphs(st)}</div><span class="num n${i % 4}">${i + 1}</span><div class="bi-he" lang="he" dir="rtl">${paragraphs((r.steps.he || [])[i] || '')}</div></li>`).join('');
  const tip = r.tips?.en || r.tips?.he ? `
    <section class="tip bi-tip">
      <div lang="en" dir="ltr"><h2>Tip</h2>${paragraphs(r.tips.en || '')}</div>
      <div lang="he" dir="rtl"><h2>טיפ</h2>${paragraphs(r.tips.he || '')}</div>
    </section>` : '';
  const biBody = `
  <div class="bi-body">
    <section class="ingredients panel">
      <div class="panel-head">
        <h2 class="bi-pair">${en('Ingredients')}${he('מצרכים')}</h2>
        <div class="scale" role="group" aria-label="Amount" dir="ltr">
          <button type="button" data-scale="0.5">×½</button><button type="button" data-scale="1" class="on">×1</button><button type="button" data-scale="2">×2</button><button type="button" data-scale="3">×3</button>
        </div>
      </div>
      <p class="hint no-print">${bi({ en: 'Tick off each ingredient as you get it ready', he: 'סמנו כל מצרך שהכנתם' })}</p>
      ${ingGroups}
    </section>
    <section class="method">
      <h2 class="bi-pair">${en('Steps')}${he('שלבי הכנה')}</h2>
      <ol class="bi-steps">${steps}
      </ol>
    </section>
    ${tip}
  </div>`;

  const body = `
<article class="recipe" data-id="${r.id}">
  <div class="recipe-hero">
    ${tile(r, 'hero')}
    <a class="back-btn no-print" href="./?cat=${r.category}" aria-label="Back">${ICON.back}</a>
    <div class="hero-tools no-print">
      <button type="button" class="tool tool-print" data-print aria-label="Print · הדפסה">${ICON.print}</button>
      <button type="button" class="tool" data-share aria-label="Share · שיתוף">${ICON.share}</button>
      <button type="button" class="tool fav" data-fav="${r.id}" aria-pressed="false" aria-label="Favourite · מועדף">${ICON.heart}</button>
    </div>
  </div>
  <div class="wrap recipe-wrap">
    <div class="crumb-row no-print">
  <nav class="crumbs no-print" aria-label="Breadcrumb"><a href="./">${bi({ en: 'Home', he: 'בית' })}</a><span aria-hidden="true">›</span><a href="./?cat=${r.category}">${bi(c)}</a></nav>
      <div class="actions">
        <button type="button" class="btn-primary" data-print>${ICON.print}${bi({ en: 'Print', he: 'הדפסה' })}</button>
        <button type="button" class="btn" data-share>${ICON.share}${bi({ en: 'Share', he: 'שיתוף' })}</button>
        <button type="button" class="btn fav" data-fav="${r.id}" aria-pressed="false">${ICON.heart}${bi({ en: 'Favourite', he: 'מועדף' })}</button>
      </div>
    </div>
    <div class="recipe-top">
    <div class="side-tile no-print">${tile(r, 'side')}</div>
    <section class="intro">
      <a class="eyebrow" href="./?cat=${r.category}">${bi(c)}</a>
      ${pairBlock(r.title, r.description, 'h1', 'lp-recipe')}
      <div class="facts">
        ${r.time?.en ? `<div class="fact tint-yellow">${ICON.clock}<span>${bi(r.time)}</span></div>` : ''}
        ${r.level?.en ? `<div class="fact tint-teal">${ICON.level}<span>${bi(r.level)}</span></div>` : ''}
        ${r.makes?.en ? `<div class="fact tint-pink">${ICON.makes}<span data-makes>${bi(r.makes)}</span></div>` : ''}
      </div>
      ${(HOL_BY[r.id] || []).length ? `<div class="hol-chips no-print">${HOL_BY[r.id].map((h) => `<a class="hol-chip" href="${h.id}"><span aria-hidden="true">${h.emoji}</span>${bi(h.title)}</a>`).join('')}</div>` : ''}
    </section>
    </div>
    <div class="recipe-body">${biBody}</div>
    <p class="print-foot"><span lang="en" dir="ltr">${esc(SITE_NAME.en)}</span><span lang="he" dir="rtl">${esc(SITE_NAME.he)}</span></p>
  </div>
</article>`;
  return page({ title: `${r.title.en} | ${r.title.he} – ${HE_KIND[r.category] || 'מתכון לילדים'} | ${SITE_NAME.en}`, description: [r.description?.he ? `${r.title.he}: ${r.description.he} מתכון קל לילדים, בעברית ובאנגלית.` : '', r.description?.en].filter(Boolean).join(' · '), body, bodyClass: 'is-recipe', path: r.id, image: r.image, type: 'article', jsonld: recipeLd(r) });
}

// ---------- search index ----------
function searchIndex() {
  const words = (r, lang) => (r.ingredients[lang] || []).flatMap((g) => g.items).join(' · ');
  return recipes.map((r) => ({ id: r.id, c: r.category, t: r.title, i: { en: words(r, 'en'), he: words(r, 'he') } }));
}

// ---------- write ----------
const VERSION = Date.now().toString(36);
// fonts are hosted with the site and the styles go inside each page, so nothing blocks the first paint
const FONTS = [
  ['hebrew', 'U+0307-0308,U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F'],
  ['latin-ext', 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF'],
  ['latin', 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'],
].map(([n, r]) => `@font-face{font-family:'Fredoka';font-style:normal;font-display:swap;font-weight:300 700;src:url(assets/fredoka-${n}.woff2) format('woff2');unicode-range:${r}}`).join('');
const CSS = FONTS + fs.readFileSync('assets/styles.css', 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '\n').replace(/\s*([{};:,>])\s*/g, '$1').replace(/;}/g, '}');
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
fs.cpSync('assets', path.join(OUT, 'assets'), { recursive: true });
const write = (name, html) => fs.writeFileSync(path.join(OUT, name), html);
write('index.html', home());
for (const h of HOLIDAYS) write(`${h.id}.html`, holidaysPage(h));
write('holidays.html', holidaysPage(null));
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  [`  <url><loc>${SITE_URL}/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>`,
   `  <url><loc>${SITE_URL}/holidays</loc><priority>0.9</priority></url>`, ...HOLIDAYS.map((h) => `  <url><loc>${SITE_URL}/${h.id}</loc><priority>0.9</priority></url>`),
   ...recipes.map((r) => `  <url><loc>${SITE_URL}/${r.id}</loc>${r.dateAdded ? `<lastmod>${r.dateAdded}</lastmod>` : ''}<priority>0.8</priority></url>`)].join('\n') + `\n</urlset>\n`);
write('all-recipes.html', redirectPage(null));
for (const k of Object.keys(CATS)) write(`${k}.html`, redirectPage(k));
for (const r of recipes) write(`${r.id}.html`, recipePage(r));
write('search.json', JSON.stringify(searchIndex()));
// a missing page can be at any depth, so it resolves its links from the site root
write('404.html', page({ title: 'Not found', description: '', body: `<div class="wrap list notfound"><h1>${bi({ en: 'Oops — that page isn’t here', he: 'אופס — הדף הזה לא קיים' })}</h1><p><a href="./">${bi({ en: 'Back to all the recipes', he: 'חזרה לכל המתכונים' })}</a></p></div>` }).replace('<head>', '<head>\n<base href="/">'));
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
    { src: `assets/icon-192.png?v=${VERSION}`, sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: `assets/icon-512.png?v=${VERSION}`, sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: `assets/icon-maskable-512.png?v=${VERSION}`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
}, null, 2));

// The service worker keeps a copy of every page on the phone so recipes work without internet.
// VERSION changes on every build, so a new site version replaces the old copies.
fs.writeFileSync(path.join(OUT, 'sw.js'), `// Generated by build.mjs — do not edit by hand.
const CACHE = 'recipes-${VERSION}';
const CORE = ['./', 'all-recipes', 'baking', 'mains', 'sides', 'holidays', ${HOLIDAYS.map((h) => `'${h.id}'`).join(', ')}, 'search.json',
  'manifest.webmanifest', 'assets/fredoka-latin.woff2', 'assets/app.js?v=${VERSION}', 'assets/favicon.ico',
  'assets/icon-192.png', 'assets/icon-512.png',
  ...${JSON.stringify(fs.existsSync('assets/images') ? fs.readdirSync('assets/images').filter((f) => !f.startsWith('.')).map((f) => 'assets/images/' + f) : [])}];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.allSettled(CORE.map((u) => cache.add(u)));
    try {
      const idx = await (await fetch('search.json')).json();
      await Promise.allSettled(idx.map((r) => cache.add(r.id)));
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
      const p = url.pathname;
      const hit = (await cache.match(req, { ignoreSearch: true })) || (await cache.match(p.endsWith('/') ? './' : p.slice(1)));
      const fresh = fetch(req).then((res) => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => null);
      return hit || (await fresh) || (await cache.match('./')) || Response.error();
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
fs.writeFileSync(path.join(OUT, '_headers'), '/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n');
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
console.log(`Built ${recipes.length} recipes into ${OUT}/`);
