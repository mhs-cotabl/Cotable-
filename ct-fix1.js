/* Cotable : retouches (selfie, defilement, fleche retour, accueil, message d'invitation, photos du profil) */
(function () {
  function safe(fn) { try { return fn(); } catch (e) { return undefined; } }

  /* 1) Accueil : on retire le bloc "Simple comme 1, 2, 3" */
  var oldHome = viewHome;
  viewHome = function () {
    var h = oldHome.apply(this, arguments);
    if (typeof h !== 'string') return h;
    return h.replace(/<h2[^>]*>Simple comme 1, 2, 3<\/h2><div style="display:grid[^"]*">(?:<div[^>]*>[\s\S]*?<\/div>){3}<\/div>/, '');
  };

  /* 2) Ecrans a formulaire : la page garde sa position quand on coche ou qu'on ecrit */
  var KEEP = { profile: 1, login: 1, menu: 1 };
  var lastScreen = null;
  var oldRender = render;

  function tidy() {
    var app = document.getElementById('app');
    if (!app) return;

    /* 3) Fleche a gauche sur les boutons Retour */
    var bs = app.querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) {
      var b = bs[i], t = (b.textContent || '').trim();
      if (/^Retour/.test(t) && t.length < 24) b.textContent = '← ' + t;
    }

    /* 4) Selfie : texte du bouton */
    var inp = document.getElementById('vself');
    if (inp && inp.parentNode) {
      var lab = inp.parentNode;
      for (var k = 0; k < lab.childNodes.length; k++) {
        var n = lab.childNodes[k];
        if (n.nodeType === 3) {
          n.nodeValue = /Changer/.test(n.nodeValue) ? 'Reprendre un selfie' : 'Prends un selfie';
        }
      }
      inp.setAttribute('capture', 'user');
      inp.setAttribute('accept', 'image/*');
    }

    /* 5) Message apres une invitation : phrase courte */
    var ds = app.querySelectorAll('div');
    for (var j = 0; j < ds.length; j++) {
      var d = ds[j];
      if (d.children.length === 0 && /^Invitation envoyée à /.test(d.textContent || '')) {
        d.textContent = 'Invitation envoyée. Tu seras prévenue par email si elle accepte.';
      }
    }


    /* 7) Accueil : le contenu remplit tout l'ecran (pied de page tout en bas, photos plus hautes) */
    if (state.screen === 'home') {
      app.style.display = 'flex'; app.style.flexDirection = 'column';
      var gs = app.querySelectorAll('[data-act="gal"]');
      for (var g = 0; g < gs.length; g++) gs[g].style.height = '24vh';
      var ft = app.querySelector('.foot');
      if (ft) ft.style.marginTop = 'auto';
    } else {
      app.style.display = ''; app.style.flexDirection = '';
      /* 8) Adresse email du pied de page : seulement sur l'accueil */
      var fs = app.querySelectorAll('.foot');
      for (var f = 0; f < fs.length; f++) if (fs[f].parentNode) fs[f].parentNode.removeChild(fs[f]);
    }

    /* 6) Profil d'une fille : toucher la grande photo = photo suivante */
    var thumbs = app.querySelectorAll('[data-act="mt-ph"]');
    if (thumbs.length > 1) {
      var big = thumbs[0].parentNode && thumbs[0].parentNode.previousElementSibling;
      if (big && big.querySelector && big.querySelector('img') && !big.getAttribute('data-act')) {
        big.setAttribute('data-act', 'ct-pnext');
        big.style.cursor = 'pointer';
      }
    }
  }

  render = function () {
    var y = window.pageYOffset || 0;
    var same = (state.screen === lastScreen) && KEEP[state.screen];
    lastScreen = state.screen;
    oldRender.apply(this, arguments);
    safe(tidy);
    if (same) window.scrollTo(0, y);
  };

  /* 6) Photos du profil : petite photo = plein ecran ; grande photo = photo suivante */
  var passNext = false;
  window.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el) return;
    var act = el.getAttribute('data-act');
    if (act === 'mt-ph' && !passNext) {
      var im = el.querySelector('img');
      if (im && im.getAttribute('src')) {
        e.stopImmediatePropagation(); e.preventDefault();
        state.zoom = im.getAttribute('src');
        render();
      }
    } else if (act === 'ct-pnext') {
      e.stopImmediatePropagation(); e.preventDefault();
      var ts = document.querySelectorAll('[data-act="mt-ph"]');
      if (ts.length < 2) return;
      var cur = 0;
      for (var q = 0; q < ts.length; q++) {
        var st = (ts[q].getAttribute('style') || '').toLowerCase();
        if (st.indexOf('#ff2e93') >= 0 || st.indexOf('rgb(255, 46, 147)') >= 0) cur = q;
      }
      passNext = true;
      try { ts[(cur + 1) % ts.length].click(); } finally { passNext = false; }
    }
  }, true);
})();
