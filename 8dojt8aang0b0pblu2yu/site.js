/* Bez Maski — publiczna strona bezmaski.me (wersja statyczna, bez kont i płatności na stronie).
   Wsparcie: Patronite. Filmy: YouTube. Treści akt dodaje się w content.js. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtD = t => new Date(t).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' });
const C = window.CONTENT;
const YT = YOUTUBE.url;
const ext = 'target="_blank" rel="noopener noreferrer"';
const PAY_ON = !!(window.PAYMENT && window.PAYMENT.enabled);
// Film na stronie książek. Włącz dopiero po wgraniu pliku: BOOKS_FILM.on = true. Podgląd: ?film=1 (przed #).
const BOOKS_FILM = { on: false, src: 'ksiazki-film.mp4', poster: 'ksiazki-film.jpg', title: 'Film o moich książkach', note: 'Czyta lektor AI.' };
const booksFilmPreview = () => /[?&]film=1(&|$)/.test(location.search);
const booksFilmWanted = () => !!(BOOKS_FILM && BOOKS_FILM.src && (BOOKS_FILM.on || booksFilmPreview()));
// Nagrania opisów książek. Włącz dopiero po wgraniu plików: BOOKS_AUDIO.on = true. Podgląd: ?audio=1 (przed #).
const BOOKS_AUDIO = { on: false };
const booksAudioPreview = () => /[?&]audio=1(&|$)/.test(location.search);
const booksAudioWanted = () => !!(BOOKS_AUDIO && (BOOKS_AUDIO.on || booksAudioPreview()));
const BOOK_SPEAKER = '<svg class="book-listen-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4zm11.2 3a3.2 3.2 0 0 0-1.7-2.8v5.6A3.2 3.2 0 0 0 15.2 12zm-1.7-6.6v2a5.6 5.6 0 0 1 0 9.2v2a7.6 7.6 0 0 0 0-13.2z"/></svg>';
// Czcionki w stylu prasowym (Source Serif 4 + Inter, licencja SIL OFL) — domyślne od 6.12.2026. Powrót do starych: ?font=0, ponowne włączenie: ?font=lemonde.
const FONT_PRESS = (() => { try { const q = new URLSearchParams(location.search).get('font'); if (q === '0') localStorage.setItem('bm_font', 'old'); if (q === 'lemonde') localStorage.removeItem('bm_font'); return localStorage.getItem('bm_font') !== 'old'; } catch (e) { return true; } })();
if (FONT_PRESS) { document.documentElement.classList.add('font-press'); const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600;8..60,700&display=swap'; document.head.appendChild(l); }
const fontPill = () => '';
const PAY_SOON = '<p class="small muted" style="margin-top:12px">Płatności w Klubie uruchomimy po wyborze operatora płatności. Wtedy płatne części akt będą odblokowywać się automatycznie po potwierdzeniu wpłaty.</p>';

function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 3600); }

/* ---------- elementy wspólne ---------- */
const NAV = [['info-dnia', 'INFO DNIA'], ['teczki', 'AKTA'], ['sonda', 'SONDA'], ['wideo', 'BEZ MASKI YOUTUBE'], ['rentgen', 'RTG LIVE'], ['ksiazki', 'KSIĄŻKI'], ['newsletter', 'NEWSLETTER'], ['vip', 'STREFA VIP'], ['procesy', 'MOJE SPRAWY SĄDOWE'], ['wesprzyj', 'WESPRZYJ'], ['poznaj', 'POZNAJ MNIE'], ['w-mediach', 'W MEDIACH']];
const navLock = '<svg class="nav-lock" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V8a5 5 0 0 1 10 0v2h1.5v11h-13V10H7zm2 0h6V8a3 3 0 0 0-6 0v2z"/></svg>';
const navLabel = (id, l) => id === 'procesy' ? `MOJE SPRAWY<wbr> SĄDOWE${navLock}` : l;
const icon = id => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON_PATHS[id]}"/></svg>`;
function ytBtn(cls = '') { return `<a class="yt-btn ${cls}" href="${YT}" ${ext} aria-label="Kanał na YouTube (otwiera nową kartę)">${icon('youtube')}<span>YouTube</span></a>`; }
function socialsHtml(cls) {
  return `<div class="${cls}">${SOCIALS.map(s => s.url
    ? `<a class="si si-${s.id}" href="${s.url}" ${ext} aria-label="${s.name} (otwiera nową kartę)" title="${s.name}">${icon(s.id)}</a>`
    : `<span class="si si-${s.id} off" title="${s.name}: wkrótce" aria-label="${s.name}: wkrótce">${icon(s.id)}</span>`).join('')}</div>`;
}
function navCls(id) { return id === 'vip' ? 'vip' : id === 'rentgen' && NW().live && NW().live.on ? 'live' : ''; }
const navTop = t => t === 'radar' ? 'info-dnia' : t === 'film' ? 'wideo' : t;
function sideMenu(top) {
  return `<nav class="side-nav" aria-label="Działy (menu boczne)"><p class="sn-h">MENU</p><ul>${NAV.map(([id, l]) => `<li><a href="#/${id}" class="${navCls(id)}" ${navTop(top) === id ? 'aria-current="page"' : ''}>${navLabel(id, l)}</a></li>`).join('')}</ul></nav>`;
}
/* telefon: w jednym rzędzie trzy działy i przycisk MENU, reszta rozwija się po stuknięciu */
const NAV_MAIN = ['info-dnia', 'teczki', 'wideo'];
document.addEventListener('click', e => {
  const b = e.target.closest('[data-nav-more]'); if (!b) return;
  const on = b.closest('.nav').classList.toggle('open'); b.setAttribute('aria-expanded', on); b.textContent = on ? 'ZWIŃ' : 'MENU';
});
function header(top) {
  return `<header class="mast"><div class="wrap mast-row">
    <a class="brand" href="#/" aria-label="Bez Maski — strona główna">${BMLogo()}</a>
    <div class="mast-social">${socialsHtml('socials')}${ytBtn()}</div>
    <a class="btn-informator" href="#/informator"><i aria-hidden="true"></i>INFORMATOR</a>
  </div>
  <nav class="nav" aria-label="Działy"><ul>${NAV.map(([id, l]) => `<li class="${NAV_MAIN.includes(id) ? '' : 'nav-x'}"><a href="#/${id}" class="${navCls(id)}" ${navTop(top) === id ? 'aria-current="page"' : ''}>${navLabel(id, l)}</a></li>${id === 'wideo' ? `<li><button type="button" class="nav-more${NAV.some(([x]) => x === navTop(top) && !NAV_MAIN.includes(x)) ? ' on' : ''}" aria-expanded="false" data-nav-more>MENU</button></li>` : ''}`).join('')}</ul></nav></header>${appTop(top)}`;
}
function footer() {
  return `<footer class="foot"><div class="wrap">
    <div>${BMLogo()}</div>
    <p>Większość treści jest bezpłatna. Wspierasz — masz wcześniej.</p>
    <div class="foot-social">${ytBtn()}${socialsHtml('socials-f')}</div>
    <div>${appBtn()}</div>
    <p class="foot-links"><a class="link" href="#/informator">INFORMATOR</a> · <a class="link" href="#/na-biezaco">Na bieżąco</a> · <a class="link" href="#/procesy">Moje sprawy sądowe</a> · <a class="link" href="#/warsztat">Warsztat</a> · <a class="link" href="#/newsletter">Newsletter</a> · <a class="link" href="#/klubowicze">Klubowicze</a> · <a class="link" href="#/kontakt">Kontakt</a></p>
    <p class="xs"><a href="#/informacje">Informacje prawne i prywatność</a> · © ${new Date().getFullYear()} Piotr Krysiak</p>
    <p class="xs">Sklep i serwis prowadzi Investigation Production sp. z o.o., al. Jana Pawła II 27, 00-867 Warszawa, KRS 0001182733, NIP 5273172547.</p>
  </div></footer>`;
}
function page(crumb, title, lead, body, eyebrow) {
  return `<section class="page"><div class="wrap"><nav class="crumbs" aria-label="Ścieżka"><a href="#/">Strona główna</a> / ${esc(crumb)}</nav>${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ''}<h1>${esc(title)}</h1>${lead ? `<p class="lead">${esc(lead)}</p>` : ''}${body}</div></section>`;
}
const mail = (cls, subj) => C.contactEmail ? `<a class="${cls}" href="mailto:${C.contactEmail}${subj ? '?subject=' + subj : ''}">${C.contactEmail}</a>` : '<span class="muted">adres e-mail podamy wkrótce</span>';
const lockBadge = () => '<span class="lock"><svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 10V8a6 6 0 1 1 12 0v2h1v12H5V10zm2 0h8V8a4 4 0 1 0-8 0z"/></svg>Dla wspierających</span>';

/* ---------- wideo ---------- */
function videoCard(v) {
  return `<a class="card vcard" href="#/film/${v.id}">
    <div class="thumb-wrap"><img class="thumb-img" loading="lazy" src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="" width="480" height="360"><span class="play" aria-hidden="true">▶</span></div>
    <p class="xs faint" style="margin:0 0 4px">${fmtD(v.at)}</p><h3>${esc(v.title)}</h3></a>`;
}
function player(id) {
  return `<div class="yt"><iframe src="https://www.youtube-nocookie.com/embed/${id}?rel=0" title="Film YouTube" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>`;
}
function wideo() {
  return page('Bez Maski', 'BEZ MASKI', 'Odcinki i fragmenty z kanału Piotr Krysiak – Bez maski na YouTube.', `
    <div class="grid g3">${VIDEOS.map(videoCard).join('')}</div>
    <div class="row" style="margin-top:22px"><a class="btn primary" href="${YT}" ${ext}>Wszystkie filmy na YouTube</a><a class="btn ghost" href="${YT}?sub_confirmation=1" ${ext}>Subskrybuj kanał</a></div>`);
}
function rentgen() {
  const L = NW().live || {}, z = NW().zapowiedz, at = z && z.at ? new Date(z.at) : null;
  const next = !L.on && at && !isNaN(at) && at > new Date() ? z : null;
  const arch = (window.RTG_ARCHIWUM || []).filter(x => x.ok);
  const pl = o => at.toLocaleString('pl-PL', { timeZone: 'Europe/Warsaw', ...o });
  const live = L.on ? `<p class="eyebrow"><span class="tag red"><span class="live-dot" aria-hidden="true"></span>TERAZ NA ŻYWO</span></p>
      <div class="yt"><iframe src="https://www.youtube.com/embed/live_stream?channel=${YOUTUBE.channelId}" title="RTG LIVE — transmisja na żywo" allow="autoplay; encrypted-media; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>
      <p class="xs faint" style="margin-top:8px">Czat i pytania do gości są dostępne na YouTube.</p>`
    : next ? `<div class="card rtg-next"><p class="eyebrow">Najbliższy program</p><h2 style="margin:0 0 6px">${esc(pl({ weekday: 'long', day: 'numeric', month: 'long' }))}, godz. ${esc(pl({ hour: '2-digit', minute: '2-digit' }))}</h2>${next.temat ? `<p style="margin:0 0 10px">${esc(next.temat)}</p>` : ''}${next.url ? `<a class="btn red sm" href="${esc(next.url)}" ${ext}>Zapowiedź na YouTube</a>` : ''}</div>`
    : '<div class="card rtg-next"><p class="small muted" style="margin:0 0 10px">Transmisja „Rentgenu” pojawi się w tym miejscu w trakcie programu. Termin kolejnego programu podamy tutaj, gdy zostanie ustalony.</p><a class="btn ghost sm" href="${YT}/live" ${ext}>Sprawdź na YouTube, czy trwa transmisja</a></div>';
  const card = v => `<div class="card vcard rtg-card"><a href="#/film/${v.id}" class="thumb-wrap" aria-label="Oglądaj: ${esc(v.title)}"><img class="thumb-img" loading="lazy" src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="" width="480" height="360"><span class="tag rec">NAGRANIE</span></a><h3>${esc(v.title)}</h3>${v.czas ? `<p class="xs faint" style="margin:0 0 10px">Czas: ${esc(v.czas)}</p>` : ''}<a class="btn primary sm" href="#/film/${v.id}">Oglądaj</a></div>`;
  return page('RTG LIVE', 'RTG LIVE — Rentgen na żywo', 'Autorski program Piotra Krysiaka na żywo. Tutaj obejrzysz transmisję „Rentgenu”, a po jej zakończeniu znajdziesz wcześniejsze odcinki.', `
    <div class="layout"><div>
      ${live}
      <h2 style="margin-top:30px">Obejrzyj poprzednie LIVy</h2>
      ${arch.length ? `<div class="grid g2">${arch.map(card).join('')}</div>` : '<div class="empty">Archiwum pojawi się tutaj.</div>'}
      <p class="xs faint" style="margin-top:12px">Wszystkie transmisje: <a class="link" href="${YT}/streams" ${ext}>zakładka Na żywo na YouTube</a>.</p>
    </div>
    <aside class="aside">
      <div class="card"><h3>Powiadomienie o transmisji</h3><p class="small muted">Włącz powiadomienia na kanale, żeby nie przegapić startu.</p><div class="row"><a class="btn ghost sm" href="${YT}?sub_confirmation=1" ${ext}>Subskrybuj</a></div></div>
      <div class="card"><h3>Powiadomienie e-mail</h3><p class="small muted">Wyślemy wiadomość przed kolejnym programem.</p>${newsletterForm('rentgen', 'RTG LIVE')}</div>
      <div class="card"><h3>Masz informację do sprawy z programu?</h3><a class="btn red sm" href="#/informator">INFORMATOR</a></div>
    </aside></div>`);
}
function film(id) {
  const v = VIDEOS.find(x => x.id === id) || (window.RTG_ARCHIWUM || []).find(x => x.id === id) || (window.TOP5 || []).find(x => x.id === id);
  const t = allT().find(x => (x.videos || []).some(v => v.id === id));
  return `<section class="page"><div class="wrap">
    <nav class="crumbs" aria-label="Ścieżka"><a href="#/">Strona główna</a> / <a href="#/wideo">Bez Maski</a> / Film</nav>
    <div class="layout"><div>
      ${player(id)}
      <h1>${esc(v ? v.title : 'Film')}</h1>
      ${v ? `<p class="small muted">${v.at ? 'Opublikowano ' + fmtD(v.at) + ' · ' : (v.rtg ? 'Nagranie transmisji RTG LIVE · ' : '')}<a class="link" href="https://www.youtube.com/watch?v=${id}" ${ext}>Oglądaj na YouTube</a></p>` : ''}
    </div>
    <aside class="aside">
      ${t ? `<div class="card"><p class="eyebrow">Akta sprawy</p><h3>${esc(t.title)}</h3><a class="btn sm" href="#/teczka/${t.id}">Otwórz akta</a></div>` : ''}
      <div class="card vip-card"><p class="eyebrow" style="color:var(--gold)">Strefa VIP</p><p class="small muted">Każdy próg wsparcia daje dostęp do Strefy VIP na stronie i w aplikacji.</p>${vipBudowa}<a class="btn gold sm" href="#/wesprzyj">Zobacz progi</a></div>
    </aside></div></div></section>`;
}

/* ---------- 5 najczęściej oglądanych (dane: TOP5 w data.js) ---------- */
function top5() {
  const l = window.TOP5 || []; if (!l.length) return '';
  return `<section class="section top5" id="top5"><div class="wrap">
      <p class="eyebrow">The best of Bez Maski</p><h2>5 najczęściej oglądanych podcastów</h2>
      <ol class="t5">${l.map((v, i) => `<li class="t5-${i + 1}"><a href="#/film/${v.id}"><b class="t5-n" aria-label="Miejsce ${i + 1}">${i + 1}</b><div class="t5-img"><img loading="lazy" src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="" width="480" height="360"></div><div class="t5-t"><h3>${esc(v.title)}</h3><p>${v.tys} tys. wyświetleń</p></div></a></li>`).join('')}</ol>
      <p class="xs faint">Wyświetlenia na YouTube, stan na ${fmtD(window.TOP5_STAN)}.</p></div></section>`;
}

/* ---------- strona główna ---------- */
function home() {
  // Najnowszy materiał stoi na górze tylko przez 7 dni od publikacji; potem trafia do „Najnowszych odcinków”.
  const swiezy = VIDEOS[0] && Date.now() - new Date(VIDEOS[0].at) < 7 * 864e5;
  const latest = swiezy ? VIDEOS.slice(1, 7) : VIDEOS.slice(0, 6);
  return `${newsBar() ? `<div class="wrap" style="padding-top:14px">${newsBar()}</div>` : ''}<section class="section koperta-home"><div class="wrap"><div class="card koperta-card"><div class="koperta-mini" aria-hidden="true"></div><div><h2>Mam dla Was kopertę</h2><div class="koperta-btns"><a class="btn primary" href="/8dojt8aang0b0pblu2yu/2027/">Otwórz kopertę</a><a class="btn gold-line" href="#/sonda">Otwórz sondę</a></div></div></div></div></section>${swiezy ? `<section class="section first-film"><div class="wrap"><a class="card ff-card" href="#/film/${VIDEOS[0].id}"><div class="thumb-wrap"><img class="thumb-img" src="https://i.ytimg.com/vi/${VIDEOS[0].id}/hqdefault.jpg" alt="" width="480" height="360"></div><div class="ff-body"><p class="eyebrow"><span class="tag red">Najnowszy materiał</span> ${fmtD(VIDEOS[0].at)}</p><h2 class="ff-h">${esc(VIDEOS[0].title)}</h2><span class="btn sm primary">Oglądaj</span></div></a></div></section>` : ''}
    ${top5()}

    <section class="section radar-sec"><div class="wrap"><div class="radar-box"><div class="rb-head"><div><p class="eyebrow">Info dnia</p><h2>Trzy wydania dnia</h2></div><a class="btn sm" href="#/info-dnia">Całe Info dnia</a></div>${liveBanner()}${radarSlots()}<h3 class="fmt-h">Formaty uzupełniające</h3>${formatyCards()}</div><div class="push-home">${pushCard()}</div></div></section>


    <section class="section"><div class="wrap">
      <div class="hero-social yt-top">${ytBtn('big')}${socialsHtml('socials-h')}</div>
      <div class="sect-head"><h2>Najnowsze odcinki</h2><a class="link small" href="#/wideo">Wszystkie filmy</a></div>
      <div class="grid g3">${latest.map(videoCard).join('')}</div>
    </div></section>

    <section class="section"><div class="wrap">
      <div class="sect-head"><h2>Akta Bez Maski</h2><a class="link small" href="#/teczki">Wszystkie akta</a></div>
      <p class="muted small" style="margin-top:-10px">Materiał się kończy. Sprawa trwa.</p>
      <div class="grid g4">${allT().filter(t => t.group !== 'Moje sprawy sądowe' && t.group !== 'Zapowiedź').slice(0, 8).map(teczkaCard).join('')}</div>
    </div></section>

    <section class="hero"><div class="wrap">
      <div class="logo-big">${BMLogo({ sub: true })}</div>
      <p class="official"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 2 4 5v6c0 5 3.4 9.3 8 11 4.6-1.7 8-6 8-11V5l-8-3Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="m8.5 12 2.5 2.5 4.5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>Jedyna oficjalna strona</p>
      <p class="hero-sub">${esc(C.slogan)}</p>
    </div></section>

    <section class="section"><div class="wrap"><a class="card rentgen-band" href="#/rentgen"><div><p class="eyebrow">${NW().live && NW().live.on ? '<span class="live-dot" aria-hidden="true"></span>TERAZ NA ŻYWO' : 'Program na żywo'}</p><h2 style="margin:0">RTG LIVE — Rentgen na żywo</h2><p class="small muted" style="margin:4px 0 0">Transmisja „Rentgenu”, a po jej zakończeniu wcześniejsze odcinki.</p></div><span class="btn red">${NW().live && NW().live.on ? 'Oglądaj teraz' : 'Przejdź'}</span></a></div></section>

    <section class="section hero-links"><div class="wrap">
      <div class="hero-actions"><a class="btn red" href="#/informator">Masz informację? INFORMATOR</a></div>
      <div class="hero-app">${appBtn('big')}</div>
    </div></section>

    <section class="section"><div class="wrap grid g2" style="align-items:start">
      <div class="nl-box"><h2>Newsletter</h2><p class="muted">Bezpłatny. Nowe odcinki, aktualizacje akt i wydania Info dnia w jednej wiadomości.</p>${newsletterForm('home')}</div>
      <div class="home-vip-stack">
        <div class="card vip-card"><p class="eyebrow" style="color:var(--gold)">Strefa VIP</p><h2>Wspierasz — masz wcześniej</h2><p class="muted small">Większość materiałów jest bezpłatna. Wspierający dostają wybrane odcinki wcześniej, komentarz autorski po odcinku i spotkania na żywo.</p>${vipBudowa}<div class="row"><a class="btn gold" href="#/vip">Wejdź do Strefy VIP</a><a class="btn ghost" href="#/wesprzyj">Progi wsparcia</a></div></div>
        <div class="card vip-card ms-home"><p class="eyebrow ms-home-kicker"><svg class="nav-lock" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V8a5 5 0 0 1 10 0v2h1.5v11h-13V10H7zm2 0h6V8a3 3 0 0 0-6 0v2z"/></svg>Tylko dla VIP</p><h2>Moje sprawy sądowe</h2><p class="muted small">Postępowania, w których autor jest stroną: dokumenty, terminy i stan spraw.</p><a class="btn gold" href="#/procesy">Wejdź</a></div>
      </div>
    </div></section>`;
}

