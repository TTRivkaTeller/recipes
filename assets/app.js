/* My Cooking Collection — small helpers: language, search, favourites, scaling, print, share */
(function () {
  'use strict';
  var root = document.documentElement;
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var lang = function () { return 'en'; };
  var CAT = { baking: { en: 'Baking', he: 'אפייה', tint: 'pink' }, mains: { en: 'Main dishes', he: 'מנות עיקריות', tint: 'yellow' }, sides: { en: 'Side dishes', he: 'תוספות', tint: 'teal' } };
  var SVG = {"baking": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M4 20h16\"/><path d=\"M5 20v-7h14v7\"/><path d=\"M5 15c2.3 1.4 4.7 1.4 7 0s4.7-1.4 7 0\"/><path d=\"M12 13V9\"/><path d=\"M12 9c-1-1-1-2 0-3 1 1 1 2 0 3z\"/></svg>", "mains": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M4 11h16v5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z\"/><path d=\"M2 11h2M20 11h2\"/><path d=\"M9 7c0-1.2 1-1.2 1-2.4M14 7c0-1.2 1-1.2 1-2.4\"/></svg>", "sides": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M5 19c0-8.5 6-14 14-14 0 8-5.5 14-14 14z\"/><path d=\"M5 19l7-7\"/></svg>"};
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function toast(msg) {
    var t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2200);
  }

  /* the whole site shows English and Hebrew together */

  /* ---------- recipe index (for search and favourites) ---------- */
  var indexPromise = null;
  function getIndex() {
    if (!indexPromise) indexPromise = fetch('search.json').then(function (r) { return r.json(); }).catch(function () { return []; });
    return indexPromise;
  }

  /* ---------- search ---------- */
  var input = document.getElementById('search');
  var box = document.getElementById('search-results');
  var lastQuery = '';
  var active = -1;
  function norm(s) { return String(s || '').toLowerCase().normalize('NFKD').replace(/[֑-ׇ̀-ͯ]/g, ''); }
  function highlight(text, words) {
    var out = esc(text);
    words.forEach(function (w) {
      if (!w) return;
      var re = new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig');
      out = out.replace(re, '<mark>$1</mark>');
    });
    return out;
  }
  function snippet(list, word) {
    var parts = String(list).split(' · ');
    for (var i = 0; i < parts.length; i++) if (norm(parts[i]).indexOf(word) > -1) return parts[i];
    return '';
  }
  function runSearch(q) {
    lastQuery = q;
    var words = norm(q).trim().split(/\s+/).filter(Boolean);
    if (!words.length) { box.hidden = true; box.innerHTML = ''; return; }
    getIndex().then(function (idx) {
      if (q !== lastQuery) return;
      var L = lang();
      var hits = idx.map(function (r) {
        var title = norm(r.t.en + ' ' + r.t.he), ings = norm(r.i.en + ' · ' + r.i.he), score = 0, inIng = null;
        for (var i = 0; i < words.length; i++) {
          if (title.indexOf(words[i]) > -1) score += 10;
          else if (ings.indexOf(words[i]) > -1) { score += 3; inIng = inIng || words[i]; }
          else return null;
        }
        return { r: r, score: score, inIng: inIng };
      }).filter(Boolean).sort(function (a, b) { return b.score - a.score; }).slice(0, 8);
      if (!hits.length) {
        box.innerHTML = '<p class="empty">Nothing found — try “chicken” or “cookies”<br><span dir="rtl">לא מצאנו — נסו "עוף" או "עוגיות"</span></p>';
      } else {
        box.innerHTML = hits.map(function (h) {
          var r = h.r, c = CAT[r.c];
          var subEn, subHe;
          if (h.inIng) {
            subEn = highlight(snippet(r.i.en, h.inIng), words); subHe = highlight(snippet(r.i.he, h.inIng), words);
            subEn = subEn ? 'Has: ' + subEn : ''; subHe = subHe ? 'מכיל: ' + subHe : '';
          } else { subEn = esc(c.en); subHe = esc(c.he); }
          return '<a href="' + r.id + '"><span class="sq tint-' + c.tint + '">' + SVG[r.c] + '</span><span class="sr-text"><b class="sr-t-en" lang="en" dir="ltr">' + highlight(r.t.en, words) + '</b><b class="sr-t-he" lang="he" dir="rtl">' + highlight(r.t.he, words) + '</b><small class="sr-s-en" lang="en" dir="ltr">' + subEn + '</small><small class="sr-s-he" lang="he" dir="rtl">' + subHe + '</small></span></a>';
        }).join('');
      }
      active = -1;
      box.hidden = false;
    });
  }
  if (input && box) {
    input.addEventListener('focus', getIndex);
    input.addEventListener('input', function () { runSearch(input.value); });
    input.addEventListener('keydown', function (e) {
      var links = box.querySelectorAll('a');
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if (!links.length) return;
        e.preventDefault();
        active = (active + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
        links.forEach(function (a, i) { a.classList.toggle('active', i === active); });
        links[active].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter') {
        var target = links[active > -1 ? active : 0];
        if (target) { e.preventDefault(); location.href = target.getAttribute('href'); }
      } else if (e.key === 'Escape') { box.hidden = true; input.blur(); }
    });
    document.addEventListener('click', function (e) { if (!e.target.closest('.search')) box.hidden = true; });
    input.addEventListener('focus', function () { if (input.value) runSearch(input.value); });
  }

  /* ---------- favourites ---------- */
  function favs() { return store.get('favourites', []); }
  // every favourite button for a recipe (phone and desktop) stays in step
  function syncFavs() {
    var f = favs();
    document.querySelectorAll('[data-fav]').forEach(function (x) { x.setAttribute('aria-pressed', f.indexOf(x.dataset.fav) > -1 ? 'true' : 'false'); });
  }
  syncFavs();
  document.querySelectorAll('[data-fav]').forEach(function (b) {
    b.addEventListener('click', function () {
      var id = b.dataset.fav, f = favs(), i = f.indexOf(id);
      if (i > -1) { f.splice(i, 1); toast('Removed from favourites · הוסר מהמועדפים'); }
      else { f.unshift(id); toast('Saved to your favourites ♥ · נשמר במועדפים'); }
      store.set('favourites', f); syncFavs();
    });
  });
  function renderFavourites() {
    var shelf = document.querySelector('[data-favourites]');
    if (!shelf) return;
    var f = favs();
    var section = document.getElementById('favourites');
    if (!f.length) { section.hidden = true; return; }
    getIndex().then(function (idx) {
      var L = lang(), O = L === 'he' ? 'en' : 'he';
      var items = f.map(function (id) { return idx.filter(function (r) { return r.id === id; })[0]; }).filter(Boolean);
      if (!items.length) { section.hidden = true; return; }
      shelf.innerHTML = items.map(function (r) {
        var c = CAT[r.c];
        return '<a class="card" href="' + r.id + '"><div class="tile tint-' + c.tint + '">' + SVG[r.c] + '</div><span class="card-title">' + esc(r.t[L]) + '</span><span class="card-sub">' + esc(r.t[O]) + '</span></a>';
      }).join('');
      section.hidden = false;
      if (location.hash === '#favourites') section.scrollIntoView();
    });
  }
  renderFavourites();

  /* ---------- desktop home: filters ---------- */
  var desk = document.querySelector('.home-desk');
  if (desk) {
    var st = { cat: 'all', lv: [], tm: [], fav: false };
    var heading = desk.querySelector('[data-f-heading]');
    var favBtn = desk.querySelector('[data-f-fav]');
    var applyFilters = function () {
      var f = favs(), n = 0;
      desk.querySelectorAll('.desk-grid .card').forEach(function (c) {
        var ok = (st.cat === 'all' || c.dataset.cat === st.cat) &&
          (!st.lv.length || st.lv.indexOf(c.dataset.level) > -1) &&
          (!st.tm.length || st.tm.indexOf(c.dataset.time) > -1) &&
          (!st.fav || f.indexOf(c.dataset.id) > -1);
        c.hidden = !ok; if (ok) n++;
      });
      desk.querySelectorAll('[data-n]').forEach(function (e) { e.textContent = n; });
      desk.querySelector('[data-f-empty]').hidden = n > 0;
      desk.querySelector('[data-empty-fav]').hidden = !(st.fav && n === 0);
      desk.querySelector('[data-empty-filter]').hidden = st.fav && n === 0;
      var src = st.fav ? favBtn : desk.querySelector('[data-f-cat="' + st.cat + '"]');
      heading.innerHTML = src.querySelector('.f-name').innerHTML;
      desk.classList.toggle('is-fav', !!st.fav);
    };
    desk.querySelectorAll('[data-f-cat]').forEach(function (b) {
      b.addEventListener('click', function () {
        st.cat = b.dataset.fCat; st.fav = false; favBtn.setAttribute('aria-pressed', 'false');
        desk.querySelectorAll('[data-f-cat]').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
        applyFilters();
      });
    });
    var boxes = function (attr, key) {
      desk.querySelectorAll('[' + attr + ']').forEach(function (i) {
        i.addEventListener('change', function () {
          st[key] = [].slice.call(desk.querySelectorAll('[' + attr + ']:checked')).map(function (x) { return x.getAttribute(attr); });
          applyFilters();
        });
      });
    };
    boxes('data-f-level', 'lv'); boxes('data-f-time', 'tm');
    desk.querySelectorAll('.f-menu').forEach(function (m) {
      var upd = function () { var n = m.querySelectorAll('input:checked').length, c = m.querySelector('[data-menu-count]'); c.textContent = n; c.hidden = !n; };
      m.addEventListener('change', upd); upd();
      m.addEventListener('toggle', function () { if (m.open) desk.querySelectorAll('.f-menu').forEach(function (o) { if (o !== m) o.open = false; }); });
    });
    document.addEventListener('click', function (e) { if (!e.target.closest('.f-menu')) desk.querySelectorAll('.f-menu').forEach(function (o) { o.open = false; }); });
    var setFav = function (on) {
      st.fav = on; favBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (on) { st.cat = 'all'; desk.querySelectorAll('[data-f-cat]').forEach(function (x) { var a = x.dataset.fCat === 'all'; x.classList.toggle('on', a); x.setAttribute('aria-pressed', a ? 'true' : 'false'); }); }
      applyFilters();
    };
    favBtn.addEventListener('click', function () { setFav(!st.fav); });
    var fromHash = function () { if (location.hash === '#favourites' && getComputedStyle(desk).display !== 'none') { setFav(true); window.scrollTo(0, 0); } };
    var fromQuery = function () {
      var c = new URLSearchParams(location.search).get('cat'), b = c && desk.querySelector('[data-f-cat="' + c + '"]');
      if (b) b.click();
    };
    desk.querySelectorAll('[data-f-cat]').forEach(function (b) {
      b.addEventListener('click', function () {
        try { history.replaceState(null, '', b.dataset.fCat === 'all' ? location.pathname : '?cat=' + b.dataset.fCat); } catch (e) {}
      });
    });
    fromQuery(); fromHash(); window.addEventListener('hashchange', fromHash);
  }


  /* ---------- view toggle: list (default) or big tiles ---------- */
  (function () {
    var btns = document.querySelectorAll('[data-view-btn]'); if (!btns.length) return;
    var set = function (v) {
      document.querySelectorAll('[data-view]').forEach(function (g) { g.setAttribute('data-view', v); });
      btns.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.viewBtn === v ? 'true' : 'false'); });
    };
    var saved = store.get('view', 'list'); if (saved !== 'grid') saved = 'list';
    set(saved);
    btns.forEach(function (b) { b.addEventListener('click', function () { store.set('view', b.dataset.viewBtn); set(b.dataset.viewBtn); }); });
  })();

  /* ---------- scaling amounts ---------- */
  var FR = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 0.125 };
  var NUM = '(?:\\d+\\s+\\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:\\.\\d+)?(?:\\s*[½¼¾⅓⅔])?|[½¼¾⅓⅔⅛])';
  var LEAD = new RegExp('^(' + NUM + ')(\\s*[-–]\\s*(' + NUM + '))?');
  function toNum(s) {
    s = s.trim(); var m;
    if ((m = s.match(/^(\d+)\s+(\d+)\/(\d+)$/))) return +m[1] + m[2] / m[3];
    if ((m = s.match(/^(\d+)\/(\d+)$/))) return m[1] / m[2];
    if ((m = s.match(/^(\d+(?:\.\d+)?)\s*([½¼¾⅓⅔])$/))) return +m[1] + FR[m[2]];
    if (FR[s] !== undefined) return FR[s];
    return parseFloat(s);
  }
  function fmt(n) {
    n = +n;
    if (n >= 10) return String(Math.round(n));
    var w = Math.floor(n), r = n - w, best = null, err = 1;
    [[0, ''], [0.125, '⅛'], [0.25, '¼'], [1 / 3, '⅓'], [0.375, '⅜'], [0.5, '½'], [0.625, '⅝'], [2 / 3, '⅔'], [0.75, '¾'], [0.875, '⅞'], [1, '']].forEach(function (p) {
      var e = Math.abs(r - p[0]); if (e < err) { err = e; best = p; }
    });
    if (err > 0.03) return String(Math.round(n * 10) / 10);
    if (best[0] === 1) { w += 1; best = [0, '']; }
    return (w ? String(w) : '') + best[1] || '0';
  }
  var EN_PL = { cup: 'cups', tablespoon: 'tablespoons', teaspoon: 'teaspoons', egg: 'eggs', clove: 'cloves', can: 'cans', packet: 'packets', onion: 'onions', carrot: 'carrots', apple: 'apples', stick: 'sticks', slice: 'slices', pound: 'pounds', ounce: 'ounces', bag: 'bags', jar: 'jars', bunch: 'bunches', potato: 'potatoes', leaf: 'leaves', cube: 'cubes', banana: 'bananas', breast: 'breasts', thigh: 'thighs', drumstick: 'drumsticks', zucchini: 'zucchinis', tomato: 'tomatoes', loaf: 'loaves', yolk: 'yolks', package: 'packages', container: 'containers', piece: 'pieces', lemon: 'lemons', bottle: 'bottles' };
  var EN_SG = {}; Object.keys(EN_PL).forEach(function (k) { EN_SG[EN_PL[k]] = k; });
  var HE_PL = { 'כוס': 'כוסות', 'כף': 'כפות', 'כפית': 'כפיות', 'ביצה': 'ביצים', 'שקית': 'שקיות', 'חבילה': 'חבילות', 'בצל': 'בצלים', 'גזר': 'גזרים', 'תפוח': 'תפוחים', 'קופסה': 'קופסאות', 'פחית': 'פחיות', 'כיכר': 'כיכרות', 'חלמון': 'חלמונים' };
  var HE_SG = {}; Object.keys(HE_PL).forEach(function (k) { HE_SG[HE_PL[k]] = k; });
  var HE_ADJ = { 'גדולה': 'גדולות', 'גדולות': 'גדולה', 'קטנה': 'קטנות', 'קטנות': 'קטנה', 'גדול': 'גדולים', 'גדולים': 'גדול', 'בינוני': 'בינוניים', 'בינוניים': 'בינוני' };
  function fixWords(rest, many, he) {
    var words = rest.split(' ');
    for (var i = 0; i < Math.min(words.length, 4); i++) {
      var w = words[i], clean = w.replace(/[,.:;)]+$/, ''), tail = w.slice(clean.length);
      if (he) {
        if (!HE_PL[clean] && !HE_SG[clean]) continue;
        var to = many ? HE_PL[clean] : HE_SG[clean];
        if (!to) break;
        {
          words[i] = to + tail;
          var nx = words[i + 1] && words[i + 1].replace(/[,.:;)]+$/, '');
          if (nx && HE_ADJ[nx] && (many ? !/(ות|ים)$/.test(nx) : /(ות|ים)$/.test(nx))) words[i + 1] = HE_ADJ[nx] + words[i + 1].slice(nx.length);
          break;
        }
      } else {
        var lower = clean.toLowerCase(), to2 = many ? EN_PL[lower] : EN_SG[lower];
        if (to2) { words[i] = to2 + tail; break; }
        if (EN_PL[lower] || EN_SG[lower]) break;
      }
    }
    return words.join(' ');
  }
  function scaleText(text, k, he) {
    if (k === 1) return esc(text);
    var t = text, m = t.match(LEAD), lead = '', many = true, found = false;
    var implied = he ? t.match(/^(חצי|רבע)\s+/) : null;
    if (m) {
      var a = toNum(m[1]) * k, b = m[3] ? toNum(m[3]) * k : null;
      lead = fmt(a) + (b !== null ? '–' + fmt(b) : '');
      many = (b !== null ? b : a) > 1;
      t = t.slice(m[0].length); found = true;
      lead += /^\s/.test(t) ? ' ' : '';
    } else if (implied) {
      var v = (implied[1] === 'חצי' ? 0.5 : 0.25) * k;
      lead = fmt(v) + ' '; many = v > 1; t = t.slice(implied[0].length); found = true;
    } else if (he) {
      var first = t.split(' ')[0].replace(/[,.:;]+$/, '');
      if (HE_PL[first]) { lead = fmt(k) + ' '; many = k > 1; found = true; }
    }
    // metric amounts in brackets, e.g. (420g) or (240 מ"ל)
    t = t.replace(new RegExp('\\((' + NUM + ')', 'g'), function (all, n) { return '(' + fmt(toNum(n) * k); });
    if (found) {
      var sp = /\s$/.test(lead) ? ' ' : '';
      var rest = fixWords(t.replace(/^\s+/, ''), many, he);
      return '<b>' + esc(lead.trim()) + '</b>' + sp + esc(rest);
    }
    return esc(t) + '<span class="x">×' + esc(fmt(k)) + '</span>';
  }
  function scaleAll(text, k) {
    if (k === 1) return text;
    return text.replace(/\d+(?:\.\d+)?/g, function (n) { return fmt(n * k); });
  }
  var makes = document.querySelectorAll('[data-makes] span');
  makes.forEach(function (s) { s.dataset.orig = s.textContent; });
  function applyScale(k) {
    document.querySelectorAll('[data-scale]').forEach(function (b) { b.classList.toggle('on', +b.dataset.scale === k); b.setAttribute('aria-pressed', +b.dataset.scale === k ? 'true' : 'false'); });
    document.querySelectorAll('.ing').forEach(function (el) {
      var he = el.lang === 'he' || !!el.closest('.only-he');
      el.innerHTML = scaleText(el.dataset.orig, k, he);
    });
    makes.forEach(function (s) { s.textContent = scaleAll(s.dataset.orig, k); });
  }
  document.querySelectorAll('[data-scale]').forEach(function (b) {
    b.addEventListener('click', function () { applyScale(+b.dataset.scale); });
  });

  /* ---------- ticks remembered while the page is open today ---------- */
  var recipe = document.querySelector('.recipe');
  if (recipe) {
    var key = 'ticks:' + recipe.dataset.id, ticks = {};
    try { ticks = JSON.parse(sessionStorage.getItem(key) || '{}'); } catch (e) {}
    document.querySelectorAll('[data-tick]').forEach(function (cb) {
      cb.checked = !!ticks[cb.dataset.tick];
      cb.addEventListener('change', function () {
        ticks[cb.dataset.tick] = cb.checked;
        try { sessionStorage.setItem(key, JSON.stringify(ticks)); } catch (e) {}
      });
    });
  }

  /* ---------- print & share ---------- */
  document.querySelectorAll('[data-print]').forEach(function (b) { b.addEventListener('click', function () { window.print(); }); });
  document.querySelectorAll('[data-share]').forEach(function (b) {
    b.addEventListener('click', function () {
      var title = document.querySelector('.intro h1');
      var data = { title: title ? title.textContent : document.title, url: location.href };
      if (navigator.share) { navigator.share(data).catch(function () {}); return; }
      if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(function () { toast('Link copied! · הקישור הועתק'); });
    });
  });
  /* ---------- installable app + works offline ---------- */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
})();

