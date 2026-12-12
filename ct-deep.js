/* Cotable : liens de l'email d'invitation (voir le profil / accepter directement) */
(function () {
  var KEY = 'ct_deep';
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function save(d) { try { if (d) localStorage.setItem(KEY, JSON.stringify(d)); else localStorage.removeItem(KEY); } catch (e) {} }

  /* lien de l'email : connexion automatique (th = jeton à usage unique), puis ouverture de l'invitation */
  var TH = null;
  try {
    var t0 = /[?&]th=([0-9a-fA-F]{20,128})/.exec(location.search);
    var m = /[?&]inv=([0-9a-fA-F-]{36})(?:&do=(view|yes))?/.exec(location.search);
    var g = /[?&]go=([0-9a-fA-F-]{36})/.exec(location.search);
    var deepData = null;
    if (m) deepData = { inv: m[1], act: m[2] || 'view', t: Date.now(), step: 0 };
    else if (g) deepData = { act: 'go', sid: g[1], t: Date.now(), step: 0 };
    if (t0 && deepData) { TH = t0[1]; try { sessionStorage.setItem('ct_hadth', '1'); } catch (e) {} }
    else if (deepData) { save(deepData); try { sessionStorage.removeItem('ct_hadth'); } catch (e) {} }
    if (m || g) { try { history.replaceState(null, '', location.pathname); } catch (e) {} }
  } catch (e) {}

  if (TH) {
    fetch(SB_URL + '/auth/v1/verify', {
      method: 'POST',
      headers: { apikey: SB_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'magiclink', token_hash: TH })
    }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); }).then(function (x) {
      if (x.ok && x.j && x.j.access_token) {
        saveSession({ access_token: x.j.access_token, refresh_token: x.j.refresh_token, expires_at: Math.floor(Date.now() / 1000) + (+x.j.expires_in || 3600) });
        save(deepData);
        location.replace(location.pathname);
      } else { throw new Error('lien'); }
    }).catch(function () {
      save(deepData);
      /* jeton deja utilise (l'autre bouton de l'email) mais tu es deja connectee : on continue avec ta session */
      if (state.session) return;
      saveSession(null); state.session = null; state.profile = null;
      state.screen = 'login'; state.mode = 'login';
      state.msg = 'Ce lien a expiré ou a déjà été utilisé. Entre ton email pour recevoir un nouveau lien : tu arriveras directement sur l\'invitation.';
      render();
    });
  }


  /* le lien de connexion garde l'invitation (même si le lien s'ouvre dans un autre navigateur) */
  try {
    var of = window.fetch;
    window.fetch = function (u, o) {
      try {
        var d = load();
        if (d && typeof u === 'string' && u.indexOf('/auth/v1/otp') > -1 && u.indexOf('redirect_to') < 0) {
          var back = location.origin + (d.act === 'go' ? '/?go=' + d.sid : '/?inv=' + d.inv + '&do=' + d.act);
          u = u + (u.indexOf('?') > -1 ? '&' : '?') + 'redirect_to=' + encodeURIComponent(back);
        }
      } catch (e) {}
      return of.call(this, u, o);
    };
  } catch (e) {}

  function press(act, i) {
    var b = document.createElement('button');
    b.setAttribute('data-act', act);
    if (i !== undefined) b.setAttribute('data-i', String(i));
    b.style.display = 'none';
    document.body.appendChild(b);
    try { b.click(); } finally { if (b.parentNode) b.parentNode.removeChild(b); }
  }
  function indexOfInv(list, id) {
    for (var i = 0; i < (list || []).length; i++) if (String(list[i].id) === String(id)) return i;
    return -1;
  }

  function hadTh() { try { return sessionStorage.getItem('ct_hadth') === '1'; } catch (e) { return false; } }
  var tries = 0, wait = 0;
  var timer = setInterval(function () {
    var d = load();
    if (!d) { clearInterval(timer); return; }
    tries++;
    if (Date.now() - d.t > 15 * 60 * 1000 || tries > 1800) { save(null); clearInterval(timer); return; }
    if (!state.session || !state.profile) return;
    var mt = state.mt;
    if (!mt) return;

    if (d.step === 0) {
      d.step = 1; save(d);
      mt.ready = false;
      press('mt-inbox');
      wait = 0;
      return;
    }
    if (d.step === 1 && d.act === 'go') {
      if (!mt.ready || state.screen !== 'inbox') { if (++wait > 40) { save(null); clearInterval(timer); } return; }
      var g = -1;
      (mt.matches || []).forEach(function (x, n) { if (String(x.soiree_id) === String(d.sid)) g = n; });
      save(null); clearInterval(timer);
      if (g >= 0) press('mt-go', g);
      return;
    }
    if (d.step === 1) {
      if (!mt.ready || state.screen !== 'inbox') {
        if (++wait > 40) {
          save(null); clearInterval(timer);
          mt.msg = 'Le chargement de l\'invitation a pris trop de temps. Touche de nouveau le bouton de l\'email. [diagnostic : lien avec connexion automatique = ' + (hadTh() ? 'oui' : 'non') + ', écran = ' + state.screen + ', prêt = ' + (mt.ready ? 'oui' : 'non') + ']';
          render();
        }
        return;
      }
      var i = indexOfInv(mt.inbox, d.inv);
      if (i < 0) {
        save(null); clearInterval(timer);
        mt.msg = 'Cette invitation n\'est pas dans le compte connecté (' + (state.profile.prenom || 'ce compte') + '). Elle est peut-être déjà traitée ou expirée, ou le lien a été ouvert avec un autre compte. Déconnecte-toi, puis touche de nouveau le bouton de l\'email.' + ' [diagnostic : lien avec connexion automatique = ' + (hadTh() ? 'oui' : 'non') + ', invitations reçues = ' + ((mt.inbox || []).length) + ']';
        render(); return;
      }
      if (d.act === 'view') { save(null); clearInterval(timer); press('mt-view', i); return; }
      d.step = 2; d.sid = String(mt.inbox[i].soiree_id); save(d);
      press('mt-yes', i);
      wait = 0;
      return;
    }
    if (d.step === 2) {
      var k = -1;
      (mt.matches || []).forEach(function (x, n) { if (String(x.soiree_id) === d.sid) k = n; });
      if (k >= 0 && state.screen === 'inbox') { save(null); clearInterval(timer); press('mt-go', k); return; }
      if (++wait > 40) { save(null); clearInterval(timer); }
    }
  }, 500);
})();
