/* Cotable : nouvelle page d'accueil (design). Ne touche ni aux reservations, ni aux comptes, ni aux paiements. */
(function () {
  try {
    var lk = document.createElement('link');
    lk.rel = 'stylesheet';
    lk.href = 'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;1,9..144,500&display=swap';
    document.head.appendChild(lk);
  } catch (e) {}

  var photosLoaded = false;
  function loadPhotos() {
    if (photosLoaded) return;
    photosLoaded = true;
    fetch(SB_URL + '/rest/v1/site_photos?select=slot,url', { headers: { apikey: SB_KEY } })
      .then(function (r) { if (!r.ok) throw new Error('x'); return r.json(); })
      .then(function (rows) {
        var o = {}; rows.forEach(function (r) { o[r.slot] = r.url; });
        state.sitePhotos = o;
        if (state.screen === 'home' && !document.getElementById('pn')) render();
      })
      .catch(function () { state.sitePhotos = {}; });
  }

  var LOGO = '<svg width="36" height="36" viewBox="0 0 26 26" role="img" aria-label="Logo Cotable"><circle cx="13" cy="13" r="6" fill="#FF2E93"/><circle cx="13" cy="3.5" r="2.6" fill="#FFC83D"/><circle cx="22" cy="17" r="2.6" fill="#FFC83D"/><circle cx="4" cy="17" r="2.6" fill="#FFC83D"/></svg>';
  var F = "'Fraunces',Georgia,serif", B = "'Bricolage Grotesque',sans-serif";

  function step(n, label, bg, numColor, textColor) {
    return '<div style="background:' + bg + ';border-radius:16px;padding:10px 9px 12px"><span style="display:block;font-family:' + F + ';font-size:26px;line-height:1;color:' + numColor + '">' + n + '</span><p style="margin:4px 0 0;font-family:' + B + ';font-weight:800;font-size:15px;line-height:1.15;color:' + textColor + '">' + label + '</p></div>';
  }

  viewHome = function () {
    loadPhotos();
    var h = topBar();
    h += '<div style="padding:10px 18px 0;display:flex;align-items:center;justify-content:space-between;gap:8px"><div style="display:flex;align-items:center;gap:7px">' + LOGO + '<span style="font-family:' + B + ';font-weight:800;font-size:24px;color:#fff">cotable<span style="color:#FF2E93">.</span></span></div>';
    h += '<span style="display:inline-block;background:#FFC83D;color:#1B0B3A;border-radius:999px;padding:6px 13px;font-size:13px;font-weight:700">100 % filles</span></div>';
    h += '<div style="margin:10px 18px 0;background:#FF2E93;border-radius:22px;padding:16px 18px 18px;color:#fff">';
    h += '<h1 style="margin:0;font-family:' + F + ';font-weight:500;font-size:28px;line-height:1.05;letter-spacing:-.02em">Tu cherches de la compagnie ?</h1>';
    h += '<p style="margin:4px 0 0;font-family:' + F + ';font-style:italic;font-weight:500;font-size:28px;line-height:1.05;color:#FFE08A">Rejoins une table.</p>';
    h += '<p style="margin:10px 0 0;font-size:15px;line-height:1.4">Pas besoin de connaître quelqu\'un, juste l\'envie de rencontrer. Entre filles, en toute sécurité.</p></div>';
    h += '<div style="padding:12px 18px 0">';
    if (!state.session) h += authButtons();
    var ph = state.sitePhotos || {}, imgs = ['accueil_1', 'accueil_2', 'accueil_3'].filter(function (k) { return ph[k]; });
    if (imgs.length) {
      h += '<div style="display:flex;gap:6px;margin:0 0 4px">';
      imgs.forEach(function (k) { h += '<button data-act="zoom" data-src="' + esc(ph[k]) + '" aria-label="Agrandir la photo" style="flex:1;min-width:0;height:96px;padding:0;border:0;overflow:hidden;border-radius:999px 999px 14px 14px;background:#3A2370"><img src="' + esc(ph[k]) + '" alt="" style="display:block;width:100%;height:100%;object-fit:cover"></button>'; });
      h += '</div>';
    }
    h += '<h2 style="font-family:' + F + ';font-style:italic;font-weight:500;font-size:20px;line-height:1.1;color:#FFC83D;margin:12px 0 8px">Simple comme 1, 2, 3</h2>';
    h += '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px">';
    h += step(1, 'Choisis ta soirée', '#FF2E93', '#FFE08A', '#fff');
    h += step(2, 'Réserve ta place', '#FFC83D', '#7A2A66', '#1B0B3A');
    h += step(3, 'Retrouve tes nouvelles copines', '#CBB8F0', '#4A2A8A', '#1B0B3A');
    h += '</div>';
    h += '<button data-act="restos" style="display:flex;align-items:center;justify-content:space-between;width:100%;min-height:58px;margin:16px 0 8px;padding:0 18px;border:0;border-radius:16px;background:#FFC83D;color:#1B0B3A;font-family:' + B + ';font-weight:800;font-size:20px"><span>Choisis ta soirée restaurant</span><span aria-hidden="true" style="font-size:26px">›</span></button>';
    if (state.session && state.profile) h += '<button data-act="mine" style="width:100%;min-height:50px;margin-top:4px;border:2px solid #4A2A8A;border-radius:16px;background:transparent;color:#FFC83D;font-weight:800;font-size:16px">Mes soirées et mes avis</button>';
    h += '</div>' + footer(true);
    return h;
  };

  /* Page "liste des restaurants" : s'ouvre quand on touche la ligne de l'accueil */
  function viewRestos() {
    var h = topBar() + '<div class="pad"><button class="back" data-act="home">Retour</button>';
    h += '<h2 style="font-size:28px;color:#FFC83D;margin:8px 0 14px">Choisis ta soirée restaurant</h2>';
    if (state.error) h += '<div class="err">Impossible de charger les restaurants. ' + esc(state.error) + '</div>';
    else if (!state.restaurants) h += '<p class="muted">Chargement…</p>';
    else if (!state.restaurants.length) h += '<p class="muted">Aucun restaurant pour le moment.</p>';
    else state.restaurants.forEach(function (r, i) {
      h += '<button class="card" data-act="rest" data-i="' + i + '"><span style="font-family:\'Bricolage Grotesque\',sans-serif;font-weight:800;font-size:22px">' + esc(r.name) + '</span>';
      if (r.google_note) h += '<br><span style="color:#FFC83D">★ ' + esc(String(r.google_note).replace('.', ',')) + '</span> <span class="muted">sur Google</span>';
      h += '</button>';
    });
    return h + '</div>' + footer(false);
  }
  var oldProfileView = viewProfile;
  viewProfile = function () { return state.screen === 'restos' ? viewRestos() : oldProfileView(); };

  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el) return;
    var a = el.getAttribute('data-act');
    if (a === 'restos') {
      e.stopPropagation(); e.preventDefault();
      state.screen = 'restos'; state.error = ''; state.msg = ''; render();
    } else if (a === 'rest') {
      state.fromList = state.screen === 'restos';
    } else if (a === 'home') {
      if (state.screen === 'rest' && state.fromList) {
        e.stopPropagation(); e.preventDefault();
        state.fromList = false; state.screen = 'restos'; state.error = ''; render();
      } else { state.fromList = false; }
    }
  }, true);
})();
