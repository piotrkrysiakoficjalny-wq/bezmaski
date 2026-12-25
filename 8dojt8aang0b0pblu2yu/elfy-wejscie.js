/* Bez Maski: świąteczny klip na wejściu.
   Wgraj obok: elfy-koperta-wejdz.mp4 i elfy-start.jpg.
   W <head> strony dodaj: <script src="/elfy-wejscie.js"></script>
   Podgląd w każdej chwili: https://bezmaski.me/?elfy=1 */
(function () {
  'use strict';
  var FILM = '/elfy-koperta-wejdz.mp4';
  var KADR = '/elfy-start.jpg';
  var OD = Date.parse('2026-12-24T00:00:00+01:00');
  var DO = Date.parse('2027-01-07T00:00:00+01:00'); // ostatni dzień: 6 stycznia
  var KLUCZ = 'bezmaski-elfy-2026';

  var podglad = /[?&]elfy=1(&|$)/.test(location.search);
  if (!podglad) {
    var teraz = Date.now();
    if (teraz < OD || teraz >= DO) return;
    // tylko strona główna, nie linki do konkretnych akt i filmów
    if (['/8dojt8aang0b0pblu2yu', '/8dojt8aang0b0pblu2yu/', '/8dojt8aang0b0pblu2yu/index.html'].indexOf(location.pathname) === -1) return;
    if (location.hash && location.hash !== '#' && location.hash !== '#/') return;
    try { if (localStorage.getItem(KLUCZ)) return; } catch (e) {}
  }

  var html = document.documentElement;
  var staryOverflow = html.style.overflow;
  var zamkniete = false, ruszyl = false, straznik;

  function el(tag, styl, tekst) {
    var x = document.createElement(tag);
    for (var k in styl) x.style[k] = styl[k];
    if (tekst) x.textContent = tekst;
    return x;
  }
  function guzik(tekst, tlo, kolor) {
    var b = el('button', {
      font: '700 20px/1.2 system-ui, -apple-system, Arial, sans-serif',
      minHeight: '56px', padding: '14px 24px', borderRadius: '28px',
      border: '2px solid #fff', background: tlo, color: kolor, cursor: 'pointer'
    }, tekst);
    b.type = 'button';
    return b;
  }

  var okno = el('div', {
    position: 'fixed', top: '0', left: '0', right: '0', bottom: '0', zIndex: '2147483647',
    background: '#000', opacity: '1', transition: 'opacity .7s ease'
  });
  okno.setAttribute('role', 'dialog');
  okno.setAttribute('aria-modal', 'true');
  okno.setAttribute('aria-label', 'Świąteczna niespodzianka Bez Maski');

  var film = el('video', { position: 'absolute', top: '0', left: '0', width: '100%', height: '100%', objectFit: 'contain' });
  film.muted = true;
  film.setAttribute('muted', '');
  film.setAttribute('playsinline', '');
  film.preload = 'auto';
  film.poster = KADR;
  film.src = FILM;

  var pasek = el('div', {
    position: 'absolute', left: '0', right: '0', bottom: 'calc(20px + env(safe-area-inset-bottom, 0px))',
    display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center', padding: '0 16px'
  });
  var dzwiek = guzik('Włącz dźwięk', '#fff', '#111');
  var pomin = guzik('Pomiń', 'rgba(0,0,0,.75)', '#fff');
  pasek.appendChild(dzwiek);
  pasek.appendChild(pomin);
  okno.appendChild(film);
  okno.appendChild(pasek);

  function klawisz(e) {
    if (e.key === 'Escape') { zamknij(true); return; }
    if (e.key === 'Tab') { // fokus zostaje w oknie
      e.preventDefault();
      var lista = Array.prototype.filter.call(okno.querySelectorAll('button,a'), function (x) { return x.offsetParent !== null; });
      var nr = lista.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1);
      if (lista.length) lista[(nr + lista.length) % lista.length].focus();
    }
  }
  function zamknij(zapamietaj) {
    if (zamkniete) return;
    zamkniete = true;
    clearTimeout(straznik);
    if (zapamietaj && !podglad) { try { localStorage.setItem(KLUCZ, '1'); } catch (e) {} }
    document.removeEventListener('keydown', klawisz, true);
    film.pause();
    html.style.overflow = staryOverflow;
    okno.style.pointerEvents = 'none';
    okno.style.opacity = '0';
    setTimeout(function () {
      if (okno.parentNode) okno.parentNode.removeChild(okno);
      film.removeAttribute('src');
      film.load();
    }, 750);
  }
  function link(tekst, adres, tlo, kolor, rozmiar) {
    var a = el('a', {
      display: 'block', boxSizing: 'border-box', width: '100%', padding: '20px 14px', borderRadius: '14px',
      font: '800 ' + rozmiar + '/1.150 system-ui, -apple-system, Arial, sans-serif', textAlign: 'center',
      textDecoration: 'none', background: tlo, color: kolor
    }, tekst);
    a.href = adres;
    a.addEventListener('click', function () { zamknij(true); });
    return a;
  }
  function koniec() { // po filmie: zainstaluj aplikację, otwórz kopertę albo przejdź na stronę
    if (zamkniete) return;
    if (!podglad) { try { localStorage.setItem(KLUCZ, '1'); } catch (e) {} }
    pasek.style.display = 'none';
    var tlo = el('div', { position: 'absolute', top: '0', left: '0', right: '0', bottom: '0', background: 'linear-gradient(to bottom, rgba(0,0,0,.08) 0%, rgba(0,0,0,.08) 28%, rgba(0,0,0,.88) 52%, rgba(0,0,0,.96) 100%)', overflow: 'auto', display: 'flex' });
    var ramka = el('div', { margin: 'auto 0 0', width: '100%', maxWidth: '440px', boxSizing: 'border-box', padding: '12px 16px calc(12px + env(safe-area-inset-bottom, 0px))', display: 'grid', gap: '10px', justifyItems: 'center' });
    var maApke = navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
    var pierwszy;
    if (!maApke) {
      var ikona = el('img', { width: '64px', height: '64px', borderRadius: '16px', display: 'block' });
      ikona.src = '/icons/icon-192.png';
      ikona.alt = '';
      ramka.appendChild(ikona);
      ramka.appendChild(el('p', { margin: '0', color: '#fff', font: '700 18px/1.250 system-ui, -apple-system, Arial, sans-serif', textAlign: 'center' }, 'Miej Bez Maski w telefonie. Bezpłatnie.'));
      pierwszy = link('ZAINSTALUJ APLIKACJĘ', '#/aplikacja', '#e0182d', '#fff', '22px');
      pierwszy.style.padding = '16px 10px';
      pierwszy.setAttribute('data-install', ''); // na Androidzie od razu okno instalacji (site.js)
      ramka.appendChild(pierwszy);
      if (pierwszy.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        pierwszy.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.040)' }, { transform: 'scale(1)' }], { duration: 1300, iterations: Infinity });
      }
    }
    var koperta = link('OTWÓRZ KOPERTĘ', '/8dojt8aang0b0pblu2yu/2027/', '#ffd400', '#111', '22px');
    ramka.appendChild(koperta);
    var sonda = link('OTWÓRZ SONDĘ', '/8dojt8aang0b0pblu2yu/#/sonda', '#000', '#d4ad55', '22px');
    sonda.style.border = '2px solid #d4ad55';
    ramka.appendChild(sonda);
    var dalej = link('Przejdź na stronę', '#/', 'transparent', '#fff', '19px');
    dalej.style.padding = '12px';
    dalej.style.textDecoration = 'underline';
    ramka.appendChild(dalej);
    tlo.appendChild(ramka);
    okno.appendChild(tlo);
    (pierwszy || koperta).focus({ preventScroll: true });
  }
  function pilnuj() { // film nie rusza przez 8 s: wpuść widza na stronę
    clearTimeout(straznik);
    straznik = setTimeout(function () { if (!ruszyl) zamknij(false); }, 8000);
  }

  film.addEventListener('playing', function () { ruszyl = true; clearTimeout(straznik); });
  film.addEventListener('ended', koniec);
  film.addEventListener('error', function () { zamknij(false); });
  pomin.addEventListener('click', function () { zamknij(true); });
  dzwiek.addEventListener('click', function () { // od początku, już z muzyką
    film.muted = false;
    film.removeAttribute('muted');
    try { film.currentTime = 0; } catch (e) {}
    dzwiek.style.display = 'none';
    pomin.focus();
    if (!ruszyl) pilnuj();
    var p = film.play();
    if (p && p.catch) p.catch(function () {});
  });
  document.addEventListener('keydown', klawisz, true);

  html.style.overflow = 'hidden';
  html.appendChild(okno);
  pilnuj();
  var start = film.play();
  if (start && start.catch) start.catch(function (e) {
    if (zamkniete || !e || e.name !== 'NotAllowedError') return;
    clearTimeout(straznik); // telefon blokuje samoczynny start: widz rusza film sam
    dzwiek.textContent = 'Zobacz niespodziankę';
  });
})();