/* ---------- radar ---------- */
function tematCard(t, big) {
  if (!t) return `<div class="card temat temat-empty"><p class="eyebrow"><span class="tag red">Café solo · News dnia</span></p><h3>Jedna sprawa, która dziś zmienia najwięcej</h3><p class="small muted">Codziennie jeden temat: fakty, źródła i odpowiedź na pytanie „Co to zmienia?”. Pierwszy news dnia pojawi się wraz ze startem Info dnia.</p></div>`;
  const tz = t.teczka && allT().find(x => x.id === t.teczka);
  return `<article class="card temat"><p class="eyebrow"><span class="tag red">Café solo · News dnia</span> ${fmtD(t.date)}</p>
    <h${big ? 2 : 3} class="temat-h">${esc(t.title)}</h${big ? 2 : 3}>
    ${t.film && big ? `<div class="temat-film"><iframe src="https://www.youtube-nocookie.com/embed/${esc(t.film)}" title="${esc(t.title)}" loading="lazy" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div>` : ''}
    ${t.audio && big ? `<audio controls preload="none" src="${esc(t.audio)}" style="width:100%;margin:6px 0 10px"></audio>` : ''}
    <p class="${big ? '' : 'small'}" style="margin:0 0 8px">${esc(t.lead)}</p>
    ${t.change ? `<p class="small" style="margin:0 0 8px"><strong>Co to zmienia?</strong> ${esc(t.change)}</p>` : ''}
    ${t.comment && big ? `<p class="small temat-kom"><strong>Komentarz autora.</strong> ${esc(t.comment)}</p>` : ''}
    ${(t.sources || []).length && big ? `<p class="xs faint" style="margin:8px 0 0">Źródła: ${t.sources.map(z => `<a class="link" href="${esc(z.url)}" ${ext}>${esc(z.title)}</a>${z.outlet ? ' · ' + esc(z.outlet) : ''}`).join('; ')}</p>` : ''}
    <div class="row-btns" style="margin-top:12px">${big ? '' : '<a class="btn sm primary" href="#/info-dnia">Czytaj</a>'}${tz ? `<a class="btn sm" href="#/teczka/${tz.id}">Akta: ${esc(tz.title)}</a>` : ''}${t.film && !big ? `<a class="btn sm" href="https://www.youtube.com/watch?v=${esc(t.film)}" ${ext}>Film</a>` : ''}</div></article>`;
}
function newsList(n) {
  const N = NW();
  return [...(N.breaking || []).map(x => ({ ...x, br: 1, href: '#/breaking/' + x.id })), ...(N.biezace || []).map(x => ({ ...x, href: (x.body || x.lead) && x.id ? '#/na-biezaco/' + x.id : (x.link || x.sourceUrl || '#/na-biezaco') }))]
    .sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, n);
}
function rbList(v) {
  const n = newsList(5);
  if (n.length) return `<div class="rb-list"><p class="eyebrow">Najnowsze wiadomości</p><ul>${n.map(x => `<li><a href="${esc(x.href)}"${/^https?:/.test(x.href) ? ' target="_blank" rel="noopener"' : ''}><span class="xs faint">${x.br ? '<b style="color:var(--red)">BREAKING</b> · ' : ''}${esc(hm(x.at))}${x.source ? ' · podało: ' + esc(x.source) : ''}</span><b>${esc(x.title)}</b>${x.lead ? `<span class="small muted">${esc(x.lead)}</span>` : ''}</a></li>`).join('')}</ul><a class="link small" href="#/na-biezaco">Wszystkie wiadomości</a></div>`;
  const vs = VIDEOS.filter(x => !v || x.id !== v.id).slice(0, 5);
  return `<div class="rb-list"><p class="eyebrow">Poprzednie odcinki</p><ul>${vs.map(x => `<li><a href="#/film/${x.id}"><span class="xs faint">${fmtD(x.at)}</span><b>${esc(x.title)}</b></a></li>`).join('')}</ul><a class="link small" href="#/wideo">Wszystkie odcinki</a></div>`;
}
function liveBanner() {
  const z = NW().zapowiedz; if (!z || !z.at || !z.temat) return '';
  const at = new Date(z.at), now = new Date(); if (isNaN(at)) return '';
  if (now >= at || (NW().live && NW().live.on)) return '';
  const pl = o => at.toLocaleString('pl-PL', { timeZone: 'Europe/Warsaw', ...o });
  const day = d => d.toLocaleDateString('sv-SE', { timeZone: 'Europe/Warsaw' });
  const godz = pl({ hour: '2-digit', minute: '2-digit' });
  const prog = esc(z.program || 'RENTGEN LIVE');
  let tag, when;
  if (day(now) === day(at)) { tag = `DZIŚ W ${prog}`; when = `GODZ. ${godz}`; }
  else { tag = 'W NAJBLIŻSZYM LIVE NA KANALE BEZ MASKI'; when = `${pl({ weekday: 'long', day: 'numeric', month: 'long' }).toUpperCase()}, GODZ. ${godz}`; }
  return `<a class="live-banner" href="${z.url ? esc(z.url) : '#/rentgen'}" ${z.url ? ext : ''}><span class="lb-tag">${tag}:</span><span class="lb-t">${esc(z.temat).toUpperCase()}</span><span class="lb-w">${when}</span><span class="lb-go">${z.url ? 'Zapowiedź na YouTube →' : 'RTG LIVE →'}</span></a>`;
}
function radarBox() {
  const t = RD().temat, v = VIDEOS[0];
  const left = t ? `<div class="rb-main"><p class="eyebrow"><span class="tag red">Café solo · News dnia</span> ${fmtD(t.date)}</p><h3><a href="#/info-dnia">${esc(t.title)}</a></h3><p class="small">${esc(t.lead)}</p>${t.change ? `<p class="small"><strong>Co to zmienia?</strong> ${esc(t.change)}</p>` : ''}<a class="btn sm red" href="#/info-dnia">Czytaj Temat dnia</a></div>`
    : v ? `<a class="rb-main rb-video" href="#/film/${v.id}"><p class="eyebrow"><span class="tag red">Najnowszy materiał</span> ${fmtD(v.at)}</p><div class="thumb-wrap"><img class="thumb-img" loading="lazy" src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="" width="480" height="360"><span class="play" aria-hidden="true">▶</span></div><h3>${esc(v.title)}</h3></a>` : '';
  return `<div class="radar-box"><div class="rb-head"><div><p class="eyebrow">Info dnia</p><h2>Newsy i clou tematu</h2></div><a class="btn sm" href="#/info-dnia">Całe Info dnia</a></div>
    ${liveBanner()}<div class="rb-grid">${left}${rbList(v)}</div>
    <div class="rb-ed">${WYD.map(([h, n]) => { const e = ED().find(x => x.slot === h); return `<a href="#/info-dnia"><b>${h}</b> ${n}${e ? ' · ' + esc(e.items[0].title) : ' · wkrótce'}</a>`; }).join('')}</div></div>`;
}
// Info dnia: trzy wydania dnia i trzy formaty uzupełniające (nazwy i opisy zatwierdzone przez autora 6.12.2026)
const WYD = [
  ['7:00', 'Café solo doble', 'Podwójna dawka informacji', 'Rano', 'Podwójna dawka informacji na dzień dobry. Najważniejsze fakty prosto do rzeczy, bez zbędnych dodatków.'],
  ['13:00', 'Cortado', 'Przegląd dnia', 'W ciągu dnia', 'Espresso przecięte odrobiną mleka. Szybki, wyważony przegląd najważniejszych wydarzeń w ciągu dnia.'],
  ['20:00', 'Carajillo', 'Mocne zamknięcie', 'Wieczorem', 'Czarna kawa z prądem. Skondensowane, kluczowe informacje i mocne domknięcie dnia.']];
const FORMATY = [
  ['solo', 'Café solo', 'News dnia', 'Czarna, bez dodatków. Jeden najważniejszy news dnia – konkretnie i na temat.'],
  ['bombon', 'Café bombón', 'Komentarz autorski', 'Gęsty i z własnym charakterem. Autorski komentarz, kontekst i wyraźna puenta.'],
  ['conleche', 'Café con leche', 'Rozmydlony news', 'Dużo mleka, ogólników i PR-owego wygładzania, ale coś w tym nie gra. Rozmydlony news pod lupą.']];
const wydN = slot => (WYD.find(w => w[0] === slot) || [slot, 'Wydanie ' + slot])[1];
const ED = () => [...((RD().wydania) || []), ...(C.radar || [])].filter(e => e && e.items && e.items.length);
function radarSlots() {
  const ed = ED();
  return `<div class="grid g3 wyd">${WYD.map(([h, n, sub, pora, opis]) => {
    const e = ed.find(x => x.slot === h);
    return `<div class="card wyd-card"><p class="eyebrow">${pora} · ${h}</p><h3 style="margin:0 0 2px">${n}</h3><p class="wyd-sub">${sub}</p><p class="small muted" style="margin:6px 0 0">${opis}</p>${e ? `<p class="small" style="margin:10px 0 0"><a class="link" href="#wyd-${esc(e.id || h)}">${fmtD(e.date)} · ${esc(e.items[0].title)}</a></p>${e.audio ? '<span class="tag">▶ Posłuchaj</span>' : ''}` : '<p class="xs faint" style="margin:10px 0 0">Pierwsze wydania wkrótce. Czyta Piotr Krysiak.</p>'}</div>`;
  }).join('')}</div>`;
}
function formatyCards() {
  const k = (RD().komentarze || []);
  return `<div class="grid g3 wyd">${FORMATY.map(([id, n, sub, opis]) => `<div class="card wyd-card fmt-${id}"><p class="eyebrow">Format</p><h3 style="margin:0 0 2px">${n}</h3><p class="wyd-sub">${sub}</p><p class="small muted" style="margin:6px 0 0">${opis}</p>${id === 'bombon' && k[0] ? `<p class="small" style="margin:10px 0 0"><a class="link" href="#kom-${esc(k[0].id)}">${esc(k[0].tytul || k[0].title || 'Najnowszy komentarz')}</a></p>` : ''}</div>`).join('')}</div>`;
}
function radar() {
  const ed = ED().slice(0, 9);
  return page('Info dnia', 'Info dnia', 'Trzy wydania dnia: Café solo doble rano, Cortado w ciągu dnia i Carajillo wieczorem. Każde wydanie czyta Piotr Krysiak.', `
    <h2 style="margin-top:8px">Główny rytm dnia</h2>
    ${radarSlots()}
    <h2 style="margin-top:30px">Formaty uzupełniające</h2>
    ${formatyCards()}
    <div style="margin-top:26px">${tematCard(RD().temat, true)}</div>
    ${ed.length ? ed.map(e => `<div class="card" id="wyd-${esc(e.id || e.slot)}" style="margin-top:18px"><p class="eyebrow">${esc(wydN(e.slot))} · ${e.slot} · ${fmtD(e.date)}</p>${e.audio ? `<audio controls preload="none" src="${esc(e.audio)}" style="width:100%;margin:6px 0 10px"></audio>` : ''}${e.items.map(i => `<div class="block k-fact" style="margin:10px 0"><h3>${esc(i.title)}</h3><p style="margin:0 0 6px">${esc(i.text)}</p>${i.change ? `<p class="small" style="margin:0"><strong>Co to zmienia?</strong> ${esc(i.change)}</p>` : ''}${i.source ? `<p class="xs faint" style="margin:6px 0 0">Źródło: <a class="link" href="${esc(i.sourceUrl || '#')}" ${ext}>${esc(i.source)}</a></p>` : ''}</div>`).join('')}</div>`).join('') : ''}
    ${(RD().archiwum || []).length ? `<h2 style="margin-top:34px">Poprzednie tematy dnia</h2><ul class="srcs">${RD().archiwum.slice(0, 30).map(a => `<li><span class="xs faint">${fmtD(a.date)}</span> · ${a.teczka ? `<a class="link" href="#/teczka/${esc(a.teczka)}">${esc(a.title)}</a>` : esc(a.title)}</li>`).join('')}</ul>` : ''}
    ${(RD().komentarze || []).length ? `<h2 style="margin-top:34px">Café bombón — Komentarz autorski</h2>${RD().komentarze.slice(0, 10).map(k => `<div class="card" id="kom-${esc(k.id)}" style="margin-top:14px"><p class="eyebrow">Komentarz autorski · ${fmtD(k.date || k.data)}</p><h3>${esc(k.tytul || k.title || '')}</h3>${k.audio ? `<audio controls preload="none" src="${esc(k.audio)}" style="width:100%;margin:6px 0 10px"></audio>` : ''}${k.text || k.tekst ? `<p class="small" style="white-space:pre-line">${esc(k.text || k.tekst)}</p>` : ''}</div>`).join('')}` : ''}
    <div style="margin-top:28px;max-width:620px" class="nl-box"><h3>Powiadom mnie o starcie Info dnia</h3>${newsletterForm('radar')}</div>`);
}

