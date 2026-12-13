/* Cotable : case obligatoire "je suis une fille" a l'inscription */
(function () {
  var oldView = viewLogin;
  viewLogin = function () {
    var h = oldView();
    if (state.mode === 'signup' && state.msg !== 'sent') {
      var row = checkRow('g', 'Je confirme que je suis une femme et que Cotable est 100 % réservé aux filles.', '');
      var legal = '', sv = state.rest;
      try { if (!sv) state.rest = { name: '' }; legal = legalChecks(); } catch (x) {}
      state.rest = sv;
      var dk = legal.indexOf('<details'), de = legal.indexOf('</details>', dk);
      var details = dk >= 0 && de > dk ? legal.slice(dk, de + 10) : '';
      row += checkRow('cg', 'J\'ai lu et j\'accepte les conditions générales de Cotable.', details);
      h = h.replace('<button data-act="send"', row + '<button data-act="send"');
    }
    return h;
  };

  sendLink = function () {
    var email = val('em'); state.form.em = email;
    var su = state.mode === 'signup';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { state.msg = 'Entre un email valide.'; render(); return; }
    if (su && !(state.ag && state.ag.g)) { state.msg = 'Coche la case pour confirmer que tu es une fille.'; render(); return; }
    if (su && !(state.ag && state.ag.cg)) { state.msg = 'Coche la case pour accepter les conditions générales.'; render(); return; }
    state.busy = true; state.msg = ''; render();
    var body = { email: email, create_user: su };
    if (su) body.data = { fille_confirmee: true, fille_confirmee_le: new Date().toISOString() };
    var check = su
      ? fetch(SB_URL + '/rest/v1/rpc/email_exists', { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_email: email }) })
          .then(function (r) { return r.json(); }).then(function (j) { return j === true; }).catch(function () { return false; })
      : Promise.resolve(false);
    check.then(function (exists) {
      if (exists) { state.busy = false; state.msg = 'Cet email a déjà un compte. Touche « J\'ai déjà un compte » pour recevoir ton lien de connexion.'; render(); return; }
      return fetch(SB_URL + '/auth/v1/otp', { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (x) {
          state.busy = false;
          var m = x.j && (x.j.msg || x.j.error_description || x.j.message) || '';
          if (x.ok) state.msg = 'sent';
          else if (!su && /not allowed|not found/i.test(m)) state.msg = 'Aucun compte avec cet email. Touche « Pas encore de compte ? Je m\'inscris ».';
          else state.msg = m ? 'Erreur : ' + m : 'Envoi impossible. Réessaie dans un instant.';
          render();
        });
    }).catch(function () { state.busy = false; state.msg = 'Envoi impossible. Vérifie ta connexion.'; render(); });
  };

  var RULE = '<div style="margin:0 0 12px;padding:14px 16px;border-radius:16px;background:#2B1356;border:2px solid #FFC83D"><b style="color:#FFC83D">À savoir avant de payer</b><p class="muted" style="margin:6px 0 0">Ta table est confirmée dès que <b>vous avez toutes les deux</b> payé. Si l\'autre fille n\'a pas payé 24h avant la soirée, tu es <b>remboursée</b>.</p></div>';

  var oldLegal = legalChecks;
  legalChecks = function () { return RULE + oldLegal(); };

  var oldMenu = viewMenu;
  viewMenu = function () {
    var h = oldMenu();
    return h.replace('<div style="position:sticky;bottom:0', RULE + '<div style="position:sticky;bottom:0');
  };

  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'em') state.form.em = e.target.value;
  });
})();
