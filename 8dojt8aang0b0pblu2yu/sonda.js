/* Anonimowa sonda Bez Maski. Widok #/sonda. */
(function () {
  'use strict';
  var KEY = 'bezmaski-sonda-glos';
  var MAX = 3;
  var Q1 = [
    { name: 'Wcześniejszy dostęp do odcinków', desc: 'przed oficjalną premierą' },
    { name: 'Teczka nadchodzącego śledztwa', desc: 'zapowiedź tego, nad czym pracuję' },
    { name: 'Dokumenty z komentarzem', desc: 'fragmenty akt i pism z moim wyjaśnieniem' },
    { name: 'Możliwość udziału w śledztwie', desc: 'którego efekty po zakończeniu opublikuję w Bez Maski' },
    { name: 'Piątkowy newsletter', desc: 'co zobaczycie w najbliższą niedzielę i co planuję na kolejny tydzień' },
    { name: 'Kulisy podcastu', desc: 'nagrania audio, wideo i zdjęcia z różnych etapów przygotowywania odcinka' },
    { name: 'Nie potrzebuję bonusów', desc: 'wspieram, żeby Bez Maski mogło działać', exclusive: true },
    { name: 'Mam inny pomysł', desc: '', other: true }
  ];
  var Q2 = ['Materiały śledcze', 'Newsy i informacje', 'Komentarze'];
  var Q3 = ['do 20 minut', '20–30 minut', '30–45 minut', '45–60 minut', 'powyżej 60 minut'];
  var THANKS = 'Dzięki za głos. Wolę dać Wam coś, na co czekacie, niż wymyślać bonusy, których nikt nie potrzebuje.';
  var LEAD = 'Nie podajesz imienia ani e-maila, a ja nie widzę, kto jak zagłosował.';

  function cfg() {
    return window.SONDA || { on: false, endpoint: '', fields: {} };
  }
  function preview() {
    return /(?:^|[?&])podglad=1(?:&|$)/.test(location.search);
  }
  function voted() {
    try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; }
  }
  function markVoted() {
    try { localStorage.setItem(KEY, '1'); } catch (e) {}
  }
  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function mount(root, opts) {
    if (!root) return;
    opts = opts || {};
    var showHead = opts.heading !== false;
    var state = { step: 1, q1: [], other: '', q2: '', q3: '', sending: false, error: '' };

    function live() {
      return preview() || !!cfg().on;
    }

    function htmlThanks() {
      return (showHead ? '<h2 class="sonda-h">Anonimowa sonda</h2>' : '') +
        (preview() ? '<p class="sonda-preview">Podgląd, głosy nie są zapisywane</p>' : '') +
        '<p class="sonda-thanks" tabindex="-1">' + esc(THANKS) + '</p>';
    }

    function q1Count() { return state.q1.length; }
    function q1Has(name) { return state.q1.indexOf(name) !== -1; }

    function render() {
      if (voted() && !preview()) {
        root.innerHTML = htmlThanks();
        return;
      }
      if (voted() && preview() && root.getAttribute('data-done') === '1') {
        root.innerHTML = htmlThanks();
        return;
      }
      var body = '';
      if (showHead) body += '<h2 class="sonda-h" id="sonda-h">Anonimowa sonda</h2><p class="sonda-lead">' + esc(LEAD) + '</p>';
      else body += '<p class="sonda-lead">' + esc(LEAD) + '</p>';
      if (preview()) body += '<p class="sonda-preview">Podgląd, głosy nie są zapisywane</p>';
      body += '<p class="sonda-progress" aria-live="polite">Pytanie ' + state.step + ' z 3</p>';
      if (state.step === 1) body += step1();
      else if (state.step === 2) body += step2();
      else body += step3();
      if (state.error) body += '<p class="sonda-error" role="alert">' + esc(state.error) + '</p>';
      body += '<div class="sonda-nav">';
      if (state.step > 1) body += '<button type="button" class="btn sonda-back">Wróć</button>';
      if (state.step < 3) body += '<button type="button" class="btn primary sonda-next">Dalej</button>';
      else if (live()) body += '<button type="button" class="btn primary sonda-vote"' + (state.sending ? ' disabled' : '') + '>' + (state.sending ? 'Wysyłanie…' : 'Głosuję') + '</button>';
      else body += '<p class="sonda-soon">Sonda ruszy wkrótce.</p>';
      body += '</div>';
      root.innerHTML = body;
      bind();
    }

    function step1() {
      var full = q1Count() >= MAX;
      var html = '<fieldset class="sonda-set"><legend>Jakie bonusy chcesz w Bez Maski?</legend>';
      html += '<p class="sonda-hint">Wybierz maksymalnie trzy odpowiedzi albo dopisz własny pomysł.</p>';
      html += '<div class="sonda-opts">';
      Q1.forEach(function (o, i) {
        var on = q1Has(o.name);
        var dis = !on && full;
        html += '<button type="button" class="sonda-opt' + (on ? ' is-on' : '') + '" data-q1="' + i + '" aria-pressed="' + (on ? 'true' : 'false') + '"' + (dis ? ' disabled' : '') + '>';
        html += '<span class="sonda-opt-name">' + esc(o.name) + '</span>';
        if (o.desc) html += '<span class="sonda-opt-desc">' + esc(o.desc) + '</span>';
        html += '</button>';
      });
      html += '</div>';
      if (full) html += '<p class="sonda-limit" role="status">Możesz wybrać maksymalnie trzy odpowiedzi. Odznacz jedną, żeby wybrać inną.</p>';
      if (q1Has('Mam inny pomysł')) {
        html += '<label class="sonda-other">Twój pomysł<textarea maxlength="300" rows="4" class="sonda-other-in">' + esc(state.other) + '</textarea></label>';
        html += '<p class="sonda-note">Nie podawaj swoich danych.</p>';
        html += '<p class="sonda-count">' + state.other.length + ' / 300</p>';
      }
      html += '</fieldset>';
      return html;
    }

    function step2() {
      var html = '<fieldset class="sonda-set"><legend>Co najchętniej oglądasz w Bez Maski?</legend><div class="sonda-opts">';
      Q2.forEach(function (name, i) {
        var on = state.q2 === name;
        html += '<button type="button" class="sonda-opt' + (on ? ' is-on' : '') + '" data-q2="' + i + '" aria-pressed="' + (on ? 'true' : 'false') + '"><span class="sonda-opt-name">' + esc(name) + '</span></button>';
      });
      return html + '</div></fieldset>';
    }

    function step3() {
      var html = '<fieldset class="sonda-set"><legend>Ile powinien trwać odcinek Bez Maski?</legend><div class="sonda-opts">';
      Q3.forEach(function (name, i) {
        var on = state.q3 === name;
        html += '<button type="button" class="sonda-opt' + (on ? ' is-on' : '') + '" data-q3="' + i + '" aria-pressed="' + (on ? 'true' : 'false') + '"><span class="sonda-opt-name">' + esc(name) + '</span></button>';
      });
      return html + '</div></fieldset>';
    }

    function bind() {
      var next = root.querySelector('.sonda-next');
      var back = root.querySelector('.sonda-back');
      var vote = root.querySelector('.sonda-vote');
      if (next) next.addEventListener('click', goNext);
      if (back) back.addEventListener('click', function () { state.error = ''; state.step -= 1; render(); focusStep(); });
      if (vote) vote.addEventListener('click', send);
      root.querySelectorAll('[data-q1]').forEach(function (b) {
        b.addEventListener('click', function () { toggleQ1(Q1[+b.getAttribute('data-q1')]); });
      });
      root.querySelectorAll('[data-q2]').forEach(function (b) {
        b.addEventListener('click', function () { state.q2 = Q2[+b.getAttribute('data-q2')]; state.error = ''; render(); });
      });
      root.querySelectorAll('[data-q3]').forEach(function (b) {
        b.addEventListener('click', function () { state.q3 = Q3[+b.getAttribute('data-q3')]; state.error = ''; render(); });
      });
      var ta = root.querySelector('.sonda-other-in');
      if (ta) ta.addEventListener('input', function () {
        state.other = ta.value.slice(0, 300);
        var c = root.querySelector('.sonda-count');
        if (c) c.textContent = state.other.length + ' / 300';
      });
    }

    function toggleQ1(opt) {
      state.error = '';
      if (opt.exclusive) {
        state.q1 = q1Has(opt.name) ? [] : [opt.name];
        if (!q1Has('Mam inny pomysł')) state.other = '';
        render();
        return;
      }
      state.q1 = state.q1.filter(function (n) { return n !== 'Nie potrzebuję bonusów'; });
      if (q1Has(opt.name)) {
        state.q1 = state.q1.filter(function (n) { return n !== opt.name; });
        if (opt.other) state.other = '';
      } else if (state.q1.length < MAX) {
        state.q1.push(opt.name);
      }
      render();
      if (opt.other && q1Has(opt.name)) {
        var ta = root.querySelector('.sonda-other-in');
        if (ta) ta.focus();
      }
    }

    function goNext() {
      state.error = '';
      if (state.step === 1) {
        if (!state.q1.length) { state.error = 'Wybierz co najmniej jedną odpowiedź.'; render(); return; }
        if (q1Has('Mam inny pomysł') && !state.other.trim()) { state.error = 'Wpisz swój pomysł.'; render(); return; }
      }
      if (state.step === 2 && !state.q2) { state.error = 'Wybierz jedną odpowiedź.'; render(); return; }
      state.step += 1;
      render();
      focusStep();
    }

    function focusStep() {
      var p = root.querySelector('.sonda-progress');
      if (p) { p.setAttribute('tabindex', '-1'); p.focus(); }
    }

    function payload() {
      var f = cfg().fields || {};
      var p = new URLSearchParams();
      state.q1.forEach(function (name) { p.append(f.q1, name); });
      if (q1Has('Mam inny pomysł')) p.append(f.other, state.other.trim());
      p.append(f.q2, state.q2);
      p.append(f.q3, state.q3);
      return p;
    }

    function send() {
      state.error = '';
      if (!state.q3) { state.error = 'Wybierz jedną odpowiedź.'; render(); return; }
      if (preview()) {
        root.setAttribute('data-done', '1');
        root.innerHTML = htmlThanks();
        var t = root.querySelector('.sonda-thanks');
        if (t) t.focus();
        return;
      }
      if (!cfg().on) return;
      state.sending = true;
      render();
      var c = cfg();
      fetch(c.endpoint, {
        method: 'POST',
        mode: 'no-cors',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
        body: payload().toString()
      }).then(function () {
        markVoted();
        root.innerHTML = htmlThanks();
        var t = root.querySelector('.sonda-thanks');
        if (t) t.focus();
      }).catch(function () {
        state.sending = false;
        state.error = 'Nie udało się wysłać głosu. Spróbuj ponownie.';
        render();
      });
    }

    render();
  }

  window.BMSonda = { mount: mount, voted: voted, preview: preview, KEY: KEY, LEAD: LEAD, THANKS: THANKS };
})();