/* ---------- teczki (dane: data/teczki.json, liczniki: data/stats.json) ---------- */
const RD = () => window.RADAR || { temat: null, archiwum: [] };
const TD = () => window.TECZKI || { przekladki: [], teczki: [] };
const allT = () => TD().teczki;
const PRZ = () => TD().przekladki;
const vids = t => (t.videos || []).map(v => VIDEOS.find(x => x.id === v.id) ? { ...v, at: VIDEOS.find(x => x.id === v.id).at } : v);
const filled = t => PRZ().filter(([k]) => (t.sekcje[k] || []).length);
const chapters = t => (t.rozdzialy || []).filter(r => r.published !== false);
const nf = n => Number(n).toLocaleString('pl-PL');
/* ---------- okładki akt (dane: data/okladki.json, zdjęcia: okladki/) ---------- */
const okl = t => ((window.OKLADKI || {}).okladki || {})[t.id];
const statusAkt = t => okl(t) ? okl(t).status : t.status;
const longWord = s => Math.max(...String(s).split(/[\s-]+/).map(w => w.length));
function okladka(t) {
  const o = okl(t); if (!o) return '';
  const lw = longWord(o.nazwa), size = lw > 12 ? 'xs' : lw > 9 ? 's' : '';
  return `<div class="okl${o.kolor === '#e6c200' ? ' okl-y' : ''}" style="--c:${esc(o.kolor)}">
    <div class="okl-st">${[o.status, o.status2].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join('')}</div>
    <div class="okl-top"><img src="${esc(o.foto)}" alt="" width="320" height="400"><div><div class="okl-n ${size}">${esc(o.nazwa)}</div><div class="okl-r${o.rola.length > 45 ? ' s' : ''}">${esc(o.rola)}</div><div class="okl-s">Sygn. ${esc(o.sygn)}</div></div></div>
    <div class="okl-a">AKTA</div><div class="okl-sub">Bez Maski</div>
    <div class="okl-k">${o.krypt ? `<small>${esc(o.rodzaj)}</small><div>„${esc(o.krypt)}”</div>` : ''}</div></div>`;
}
/* ---------- subskrypcja teczki ---------- */
const SUB_BTN = 'Subskrybuj teczkę';
const SUB_ON = 'Subskrybujesz';
const SUB_DESC = 'Zasubskrybuj tę teczkę. Kiedy w aktach pojawi się coś nowego, dostaniesz powiadomienie e-mailem.';
const SUB_LIST = 'Wybierz sprawę, która Cię interesuje. Kiedy w jej aktach pojawi się coś nowego, dostaniesz powiadomienie e-mailem.';
const SUB_EX = 'Na przykład: jeśli Szymon Hołownia zostanie ambasadorem, dostaniesz powiadomienie. A w aktach przeczytasz nie tylko, że nim został, ale też co to oznacza dla Polski i dla samego Hołowni. I czy nowa funkcja wiąże ręce prokuratorowi, który prowadzi śledztwo w sprawie Collegium Humanum, czy wręcz przeciwnie.';
const SUB_ZGODA = 'Chcę dostawać e-maile o nowościach w tych aktach. Mogę wypisać się w każdej chwili.';
const subKey = id => 'bm_sub_' + id;
const isSub = id => { try { return localStorage.getItem(subKey(id)) === '1'; } catch (e) { return false; } };
const markSub = id => { try { localStorage.setItem(subKey(id), '1'); } catch (e) {} };
const subBell = () => `<svg class="okl-bell" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.2 9.4a5.8 5.8 0 0 1 11.6 0c0 4.1 1.5 5.4 1.5 5.4H4.7s1.5-1.3 1.5-5.4Z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M10 18.2a2 2 0 0 0 4 0" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><path d="M12 3.4v1.3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`;
function subBtn(t, cls = '') {
  const on = isSub(t.id);
  return `<button type="button" class="okl-subbtn${on ? ' is-on' : ''}${cls ? ' ' + cls : ''}" data-sub="${esc(t.id)}" data-title="${esc(t.title)}" aria-haspopup="dialog" aria-label="${esc(on ? SUB_ON : SUB_BTN)}: ${esc(t.title)}">${subBell()}<span>${on ? SUB_ON : SUB_BTN}</span></button>`;
}
function subIntro() {
  return `<div class="sub-intro"><h2>${SUB_BTN}</h2><p>${SUB_LIST}</p><p>${SUB_EX}</p></div>`;
}
function subAside(t) {
  return `<aside class="sub-aside"><p>${SUB_DESC}</p>${t.id === 'szymon-holownia' ? `<p>${SUB_EX}</p>` : ''}</aside>`;
}
function fileCoverBlock(t) {
  if (okl(t)) return `<div class="okl-page"><div class="okl-shell" style="--c:${esc(okl(t).kolor)}">${okladka(t)}${subBtn(t)}</div>${okl(t).autor ? `<p class="xs faint">Zdjęcie: ${esc(okl(t).autor)}</p>` : ''}</div>`;
  if (t.group === 'Książki') {
    const b = BOOKS.find(x => BOOK_TECZKA[x.id] === t.id);
    return `<div class="okl-page"><div class="plain-cover bookish">${b ? bookCover(b) : ''}${subBtn(t, 'on-book')}</div></div>`;
  }
  return `<div class="okl-page"><div class="plain-cover"><div class="plain-akta" aria-hidden="true">AKTA</div>${subBtn(t)}</div></div>`;
}
/* ---------- akta: sygnatura i zbiór informacji zastrzeżonych ---------- */
const GRP_SYG = { 'Collegium Humanum': 'CH', 'Polskie wątki Epsteina': 'EPS', 'Książki': 'KS', 'Moje sprawy sądowe': 'MS' };
function sygn(t) {
  if (okl(t)) return okl(t).sygn;
  if (t.sygn) return t.sygn;
  const g = GRP_SYG[t.group] || 'OG', same = allT().filter(x => (GRP_SYG[x.group] || 'OG') === g);
  return `BM/${g}/${String(same.indexOf(t) + 1).padStart(3, '0')}`;
}
const ZB = () => window.ZASTRZEZONE || { meta: {} };
const zbMeta = t => (ZB().meta || {})[t.id] || null;
const b64d = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const b64e = u => btoa(String.fromCharCode(...new Uint8Array(u)));
let ZB_OPEN = null;
async function zbDecrypt(raw) {
  const z = ZB(); if (!z.ct) return null;
  const k = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64d(z.iv) }, k, b64d(z.ct));
  return JSON.parse(new TextDecoder().decode(pt));
}
async function zbUnlock(code) {
  const z = ZB(); if (!z.ct || !z.keys) return false;
  const n = 'bezmaski:' + String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(n), 'PBKDF2', false, ['deriveKey']);
  const kek = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64d(z.salt), iterations: z.iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  for (const w of z.keys) {
    try {
      const raw = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64d(w.iv) }, kek, b64d(w.wk));
      ZB_OPEN = await zbDecrypt(raw);
      try { localStorage.setItem('bm_zk', b64e(raw)); } catch (e) {}
      return true;
    } catch (e) {}
  }
  return false;
}
async function zbRestore() {
  try { const k = localStorage.getItem('bm_zk'); if (k && ZB().ct) { ZB_OPEN = await zbDecrypt(b64d(k)); return true; } } catch (e) { try { localStorage.removeItem('bm_zk'); } catch (x) {} }
  return false;
}
const REDACT = [78, 54, 66, 40, 72, 58];
function zbLockedRows(m) {
  const n = Math.max(3, Math.min(6, (m && m.n) || 3)), typy = (m && m.typy) || [];
  return `<ol class="zb-list">${Array.from({ length: n }, (_, i) => `<li><span class="zb-n">DOK. ${String(i + 1).padStart(2, '0')}</span><span class="zb-t">${esc(typy[i] || 'materiał')}</span><span class="redact" style="width:${REDACT[i % REDACT.length]}%" aria-hidden="true"></span></li>`).join('')}</ol>`;
}
function zbForm() {
  return `<form class="vipf zbf" autocomplete="off"><label class="small" for="zbcode">Masz kod dostępu ze Strefy VIP? Wpisz go tutaj.</label><div class="row" style="margin-top:6px"><input id="zbcode" name="code" required placeholder="VIP-XXXX-XXXX-XXXX" style="flex:1;min-width:170px;padding:12px;font-size:1rem;text-transform:uppercase"><button class="btn gold" type="submit">Otwórz zbiór</button></div><p class="xs faint vipmsg" role="status" style="margin:8px 0 0"></p></form>`;
}
function zbHead(t, open) {
  return `<header class="zb-head"><div><p class="zb-klauzula">KLAUZULA: ZASTRZEŻONE · DOSTĘP: PATRONI I WSPIERAJĄCY</p><h2>Zbiór informacji zastrzeżonych</h2><p class="small muted" style="margin:0">Akta ${esc(sygn(t))} · ${open ? 'dostęp otwarty na tym urządzeniu' : 'materiały udostępniane tylko wspierającym'}</p></div><span class="stamp ${open ? 'stamp-open' : ''}" aria-hidden="true">${open ? 'UDOSTĘPNIONO' : 'ZASTRZEŻONE'}</span></header>`;
}
function zbEntries(list) {
  if (!list || !list.length) return '<div class="empty">W tych aktach nie ma jeszcze materiałów zastrzeżonych. Pojawią się tutaj, gdy zostaną dodane.</div>';
  return `<ol class="zb-list zb-open">${list.map((e, i) => `<li><span class="zb-n">DOK. ${String(i + 1).padStart(2, '0')}</span><span class="zb-t">${esc(e.typ || 'materiał')}</span><div class="zb-body"><h3>${esc(e.title)}</h3>${e.when ? `<p class="xs faint" style="margin:0 0 6px">${esc(e.when)}</p>` : ''}${e.text ? String(e.text).split(/\n\s*\n/).map(x => `<p>${esc(x)}</p>`).join('') : ''}${e.url ? `<p style="margin:0"><a class="link" href="${esc(e.url)}" ${ext}>${esc(e.urlTitle || 'Otwórz materiał')}</a></p>` : ''}</div></li>`).join('')}</ol>`;
}
function zbSection(t, full) {
  const m = zbMeta(t), open = !!ZB_OPEN;
  if (!m && !open && !full) return '';
  const body = open ? zbEntries((ZB_OPEN || {})[t.id]) : `${zbLockedRows(m)}<div class="zb-gate"><p class="small" style="margin:0 0 12px">${m ? `W zbiorze: ${m.n} ${m.n === 1 ? 'materiał' : m.n < 5 ? 'materiały' : 'materiałów'}.` : ''} Wgląd mają patroni i wspierający kanału Bez Maski, z każdego progu.</p>${full ? zbForm() : ''}<div class="row" style="margin-top:12px">${full ? '' : `<a class="btn gold" href="#/teczka/${t.id}/zastrzezone">Wgląd do zbioru</a>`}<a class="btn ghost" href="#/wesprzyj">Zostań wspierającym</a></div></div>`;
  return `<section class="zbior ${open ? 'is-open' : ''}">${zbHead(t, open)}${body}${!full && open ? `<div class="row" style="margin-top:12px"><a class="btn ghost sm" href="#/teczka/${t.id}/zastrzezone">Otwórz zbiór na osobnej stronie</a></div>` : ''}</section>`;
}
function teczkaZastrzezone(t) {
  return `<section class="page"><div class="wrap">${tCrumbs(t, 'Zbiór informacji zastrzeżonych')}${zbSection(t, true)}<p class="xs faint" style="margin-top:14px"><a class="link" href="#/teczka/${t.id}">Wróć do okładki akt</a></p></div></section>`;
}
function counters(t) {
  const v = (t.videos || [])[0]; const s = v && window.STATS && window.STATS.videos && window.STATS.videos[v.id];
  if (!s) return '';
  return `<div class="counters" data-video="${v.id}"><span><b>${nf(s.views)}</b> wyświetleń</span>${s.comments != null ? `<span><b>${nf(s.comments)}</b> komentarzy</span>` : ''}<span class="xs faint">film na YouTube, stan z ${new Date(window.STATS.updated).toLocaleString('pl-PL', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</span></div>`;
}
function teczkaCard(t) {
  if (okl(t)) return `<div class="okl-wrap"><div class="okl-shell" style="--c:${esc(okl(t).kolor)}"><a class="okl-card" href="#/teczka/${t.id}" aria-label="Akta: ${esc(t.title)}${okl(t).krypt ? `, ${esc(okl(t).rodzaj)} ${esc(okl(t).krypt)}` : ''}">${okladka(t)}</a>${subBtn(t)}</div>${zbMeta(t) ? `<span class="tag zb-tag">Zastrzeżone · ${zbMeta(t).n}</span>` : ''}</div>`;
  const v = (t.videos || [])[0];
  const media = t.group === 'Książki' ? `<div class="thumb-wrap book-shell"><a class="tcard-hit" href="#/teczka/${t.id}">${bookCover(BOOKS.find(b => BOOK_TECZKA[b.id] === t.id) || t, 'tbook')}</a>${subBtn(t, 'on-book')}</div>` : v ? `<div class="thumb-wrap"><img class="thumb-img" loading="lazy" src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="" width="480" height="360"></div>` : '<div class="thumb-wrap"><div class="thumb">AKTA</div></div>';
  const top = t.group === 'Książki' ? media : `<a class="tcard-hit" href="#/teczka/${t.id}">${media}</a>${subBtn(t, 'on-plain')}`;
  return `<div class="card tcard tcard-shell">${top}<a class="tcard-hit tcard-body" href="#/teczka/${t.id}">${t.group === 'Książki' ? '' : `<span class="tag">${esc(t.status)}</span>`}${zbMeta(t) ? `<span class="tag zb-tag">Zastrzeżone · ${zbMeta(t).n}</span>` : ''}${t.group && t.group !== t.status ? `<p class="eyebrow" style="margin:8px 0 0">${esc(t.group)}</p>` : ''}<h3>${esc(t.title)}</h3></a></div>`;
}
const OPISY = () => window.OPISY_AKT || { glowna: {}, ostatnie: [], pozostale: [] };
function tById(id) { return allT().find(t => t.id === id); }
function aktaCover(t, withSub) {
  const open = `href="#/teczka/${t.id}" aria-label="Akta: ${esc(t.title)}"`;
  if (okl(t)) return `<div class="okl-shell" style="--c:${esc(okl(t).kolor)}"><a class="okl-card" ${open}>${okladka(t)}</a>${withSub ? subBtn(t) : ''}</div>`;
  if (t.group === 'Książki') {
    const b = BOOKS.find(x => BOOK_TECZKA[x.id] === t.id);
    return `<div class="plain-cover bookish"><a class="okl-card" ${open}>${b ? bookCover(b) : ''}</a>${withSub ? subBtn(t, 'on-book') : ''}</div>`;
  }
  const v = (t.videos || [])[0];
  const media = v ? `<img class="thumb-img" loading="lazy" src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="" width="480" height="360">` : '<div class="plain-akta" aria-hidden="true">AKTA</div>';
  return `<div class="plain-cover"><a class="okl-card" ${open}>${media}</a>${withSub ? subBtn(t, 'on-plain') : ''}</div>`;
}
function aktaLead(entry) {
  const t = tById(entry.id); if (!t) return '';
  return `<section class="akta-lead">
    <div class="akta-lead-cover">${aktaCover(t, true)}</div>
    <div class="akta-lead-text">
      <h2>${esc(t.title)}</h2>
      <p>${esc(entry.opis)}</p>
      <p class="akta-pytanie">${esc(entry.pytanie)}</p>
      <p class="akta-muted">${esc(entry.stanowisko)}</p>
      <p class="akta-muted">${esc(entry.stan)}</p>
      <p class="akta-open"><a class="link" href="#/teczka/${t.id}">Otwórz akta</a></p>
    </div>
  </section>`;
}
function aktaRecent(entry) {
  const t = tById(entry.id); if (!t) return '';
  return `<article class="akta-recent-card">
    <div class="akta-recent-cover">${aktaCover(t, true)}</div>
    <h3><a href="#/teczka/${t.id}">${esc(t.title)}</a></h3>
    <p>${esc(entry.opis)}</p>
    <p class="akta-open"><a class="link" href="#/teczka/${t.id}">Otwórz akta</a></p>
  </article>`;
}
function aktaRow(entry) {
  const t = tById(entry.id); if (!t) return '';
  return `<article class="akta-row">
    <div class="akta-row-cover">${aktaCover(t, false)}</div>
    <div class="akta-row-body">
      ${t.group ? `<p class="eyebrow">${esc(t.group)}</p>` : ''}
      <h3><a href="#/teczka/${t.id}">${esc(t.title)}</a></h3>
      <p>${esc(entry.opis)}</p>
      <div class="akta-row-actions"><a class="link" href="#/teczka/${t.id}">Otwórz akta</a>${subBtn(t, 'in-text')}</div>
    </div>
  </article>`;
}
function teczki() {
  const A = OPISY();
  const hub = hubFor('Polskie wątki Epsteina');
  return page('Akta Bez Maski', 'Akta Bez Maski', 'Akta to żywe archiwum sprawy: ustalenia, dokumenty, chronologia, stanowiska stron i transkrypcje. Materiał się kończy. Sprawa trwa.', `
    ${aktaLead(A.glowna || {})}
    <h2 class="grp">Ostatnio ujawnione akta</h2>
    <div class="akta-recent">${(A.ostatnie || []).map(aktaRecent).join('')}</div>
    ${subIntro()}
    <h2 class="grp">Pozostałe akta</h2>
    <div class="akta-list">${(A.pozostale || []).map(aktaRow).join('')}</div>
    ${hub ? `<p class="small"><a class="link" href="/8dojt8aang0b0pblu2yu/teczki/${hub.id}/">Przegląd wątku: ${esc(hub.title)} →</a></p>` : ''}
    <p class="xs faint okl-leg">Kolor paska: czerwony, sprawa w toku; niebieski, zakończona; złoty, ważna sprawa; żółty, TOP SECRET. Kolor i status nie przesądzają o niczyjej winie.</p>
    <h2 class="grp">Moje sprawy sądowe</h2><p class="small muted">Tylko dla wspierających i patronów. ${MS_BUDOWA} <a class="link" href="#/procesy">Przejdź do działu</a>.</p>`);
}
function tCrumbs(t, last) {
  return `<nav class="crumbs" aria-label="Ścieżka"><a href="#/">Strona główna</a> / <a href="#/teczki">Akta</a> / ${last ? `<a href="#/teczka/${t.id}">${esc(t.title)}</a> / ${esc(last)}` : esc(t.title)}</nav>`;
}
function tocList(t) {
  const items = [...filled(t).map(([k, l]) => ({ href: `#/teczka/${t.id}/${k}`, label: l, kind: 'Przekładka' })), ...chapters(t).map(r => ({ href: `#/teczka/${t.id}/r/${r.slug}`, label: r.title, kind: r.paid ? 'Rozdział dla Klubowiczów' : 'Rozdział' })), ...(zbMeta(t) ? [{ href: `#/teczka/${t.id}/zastrzezone`, label: 'Zbiór informacji zastrzeżonych', kind: 'Dla wspierających' }] : [])];
  return items.length ? `<ol class="toc">${items.map((x, i) => `<li><a href="${x.href}"><span class="toc-n">${String(i + 1).padStart(2, '0')}</span><span class="toc-l">${esc(x.label)}</span><span class="toc-k xs faint">${x.kind}</span></a></li>`).join('')}</ol>`
    : '<div class="empty">Spis treści uzupełni się po publikacji pierwszych materiałów.</div>';
}
function teczka(id, sub, slug) {
  const t = allT().find(x => x.id === id); if (!t) return notFound();
  if (sub === 'spis') return teczkaSpis(t);
  if (sub === 'r') return teczkaRozdzial(t, slug);
  if (sub === 'zastrzezone') return teczkaZastrzezone(t);
  if (sub) return teczkaSekcja(t, sub);
  const v = vids(t), main = v[0];
  return `<section class="page"><div class="wrap">${tCrumbs(t)}
    <article class="cover dossier">
      <div class="dossier-bar" aria-label="Metryka akt"><span>SYGN. ${esc(sygn(t))}</span><span>OSTATNI WPIS ${esc(fmtD(t.updated)).toUpperCase()}</span><span>STATUS: ${esc(statusAkt(t)).toUpperCase()}</span>${okl(t) && okl(t).status === 'TOP SECRET' ? '' : '<span class="dossier-jawne">AKTA JAWNE</span>'}</div>
      <div class="teczka-head">
        <p class="eyebrow">${t.group ? esc(t.group) + ' · ' : ''}Akta sprawy</p>
        <h1>${esc(t.title)}</h1>
      </div>
      <div class="teczka-sub">${fileCoverBlock(t)}${subAside(t)}</div>
      <div class="cover-main">
        <p><span class="tag">${esc(statusAkt(t))}</span> <span class="xs faint">Ostatnia zmiana: ${fmtD(t.updated)}</span></p>
        ${counters(t)}
        <p class="lead">${esc(t.lead)}</p>
        <div class="row"><a class="btn primary" href="#/teczka/${t.id}/spis">Spis treści</a><a class="btn red" href="#/informator">Wiesz coś w tej sprawie?</a></div>
        <p class="xs faint" style="margin-top:14px">Strona 1 z 2 · okładka</p>
      </div>
      ${main ? `<div class="cover-film">${player(main.id)}<p class="small" style="margin:8px 0 0">${esc(main.title)}</p></div>` : ''}
    </article>
    ${zbSection(t, false)}
    ${v.length > 1 ? `<h2 style="margin-top:30px">Filmy w tej sprawie</h2><div class="grid g3">${v.map(x => `<a class="card vcard" href="https://www.youtube.com/watch?v=${x.id}" ${ext}><div class="thumb-wrap"><img class="thumb-img" loading="lazy" src="https://i.ytimg.com/vi/${x.id}/hqdefault.jpg" alt="" width="480" height="360"><span class="play" aria-hidden="true">▶</span></div>${x.date ? `<p class="xs faint" style="margin:0 0 4px">${fmtD(x.date)}</p>` : ''}<h3>${esc(x.title)}</h3></a>`).join('')}</div>` : ''}
    ${(t.external || []).length ? `<h2 style="margin-top:30px">Materiały innych redakcji</h2><ul class="srcs">${t.external.map(e => `<li><a class="link" href="${esc(e.url)}" ${ext}>${esc(e.title)}</a> <span class="xs faint">· ${esc(e.outlet)}</span></li>`).join('')}</ul>` : ''}
  </div></section>`;
}
function teczkaSpis(t) {
  return `<section class="page"><div class="wrap">${tCrumbs(t, 'Spis treści')}
    <p class="eyebrow">${esc(t.title)}</p><h1>Spis treści</h1>${tocList(t)}
    <p class="xs faint" style="margin-top:14px">Strona 2 z 2 · <a class="link" href="#/teczka/${t.id}">wróć do okładki</a></p></div></section>`;
}
function srcLine(e) {
  const bits = [];
  if (e.film) { const v = (window.TECZKI.teczki.flatMap(x => x.videos)).find(x => x.id === e.film); bits.push(`<a class="link" href="https://www.youtube.com/watch?v=${e.film}" ${ext}>${esc(v ? v.title : 'film')}</a>${e.date ? ', ' + fmtD(e.date) : ''}`); }
  (e.zrodla || []).forEach(z => bits.push(`<a class="link" href="${esc(z.url)}" ${ext}>${esc(z.title)}</a>${z.outlet ? ' · ' + esc(z.outlet) : ''}`));
  if (e.url) bits.push(`<a class="link" href="${esc(e.url)}" ${ext}>${esc(e.urlTitle || 'źródło')}</a>`);
  return bits.length ? `<p class="xs faint" style="margin:6px 0 0">Źródło: ${bits.join(' · ')}</p>` : '';
}
function pager(t, cur) {
  const it = [...filled(t).map(([k, l]) => [`#/teczka/${t.id}/${k}`, l]), ...chapters(t).map(r => [`#/teczka/${t.id}/r/${r.slug}`, r.title])];
  const i = it.findIndex(x => x[0] === cur), p = it[i - 1], n = it[i + 1];
  return `<div class="row pager">${p ? `<a class="btn ghost sm" href="${p[0]}">← ${esc(p[1])}</a>` : ''}<a class="btn ghost sm" href="#/teczka/${t.id}/spis">Spis treści</a>${n ? `<a class="btn ghost sm" href="${n[0]}">${esc(n[1])} →</a>` : ''}</div>`;
}
function teczkaSekcja(t, k) {
  const p = PRZ().find(x => x[0] === k), list = (t.sekcje[k] || []);
  if (!p || !list.length) return notFound();
  return `<section class="page"><div class="wrap">${tCrumbs(t, p[1])}<p class="eyebrow">${esc(t.title)} · przekładka</p><h1>${esc(p[1])}</h1>
    <div class="prose">${list.map(e => `<div class="card entry">${e.when ? `<p class="xs faint" style="margin:0 0 4px">${esc(e.when)}</p>` : ''}<p style="margin:0">${esc(e.text)}</p>${srcLine(e)}</div>`).join('')}</div>${pager(t, `#/teczka/${t.id}/${k}`)}</div></section>`;
}
function teczkaRozdzial(t, slug) {
  const r = chapters(t).find(x => x.slug === slug); if (!r) return notFound();
  const body = r.paid && !r.body ? `<div class="card vip-card locked">${lockBadge()}<p class="small muted" style="margin-top:10px">Ten rozdział jest dla Klubowiczów. Odblokuje się automatycznie po potwierdzeniu płatności, gdy uruchomimy płatności w Klubie.</p></div>`
    : `<div class="prose">${String(r.body || '').split(/\n\s*\n/).map(x => `<p>${esc(x)}</p>`).join('')}</div>`;
  return `<section class="page"><div class="wrap">${tCrumbs(t, r.title)}<p class="eyebrow">${esc(t.title)} · rozdział</p><h1>${esc(r.title)}</h1>${r.date ? `<p class="xs faint">${fmtD(r.date)}</p>` : ''}${body}${pager(t, `#/teczka/${t.id}/r/${r.slug}`)}</div></section>`;
}

/* ---------- procesy ---------- */
// Dział tylko dla wspierających. Treść nie może trafić do data/teczki.json: jest w zaszyfrowanym zbiorze pod kluczem „moje-sprawy”.
const MS_BUDOWA = 'Moje sprawy są w budowie i będą powstawały na bieżąco.';
function procesy() {
  const own = (ZB_OPEN || {})['moje-sprawy'], jest = !!((ZB().meta || {})['moje-sprawy']);
  return page('Moje sprawy sądowe', 'Moje sprawy sądowe', 'Dział tylko dla wspierających i patronów.', `
    <div class="notice gold-n vip-bud"><strong>${MS_BUDOWA}</strong></div>
    ${own ? zbEntries(own) : `<div class="card vip-card" style="max-width:680px"><p class="eyebrow" style="color:var(--gold)">Dla wspierających i patronów</p>
      <p class="small muted">Postępowania, w których autor jest stroną: dokumenty, terminy i stan spraw.</p>${jest ? zbForm() : ''}
      <div class="row" style="margin-top:12px"><a class="btn gold" href="#/wesprzyj">Zobacz progi</a><a class="btn ghost" href="#/vip">Strefa VIP</a></div></div>`}`);
}