/* ---------- analytics events (Google Analytics) ---------- */
(function () {
  var send = function (name, params) { try { if (window.gtag) window.gtag('event', name, params || {}); } catch (e) {} };
  var rid = function () { var f = document.querySelector('[data-fav]'); return document.body.classList.contains('is-recipe') && f ? f.dataset.fav : undefined; };
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button, a'); if (!b) return;
    if (b.hasAttribute('data-share')) send('share', { recipe: rid(), method: navigator.share ? 'native' : 'copy_link' });
    else if (b.hasAttribute('data-fav')) setTimeout(function () { send('favourite', { recipe: b.dataset.fav, action: b.getAttribute('aria-pressed') === 'true' ? 'add' : 'remove' }); }, 0);
    else if (b.dataset.fCat) send('choose_category', { category: b.dataset.fCat });
    else if (b.dataset.viewBtn) send('change_view', { view: b.dataset.viewBtn });
    else if (b.dataset.scale) send('scale_recipe', { recipe: rid(), scale: b.dataset.scale });
  }, true);
  window.addEventListener('beforeprint', function () { send('print_recipe', { recipe: rid() }); });
  var q = document.getElementById('search'), timer;
  if (q) q.addEventListener('input', function () {
    clearTimeout(timer); var v = q.value.trim();
    if (v.length >= 2) timer = setTimeout(function () { send('search', { search_term: v }); }, 1500);
  });
})();

