(function () {
  'use strict';
  var page = document.body;
  var seal = document.getElementById('seal');
  var body = document.getElementById('tresc');
  var live = document.getElementById('k-live');
  var letter = document.getElementById('list');
  var opened = false;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function renderLetter() {
    var box = document.getElementById('list-body');
    var data = window.KOPERTA_2027 || { akapity: [], podpis: '' };
    if (!box) return;
    box.innerHTML = (data.akapity || []).map(function (t) {
      return '<p>' + String(t).replace(/[&<>"']/g, function (c) {
        return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
      }) + '</p>';
    }).join('') + (data.podpis ? '<p class="k-sign">' + data.podpis + '</p>' : '');
  }

  function hideContents() {
    body.hidden = true;
    body.setAttribute('inert', '');
    body.setAttribute('aria-hidden', 'true');
  }
  function showContents() {
    body.hidden = false;
    body.removeAttribute('inert');
    body.removeAttribute('aria-hidden');
    page.classList.add('is-open');
    if (live) live.textContent = 'Koperta otwarta. List od Piotra Krysiaka.';
    if (letter) letter.focus();
  }
  function openEnvelope() {
    if (opened) return;
    opened = true;
    seal.disabled = true;
    if (reduce) {
      page.classList.add('is-fade');
      setTimeout(showContents, 280);
      return;
    }
    page.classList.add('is-cracking');
    setTimeout(function () { page.classList.add('is-opening'); }, 380);
    setTimeout(showContents, 2000);
  }

  renderLetter();
  hideContents();
  seal.addEventListener('click', openEnvelope);
  seal.addEventListener('keydown', function (e) {
    if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'Enter') {
      e.preventDefault();
      openEnvelope();
    }
  });
})();