/* ---------- Kim jest Piotr Krysiak? (na podstawie Wirtualnemedia.pl, 17.07.2023) ---------- */
const WM_URL = 'https://www.wirtualnemedia.pl/piotr-krysiak-dziewczyny-z-dubaju-mial-policyjna-ochrone-spedzil-kiedys-noc-na-dolku-edyta-gorniak-omenaa-mensah-senator-pozew,7169503207396993a';
const KIM = [
  ['1998', 'Trybuna', 'Pierwsza praca w dziale stołecznym „Trybuny”. Trafił do redakcji kilka dni po zabójstwie gen. Marka Papały. Tam pierwszy raz zajął się Krzysztofem Rutkowskim.'],
  ['2003', 'Fakt · Życie Warszawy', 'Przejście do tworzącego się „Faktu”, potem do „Życia Warszawy”. Noc w policyjnej izbie zatrzymań przez pomyłkę w numerze telefonu; komendant stołeczny policji przysłał do redakcji list z przeprosinami.'],
  ['2004', 'Majdan', 'Współorganizacja koncertu polskich artystów na Majdanie w czasie Pomarańczowej rewolucji: Edyta Górniak, Paweł Kukiz, Grzegorz Markowski. Transmisja w TVP1.'],
  ['2005', 'Super Express · Wprost', 'Powrót do pracy. W dziale krajowym „Wprost” tekst o świadku koronnym; w maju 2007 roku tygodnik napisał, że ABW przesłuchała Kubę Wojewódzkiego.'],
  ['2010', 'TVP Info', 'Reportaże m.in. o zabójstwie Krzysztofa Olewnika i śmierci Andrzeja Leppera. Książka „Agent Tomek. Spowiedź”, potem pierwszy wywiad telewizyjny z odsłoniętą twarzą agenta Tomka.'],
  ['2013', 'TAI · Dominikana', 'Szef publicystyki TAI („Kuchnia z Wiejskiej”, „Woronicza 17”, „Minęła 20”). Jedyny wywiad z ks. Wojciechem Gilem, skazanym w 2015 roku na 7 lat więzienia.'],
  ['2016', 'Odejście z TVP', 'Zwolnienie z telewizji publicznej po zmianie kierownictwa. Decyzja o pisaniu książek.'],
  ['2017', 'Wyspa ślepców', 'Książka o sprawie ks. Gila, oparta na aktach i rozmowach z pokrzywdzonymi na Dominikanie.'],
  ['2018', 'Dziewczyny z Dubaju', 'Premiera w kwietniu; po trzech dniach potrzebny był dodruk. Umowa na ekranizację.'],
  ['2023', 'Sąd', 'Pod koniec czerwca sąd drugiej instancji prawomocnie zakończył sprawę z prywatnego aktu oskarżenia Jarosława Jakimowicza na korzyść autora.']
];
const KIM_Q = [
  ['Piotr jest jednym z ostatnich Mohikaninów w tym zawodzie.', 'Tomasz Sygut, szef TVP Info i TAI w latach 2013–2016'],
  ['Zawsze był taki, że jak złapał trop, to już go nie puszczał.', 'Rafał Pasztelański, reporter kryminalny TVP Info'],
  ['Zawsze zajmowałem się patologią i tak mi zostało do dzisiaj.', 'Piotr Krysiak']
];
function kim() {
  return `<section class="page"><div class="wrap">
    <nav class="crumbs" aria-label="Ścieżka"><a href="#/">Strona główna</a> / <a href="#/poznaj">Poznaj mnie</a> / Kim jest Piotr Krysiak?</nav>
    <div class="kim-hero"><p class="eyebrow">Na podstawie artykułu Wirtualnemedia.pl</p><h1>Kim jest Piotr Krysiak?</h1>
      <p class="lead">Od „Trybuny” w 1998 roku do „Dziewczyn z Dubaju”. 25 lat reportażu w dziesięciu przystankach.</p>
      <p class="small muted">Oprac. Bez Maski na podstawie: Beata Czuma, „Zasłynął »Dziewczynami z Dubaju«, miał policyjną ochronę, spędził noc na dołku. Kim jest Piotr Krysiak?”, Wirtualnemedia.pl, 17 lipca 2023.</p>
      <a class="btn primary" href="${WM_URL}" ${ext}>Przeczytaj cały artykuł na Wirtualnemedia.pl</a></div>
    <ol class="tl">${KIM.map(([y, w, t], i) => `<li class="tl-i"><div class="tl-y">${y}</div><div class="tl-c"><p class="tl-w">${esc(w)}</p><p>${esc(t)}</p></div></li>${i === 3 || i === 7 ? `<li class="tl-q"><blockquote><p>„${esc(KIM_Q[i === 3 ? 0 : 1][0])}”</p><footer>${esc(KIM_Q[i === 3 ? 0 : 1][1])}</footer></blockquote></li>` : ''}`).join('')}</ol>
    <blockquote class="kim-end"><p>„${esc(KIM_Q[2][0])}”</p><footer>${esc(KIM_Q[2][1])}, w rozmowie z Wirtualnemedia.pl</footer></blockquote>
    <div class="row" style="margin-top:20px"><a class="btn primary" href="${WM_URL}" ${ext}>Cały artykuł</a><a class="btn ghost" href="#/poznaj">Wróć do Poznaj mnie</a><a class="btn ghost" href="#/ksiazki">Książki</a></div>
  </div></section>`;
}

