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
    return '<div style="display:flex;gap:14px;align-items:center;background:' + bg + ';border-radius:20px;padding:16px 18px;margin-bottom:10px"><span style="font-family:' + F + ';font-size:36px;line-height:1;color:' + numColor + ';width:28px">' + n + '</span><p style="margin:0;font-family:' + B + ';font-weight:800;font-size:22px;line-height:1.15;color:' + textColor + '">' + label + '</p></div>';
  }

  viewHome = function () {
    loadPhotos();
    var h = topBar();
    h += '<div style="padding:16px 22px 0;display:flex;align-items:center;gap:8px">' + LOGO + '<span style="font-family:' + B + ';font-weight:800;font-size:26px;color:#fff">cotable<span style="color:#FF2E93">.</span></span></div>';
    h += '<div style="margin:12px 22px 0;background:#FF2E93;border-radius:28px;padding:24px 22px 26px;color:#fff">';
    h += '<span style="display:inline-block;background:#FFC83D;color:#1B0B3A;border-radius:999px;padding:7px 16px;font-size:14px;font-weight:700">100 % filles · Marrakech</span>';
    h += '<h1 style="margin:16px 0 0;font-family:' + F + ';font-weight:500;font-size:40px;line-height:1.05;letter-spacing:-.02em">Tu cherches de la compagnie ?</h1>';
    h += '<p style="margin:8px 0 0;font-family:' + F + ';font-style:italic;font-weight:500;font-size:40px;line-height:1.05;color:#FFE08A">Rejoins une table.</p>';
    h += '<p style="margin:16px 0 0;font-size:17px;line-height:1.5">Pas besoin de connaître quelqu\'un, juste l\'envie de rencontrer. Entre filles, en toute sécurité.</p></div>';
    h += '<div style="padding:18px 22px 0">';
    if (!state.session) h += authButtons();
    var ph = state.sitePhotos || {}, imgs = ['accueil_1', 'accueil_2', 'accueil_3'].filter(function (k) { return ph[k]; });
    if (imgs.length) {
      h += '<div style="display:flex;gap:8px;margin:0 0 6px">';
      imgs.forEach(function (k) { h += '<img src="' + esc(ph[k]) + '" alt="" style="flex:1;min-width:0;height:150px;object-fit:cover;border-radius:999px 999px 18px 18px;background:#3A2370">'; });
      h += '</div>';
    }
    h += '<h2 style="font-family:' + F + ';font-style:italic;font-weight:500;font-size:30px;line-height:1.1;color:#FFC83D;margin:22px 0 14px">Simple comme 1, 2, 3</h2>';
    h += step(1, 'Choisis ta soirée', '#FF2E93', '#FFE08A', '#fff');
    h += step(2, 'Réserve ta place', '#FFC83D', '#7A2A66', '#1B0B3A');
    h += step(3, 'Retrouve tes nouvelles copines', '#CBB8F0', '#4A2A8A', '#1B0B3A');
    h += '<h2 style="font-size:30px;color:#FFC83D;margin:26px 0 14px">Choisis ton restaurant</h2>';
    if (state.error) h += '<div class="err">Impossible de charger les restaurants. ' + esc(state.error) + '</div>';
    else if (!state.restaurants) h += '<p class="muted">Chargement…</p>';
    else if (!state.restaurants.length) h += '<p class="muted">Aucun restaurant pour le moment.</p>';
    else state.restaurants.forEach(function (r, i) {
      h += '<button class="card" data-act="rest" data-i="' + i + '"><span style="font-family:\'Bricolage Grotesque\',sans-serif;font-weight:800;font-size:22px">' + esc(r.name) + '</span>';
      if (r.google_note) h += '<br><span style="color:#FFC83D">★ ' + esc(String(r.google_note).replace('.', ',')) + '</span> <span class="muted">sur Google</span>';
      h += '</button>';
    });
    if (state.session && state.profile) h += '<button data-act="mine" style="width:100%;min-height:54px;margin-top:8px;border:2px solid #4A2A8A;border-radius:16px;background:transparent;color:#FFC83D;font-weight:800;font-size:17px">Mes soirées et mes avis</button>';
    h += '</div>' + footer(true);
    return h;
  };
})();
