/* Cotable : champs obligatoires marqués d'une étoile (*), et en rouge s'ils sont oubliés */
(function () {
  var RED = '#FF5C5C';
  /* k : clé ; txt : champ texte (créa + modification) ; nom : texte du message */
  var FIELDS = [
    { k: 'pn', txt: true, nom: 'le prénom' },
    { k: 'ag', txt: true, nom: 'l\'âge' },
    { k: 'vi', txt: true, nom: 'la ville' },
    { k: 'wa', txt: true, nom: 'le WhatsApp' },
    { k: 'me', txt: true, nom: 'le métier ou les études' },
    { k: 'pf', nom: 'la photo 1' },
    { k: 'p2', nom: 'la photo 2' },
    { k: 'p3', nom: 'la photo 3' },
    { k: 'vsocial', txt: true, nom: 'ton compte Instagram ou Facebook' },
    { k: 'vself', nom: 'le selfie' },
    { k: 'nl', nom: 'la case des nouvelles et invitations' },
    { k: 'cgp', nom: 'les conditions générales' }
  ];

  function el(k) {
    if (k === 'cgp') return document.querySelector('[data-act="agree"][data-k="cgp"]');
    return document.getElementById(k);
  }
  function box(k) {
    var e = el(k); if (!e) return null;
    if (FIELDS.filter(function (f) { return f.k === k; })[0].txt || k === 'cgp') return e;
    if (k === 'nl') return e.closest('label') || e;
    return e.closest('div') || e;
  }
  function missing(k) {
    var e = el(k); if (!e) return false;
    var f = state.form || {};
    if (k === 'pn' || k === 'ag' || k === 'vi' || k === 'wa' || k === 'me' || k === 'vsocial') {
      var v = String(e.value == null ? '' : e.value).trim();
      return !v || (k === 'ag' && !parseInt(v, 10));
    }
    if (state.profile) return false;                     /* le reste : creation seulement */
    if (k === 'pf') return !(f.photoBlob || f.photo_url);
    if (k === 'p2') return !f.p2Blob;
    if (k === 'p3') return !f.p3Blob;
    if (k === 'vself') return !f.selfieBlob;
    if (k === 'nl') return !f.nl;
    if (k === 'cgp') return !(state.ag && state.ag.cgp);
    return false;
  }
  function setRed(b, on) {
    if (!b) return;
    if (on) { b.style.border = '2px solid ' + RED; b.style.boxShadow = '0 0 0 2px rgba(255,92,92,.28)'; }
    else if (b.getAttribute('data-ctred')) { b.style.border = ''; b.style.boxShadow = ''; }
    if (on) b.setAttribute('data-ctred', '1'); else b.removeAttribute('data-ctred');
  }

  function apply() {
    try {
      var first = null;
      FIELDS.forEach(function (f) {
        var e = el(f.k); if (!e) return;
        if (!f.txt && state.profile) return;
        var b = box(f.k);
        if (f.txt) {
          var ph = e.getAttribute('placeholder') || '';
          if (ph.indexOf('*') < 0) e.setAttribute('placeholder', ph + ' *');
        } else if (b && !b.querySelector('.ctstar')) {
          var s = document.createElement('span');
          s.className = 'ctstar'; s.style.color = RED; s.style.fontWeight = '800'; s.textContent = ' *';
          var t = b.querySelector('b') || b.querySelector('span:last-child') || b;
          t.appendChild(s);
        }
        var red = !!(state.req && state.req[f.k]) && missing(f.k);
        setRed(b, red);
        if (red && !first) first = b;
      });
      var ps = document.querySelectorAll('p.muted');
      for (var i = 0; i < ps.length; i++) {
        var tx = ps[i].textContent || '';
        if (tx.indexOf('Tout est facultatif sauf') > -1 && tx.indexOf('veut dire obligatoire') < 0) {
          ps[i].textContent = tx + ' Le signe * veut dire obligatoire.';
          break;
        }
      }
      if (first && state.reqScroll) {
        state.reqScroll = false;
        try { first.scrollIntoView({ block: 'center' }); } catch (x) {}
      }
    } catch (x) {}
  }

  var oldRender = render;
  render = function () { oldRender(); apply(); };

  document.addEventListener('input', function (e) {
    var t = e.target;
    if (!t || !state.req || !state.req[t.id]) return;
    if (!missing(t.id)) { state.req[t.id] = false; setRed(t, false); }
  });

  var oldSave = saveProfile;
  saveProfile = function () {
    if (document.getElementById('pn')) {
      try { captureForm(); } catch (x) {}
      var miss = [], req = {};
      FIELDS.forEach(function (f) { if (missing(f.k)) { miss.push(f.nom); req[f.k] = true; } });
      if (miss.length) {
        state.req = req; state.reqScroll = true;
        state.msg = 'Il manque : ' + miss.join(', ') + '. Les cases en rouge sont à remplir.';
        render();
        return;
      }
      state.req = null;
    }
    return oldSave();
  };
})();