/* ---------- autor ---------- */
function poznaj() {
  return page('Poznaj mnie', 'Poznaj mnie', 'Piotr Krysiak — dziennikarz śledczy i pisarz, autor i prowadzący Bez Maski.', `
    <div class="poznaj-top">
      <figure class="poznaj-portret"><img src="/okladki/piotr-krysiak.jpg" alt="Piotr Krysiak" width="1200" height="1125"></figure>
      <div class="prose">
        ${C.bio.map(p => `<p>${esc(p)}</p>`).join('')}
        <a class="card kim-teaser" href="#/kim"><p class="eyebrow">25 lat w reportażu</p><h3>Kim jest Piotr Krysiak? Oś czasu 1998–2023</h3><p class="small muted">Dziesięć przystanków na podstawie artykułu Wirtualnemedia.pl z 17 lipca 2023.</p></a>
      </div>
    </div>
    <div class="layout poznaj-more"><div></div>
    <aside class="aside">
      <div class="card"><h3>Kanały</h3>${ytBtn()}${socialsHtml('socials-f')}</div>
      <div class="card"><h3>Książki</h3><p class="small muted">Reportaże i śledztwa w formie książkowej.</p><a class="btn sm" href="#/ksiazki">Zobacz książki</a></div>
    </aside></div>`);
}
function mediaWhen(d) { const [dd, mm, yy] = String(d || '').split('.').map(Number); return (yy || 0) * 10000 + (mm || 0) * 100 + (dd || 0); }
/* ---------- W mediach: archiwum wywiadów, programów i tekstów ---------- */
const WM = { data: null, tab: 'video', topic: 'Wszystkie', outlet: 'Wszystkie', year: 'Wszystkie', q: '', limit: 36 };
const wmYtOk = id => /^[\w-]{11}$/.test(String(id || ''));
const wmTabs = () => (WM.data && Array.isArray(WM.data.tabs) ? WM.data.tabs : []);
const wmTab = () => wmTabs().find(t => t.id === WM.tab) || wmTabs()[0] || null;
function wmHasImage(item) { return !!(item && (item.miniatura_url || item.image)); }
const WM_TOPIC_POOL = {
  'Służby i polityka': ['sluzby-podsluchy', 'sejm-polityka', 'teczki-dokumenty', 'prokuratura', 'korupcja'],
  'Śledztwa i społeczeństwo': ['sledztwo-kryminalne', 'sala-sadowa', 'policja-noc', 'zatrzymania', 'mafia-gangi'],
  'Dubaj i książki': ['showbiznes-noc', 'media-telewizja', 'biznes-finanse'],
  'Kościół i sprawa ks. Gila': ['kosciol', 'archiwum-prasa'],
  'Media i show-biznes': ['media-telewizja', 'showbiznes-noc', 'biznes-finanse'],
  'Collegium Humanum': ['teczki-dokumenty', 'sejm-polityka', 'archiwum-prasa'],
  'RUTKOWSKI i przestępczość': ['zatrzymania', 'policja-noc', 'mafia-gangi'],
  'Sprawa Epsteina': ['teczki-dokumenty', 'sluzby-podsluchy', 'granica-przemyt']
};
function wmHash(s) { let h = 0; for (const c of String(s || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
function wmTopicImg(item) {
  if (item && item.ilustracja_temat) return `ilustracje/${item.ilustracja_temat}.jpg`;
  const pool = WM_TOPIC_POOL[item && item.topic] || ['archiwum-prasa'];
  return `ilustracje/${pool[wmHash(item && item.id) % pool.length]}.jpg`;
}
function wmRemoteBlocked(src) { return /(?:^https?:\/\/)?(?:img\.|www\.|m\.)?(?:wprost|natemat)\.pl\//i.test(String(src || '')); }
function wmImgSrc(item) {
  const src = String((item && (item.miniatura_url || item.image)) || '');
  if (/^ilustracje\/[\w.-]+\.jpg$/i.test(src)) return src;
  if (wmRemoteBlocked(src)) return wmTopicImg(item);
  const yt = src.match(/i\.ytimg\.com\/vi\/([\w-]{11})\//);
  return yt ? `https://i.ytimg.com/vi/${yt[1]}/hqdefault.jpg` : src;
}
function wmFallback(item, hidden) {
  const outlet = String(item.outlet || 'Redakcja').split(/[·|/]/)[0].trim() || 'Redakcja';
  const year = item.year || 'Archiwum';
  return `<div class="wm-fallback"${hidden ? ' hidden' : ''}><div class="wm-fb-top"><span>${esc(outlet)}</span><span>${esc(year)}</span></div><div class="wm-fb-mid">${esc(item.topic || 'Archiwum prasowe')}</div><div class="wm-fb-bot">Piotr Krysiak · Bez Maski</div></div>`;
}
function wmThumb(item) {
  const yt = wmYtOk(item.yt_id);
  const src = wmHasImage(item) ? wmImgSrc(item) : wmTopicImg(item);
  const local = /^ilustracje\//.test(src);
  const badge = item.featured ? '<span class="wm-credit">Wyróżnione</span>' : (item.source_credit ? `<span class="wm-credit">Źródło: ${esc(item.source_credit)}</span>` : ((item.miniatura_zrodlo === 'ilustracja_redakcyjna' || local) ? '<span class="wm-credit">Ilustracja</span>' : ''));
  const play = yt ? '<span class="wm-play">WIDEO</span>' : (item.kind === 'audio' ? '<span class="wm-play">AUDIO</span>' : '');
  const media = `<img class="wm-img" src="${esc(src)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-fb="${esc(wmTopicImg(item))}" onerror="this.onerror=null;if(this.dataset.fbk!=='1'){this.dataset.fbk='1';this.src=this.dataset.fb||'ilustracje/archiwum-prasa.jpg';}else{this.hidden=true;var f=this.nextElementSibling;if(f)f.hidden=false;}">${wmFallback(item, true)}`;
  return `<div class="wm-thumb">${media}${badge}${play}</div>`;
}
function wmCard(item) {
  const yt = wmYtOk(item.yt_id);
  const cta = yt ? 'Otwórz na YouTube' : (item.kind === 'audio' ? 'Słuchaj' : (item.kind === 'wywiad' ? 'Czytaj wywiad' : 'Czytaj artykuł'));
  const co = item.coauthors ? ` · ${esc(item.coauthors)}` : '';
  const preview = yt ? `<button class="btn sm" type="button" data-wm-yt="${esc(item.yt_id)}" data-wm-title="${esc(item.title)}">Podgląd</button>` : '';
  return `<article class="wm-card">${wmThumb(item)}<div class="wm-body"><div class="wm-meta"><span class="wm-topic">${esc(item.topic || '')}</span><span>${esc(item.date_pl || item.date || '')}</span></div><h3>${esc(item.title)}</h3><p class="wm-desc">${esc(item.description || '')}</p><div class="wm-foot"><span class="wm-outlet" title="${esc((item.outlet || '') + (item.coauthors ? ' · ' + item.coauthors : ''))}">${esc(item.outlet || '')}${co}</span><div class="wm-actions">${preview}<a class="btn red sm" href="${esc(item.url)}" ${ext}>${cta}</a></div></div></div></article>`;
}
function wmMatch(item) {
  if (WM.topic !== 'Wszystkie' && item.topic !== WM.topic) return false;
  if (WM.tab === 'tekst') {
    if (WM.outlet !== 'Wszystkie' && item.outlet !== WM.outlet) return false;
    if (WM.year !== 'Wszystkie' && String(item.year) !== String(WM.year)) return false;
  }
  if (WM.q) {
    const hay = `${item.title || ''} ${item.description || ''} ${item.outlet || ''} ${item.topic || ''} ${item.coauthors || ''}`.toLowerCase();
    if (!hay.includes(WM.q.toLowerCase())) return false;
  }
  return true;
}
function wmItems() { const t = wmTab(); return ((t && t.items) || []).filter(wmMatch); }
function wmTabsHtml() {
  return `<div class="wm-tabs" id="wm-tabs" role="tablist" aria-label="Działy archiwum">${wmTabs().map(t => `<button class="wm-tab${t.id === WM.tab ? ' is-on' : ''}" type="button" role="tab" data-wm-tab="${esc(t.id)}" aria-selected="${t.id === WM.tab ? 'true' : 'false'}"><span>${esc(t.label)}</span><span class="wm-cnt">${esc(t.count != null ? t.count : (t.items || []).length)}</span></button>`).join('')}</div>`;
}
function wmControlsHtml() {
  const tab = wmTab(), items = (tab && tab.items) || [];
  const topics = ['Wszystkie', ...Array.from(new Set(items.map(i => i.topic).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'pl'))];
  const pills = `<div class="wm-pills" role="group" aria-label="Filtr tematyczny">${topics.map(tp => `<button class="wm-pill${tp === WM.topic ? ' is-on' : ''}" type="button" data-wm-topic="${esc(tp)}">${esc(tp)}</button>`).join('')}</div>`;
  if (WM.tab !== 'tekst') return `<div class="wm-controls" id="wm-controls">${pills}</div>`;
  const outlets = ['Wszystkie', ...Array.from(new Set(items.map(i => i.outlet).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'pl'))];
  const years = ['Wszystkie', ...Array.from(new Set(items.map(i => i.year).filter(Boolean))).sort((a, b) => b - a)];
  return `<div class="wm-controls" id="wm-controls">${pills}<div class="wm-selects"><label class="sr" for="wm-outlet">Redakcja</label><select id="wm-outlet">${outlets.map(o => `<option value="${esc(o)}"${o === WM.outlet ? ' selected' : ''}>Redakcja: ${esc(o)}</option>`).join('')}</select><label class="sr" for="wm-year">Rok</label><select id="wm-year">${years.map(y => `<option value="${esc(y)}"${String(y) === String(WM.year) ? ' selected' : ''}>Rok: ${esc(y)}</option>`).join('')}</select></div></div>`;
}
function wmContentHtml() {
  const tab = wmTab(), items = wmItems();
  if (!items.length) return '<div class="empty">Brak materiałów spełniających wybrane filtry.</div>';
  if (WM.tab === 'tekst') {
    const feat = items.filter(i => i.featured);
    const rest = items.filter(i => !i.featured);
    const vis = rest.slice(0, WM.limit);
    let h = '';
    if (feat.length) h += `<div class="wm-sec"><h2>Wybrane najważniejsze śledztwa</h2><span>${feat.length} wyróżnionych materiałów</span></div><div class="wm-grid">${feat.map(wmCard).join('')}</div>`;
    if (rest.length) {
      h += `<div class="wm-sec"><h2>Pełne archiwum tekstów śledczych</h2><span>Wyświetlono ${vis.length} z ${rest.length}</span></div><div class="wm-grid">${vis.map(wmCard).join('')}</div>`;
      if (rest.length > WM.limit) h += `<div class="wm-more"><button class="btn red" type="button" data-wm-more>Pokaż kolejne artykuły (pozostało ${rest.length - WM.limit})</button></div>`;
    }
    return h;
  }
  return `<div class="wm-sec"><h2>${esc(tab ? tab.label : 'Materiały')}</h2><span>${items.length} materiałów</span></div><div class="wm-grid">${items.map(wmCard).join('')}</div>`;
}
function wmPaint() {
  const tabs = $('#wm-tabs'), controls = $('#wm-controls'), content = $('#wm-content');
  if (tabs) tabs.outerHTML = wmTabsHtml();
  if (controls) controls.outerHTML = wmControlsHtml();
  if (content) content.innerHTML = wmContentHtml();
}
function wmEnsureModal() {
  if ($('#wm-modal')) return;
  document.body.insertAdjacentHTML('beforeend', `<div class="wm-modal" id="wm-modal" hidden><div class="wm-dialog" role="dialog" aria-modal="true" aria-labelledby="wm-modal-title"><div class="wm-dialog-bar"><h2 id="wm-modal-title">Odtwarzacz YouTube</h2><button class="btn sm" type="button" data-wm-close>Zamknij</button></div><div class="wm-frame" id="wm-frame"></div><p class="wm-dialog-note"><a class="link" id="wm-modal-link" href="#" ${ext}>Otwórz w nowej karcie</a></p></div></div>`);
}
function wmOpenYt(id, title) {
  if (!wmYtOk(id)) return;
  wmEnsureModal();
  const modal = $('#wm-modal'), frame = $('#wm-frame'), h = $('#wm-modal-title'), a = $('#wm-modal-link');
  if (!modal || !frame) return;
  if (h) h.textContent = title || 'Odtwarzacz YouTube';
  if (a) a.href = 'https://www.youtube.com/watch?v=' + id;
  frame.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="${esc(title || 'Film YouTube')}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
  modal.hidden = false;
  document.body.classList.add('wm-lock');
}
function wmCloseModal() {
  const modal = $('#wm-modal'), frame = $('#wm-frame');
  if (frame) frame.innerHTML = '';
  if (modal) modal.hidden = true;
  document.body.classList.remove('wm-lock');
}
function bindWMediach() {
  wmEnsureModal();
  const q = $('#wm-q');
  if (q && q.value !== WM.q) q.value = WM.q;
}
function wMediach() {
  if (!WM.data) return page('W mediach', 'W mediach', 'Archiwum wywiadów, programów i tekstów śledczych Piotra Krysiaka.', '<div class="empty">Ładowanie archiwum mediów…</div>');
  if (!wmTab()) return page('W mediach', 'W mediach', '', '<div class="empty">Archiwum mediów jest chwilowo niedostępne.</div>');
  if (!wmTabs().some(t => t.id === WM.tab)) WM.tab = wmTabs()[0].id;
  const total = (WM.data.meta && WM.data.meta.total) || wmTabs().reduce((n, t) => n + ((t.items || []).length), 0);
  return page('W mediach', 'W mediach', 'Wywiady, rozmowy, programy i teksty śledcze. Materiały zewnętrzne otwierają się u oryginalnych wydawców.', `
    <div class="wm" id="wm-app">
      <p class="wm-total">Łącznie w archiwum: <strong>${esc(total)}</strong></p>
      <div class="wm-search"><label class="sr" for="wm-q">Szukaj w archiwum</label><input id="wm-q" type="search" placeholder="Szukaj po tytule, opisie lub redakcji…" value="${esc(WM.q)}" autocomplete="off"></div>
      ${wmTabsHtml()}
      ${wmControlsHtml()}
      <div id="wm-content">${wmContentHtml()}</div>
    </div>`);
}
/* ---------- książki: koszyk i zamówienie ---------- */
const zl = n => n.toFixed(2).replace('.', ',') + ' zł';
const cart = { get() { try { const raw = JSON.parse(localStorage.getItem('bm-cart') || '{}'), books = window.BOOKS || [], digital = window.BOOK_DIGITAL || [], out = {}; for (const id of Object.keys(raw)) { const n = raw[id]; if (!(n > 0)) continue; const b = books.find(x => x.id === id); if (b) { if (!b.unavailable) out[id] = n; continue; } if (digital.some(d => d.id === id)) out[id] = n; } return out; } catch (e) { return {}; } }, set(c) { try { localStorage.setItem('bm-cart', JSON.stringify(c)); } catch (e) {} } };
const priced = () => BOOKS.some(b => typeof b.price === 'number');
function packTotal(n) {
  const P = window.BOOK_PACKS || {}, sizes = Object.keys(P).map(Number), best = [0];
  for (let i = 1; i <= n; i++) best[i] = Math.min(...sizes.filter(s => s <= i).map(s => best[i - s] + P[s]));
  return best[n];
}
function packSplit(n) {
  const P = window.BOOK_PACKS || {}, out = []; let i = n;
  while (i > 0) { const s = Object.keys(P).map(Number).filter(s => s <= i).find(s => packTotal(i - s) + P[s] === packTotal(i)); out.push(s); i -= s; }
  return out;
}
/* e-booki i audiobooki: poza pakietami, po jednej sztuce; bez ceny działa bezpłatna rezerwacja */
const DIGITAL = window.BOOK_DIGITAL || [];
const digName = d => `${(BOOKS.find(b => b.id === d.book) || {}).title} (${d.kind})`;
const digLabel = (d, on) => on ? 'Usuń z koszyka' : typeof d.price === 'number' ? 'Do koszyka' : 'Zarezerwuj';
function cartSummary() {
  const c = cart.get(), rows = BOOKS.filter(b => c[b.id] > 0), dig = DIGITAL.filter(d => c[d.id] > 0);
  const digHtml = dig.length ? `<ul class="cart-list">${dig.map(d => `<li><span>${esc(digName(d))}</span><span>${typeof d.price === 'number' ? zl(d.price) : 'rezerwacja'}</span></li>`).join('')}</ul>` : '';
  const digSum = dig.reduce((t, d) => t + (d.price || 0), 0), digNote = dig.some(d => typeof d.price !== 'number') ? '<p class="xs faint" style="margin:8px 0 0">Rezerwacja wydania cyfrowego jest bezpłatna. Cenę i link do płatności wyślemy, gdy ruszy sprzedaż. Przy samych wydaniach cyfrowych telefon i adres nie są potrzebne.</p>' : '';
  if (!rows.length && dig.length) return `${digHtml}${digSum ? `<p class="cart-sum"><span>Razem</span><strong>${zl(digSum)}</strong></p>` : ''}${digNote}`;
  if (!rows.length) return '<p class="small muted" style="margin:0">Koszyk jest pusty. Wybierz książki powyżej.</p>';
  const n = rows.reduce((t, b) => t + c[b.id], 0), sum = packTotal(n), base = rows.reduce((t, b) => t + (b.price || 0) * c[b.id], 0);
  return `<ul class="cart-list">${rows.map(b => `<li><span>${esc(b.title)} × ${c[b.id]}</span><span>${zl(b.price * c[b.id])}</span></li>`).join('')}</ul>${digHtml}
    ${sum < base ? `<p class="cart-pack"><span>Pakiet: ${packSplit(n).map(x => x === 1 ? '1 książka' : x + ' książki').join(' + ')}</span><span>−${zl(base - sum)}</span></p>` : ''}
    <p class="cart-sum"><span>Razem za książki</span><strong>${zl(sum + digSum)}</strong></p><p class="xs faint" style="margin:0">Koszt wysyłki podamy w potwierdzeniu zamówienia.</p>${digNote}`;
}
const BOOK_TECZKA = { diler: 'diler-gwiazd', dzd: 'dziewczyny-z-dubaju', dzd2: 'dziewczyny-z-dubaju-2', chzd: 'chlopaki-z-dubaju', wyspa: 'wyspa-slepcow', tomek: 'agent-tomek-spowiedz', gorniak: 'edyta-gorniak-bez-cenzury' };
// Zdjęcie okładki z pola `img` w data.js; bez zdjęcia zostaje okładka rysowana.
function bookCover(b, cls = '') {
  if (b.img) return `<img class="book-photo ${cls}" loading="lazy" src="${esc(b.img)}" alt="Okładka książki: ${esc(b.title)}">`;
  return `<div class="book-cover ${cls}" aria-hidden="true"><span>${esc(b.title)}</span><small>PIOTR KRYSIAK</small></div>`;
}
function booksFilmHtml() {
  if (!booksFilmWanted()) return '';
  const poster = BOOKS_FILM.poster ? ` poster="${esc(BOOKS_FILM.poster)}"` : '';
  return `<section class="books-film" aria-labelledby="books-film-title">
    <h2 id="books-film-title">${esc(BOOKS_FILM.title)}</h2>
    <div class="books-film-player"><video controls playsinline webkit-playsinline preload="none"${poster} width="960" height="540" src="${esc(BOOKS_FILM.src)}"></video></div>
    ${BOOKS_FILM.note ? `<p class="books-film-note">${esc(BOOKS_FILM.note)}</p>` : ''}
    <button class="btn" type="button" data-books-scroll>Zobacz książki</button>
  </section>`;
}
function stopBooksFilm() {
  $$('.books-film video').forEach(v => { try { v.pause(); } catch (e) {} });
}
let bookAudio = null;
let bookAudioId = null;
function bookAudioLabel(btn, playing) {
  const book = BOOKS.find(b => b.id === btn.dataset.bookAudio);
  const title = book ? book.title : '';
  const text = playing ? 'Zatrzymaj' : 'Posłuchaj opisu książki';
  const span = btn.querySelector('[data-book-audio-label]');
  if (span) span.textContent = text;
  btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
  btn.setAttribute('aria-label', text + (title ? ': ' + title : ''));
}
function stopBooksAudio() {
  if (bookAudio) {
    try { bookAudio.pause(); } catch (e) {}
    bookAudio.onended = null;
    bookAudio.onerror = null;
    bookAudio.removeAttribute('src');
    try { bookAudio.load(); } catch (e) {}
  }
  bookAudioId = null;
  $$('[data-book-audio]').forEach(btn => bookAudioLabel(btn, false));
}
function showBookAudioError(id) {
  const err = document.querySelector('[data-book-audio-err="' + id + '"]');
  if (!err) return;
  err.hidden = false;
  err.textContent = 'Nagranie jest chwilowo niedostępne.';
}
function toggleBookAudio(btn) {
  const id = btn.dataset.bookAudio;
  if (!id) return;
  if (bookAudioId === id && bookAudio && !bookAudio.paused) { stopBooksAudio(); return; }
  stopBooksAudio();
  stopBooksFilm();
  const err = document.querySelector('[data-book-audio-err="' + id + '"]');
  if (err) err.hidden = true;
  if (!bookAudio) bookAudio = new Audio();
  bookAudio.preload = 'none';
  bookAudioId = id;
  bookAudioLabel(btn, true);
  const fail = () => { if (bookAudioId !== id) return; stopBooksAudio(); showBookAudioError(id); };
  bookAudio.onerror = fail;
  bookAudio.onended = () => { if (bookAudioId === id) stopBooksAudio(); };
  bookAudio.src = 'ksiazki-audio/' + id + '.mp3';
  const play = bookAudio.play();
  if (play && play.catch) play.catch(fail);
}
function bindBooksFilm() {
  const box = $('.books-film'); if (!box) return;
  const v = $('video', box), hide = () => { stopBooksFilm(); box.remove(); };
  if (v) {
    v.addEventListener('error', hide);
    v.addEventListener('play', () => stopBooksAudio());
  }
  fetch(BOOKS_FILM.src, { method: 'HEAD', cache: 'no-store' }).then(r => { if (!r.ok) hide(); }).catch(() => {});
}
function bookAudioHtml(b) {
  if (!booksAudioWanted()) return '';
  return `<div class="book-audio"><button class="btn book-listen" type="button" data-book-audio="${esc(b.id)}" aria-pressed="false" aria-label="Posłuchaj opisu książki: ${esc(b.title)}">${BOOK_SPEAKER}<span data-book-audio-label>Posłuchaj opisu książki</span></button><p class="book-audio-err" data-book-audio-err="${esc(b.id)}" hidden></p></div>`;
}
function ksiazki() {
  const c = cart.get(), live = priced();
  return page('Książki', 'MOJE KSIĄŻKI', 'Kup bezpośrednio u autora. Na życzenie z dedykacją.', `
    ${booksFilmHtml()}
    ${live ? '' : '<div class="notice"><strong>Sprzedaż rusza wkrótce.</strong> Już teraz możesz zarezerwować egzemplarz. Rezerwacja jest bezpłatna i do niczego nie zobowiązuje: gdy sprzedaż ruszy, wyślemy cenę i link do płatności.</div>'}
    <div class="packs card"><h2 style="margin:0 0 6px">Ceny</h2><div class="packs-row"><div><b>${zl(BOOK_PACKS[1])}</b><span>1 książka</span></div><div><b>${zl(BOOK_PACKS[2])}</b><span>pakiet 2 książek</span></div><div><b>${zl(BOOK_PACKS[3])}</b><span>pakiet 3 książek</span></div><div><b>${zl(BOOK_PACKS[4])}</b><span>pakiet 4 książek</span></div></div><p class="xs faint" style="margin:8px 0 0">Ceny brutto, zawierają 5% VAT. Dowolne tytuły, tylko wydania papierowe. Pakiet nalicza się w koszyku sam. Koszt wysyłki podamy w potwierdzeniu.</p></div>
    <div class="books" id="ksiazki-lista">${BOOKS.map(b => `<div class="card book">
      ${bookCover(b)}
      <div class="book-body"><h3>${esc(b.title)}</h3><p class="small muted" style="margin:0 0 8px">${b.year} · ${esc(b.pub)}${BOOK_TECZKA[b.id] ? ` · <a class="link" href="#/teczka/${BOOK_TECZKA[b.id]}">akta</a>` : ''}</p>
      ${b.desc ? `<p class="book-desc">${esc(b.desc)}</p>` : ''}
      ${bookAudioHtml(b)}
      ${b.unavailable ? ((b.desc || '').trim().endsWith(b.unavailable) ? '' : `<p class="small muted" style="margin:4px 0 0">${esc(b.unavailable)}</p>`) : `<div class="book-buy"><p class="price" style="margin:0">${typeof b.price === 'number' ? zl(b.price) : '<span class="small muted">Cena wkrótce</span>'}</p>
      <div class="qty" data-id="${b.id}"><button class="btn sm ghost" type="button" data-q="-1" aria-label="Mniej: ${esc(b.title)}">−</button><output aria-live="polite">${c[b.id] || 0}</output><button class="btn sm primary" type="button" data-q="1" aria-label="Dodaj: ${esc(b.title)}">${c[b.id] ? '+' : (typeof b.price === 'number' ? 'Do koszyka' : 'Zarezerwuj')}</button></div></div>`}
      ${DIGITAL.some(d => d.book === b.id) ? `<ul class="book-dig">${DIGITAL.filter(d => d.book === b.id).map(d => `<li><span><b>${esc(d.kind)}</b> <span class="xs muted">${esc(d.format)}</span><br><span class="small">${typeof d.price === 'number' ? zl(d.price) : 'Cena wkrótce'}</span></span><button class="btn sm ghost" type="button" data-dig="${d.id}" aria-pressed="${c[d.id] ? 'true' : 'false'}" aria-label="${esc(d.kind)}: ${esc(b.title)}">${digLabel(d, c[d.id])}</button></li>`).join('')}</ul>` : ''}</div>
    </div>`).join('')}</div>
    ${booksAudioWanted() ? '<p class="book-audio-note">Czyta lektor AI.</p>' : ''}
    <div class="layout" style="margin-top:30px"><div>
      <h2 id="zamowienie">${live ? 'Zamówienie' : 'Rezerwacja'}</h2>
      <form class="order" novalidate>
        <div class="fgrid">
          <label>Imię i nazwisko<input name="imie" autocomplete="name" required></label>
          <label>E-mail<input name="email" type="email" autocomplete="email" required></label>
          <label>Telefon<input name="telefon" type="tel" autocomplete="tel" required></label>
          <label>Dostawa<select name="dostawa"><option>Punkt odbioru lub automat</option><option>Kurier</option><option>Odbiór osobisty w Warszawie</option></select></label>
          <label class="full">Adres dostawy albo adres lub kod punktu odbioru<input name="adres" autocomplete="street-address" required></label>
          <label class="full">Faktura na firmę (opcjonalnie): NIP i nazwa firmy<input name="faktura" placeholder="Zostaw puste, jeśli wystarczy paragon"></label>
          <label class="full">Dedykacja (opcjonalnie)<input name="dedykacja" placeholder="Dla kogo ma być dedykacja"></label>
        </div>
        <label class="check"><input type="checkbox" name="zgoda" required> <span>Akceptuję <a class="link" href="#/regulamin">regulamin sklepu</a> i <a class="link" href="#/informacje">zasady prywatności</a>.</span></label>
        <input type="text" name="_honey" class="sr" tabindex="-1" autocomplete="off" aria-hidden="true">
        <p class="err" hidden></p><p class="okmsg" hidden></p>
        <button class="btn red" type="submit">${orderLabel()}</button>
        <p class="xs faint">${PAYMENT.operator ? 'Płatność: ' + esc(PAYMENT.operator) + ' (BLIK, karta, szybki przelew).' : 'Płatność: link do bezpiecznej płatności (BLIK, karta, szybki przelew) wyślemy e-mailem razem z potwierdzeniem zamówienia.'}</p>
      </form>
    </div>
    <aside class="aside"><div class="card"><h3>Twój koszyk</h3><div id="cart-sum">${cartSummary()}</div></div>
      <div class="card"><h3>Jak to działa</h3><ol class="small" style="padding-left:18px;margin:0"><li>Wybierasz książki i wypełniasz formularz.</li><li>Dostajesz e-mail z potwierdzeniem, kosztem wysyłki i linkiem do płatności.</li><li>Po zaksięgowaniu płatności wysyłamy książki.</li></ol></div>
    </aside></div>`);
}
function bumpQty(btn) {
  const box = btn.closest('.qty'), id = box.dataset.id, c = cart.get();
  c[id] = Math.max(0, Math.min(20, (c[id] || 0) + Number(btn.dataset.q))); if (!c[id]) delete c[id];
  cart.set(c); $('output', box).textContent = c[id] || 0;
  const b = BOOKS.find(x => x.id === id); $('[data-q="1"]', box).textContent = c[id] ? '+' : (typeof b.price === 'number' ? 'Do koszyka' : 'Zarezerwuj');
  refreshCart();
}
// Sama rezerwacja nie może mieć przycisku „płacę”.
function orderLabel() {
  const c = cart.get(), dig = DIGITAL.filter(d => c[d.id] > 0), paper = BOOKS.some(b => c[b.id] > 0);
  return (paper || !dig.length ? priced() : dig.some(d => typeof d.price === 'number')) ? 'Zamawiam i płacę' : 'Zarezerwuj';
}
function refreshCart() { $('#cart-sum').innerHTML = cartSummary(); const b = $('form.order button[type=submit]'); if (b && !b.disabled) b.textContent = orderLabel(); }
function toggleDigital(btn) {
  const c = cart.get(), id = btn.dataset.dig, d = DIGITAL.find(x => x.id === id); if (!d) return;
  if (c[id]) delete c[id]; else c[id] = 1;
  cart.set(c); btn.textContent = digLabel(d, c[id]); btn.setAttribute('aria-pressed', c[id] ? 'true' : 'false');
  refreshCart();
}
async function submitOrder(f) {
  const err = $('.err', f), ok = $('.okmsg', f), c = cart.get(), rows = BOOKS.filter(b => c[b.id] > 0), dig = DIGITAL.filter(d => c[d.id] > 0);
  err.hidden = ok.hidden = true;
  const fail = m => { err.textContent = m; err.hidden = false; };
  if (!rows.length && !dig.length) return fail('Dodaj co najmniej jedną książkę.');
  for (const n of rows.length ? ['imie', 'telefon', 'adres'] : ['imie']) if (!f[n].value.trim()) return fail('Uzupełnij wszystkie wymagane pola.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.value.trim())) return fail('Wpisz poprawny adres e-mail.');
  if (!f.zgoda.checked) return fail('Zaakceptuj regulamin sklepu.');
  if (f._honey.value) return;
  const live = rows.length ? priced() : dig.some(d => typeof d.price === 'number'), n = rows.reduce((t, b) => t + c[b.id], 0);
  const lista = [rows.length ? rows.map(b => `${b.title} × ${c[b.id]}`).join('; ') + ` | razem ${n} szt., cena z pakietem: ${zl(packTotal(n))} (bez wysyłki)` : '', dig.length ? 'CYFROWE: ' + dig.map(d => `${digName(d)}, ${typeof d.price === 'number' ? zl(d.price) : 'rezerwacja bez ceny'}`).join('; ') : ''].filter(Boolean).join(' || ');
  if (!FORM_ENDPOINT) return fail('Formularz uruchomimy za chwilę. Spróbuj ponownie wkrótce.');
  const btn = $('button[type=submit]', f); btn.disabled = true; btn.textContent = 'Wysyłam…';
  try {
    const res = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ rodzaj: live ? 'ZAMÓWIENIE' : 'REZERWACJA', ksiazki: lista, imie: f.imie.value.trim(), email: f.email.value.trim(), telefon: f.telefon.value.trim() || '-', dostawa: rows.length ? f.dostawa.value : 'nie dotyczy (tylko wydania cyfrowe)', adres: f.adres.value.trim() || '-', dedykacja: f.dedykacja.value.trim() || '-', faktura: f.faktura.value.trim() || '-', _replyto: f.email.value.trim(), _subject: (live ? 'Bez Maski: zamówienie książek — ' : 'Bez Maski: rezerwacja książek — ') + f.imie.value.trim(), _template: 'table', _captcha: 'false' }) });
    const j = await res.json().catch(() => ({}));
    if (!res.ok || j.success === 'false' || j.success === false) throw new Error();
    cart.set({}); f.reset(); refreshCart(); $$('.qty output').forEach(o => o.textContent = 0); $$('[data-dig]').forEach(x => { x.textContent = digLabel(DIGITAL.find(d => d.id === x.dataset.dig), false); x.setAttribute('aria-pressed', 'false'); });
    ok.textContent = live ? 'Dziękujemy. Zamówienie zostało przyjęte. Potwierdzenie i link do płatności wyślemy e-mailem.' : 'Dziękujemy. Rezerwacja została przyjęta. Gdy ruszy sprzedaż, wyślemy cenę i link do płatności.'; ok.hidden = false;
  } catch (e) { fail('Nie udało się wysłać. Spróbuj ponownie za chwilę albo napisz na ' + C.contactEmail + '.'); }
  btn.disabled = false; btn.textContent = orderLabel();
}
function regulamin() {
  return page('Regulamin sklepu', 'Regulamin sklepu', 'Obowiązuje od 7 grudnia 2026 r.', `<div class="legal prose">
    <h2>1. Sprzedawca</h2><p>Sprzedawcą i operatorem sklepu jest Investigation Production sp. z o.o. z siedzibą w Warszawie, al. Jana Pawła II 27, 00-867 Warszawa, wpisana do rejestru przedsiębiorców Krajowego Rejestru Sądowego pod numerem KRS 0001182733 przez Sąd Rejonowy dla m.st. Warszawy w Warszawie, XIII Wydział Gospodarczy KRS, NIP 5273172547, REGON 542190765, kapitał zakładowy 5000,00 zł. Adres do korespondencji: al. Jana Pawła II 27, 00-867 Warszawa. Kontakt: ${mail('link')} oraz formularz w zakładce <a class="link" href="#/kontakt">Kontakt</a>.</p>
    <h2>2. Przedmiot sprzedaży</h2><p>Sklep sprzedaje książki papierowe autorstwa Piotra Krysiaka, wymienione w zakładce <a class="link" href="#/ksiazki">Książki</a>, wraz z opisem, rokiem wydania i wydawcą. Cena jednej książki wynosi 30 zł. Przy zakupie kilku książek obowiązują ceny pakietowe podane w zakładce Książki.</p>
    <h2>3. Zamówienia</h2><p>Zamówienie składa się przez formularz w zakładce Książki, po zaakceptowaniu niniejszego regulaminu. Umowa zostaje zawarta z chwilą wysłania przez sprzedawcę e-maila z potwierdzeniem zamówienia, ceną łączną z kosztem dostawy i linkiem do płatności. Rezerwacja złożona przed uruchomieniem sprzedaży nie jest zamówieniem i nie rodzi obowiązku zapłaty.</p>
    <h2>4. Ceny i płatności</h2><p>Ceny podane są w złotych polskich (PLN) i są cenami końcowymi brutto: zawierają podatek VAT, dla książek drukowanych z numerem ISBN w stawce 5%. Do każdej sprzedaży wystawiamy paragon fiskalny albo, na życzenie zgłoszone w formularzu zamówienia, fakturę VAT na podany NIP. Całkowity koszt zamówienia, z kosztem dostawy, podawany jest w potwierdzeniu zamówienia przed zapłatą. Płatności przyjmowane są online (szybki przelew, BLIK). Rozliczenia transakcji e-przelewem przeprowadzane są za pośrednictwem HotPay, operatora płatności ePłatności sp. z o.o. sp. k., ul. 27 Stycznia 9, 34-120 Andrychów.</p>
    <h2>5. Dostawa</h2><p>Wysyłka wyłącznie na terenie Polski: do punktu odbioru lub automatu paczkowego albo kurierem pod adres, przewoźnikiem wskazanym w potwierdzeniu zamówienia, w ciągu maksymalnie 2 dni roboczych od zaksięgowania płatności, zwykle tego samego dnia. Możliwy bezpłatny odbiór osobisty w Warszawie po uzgodnieniu terminu. Koszt dostawy podawany jest w potwierdzeniu zamówienia, przed zapłatą.</p>
    <h2>6. Odstąpienie od umowy i zwroty</h2><p>Konsument może odstąpić od umowy w terminie 14 dni od otrzymania książki, bez podania przyczyny, wysyłając oświadczenie na adres e-mail sprzedawcy. Zwrot płatności, z kosztem najtańszej oferowanej dostawy, następuje w ciągu 14 dni od otrzymania oświadczenia, tą samą metodą płatności, nie wcześniej niż po otrzymaniu zwróconej książki lub dowodu jej odesłania. Koszt odesłania książki ponosi konsument. Prawo odstąpienia nie przysługuje dla egzemplarza z dedykacją wykonaną na indywidualne zamówienie (art. 38 ust. 1 pkt 3 ustawy o prawach konsumenta).</p>
    <h2>7. Reklamacje, rękojmia i gwarancja</h2><p>Sprzedawca odpowiada wobec konsumenta za zgodność książki z umową na zasadach ustawy o prawach konsumenta (dawna rękojmia). Reklamację można złożyć e-mailem, opisując wadę i żądanie (naprawa niemożliwa: wymiana, obniżenie ceny lub odstąpienie od umowy). Sprzedawca odpowiada na reklamację w ciągu 14 dni. Sprzedawca nie udziela odrębnej gwarancji.</p>
    <h2>8. Usługi elektroniczne</h2><p>Na stronie bezmaski.me sprzedawca świadczy nieodpłatnie usługi: formularz zamówienia, formularze kontaktowe i newsletter. Do korzystania z nich wystarczy przeglądarka internetowa z włączonym JavaScript i adres e-mail. Zakazane jest przesyłanie treści bezprawnych. Umowa o usługę formularza zostaje zawarta z chwilą rozpoczęcia jego wypełniania i rozwiązuje się z chwilą wysłania lub porzucenia formularza; umowa o newsletter zostaje zawarta z chwilą zapisu i można ją rozwiązać w każdej chwili, wypisując się. Reklamacje dotyczące usług elektronicznych składa się e-mailem.</p>
    <h2>9. Dane osobowe</h2><p>Dane z formularza zamówienia przetwarzamy w celu realizacji umowy (art. 6 ust. 1 lit. b RODO) oraz rozliczeń wymaganych prawem. Szczegóły w <a class="link" href="#/informacje">polityce prywatności</a>.</p>
    <h2>10. Postanowienia końcowe</h2><p>W sprawach nieuregulowanych stosuje się przepisy prawa polskiego, w szczególności Kodeksu cywilnego i ustawy o prawach konsumenta. Konsument może skorzystać z pozasądowych sposobów rozpatrywania sporów, np. pomocy miejskiego rzecznika konsumentów.</p>
  </div>`);
}
function warsztat() {
  return page('Warsztat Bez Maski', 'Warsztat Bez Maski', 'Bezpłatny program dla studentów i pasjonatów dziennikarstwa śledczego, ze spotkaniami „Klinika reportażu”.', `
    <div class="notice red"><strong>Nabór jeszcze się nie rozpoczął.</strong> Zapisz się na newsletter, żeby dostać informację o pierwszej edycji.</div>
    <div class="grid g3"><div class="card"><h3>Klinika reportażu</h3><p class="small muted">Spotkania, na których rozbieramy na części konkretny materiał: źródła, dokumenty, konstrukcję.</p></div><div class="card"><h3>Praca na dokumentach</h3><p class="small muted">Rejestry, akta, archiwa i weryfikacja informacji.</p></div><div class="card"><h3>Bezpłatnie</h3><p class="small muted">Program edukacyjny, oddzielony od płatnego wsparcia.</p></div></div>
    <div style="margin-top:24px;max-width:620px" class="nl-box"><h3>Daj znać o naborze</h3>${newsletterForm('warsztat')}</div>`);
}

/* ---------- wsparcie ---------- */
function tierCards() {
  return `<div class="grid g3">${TIERS.map(t => `<div class="card ${t.top ? 'vip-card' : ''}">
    <p class="eyebrow" ${t.top ? 'style="color:var(--gold)"' : ''}>${esc(t.name)}</p>
    <p class="price">${esc(t.price)} <span class="small muted">/ miesiąc</span></p>
    <ul class="small" style="padding-left:18px;margin:0">${t.perks.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${t.note ? `<p class="xs faint" style="margin:10px 0 0">${esc(t.note)}</p>` : ''}
    ${PAY_ON ? `<div class="row" style="margin-top:14px"><a class="btn ${t.top ? 'gold' : 'primary'}" href="${YT_JOIN}" ${ext}>Dołącz na YouTube</a><a class="btn ghost" href="${PATRONITE}" ${ext}>Patronite</a></div>` : ''}
  </div>`).join('')}</div>`;
}
function wesprzyj() {
  return page('Wesprzyj', 'WESPRZYJ KANAŁ BEZ MASKI', 'Większość treści Bez Maski jest i pozostanie bezpłatna. Każdy próg wsparcia daje dostęp do Strefy VIP na stronie i w aplikacji.', `${vipBudowa}
    <h2>Trzy progi wsparcia</h2>
    ${tierCards()}
    ${PAY_ON ? '<p class="small muted" style="margin-top:12px">Wsparcie obsługuje YouTube (członkostwo kanału) lub Patronite. Tam wybierasz próg, płacisz i w każdej chwili możesz zrezygnować. Bez Maski nie przetwarza Twoich danych płatniczych.</p>' : PAY_SOON}
    <h2 style="margin-top:34px">Zasady</h2>
    <ul class="prose"><li>Odcinki programu pozostają bezpłatne dla wszystkich.</li><li>Każdy próg obejmuje dostęp do Strefy VIP na stronie i w aplikacji. Newsletter jest dostępny od pierwszego progu.</li><li>Dodatkowe korzyści dla poszczególnych progów są w przygotowaniu. Ogłosimy je tutaj po zatwierdzeniu.</li><li>Żaden próg nie obejmuje książek. Książki kupisz w zakładce <a class="link" href="#/ksiazki">Książki</a>.</li></ul>
    <div class="row" style="margin-top:18px">${PAY_ON ? `<a class="btn gold" href="${YT_JOIN}" ${ext}>Dołącz na YouTube</a>` : ''}<a class="btn ghost" href="#/klubowicze">KLUBOWICZE</a><a class="btn ghost" href="#/vip">Co jest w Strefie VIP</a></div>`);
}
function klubowicze() {
  const k = C.klubowicze || [];
  return page('Klubowicze', 'KLUBOWICZE', 'Osoby, które wspierają Bez Maski. Dzięki nim powstają akta, Info dnia i kolejne śledztwa.', `
    ${k.length ? `<div class="grid g4">${k.map(x => `<div class="card"><h3 style="margin:0">${esc(x.name)}</h3><p class="xs faint" style="margin:4px 0 0">${esc(x.tier || '')}${x.since ? ' · od ' + esc(x.since) : ''}</p></div>`).join('')}</div>`
      : '<div class="empty">Lista KLUBOWICZÓW powstaje. Pojawią się tu imiona lub nicki wspierających, którzy zgodzą się na ich publikację.</div>'}
    <div class="grid g2" style="margin-top:26px">
      <div class="card vip-card"><p class="eyebrow" style="color:var(--gold)">Dołącz</p><h3>Zostań KLUBOWICZEM</h3><p class="small muted">Wybierz jeden z trzech progów. Po dołączeniu napisz, jakim imieniem lub nickiem chcesz być podpisany na liście.</p><div class="row"><a class="btn gold" href="#/wesprzyj">Zobacz progi</a>${PAY_ON ? `<a class="btn ghost" href="${YT_JOIN}" ${ext}>Dołącz na YouTube</a>` : ''}</div></div>
      <div class="card"><p class="eyebrow">Zasady listy</p><ul class="small" style="padding-left:18px;margin:0"><li>Na liście są tylko osoby, które wyraziły zgodę.</li><li>Możesz podpisać się nickiem zamiast nazwiska.</li><li>Usunięcie z listy: wystarczy e-mail na ${mail('link')}.</li></ul></div>
    </div>`);
}
const VA = window.VIP_ACCESS || { hashes: [] };
const vipOn = () => { try { const h = localStorage.getItem('bm_vip'); return !!h && (VA.hashes || []).includes(h); } catch (e) { return false; } };
async function vipHash(code) {
  const n = 'bezmaski:' + String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(n));
  return [...new Uint8Array(d)].map(x => x.toString(16).padStart(2, '0')).join('');
}
// Komunikat na czas budowy Strefy VIP (życzenie autora z 24.12.2026). Pusty tekst wyłącza go wszędzie.
const VIP_BUDOWA = 'Strefa VIP jest w budowie i będzie powstawała na bieżąco.';
const vipBudowa = VIP_BUDOWA ? `<div class="notice gold-n vip-bud"><strong>${VIP_BUDOWA}</strong></div>` : '';
function vipHero(lead) { return `<section class="vip-hero"><div class="wrap"><nav class="crumbs" aria-label="Ścieżka"><a href="#/">Strona główna</a> / Strefa VIP</nav><h1>STREFA VIP</h1><p class="lead">${lead}</p>${vipBudowa}</div></section>`; }
function vip() {
  if (vipOn()) return vipHero('Witaj w Strefie VIP. Masz dostęp na tym urządzeniu: na stronie i w aplikacji.') + `
    <section class="page"><div class="wrap">
      <div class="grid g2">
        <div class="card vip-card"><p class="eyebrow" style="color:var(--gold)">Dostęp aktywny</p><h3>Dziękuję za wsparcie</h3><p class="small muted">Dostęp do Strefy VIP masz z każdego progu: Informator, Śledczy i Mecenas. Newsletter od pierwszego progu.</p><div class="row"><a class="btn gold sm" href="${esc(VA.ytMembers || YT)}" ${ext}>Materiały dla członków na YouTube</a><a class="btn ghost sm" href="#/newsletter">Newsletter</a></div></div>
        <div class="card"><p class="eyebrow">Zawartość</p><h3>Nowe materiały VIP</h3><p class="small muted">Kolejne materiały Strefy VIP pojawią się tutaj. O nowościach informuje newsletter i post dla członków kanału.</p><div class="row"><a class="btn gold sm" href="#/procesy">Moje sprawy sądowe</a><a class="btn ghost sm" href="#/klubowicze">Lista KLUBOWICZÓW</a></div></div>
      </div>
      <p class="xs faint" style="margin-top:18px">Korzystasz z innego telefonu lub komputera? Wpisz tam ten sam kod dostępu. <button class="link" type="button" data-vip-out style="background:none;border:0;padding:0;cursor:pointer;color:inherit;text-decoration:underline">Wyloguj ze Strefy VIP na tym urządzeniu</button></p>
    </div></section>`;
  return vipHero('Materiały dla wspierających. Dostęp mają wspierający z każdego progu, na stronie i w aplikacji.') + `
    <section class="page"><div class="wrap">
      <div class="card vip-card" id="vip-wejscie"><p class="eyebrow" style="color:var(--gold)">Już wspierasz?</p><h2 style="margin-top:4px">Wejdź do Strefy VIP od razu</h2>
        <div class="grid g2" style="margin-top:12px">
          <div><h3>Członkowie kanału na YouTube</h3><p class="small muted">YouTube sam sprawdza członkostwo. Wejdź do zakładki Członkostwo na kanale Bez Maski. Tam w poście dla członków znajdziesz też kod dostępu do Strefy VIP na tej stronie i w aplikacji.</p><a class="btn gold" href="${esc(VA.ytMembers || YT)}" ${ext}>Wejdź jako członek kanału</a></div>
          <div><h3>Kod dostępu</h3><p class="small muted">Kod dostają wszyscy wspierający: członkowie kanału w poście dla członków, wspierający na Patronite w wiadomości od autora.</p>
            <form class="vipf" autocomplete="off"><label class="small" for="vipcode">Wpisz kod dostępu</label><div class="row" style="margin-top:6px"><input id="vipcode" name="code" required placeholder="VIP-XXXX-XXXX-XXXX" style="flex:1;min-width:170px;padding:12px;font-size:1rem;text-transform:uppercase"><button class="btn gold" type="submit">Wejdź</button></div><p class="xs faint vipmsg" role="status" style="margin:8px 0 0"></p></form>
            <p class="xs faint">Nie masz kodu, choć wspierasz? Napisz: ${mail('link')}.</p></div>
        </div></div>
      <div class="grid g2" style="margin-top:22px"><div class="card"><p class="eyebrow">Dostęp</p><h3>Każdy próg wsparcia</h3><p class="small muted">Informator, Śledczy i Mecenas: Strefa VIP na stronie i w aplikacji. Newsletter od pierwszego progu.</p><a class="btn ghost sm" href="#/wesprzyj">Zobacz progi</a></div><div class="card"><p class="eyebrow">Zawartość</p><h3>W budowie</h3><p class="small muted">Kolejne materiały będą pojawiały się tutaj na bieżąco.</p></div></div>
      <div class="row" style="margin-top:22px">${PAY_ON ? `<a class="btn gold" href="${YT_JOIN}" ${ext}>Dołącz na YouTube</a>` : ''}<a class="btn ghost" href="#/wesprzyj">Porównaj progi</a></div>${PAY_ON ? '' : PAY_SOON}
    </div></section>`;
}
document.addEventListener('submit', async e => {
  const f = e.target.closest('.vipf'); if (!f) return; e.preventDefault();
  const msg = f.querySelector('.vipmsg');
  try { const h = await vipHash(f.code.value); if ((VA.hashes || []).includes(h)) { localStorage.setItem('bm_vip', h); await zbUnlock(f.code.value).catch(() => false); const zb = f.classList.contains('zbf'); render(); if (!zb) window.scrollTo(0, 0); toast(zb ? 'Zbiór otwarty' : 'Witaj w Strefie VIP'); } else msg.textContent = 'Ten kod nie pasuje. Sprawdź, czy jest wpisany w całości, albo napisz do redakcji.'; }
  catch (err) { msg.textContent = 'Nie udało się sprawdzić kodu w tej przeglądarce. Spróbuj w innej albo napisz do redakcji.'; }
});
document.addEventListener('click', e => { if (e.target.closest('[data-vip-out]')) { try { localStorage.removeItem('bm_vip'); localStorage.removeItem('bm_zk'); } catch (err) {} ZB_OPEN = null; render(); } });

/* ---------- newsletter (formularz wysyłany do skrzynki autora) ---------- */
function newsletterForm(where, topic) {
  return `<form class="nlf" data-where="${esc(where)}" data-topic="${esc(topic || '')}" novalidate>
    <div class="row"><label class="sr" for="nl-${esc(where)}">E-mail</label><input id="nl-${esc(where)}" type="email" name="email" placeholder="Twój e-mail" autocomplete="email" required><button class="btn primary" type="submit">Zapisz się</button></div>
    <label class="check"><input type="checkbox" name="zgoda" required> <span>Chcę dostawać newsletter Bez Maski. Mogę wypisać się w każdej chwili. <a class="link" href="#/informacje">Prywatność</a></span></label>
    <input type="text" name="_honey" class="sr" tabindex="-1" autocomplete="off" aria-hidden="true">
    <p class="err" hidden></p><p class="okmsg" hidden></p>
  </form>`;
}
function newsletter() {
  return page('Newsletter', 'Newsletter Bez Maski', 'Bezpłatny. Nowe odcinki, aktualizacje akt i wydania Info dnia.', `
    <div class="nl-box" style="max-width:620px">${newsletterForm('newsletter')}</div>
    <ul class="prose" style="margin-top:22px"><li>Zapis nie wymaga konta.</li><li>Adres służy wyłącznie do wysyłki newslettera.</li><li>Każda wiadomość zawiera informację, jak się wypisać.</li></ul>`);
}
async function submitNl(f) {
  const email = f.email.value.trim(), err = $('.err', f), ok = $('.okmsg', f);
  err.hidden = ok.hidden = true;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { err.textContent = 'Wpisz poprawny adres e-mail.'; err.hidden = false; return; }
  if (!f.zgoda.checked) { err.textContent = 'Zaznacz zgodę na otrzymywanie newslettera.'; err.hidden = false; return; }
  if (f._honey.value) return;
  if (!FORM_ENDPOINT) { err.textContent = 'Zapisy uruchomimy za chwilę. Spróbuj ponownie wkrótce.'; err.hidden = false; return; }
  const btn = $('button', f); btn.disabled = true; btn.textContent = 'Wysyłam…';
  try {
    const res = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ email, miejsce: f.dataset.where, akta: f.dataset.topic || '-', _subject: 'Bez Maski: nowy zapis na newsletter', _template: 'table', _captcha: 'false' }) });
    const j = await res.json().catch(() => ({}));
    if (!res.ok || j.success === 'false' || j.success === false) throw new Error(j.message || 'Błąd');
    ok.textContent = 'Dziękujemy. Adres został zapisany.'; ok.hidden = false; f.email.value = ''; f.zgoda.checked = false;
  } catch (e) { err.textContent = 'Nie udało się zapisać. Spróbuj ponownie za chwilę.'; err.hidden = false; }
  btn.disabled = false; btn.textContent = 'Zapisz się';
}

