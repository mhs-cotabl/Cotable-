/* Paiement par carte (CMI) : remplace le virement et l'envoi du recu.
   La carte est saisie uniquement sur la page securisee de la banque (CMI), jamais dans Cotable. */
(function () {
  var cpFor = null;
  var oldDone = viewDone;
  viewDone = function () {
    var h = oldDone();
    var a = h.indexOf('<div class="card" style="cursor:default"><b style="font-size:18px">Paiement par virement</b>');
    var b = h.lastIndexOf('<div style="height:12px"></div>');
    if (a < 0 || b < a) return h;
    var d = state.done || {};
    var pay = '<div class="card" style="cursor:default"><b style="font-size:18px">Paiement par carte bancaire</b>' +
      '<p style="margin:8px 0 4px">Montant : <b style="color:#FFC83D">' + esc(d.total) + ' MAD</b></p>' +
      '<p class="muted" style="margin:0">Tu paies sur la page sécurisée de la banque. Ta carte n\'est jamais saisie dans Cotable.</p></div>';
    if (cpFor !== d.soiree_id) { cpFor = d.soiree_id; state.ag.cp = false; state.pmsg = ''; }
    pay += checkRow('cp', 'J\'ai lu et j\'accepte les conditions d\'annulation et de paiement.', '');
    if (state.pmsg) pay += '<div class="err" style="margin-bottom:12px">' + esc(state.pmsg) + '</div>';
    pay += bigBtn('ct-paycard', state.busy ? 'Ouverture…' : 'Payer par carte', !state.busy && !!state.ag.cp);
    h = h.slice(0, a) + pay + h.slice(b);
    return h.replace('Reçu envoyé · en attente de confirmation', 'En attente de paiement');
  };

  function startPay() {
    var d = state.done;
    if (!d || state.busy) return;
    if (!state.ag.cp) { state.pmsg = 'Coche la case pour accepter les conditions d\'annulation et de paiement.'; render(); return; }
    state.busy = true; state.pmsg = ''; render();
    refreshIfNeeded().then(function () {
      return authFetch('/functions/v1/cmi-start', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ soiree_id: d.soiree_id }) });
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { return { s: r.status, j: j }; });
    }).then(function (x) {
      state.busy = false;
      if (x.s === 503 || (x.j && x.j.error === 'not_configured')) { state.pmsg = 'Le paiement par carte sera disponible très bientôt. Ta place est gardée, on te prévient dès l\'ouverture.'; render(); return; }
      if (x.s !== 200 || !x.j || !x.j.url || !x.j.fields) { state.pmsg = 'Paiement impossible pour le moment. Réessaie dans un instant.'; render(); return; }
      var f = document.createElement('form');
      f.method = 'POST'; f.action = x.j.url; f.style.display = 'none';
      Object.keys(x.j.fields).forEach(function (k) {
        var i = document.createElement('input'); i.type = 'hidden'; i.name = k; i.value = x.j.fields[k]; f.appendChild(i);
      });
      document.body.appendChild(f); f.submit();
    }).catch(function () { state.busy = false; state.pmsg = 'Paiement impossible. Vérifie ta connexion.'; render(); });
  }

  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el) return;
    var act = el.getAttribute('data-act');
    if (act === 'ct-paycard') { e.stopImmediatePropagation(); e.preventDefault(); startPay(); }
    else if (act === 'sendreceipt') { e.stopImmediatePropagation(); e.preventDefault(); }
  }, true);
})();