/* ---------- holidays page: pills switch holidays without reloading ---------- */
(function () {
  var pg = document.querySelector('.hol-page'); if (!pg) return;
  var pills = pg.querySelectorAll('[data-hol]'), secs = pg.querySelectorAll('[data-hol-sec]');
  var show = function (id, push) {
    pills.forEach(function (p) { var on = p.dataset.hol === id; p.classList.toggle('on', on); p.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    secs.forEach(function (s) { s.hidden = s.dataset.holSec !== id; });
    if (push) { try { history.replaceState(null, '', id); } catch (e) {} }
    var h = pg.querySelector('[data-hol-sec="' + id + '"] .lp-t-en'), hh = pg.querySelector('[data-hol-sec="' + id + '"] .lp-t-he');
    if (h && push) document.title = h.textContent + ' | ' + (hh ? hh.textContent : '') + ' – My Cooking Collection';
    try { if (window.gtag && push) window.gtag('event', 'choose_holiday', { holiday: id }); } catch (e) {}
  };
  pills.forEach(function (p) { p.addEventListener('click', function (e) { e.preventDefault(); show(p.dataset.hol, true); }); });
  if (pg.dataset.holAuto) {   /* /holidays: open the next holiday coming up, else Shabbat */
    var dates = JSON.parse(pg.dataset.holAuto), now = Date.now(), best = null, bd = 1e15;
    Object.keys(dates).forEach(function (k) { dates[k].forEach(function (d) { var t = Date.parse(d) - now; if (t > -8 * 864e5 && t < bd) { bd = t; best = k; } }); });
    show(best && bd < 60 * 864e5 ? best : 'shabbat', false);
  }
})();