/* ---------- dialog subskrypcji teczki ---------- */
let SUB_OPENER = null;
function subDialog() {
  let d = $('#subdlg');
  if (d) return d;
  d = document.createElement('div');
  d.id = 'subdlg';
  d.className = 'subdlg';
  d.hidden = true;
  d.innerHTML = `<div class="subdlg-back" data-sub-close tabindex="-1"></div>
    <div class="subdlg-panel" role="dialog" aria-modal="true" aria-labelledby="subdlg-h" tabindex="-1">
      <button type="button" class="subdlg-x" data-sub-close aria-label="Zamknij">×</button>
      <p class="subdlg-kicker">Akta sprawy</p>
      <h2 id="subdlg-h"></h2>
      <div class="subdlg-done" hidden><p>${SUB_ON}</p></div>
      <form class="subdlg-form" novalidate>
        <label class="sr" for="subdlg-email">E-mail</label>
        <input id="subdlg-email" type="email" name="email" placeholder="Twój e-mail" autocomplete="email" inputmode="email" enterkeyhint="send" required>
        <label class="check"><input type="checkbox" name="zgoda" required> <span>${SUB_ZGODA} <a class="link" href="#/informacje">Prywatność</a></span></label>
        <input type="text" name="_honey" class="sr" tabindex="-1" autocomplete="off" aria-hidden="true">
        <p class="err" hidden></p>
        <button class="subdlg-go" type="submit">${SUB_BTN}</button>
      </form>
    </div>`;
  document.body.appendChild(d);
  return d;
}
function closeSubDlg() {
  const d = $('#subdlg'); if (!d || d.hidden) return;
  d.hidden = true;
  document.documentElement.classList.remove('subdlg-open');
  const back = SUB_OPENER; SUB_OPENER = null;
  if (back && document.contains(back)) back.focus();
}
function openSubDlg(btn) {
  const id = btn.dataset.sub, title = btn.dataset.title;
  const d = subDialog();
  SUB_OPENER = btn;
  d.hidden = false;
  document.documentElement.classList.add('subdlg-open');
  d.dataset.id = id;
  d.dataset.title = title;
  $('#subdlg-h', d).textContent = title;
  const form = $('.subdlg-form', d), done = $('.subdlg-done', d), err = $('.err', form);
  err.hidden = true; err.textContent = '';
  form.email.value = ''; form.zgoda.checked = false;
  const already = isSub(id);
  form.hidden = already; done.hidden = !already;
  const focusEl = already ? $('.subdlg-x', d) : form.email;
  setTimeout(() => focusEl.focus(), 0);
}
function refreshSubBtns(id) {
  $$(`[data-sub="${CSS.escape(id)}"]`).forEach(b => {
    b.classList.add('is-on');
    const span = $('span', b); if (span) span.textContent = SUB_ON;
    b.setAttribute('aria-label', SUB_ON + ': ' + (b.dataset.title || ''));
  });
}
async function submitSub(f) {
  const d = $('#subdlg'), id = d.dataset.id, title = d.dataset.title;
  const email = f.email.value.trim(), err = $('.err', f);
  err.hidden = true;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { err.textContent = 'Wpisz poprawny adres e-mail.'; err.hidden = false; f.email.focus(); return; }
  if (!f.zgoda.checked) { err.textContent = 'Zaznacz zgodę na otrzymywanie e-maili.'; err.hidden = false; f.zgoda.focus(); return; }
  if (f._honey.value) return;
  if (!FORM_ENDPOINT) { err.textContent = 'Zapisy uruchomimy za chwilę. Spróbuj ponownie wkrótce.'; err.hidden = false; return; }
  const btn = $('button[type=submit]', f); btn.disabled = true; btn.textContent = 'Wysyłam…';
  try {
    const res = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ email, miejsce: 'akta-' + id, akta: title || '-', _subject: 'Bez Maski: nowy zapis na newsletter', _template: 'table', _captcha: 'false' }) });
    const j = await res.json().catch(() => ({}));
    if (!res.ok || j.success === 'false' || j.success === false) throw new Error(j.message || 'Błąd');
    markSub(id); refreshSubBtns(id);
    f.hidden = true; $('.subdlg-done', d).hidden = false;
    f.email.value = ''; f.zgoda.checked = false;
  } catch (e) { err.textContent = 'Nie udało się zapisać. Spróbuj ponownie za chwilę.'; err.hidden = false; }
  btn.disabled = false; btn.textContent = SUB_BTN;
}
document.addEventListener('click', e => {
  const open = e.target.closest('[data-sub]');
  if (open) { e.preventDefault(); e.stopPropagation(); openSubDlg(open); return; }
  if (e.target.closest('[data-sub-close]')) { e.preventDefault(); closeSubDlg(); }
});
document.addEventListener('submit', e => { const f = e.target.closest('.subdlg-form'); if (f) { e.preventDefault(); submitSub(f); } });
document.addEventListener('keydown', e => {
  const d = $('#subdlg'); if (!d || d.hidden) return;
  if (e.key === 'Escape') { e.preventDefault(); closeSubDlg(); return; }
  if (e.key !== 'Tab') return;
  const list = $$('a,button,input,textarea,select,[tabindex]:not([tabindex="-1"])', d).filter(x => !x.disabled && x.offsetParent !== null);
  if (!list.length) return;
  const i = list.indexOf(document.activeElement);
  if (e.shiftKey && (i <= 0)) { e.preventDefault(); list[list.length - 1].focus(); }
  else if (!e.shiftKey && (i === list.length - 1 || i === -1)) { e.preventDefault(); list[0].focus(); }
});

/* ---------- informator, kontakt, prawo ---------- */
function informator() {
  return page('Informator', 'INFORMATOR', 'Masz informację lub dokumenty w sprawie ważnej publicznie? Skontaktuj się bezpośrednio z autorem.', `
    <div class="grid g2" style="align-items:start">
      <div class="card"><p class="eyebrow">Kontakt</p><h2 style="margin:0 0 .4em">Napisz do autora</h2>
        <p>${mail('btn red', 'INFORMATOR')}</p>
        <p class="small muted">Wiadomości czyta wyłącznie Piotr Krysiak. Zgłoszenia nie trafiają do newslettera, statystyk ani Info dnia.</p></div>
      <div class="card"><p class="eyebrow">Zanim napiszesz</p><ul class="small" style="padding-left:18px;margin:0">
        <li>Nie pisz ze służbowego komputera, telefonu ani skrzynki.</li>
        <li>Jeśli zależy Ci na anonimowości, załóż nowy adres w szyfrowanej poczcie (np. Proton Mail) i nie podawaj w nim nazwiska.</li>
        <li>Na początek opisz sprawę w kilku zdaniach. O przekazaniu dokumentów porozmawiamy w kolejnym kroku.</li>
        <li>Ta strona nie zbiera żadnych danych i nie ma formularza zgłoszeń.</li></ul></div>
    </div>`);
}
function kontakt() {
  return page('Kontakt', 'Kontakt', null, `<div class="card" style="max-width:620px"><p>Sprawy redakcyjne, współpraca, media: ${mail('link')}</p><p class="small muted">Informacje w sprawach śledczych: dział <a class="link" href="#/informator">INFORMATOR</a>.</p></div>`);
}
function informacje() {
  return page('Informacje prawne', 'Informacje prawne i prywatność', null, `<div class="legal prose">
    <h2>Kto prowadzi serwis</h2><p>Serwis bezmaski.me i sklep z książkami prowadzi Investigation Production sp. z o.o. z siedzibą w Warszawie, al. Jana Pawła II 27, 00-867 Warszawa, wpisana do rejestru przedsiębiorców Krajowego Rejestru Sądowego pod numerem KRS 0001182733 przez Sąd Rejonowy dla m.st. Warszawy w Warszawie, XIII Wydział Gospodarczy KRS, NIP 5273172547, REGON 542190765, kapitał zakładowy 5000,00 zł. Autorem treści jest Piotr Krysiak. Kontakt: ${mail('link')}.</p><h2>Administrator danych</h2><p>Administratorem danych osobowych jest Investigation Production sp. z o.o., al. Jana Pawła II 27, 00-867 Warszawa. W sprawach danych osobowych piszesz na ${mail('link')}.</p>
    <h2>Treści</h2><p>Treści serwisu są bezpłatne i nie wymagają konta. Ustalenia redakcji są oddzielone od stanowisk stron i od komentarza autora, który jest zawsze oznaczony jako komentarz.</p>
    <h2>Wsparcie</h2><p>Płatne wsparcie odbywa się w serwisie Patronite, na zasadach jego regulaminu.</p><h2>Sklep z książkami</h2><p>Sprzedaż książek odbywa się na zasadach <a class="link" href="#/regulamin">regulaminu sklepu</a>. Dane z formularza zamówienia (imię i nazwisko, e-mail, telefon, adres dostawy) przetwarzamy w celu realizacji zamówienia i rozliczeń wymaganych prawem. Dane płatnicze obsługuje operator płatności; serwis ich nie przetwarza.</p>
    <h2>Newsletter</h2><p>Jeśli zapiszesz się na newsletter, przetwarzamy Twój adres e-mail wyłącznie w celu wysyłki newslettera, na podstawie Twojej zgody, do czasu jej wycofania. Zgodę wycofasz, pisząc na adres kontaktowy albo korzystając z informacji w każdej wiadomości. Formularz przekazuje adres do skrzynki autora za pośrednictwem usługi FormSubmit. Masz prawo dostępu do danych, ich sprostowania, usunięcia i skargi do Prezesa UODO.</p>
    <h2>Pliki cookie i filmy</h2><p>Serwis nie używa własnych plików cookie ani narzędzi analitycznych. Filmy są osadzane z YouTube w trybie ograniczonej prywatności (youtube-nocookie.com); po uruchomieniu filmu obowiązują zasady Google.</p>
    <h2>INFORMATOR</h2><p>Strona INFORMATOR nie zbiera danych. Kontakt odbywa się bezpośrednio przez pocztę e-mail.</p>
  </div>`);
}
function notFound() { return page('Nie znaleziono', 'Nie ma takiej strony', null, '<a class="btn" href="#/">Strona główna</a>'); }

/* ---------- aplikacja na telefon ---------- */
let INSTALL = null;
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); INSTALL = e; });
window.addEventListener('appinstalled', () => { INSTALL = null; document.querySelectorAll('.app-btn').forEach(b => b.remove()); const m = document.querySelector('.app-msg'); if (m) m.textContent = 'Aplikacja jest zainstalowana. Ikona Bez Maski jest na ekranie telefonu.'; });
const PHONE = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v7m-3-3 3 3 3-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function appBtn(cls) { return isStandalone() ? '' : `<a class="btn app-btn ${cls || ''}" href="#/aplikacja" data-install>${PHONE}<span><b>ZAINSTALUJ APLIKACJĘ</b><small>Bezpłatna, na telefon</small></span></a>`; }
/* duży przycisk na samej górze, pod menu */
function appTop(top) { return isStandalone() || top === 'aplikacja' ? '' : `<a class="app-btn app-top" href="#/aplikacja" data-install>${PHONE}<b>ZAINSTALUJ APLIKACJĘ</b></a>`; }
const SHARE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 9H6.5A1.5 1.5 0 0 0 5 10.5v9A1.5 1.5 0 0 0 6.500 21h11a1.500 1.500 0 0 0 1.500-1.500v-9A1.500 1.500 0 0 0 17.500 9H16M12 15V3m-3.500 3.500L12 3l3.500 3.500" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
/* przeglądarka wbudowana w Facebooka, Instagram, TikToka: stamtąd aplikacji nie da się dodać */
const inApp = () => /FBAN|FBAV|Instagram|TikTok|musical_ly|BytedanceWebview/i.test(navigator.userAgent);
const inAppNote = () => inApp() ? `<div class="card app-inapp"><h3>Najpierw otwórz stronę w ${isIOS() ? 'Safari' : 'Chrome'}</h3><p>Stuknij trzy kropki w rogu ekranu i wybierz otwarcie w przeglądarce. Możesz też wpisać tam <b>bezmaski.me</b>.</p></div>` : '';
const MENU = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const iosGuide = () => `<div class="ios-guide" id="ios-guide">
    <div class="card"><i>1</i><h3>Stuknij trzy kreski</h3><div class="ig-ico">${MENU}</div><p>Są przy adresie strony, po lewej.</p><p>Nie ma ich? Szukaj trzech kropek <b class="ig-dots">•••</b></p></div>
    <div class="card"><i>2</i><h3>Stuknij Udostępnij</h3><div class="ig-ico">${SHARE}</div><p>Na starszym iPhonie ten znaczek jest od razu na pasku. Wtedy pomiń krok 1.</p></div>
    <div class="card"><i>3</i><h3>Przewiń listę i wybierz</h3><div class="ig-row"><span>Do ekranu głównego</span><b>+</b></div><p>Może też być: Do ekranu początkowego. Nie widzisz? Stuknij Więcej.</p></div>
    <div class="card"><i>4</i><h3>Stuknij</h3><div class="ig-add">Dodaj</div><p>Gotowe. Ikona Bez Maski jest w telefonie.</p></div></div>`;
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-install]'); if (!b || !INSTALL) return;
  e.preventDefault(); INSTALL.prompt(); const r = await INSTALL.userChoice.catch(() => null); if (r && r.outcome === 'accepted') INSTALL = null;
});
function aplikacja() {
  const ios = isIOS();
  const steps = (h, li) => `<div class="card app-step"><h3>${h}</h3><ol>${li.map(x => `<li>${x}</li>`).join('')}</ol></div>`;
  const iphone = steps('iPhone i iPad (Safari)', ['Otwórz <b>bezmaski.me</b> w przeglądarce Safari.', 'Stuknij <b>trzy kreski</b> przy adresie, potem <b>Udostępnij</b>. Na starszym iPhonie szukaj trzech kropek albo kwadratu ze strzałką.', 'Przewiń listę i wybierz <b>Do ekranu głównego</b>.', 'Naciśnij <b>Dodaj</b> w prawym górnym rogu.']);
  const android = steps('Android (Chrome)', ['Otwórz <b>bezmaski.me</b> w przeglądarce Chrome.', 'Naciśnij przycisk <b>Zainstaluj aplikację</b> powyżej albo menu (trzy kropki w prawym górnym rogu).', 'Wybierz <b>Zainstaluj aplikację</b> lub <b>Dodaj do ekranu głównego</b>.', 'Potwierdź <b>Zainstaluj</b>.']);
  const pc = steps('Komputer (Chrome lub Edge)', ['Otwórz <b>bezmaski.me</b>.', 'Naciśnij przycisk <b>Zainstaluj aplikację</b> powyżej albo ikonę instalacji na końcu paska adresu.', 'Potwierdź <b>Zainstaluj</b>. Ikona pojawi się na pulpicie.']);
  const body = isStandalone() ? `<p class="app-msg card">Korzystasz już z aplikacji Bez Maski.</p>` : `${inAppNote()}
    <div class="app-hero card"><div class="app-ico"><img src="/icons/icon-192.png" width="96" height="96" alt=""></div>
      <div><h2 style="margin:0 0 6px">Bez Maski na telefonie</h2><p class="muted small" style="margin:0 0 14px">Bezpłatna. Bez sklepu z aplikacjami. Ikona na ekranie, pełny ekran, treści aktualizują się same. Ostatnio otwarte strony działają też bez internetu.</p>
      ${ios ? '<b>Cztery stuknięcia i gotowe:</b>' : `<button class="btn red app-now" type="button" data-install-now>${PHONE} ZAINSTALUJ APLIKACJĘ</button>`}<p class="app-msg small muted" aria-live="polite"></p></div></div>
    ${ios ? iosGuide() : ''}<div class="app-steps">${ios ? android : android + iphone}${pc}</div>
    <p class="small muted">Aplikacja nie prosi o dostęp do kontaktów, zdjęć ani lokalizacji. Usuwa się ją jak każdą inną: przytrzymaj ikonę i wybierz Usuń.</p>`;
  return page('Aplikacja', 'Aplikacja na telefon', '', body);
}
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-install-now]'); if (!b) return;
  const m = document.querySelector('.app-msg');
  if (INSTALL) { INSTALL.prompt(); const r = await INSTALL.userChoice.catch(() => null); if (r && r.outcome === 'accepted') INSTALL = null; return; }
  if (m) m.textContent = isIOS() ? 'Na iPhonie instalacja odbywa się przez przycisk Udostępnij w Safari. Kroki są poniżej.' : 'Przeglądarka nie pokazała okna instalacji. Użyj menu przeglądarki według kroków poniżej.';
});
/* ---------- BREAKING NEWS, TYLKO U NAS, NA ŻYWO (dane: data/news.json) ---------- */
const NW = () => window.NEWS || { breaking: [], tylko: [], live: { on: false }, liveArchiwum: [] };
const fmtT = s => { if (!s) return ''; const d = new Date(s); return isNaN(d) ? esc(s) : d.toLocaleString('pl-PL', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }); };
const NKIND = { breaking: ['breaking', 'BREAKING NEWS', 'Pilne informacje opublikowane między wydaniami Info dnia. Krótko, z podanym źródłem. Rozwinięcie w aktach lub w kolejnym wydaniu.'], tylko: ['tylko-u-nas', 'TYLKO U NAS', 'Materiały i dokumenty, które Bez Maski publikuje jako pierwsze. Każdy wpis wskazuje, co jest ustaleniem redakcji, a co komentarzem.'], biezace: ['na-biezaco', 'NA BIEŻĄCO', 'Wiadomości z innych mediów opracowane przez redakcję Bez Maski. Przy każdej podajemy, kto podał ją pierwszy, i link do oryginału.'] };
function newsItem(kind, x, full) {
  const tz = x.teczka && allT().find(t => t.id === x.teczka);
  const href = `#/${NKIND[kind][0]}/${x.id}`;
  return `<article class="card news-it ${kind}"><p class="eyebrow"><span class="tag red">${NKIND[kind][1]}</span> ${fmtT(x.at)}${kind === 'biezace' && x.source ? ' · podało: ' + esc(x.source) : ''}</p>
    <h${full ? 2 : 3} class="news-h">${full ? esc(x.title) : `<a href="${href}">${esc(x.title)}</a>`}</h${full ? 2 : 3}>
    ${x.film && full ? player(x.film) : ''}
    <p class="${full ? '' : 'small'}" style="margin:0 0 8px">${esc(x.lead)}</p>
    ${full && x.body ? x.body.split(/\n{2,}/).map(p => `<p>${esc(p)}</p>`).join('') : ''}
    ${x.change ? `<p class="small" style="margin:0 0 8px"><strong>Co to zmienia?</strong> ${esc(x.change)}</p>` : ''}
    ${x.comment && full ? `<p class="small temat-kom"><strong>Komentarz autora.</strong> ${esc(x.comment)}</p>` : ''}
    ${(x.sources || []).length ? `<p class="xs faint" style="margin:8px 0 0">Źródła: ${x.sources.map(z => `<a class="link" href="${esc(z.url)}" ${ext}>${esc(z.title)}</a>${z.outlet ? ' · ' + esc(z.outlet) : ''}`).join('; ')}</p>` : ''}
    <div class="row-btns" style="margin-top:12px">${full ? '' : `<a class="btn sm" href="${href}">Czytaj</a>`}${tz ? `<a class="btn sm" href="#/teczka/${tz.id}">Akta: ${esc(tz.title)}</a>` : ''}${full ? `<button class="btn sm ghost" type="button" data-share="${esc('https://bezmaski.me/' + href)}" data-title="${esc(x.title)}">Udostępnij</button>` : ''}</div></article>`;
}
function newsPage(kind, id) {
  const [slug, title, lead] = NKIND[kind], list = NW()[kind] || [];
  if (id) { const x = list.find(n => n.id === id); return `<section class="page"><div class="wrap"><nav class="crumbs" aria-label="Ścieżka"><a href="#/">Strona główna</a> / <a href="#/${slug}">${title}</a></nav><div class="layout"><div>${x ? newsItem(kind, x, true) : '<div class="empty">Nie znaleziono wpisu. Mógł zostać przeniesiony.</div>'}</div><aside class="aside">${pushCard()}</aside></div></div></section>`; }
  return page(title, title, lead, `<div class="layout"><div class="news-list">${list.length ? list.map(x => newsItem(kind, x)).join('') : `<div class="empty">Pierwsze wpisy pojawią się tutaj. Włącz powiadomienia, żeby dostać je od razu.</div>`}</div><aside class="aside">${pushCard()}</aside></div>`, kind === 'breaking' ? '<span class="live-dot" aria-hidden="true"></span>Pilne' : '');
}
const breaking = id => newsPage('breaking', id);
const tylko = id => newsPage('tylko', id);
const naBiezaco = id => newsPage('biezace', id);
function naZywo() {
  const L = NW().live || {}, arch = NW().liveArchiwum || [];
  const ytId = L.url && (L.url.match(/(?:v=|youtu\.be\/|live\/)([\w-]{11})/) || [])[1];
  const src = ytId ? `https://www.youtube.com/embed/${ytId}?autoplay=1` : `https://www.youtube.com/embed/live_stream?channel=${YOUTUBE.channelId}`;
  return page('NA ŻYWO', 'NA ŻYWO', 'Transmisje i relacje na żywo: RENTGEN LIVE, konferencje, rozprawy, studio. Komentarz w trakcie relacji jest komentarzem autora.', `
    <div class="layout"><div>
      ${L.on ? `<div class="live-now"><span class="live-dot" aria-hidden="true"></span><b>Teraz na żywo</b>${L.since ? ` · od ${fmtT(L.since)}` : ''}</div><h2 style="margin:10px 0 6px">${esc(L.title || 'Transmisja Bez Maski')}</h2>${L.lead ? `<p>${esc(L.lead)}</p>` : ''}`
        : `<p class="eyebrow">Teraz</p><p class="small muted" style="margin-top:0">W tej chwili nie nadajemy. Poniżej zapowiedź lub ostatnia transmisja z kanału. Włącz powiadomienia, a dostaniesz sygnał w chwili startu.</p>`}
      <div class="yt"><iframe src="${src}" title="Bez Maski — na żywo" allow="autoplay; encrypted-media; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>
      <h2 style="margin-top:30px">Poprzednie relacje</h2>
      ${arch.length ? `<ul class="srcs">${arch.slice(0, 40).map(a => `<li><span class="xs faint">${fmtT(a.at)}</span> · ${a.url ? `<a class="link" href="${esc(a.url)}" ${ext}>${esc(a.title)}</a>` : esc(a.title)}</li>`).join('')}</ul>` : '<div class="empty">Archiwum relacji pojawi się tutaj. Wydania programu są w zakładce <a class="link" href="#/rentgen">RENTGEN LIVE</a>.</div>'}
    </div><aside class="aside">${pushCard()}<div class="card"><h3>RENTGEN LIVE</h3><p class="small muted">Niedzielny program na żywo z gośćmi.</p><a class="btn red sm" href="#/rentgen">Przejdź do programu</a></div></aside></div>`, '<span class="live-dot" aria-hidden="true"></span>Na żywo');
}
function newsBar() {
  const L = NW().live || {}, b = (NW().breaking || [])[0];
  if (L.on) return `<a class="news-bar live" href="#/rentgen"><span class="nb-tag"><span class="live-dot" aria-hidden="true"></span>TERAZ NA ŻYWO</span><span class="nb-t">${esc(L.title || 'Transmisja Bez Maski')}</span></a>`;
  if (b && Date.now() - new Date(b.at) < 24 * 3600e3) return `<a class="news-bar" href="#/breaking/${b.id}"><span class="nb-tag">BREAKING NEWS</span><span class="nb-t">${esc(b.title)}</span><span class="nb-d xs">${fmtT(b.at)}</span></a>`;
  return '';
}
function newsTrio() {
  const b = (NW().breaking || [])[0], t = (NW().tylko || [])[0], L = NW().live || {};
  const cell = (href, tag, h, p) => `<a class="card news-cell" href="${href}"><p class="eyebrow"><span class="tag red">${tag}</span></p><h3>${h}</h3><p class="small muted">${p}</p></a>`;
  return `<div class="grid g3 news-trio">
    ${cell(b ? `#/breaking/${b.id}` : '#/breaking', 'BREAKING NEWS', b ? esc(b.title) : 'Pilne informacje', b ? fmtT(b.at) : 'Krótkie noty między wydaniami Info dnia, ze źródłem.')}
    ${cell(t ? `#/tylko-u-nas/${t.id}` : '#/tylko-u-nas', 'TYLKO U NAS', t ? esc(t.title) : 'Materiały Bez Maski', t ? fmtT(t.at) : 'Dokumenty i ustalenia publikowane najpierw tutaj.')}
    ${cell('#/na-zywo', L.on ? '<span class="live-dot" aria-hidden="true"></span>NA ŻYWO TERAZ' : 'NA ŻYWO', L.on ? esc(L.title || 'Transmisja') : 'Transmisje i relacje', L.on ? 'Oglądaj teraz' : 'RENTGEN LIVE, konferencje, rozprawy.')}
  </div>`;
}


/* ---------- pasek NA BIEŻĄCO (podgląd: ?pasek=1, wyłączenie: ?pasek=0) ---------- */
const PASEK = (() => { try { const q = new URLSearchParams(location.search).get('pasek'); if (q === '1') localStorage.setItem('bm_pasek', '1'); if (q === '0') localStorage.removeItem('bm_pasek'); return localStorage.getItem('bm_pasek') === '1' || (window.SIDEFEED && SIDEFEED.on === true); } catch (e) { return false; } })();
const hm = s => { const d = new Date(s); if (isNaN(d)) return ''; const now = new Date(); const min = Math.round((now - d) / 60000); if (min < 1) return 'przed chwilą'; if (min < 60) return min + ' min temu'; return d.toDateString() === now.toDateString() ? d.toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' }) : d.toLocaleString('pl-PL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); };
function sideFeed() {
  const n = NW();
  let items = [...(n.breaking || []).map(x => ({ ...x, kind: 'breaking', href: '#/breaking/' + x.id })), ...(n.biezace || []).map(x => ({ ...x, href: (x.body || x.lead) && x.id ? '#/na-biezaco/' + x.id : (x.link || x.sourceUrl || '#/info-dnia') }))]
    .sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 30);
  const demo = !items.length;
  if (demo) { const t = Date.now(); items = [
    { kind: 'breaking', at: new Date(t - 2 * 60e3).toISOString(), title: 'Przykład pilnej wiadomości. Tu agent wstawi przeredagowany news', source: 'nazwa medium', href: '#/breaking' },
    { at: new Date(t - 9 * 60e3).toISOString(), title: 'Przykład: najważniejsza wypowiedź z porannej rozmowy politycznej', source: 'nazwa stacji', href: '#/info-dnia' },
    { at: new Date(t - 38 * 60e3).toISOString(), title: 'Przykład: wiadomość z serwisu informacyjnego, własnymi słowami', source: 'nazwa serwisu', href: '#/info-dnia' } ]; }
  const wide = matchMedia('(min-width: 1100px)').matches;
  const li = x => `<li><a class="sf-i${x.kind === 'breaking' ? ' br' : ''}" href="${esc(x.href)}"${/^https?:/.test(x.href) ? ' target="_blank" rel="noopener"' : ''}><span class="sf-m">${x.kind === 'breaking' ? '<b class="sf-br">BREAKING</b> ' : ''}${esc(hm(x.at))}${x.source ? ' · podało: ' + esc(x.source) : ''}</span><span class="sf-t">${esc(x.title)}</span></a></li>`;
  return `<details class="side-feed"${wide ? ' open' : ''}><summary><span class="live-dot" aria-hidden="true"></span>NA BIEŻĄCO${!wide && items[0] ? `<span class="sf-first">${esc(items[0].title)}</span>` : ''}</summary>
    ${demo ? '<p class="sf-demo">PODGLĄD. Poniżej przykłady, nie prawdziwe wiadomości.</p>' : ''}<ol class="sf-list">${items.map(li).join('')}</ol>
    <a class="sf-more" href="#/na-biezaco">Wszystkie wiadomości</a> <a class="sf-more" href="#/info-dnia">Info dnia</a></details>`;
}

/* ---------- powiadomienia push (OneSignal) ---------- */
let OS_READY = null;
const pushOn = () => !!(window.PUSH && PUSH.appId);
function osLoad() {
  if (OS_READY) return OS_READY;
  OS_READY = new Promise((res, rej) => {
    window.OneSignalDeferred = window.OneSignalDeferred || [];
    OneSignalDeferred.push(async OS => { try { await OS.init({ appId: PUSH.appId, serviceWorkerPath: 'sw.js', serviceWorkerParam: { scope: '/' }, notifyButton: { enable: false }, allowLocalhostAsSecureOrigin: true }); res(OS); } catch (e) { rej(e); } });
    const s = document.createElement('script'); s.src = 'https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js'; s.defer = true; s.onerror = () => rej(new Error('Nie udało się załadować usługi powiadomień.')); document.head.appendChild(s);
  });
  return OS_READY;
}
function pushCard() {
  const tags = (window.PUSH_TAGS || []);
  const saved = JSON.parse(localStorage.getItem('bm_push_tags') || 'null') || tags.map(t => t[0]);
  const on = localStorage.getItem('bm_push') === '1' && typeof Notification !== 'undefined' && Notification.permission === 'granted';
  if (!pushOn()) return `<div class="card push-card"><h3>Powiadomienia</h3><p class="small muted">Powiadomienia o BREAKING NEWS, materiałach TYLKO U NAS, transmisjach NA ŻYWO, Info dnia i nowych filmach uruchamiamy wkrótce. Do tego czasu: <a class="link" href="#/newsletter">newsletter</a>.</p></div>`;
  return `<div class="card push-card"><h3>Powiadomienia</h3><p class="small muted">Dostaniesz sygnał na telefon lub komputer, gdy pojawi się coś nowego. Wybierz, o czym:</p>
    <div class="push-tags">${tags.map(([k, l]) => `<label class="small"><input type="checkbox" value="${k}" ${saved.includes(k) ? 'checked' : ''}> ${l}</label>`).join('')}</div>
    <div class="row" style="margin-top:10px"><button class="btn red" type="button" data-push="on">${on ? 'Zapisz wybór' : 'Włącz powiadomienia'}</button>${on ? '<button class="btn ghost sm" type="button" data-push="off">Wyłącz</button>' : ''}</div>
    <p class="push-msg xs muted" aria-live="polite">${isIOS() && !isStandalone() ? 'Na iPhonie powiadomienia działają w zainstalowanej aplikacji (iOS 16.4 lub nowszy): najpierw <a class="link" href="#/aplikacja">zainstaluj aplikację</a>, potem włącz powiadomienia w niej.' : on ? 'Powiadomienia są włączone.' : ''}</p></div>`;
}
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-push]'); if (!b) return;
  const card = b.closest('.push-card'), msg = card.querySelector('.push-msg');
  const say = t => { if (msg) msg.innerHTML = t; };
  if (isIOS() && !isStandalone()) return say('Na iPhonie najpierw <a class="link" href="#/aplikacja">zainstaluj aplikację</a>, otwórz ją z ikony i tam włącz powiadomienia.');
  if (typeof Notification === 'undefined') return say('Ta przeglądarka nie obsługuje powiadomień.');
  try {
    b.disabled = true; say('Chwila…');
    const OS = await osLoad();
    if (b.dataset.push === 'off') { await OS.User.PushSubscription.optOut(); localStorage.setItem('bm_push', '0'); say('Powiadomienia wyłączone.'); setTimeout(render, 900); return; }
    const sel = [...card.querySelectorAll('.push-tags input:checked')].map(i => i.value);
    if (!sel.length) return say('Zaznacz co najmniej jedną kategorię.');
    if (Notification.permission !== 'granted') await OS.Notifications.requestPermission();
    if (Notification.permission !== 'granted') return say(Notification.permission === 'denied' ? 'Powiadomienia są zablokowane w ustawieniach przeglądarki dla bezmaski.me. Odblokuj je tam (ikona kłódki przy adresie, potem Powiadomienia) i spróbuj ponownie.' : 'Nie udzielono zgody na powiadomienia.');
    await OS.User.PushSubscription.optIn();
    await OS.User.addTags(Object.fromEntries((window.PUSH_TAGS || []).map(([k]) => [k, sel.includes(k) ? '1' : '0'])));
    localStorage.setItem('bm_push', '1'); localStorage.setItem('bm_push_tags', JSON.stringify(sel));
    say('Gotowe. Powiadomienia są włączone.'); setTimeout(render, 900);
  } catch (err) { say('Nie udało się włączyć powiadomień: ' + esc(err.message || err)); } finally { b.disabled = false; }
});
document.addEventListener('click', async e => {
  const s = e.target.closest('[data-share]'); if (!s) return;
  const url = s.dataset.share, title = s.dataset.title;
  if (navigator.share) { navigator.share({ title, url }).catch(() => {}); return; }
  try { await navigator.clipboard.writeText(url); s.textContent = 'Skopiowano adres'; } catch { prompt('Adres do skopiowania', url); }
});
if (pushOn() && localStorage.getItem('bm_push') === '1') osLoad().catch(() => {});

/* ---------- strony zbiorcze wątków (dane: data/huby.json) ---------- */
function hubFor(g) { return (window.HUBY || []).find(u => u.group === g); }
function watek(id) {
  const u = (window.HUBY || []).find(x => x.id === id);
  if (!u) return notFound();
  const T = allT(), os = (u.osoby || []).map(o => [o, T.find(t => t.id === o.teczka)]).filter(x => x[1]);
  const mats = (u.materialy || []).slice().sort((a, b) => a.date < b.date ? 1 : -1);
  const ak = a => `<p>${esc(a.t)}</p>${(a.zrodla || []).length ? `<p class="xs faint" style="margin-top:-6px">Źródła: ${a.zrodla.map(z => `<a class="link" href="${esc(z[1])}" target="_blank" rel="noopener">${esc(z[0])}</a>`).join(' · ')}</p>` : ''}`;
  const sek = s => `<h2 class="grp">${esc(s.h2)}</h2>${(s.akapity || []).map(ak).join('')}${s.lista ? `<ul class="hub-chrono">${s.lista.map(l => `<li><strong>${esc(l[0])}</strong> — <a class="link" href="${esc(l[2])}" target="_blank" rel="noopener">${esc(l[1])}</a></li>`).join('')}</ul>` : ''}`;
  const after = tid => (u.sekcje || []).filter(s => s.po === tid).map(sek).join('');
  return `<section class="page"><div class="wrap"><nav class="crumbs" aria-label="Ścieżka"><a href="#/">Strona główna</a> / <a href="#/teczki">Akta</a> / ${esc(u.title)}</nav>
    <p class="eyebrow">Przegląd wątku</p><h1>${esc(u.title)}</h1><p class="lead">${esc(u.lead)}</p>
    ${os.map(([o, t]) => `<h2 class="grp"><a href="#/teczka/${t.id}">${esc(o.h2 || t.title)}</a></h2>${o.akapity ? o.akapity.map(ak).join('') : `<p>${esc(o.text)}</p>`}<p class="small"><a class="link" href="#/teczka/${t.id}">Otwórz akta: ${esc(t.title)} →</a></p>${after(o.teczka)}`).join('')}
    <h2 class="grp">Odcinki i materiały</h2>
    <div class="grid g4">${mats.map(m => `<a class="card vcard" href="https://www.youtube.com/watch?v=${m.id}" target="_blank" rel="noopener"><div class="thumb-wrap"><img class="thumb-img" loading="lazy" src="https://i.ytimg.com/vi/${m.id}/hqdefault.jpg" alt="" width="480" height="360"><span class="play" aria-hidden="true">▶</span></div><p class="xs faint" style="margin:0 0 4px">${fmtD(m.date)} · ${esc(m.outlet || '')}</p><h3>${esc(m.title)}</h3></a>`).join('')}</div>
    ${u.cta ? `<div class="card" style="margin-top:24px"><p>${esc(u.cta)}</p><p><a class="btn primary" href="#/wesprzyj">Dołącz do wspierających</a></p></div>` : ''}
  </div></section>`;
}
function sonda() {
  return `<section class="page"><div class="wrap"><nav class="crumbs" aria-label="Ścieżka"><a href="#/">Strona główna</a> / Anonimowa sonda</nav><div id="sonda-root"></div></div></section>`;
}
/* ---------- router ---------- */
function route() { return (location.hash.replace(/^#\/?/, '') || window.BM_ROUTE || '').split('?')[0]; }
function render() {
  stopBooksFilm();
  stopBooksAudio();
  const p = route().split('/');
  if (p[0] === 'poznaj-mnie' || p[0] === 'o-mnie') { location.replace('#/poznaj'); return; }
  if (p[0] === 'radar') { location.replace('#/info-dnia'); return; }
  if (p[0] === 'rtg-live') { location.replace('#/rentgen'); return; }
  const views = { aplikacja, kim, '': home, rentgen, 'info-dnia': radar, teczki, wideo, procesy, poznaj, 'w-mediach': wMediach, ksiazki, regulamin, warsztat, newsletter, wesprzyj, klubowicze, vip, informator, kontakt, informacje, sonda };
  let html;
  if (p[0] === 'teczka') html = teczka(p[1], p[2], p[3]);
  else if (p[0] === 'film') html = film(p[1]);
  else if (p[0] === 'breaking') html = breaking(p[1]);
  else if (p[0] === 'tylko-u-nas') html = tylko(p[1]);
  else if (p[0] === 'na-biezaco') html = naBiezaco(p[1]);
  else if (p[0] === 'na-zywo') html = naZywo();
  else if (p[0] === 'watek') html = watek(p[1]);
  else html = (views[p[0]] || notFound)();
  $('#app').innerHTML = header(p[0]) + `<div class="with-side"><aside class="side" aria-label="Menu i wiadomości">${sideMenu(p[0])}${PASEK || newsList(1).length ? sideFeed() : ''}</aside><main id="main">${html}</main></div>` + footer() + fontPill();
  { const m = document.querySelector('.mast'); if (m) document.documentElement.style.setProperty('--mast-h', m.offsetHeight + 'px'); }
  bindBooksFilm();
  if (p[0] === 'w-mediach') bindWMediach();
  else wmCloseModal();
  if (p[0] === 'sonda' && window.BMSonda) BMSonda.mount(document.getElementById('sonda-root'));
  const titles = { breaking: 'BREAKING NEWS', 'tylko-u-nas': 'TYLKO U NAS', 'na-biezaco': 'NA BIEŻĄCO', 'na-zywo': 'NA ŻYWO', aplikacja: 'Aplikacja na telefon', '': 'Bez Maski — jedyny oficjalny serwis Piotra Krysiaka', rentgen: 'RTG LIVE — Rentgen na żywo', 'info-dnia': 'Info dnia', teczki: 'Akta', wideo: 'Bez Maski — odcinki', procesy: 'Moje sprawy sądowe', kim: 'Kim jest Piotr Krysiak?', poznaj: 'Poznaj mnie', 'w-mediach': 'W mediach', ksiazki: 'Książki', warsztat: 'Warsztat', newsletter: 'Newsletter', wesprzyj: 'Wesprzyj', klubowicze: 'Klubowicze', vip: 'Strefa VIP', informator: 'INFORMATOR', kontakt: 'Kontakt', informacje: 'Informacje prawne', regulamin: 'Regulamin sklepu', sonda: 'Anonimowa sonda' };
  if (p[0] === 'watek') { const u = (window.HUBY || []).find(x => x.id === p[1]); document.title = (u ? (u.seoTitle || u.title) : 'Wątek') + ' · Bez Maski'; return; }
  if (p[0] === 'teczka') { const t = allT().find(x => x.id === p[1]); document.title = (t ? t.title + (t.group === 'Książki' ? ' — książka Piotra Krysiaka' : ' — akta sprawy') : 'Akta') + ' · Bez Maski'; return; }
  document.title = p[0] === '' ? titles[''] : (titles[p[0]] || 'Bez Maski') + ' · Bez Maski';
}
document.addEventListener('submit', e => { const f = e.target.closest('.nlf'); if (f) { e.preventDefault(); submitNl(f); } const o = e.target.closest('.order'); if (o) { e.preventDefault(); submitOrder(o); } });
document.addEventListener('click', e => { const q = e.target.closest('.qty [data-q]'); if (q) bumpQty(q); const d = e.target.closest('[data-dig]'); if (d) toggleDigital(d); const s = e.target.closest('[data-books-scroll]'); if (s) { const list = $('#ksiazki-lista'); if (list) list.scrollIntoView({ behavior: 'smooth', block: 'start' }); } const a = e.target.closest('[data-book-audio]'); if (a) toggleBookAudio(a); });
document.addEventListener('click', e => {
  const tab = e.target.closest('[data-wm-tab]');
  if (tab) { WM.tab = tab.getAttribute('data-wm-tab'); WM.topic = 'Wszystkie'; WM.outlet = 'Wszystkie'; WM.year = 'Wszystkie'; WM.limit = 36; wmPaint(); return; }
  const pill = e.target.closest('[data-wm-topic]');
  if (pill) { WM.topic = pill.getAttribute('data-wm-topic'); WM.limit = 36; wmPaint(); return; }
  const more = e.target.closest('[data-wm-more]');
  if (more) { WM.limit += 48; wmPaint(); return; }
  const yt = e.target.closest('[data-wm-yt]');
  if (yt) { wmOpenYt(yt.getAttribute('data-wm-yt'), yt.getAttribute('data-wm-title')); return; }
  if (e.target.closest('[data-wm-close]') || e.target.id === 'wm-modal') wmCloseModal();
});
document.addEventListener('input', e => { if (e.target.id !== 'wm-q') return; WM.q = e.target.value.trim(); WM.limit = 36; wmPaint(); });
document.addEventListener('change', e => {
  if (e.target.id === 'wm-outlet') { WM.outlet = e.target.value; WM.limit = 36; wmPaint(); }
  if (e.target.id === 'wm-year') { WM.year = e.target.value; WM.limit = 36; wmPaint(); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') wmCloseModal(); });
window.addEventListener('hashchange', () => { stopBooksFilm(); stopBooksAudio(); wmCloseModal(); render(); window.scrollTo(0, 0); });
const getJ = u => fetch(u + '?t=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null);
async function refreshStats() {
  const s = await getJ('data/stats.json'); if (!s || !s.videos) return;
  const changed = JSON.stringify(s) !== JSON.stringify(window.STATS); window.STATS = s;
  if (changed && route().startsWith('teczka/') && !document.querySelector('.cover-film iframe:focus')) { const y = window.scrollY; const c = document.querySelector('.cover-main'); if (c) { const t = allT().find(x => x.id === route().split('/')[1]); const old = c.querySelector('.counters'); const n = t ? counters(t) : ''; if (old) old.outerHTML = n || ''; else if (n) c.querySelector('p:nth-of-type(2)').insertAdjacentHTML('afterend', n); } window.scrollTo(0, y); }
}
Promise.all([getJ('data/teczki.json'), getJ('data/stats.json'), getJ('data/radar.json'), getJ('data/news.json'), getJ('data/zastrzezone.json'), getJ('data/huby.json'), getJ('data/okladki.json'), getJ('data/opisy-akt.json'), getJ('data/archiwum-mediow.json')]).then(async ([t, s, r, n, z, hb, ok, op, am]) => { if (ok) window.OKLADKI = ok; if (hb) window.HUBY = hb.huby || []; if (op) window.OPISY_AKT = op; if (t) window.TECZKI = t; if (s) window.STATS = s; if (r) window.RADAR = r; if (n) window.NEWS = n; if (am) WM.data = am; if (z) { window.ZASTRZEZONE = z; await zbRestore(); } render(); });
setInterval(async () => { const n = await getJ('data/news.json'); if (n && JSON.stringify(n) !== JSON.stringify(window.NEWS)) { window.NEWS = n; if (route() !== 'sonda' && !document.querySelector('iframe:focus, input:focus, textarea:focus')) { const y = window.scrollY; render(); window.scrollTo(0, y); } } }, 2 * 60 * 1000);
setInterval(async () => { const r = await getJ('data/radar.json'); if (r && JSON.stringify(r) !== JSON.stringify(window.RADAR)) { window.RADAR = r; if (route() === '' || route() === 'info-dnia') { const y = window.scrollY; render(); window.scrollTo(0, y); } } }, 5 * 60 * 1000);
setInterval(refreshStats, 10 * 60 * 1000);
render();
})();
