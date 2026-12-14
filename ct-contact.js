/* Email de contact : une seule petite ligne, visible seulement apres validation du paiement */
(function () {
  var old = viewMine;
  viewMine = function () {
    var h = old();
    var ok = (state.mine || []).some(function (x) { return x.status && x.status !== 'en_attente' && x.status !== 'annule'; });
    if (!ok) return h;
    var line = '<p class="muted" style="font-size:11px;text-align:center;margin:20px 0 0;opacity:.7">Une question sur ta réservation payée : contact@cotable.club</p>';
    var i = h.lastIndexOf('</div>');
    return i < 0 ? h : h.slice(0, i) + line + h.slice(i);
  };
})();

/* Numero WhatsApp : 10 chiffres, commence par 0 */
(function () {
  var oldSave = saveProfile;
  saveProfile = function () {
    try {
      captureForm();
      var w = String((state.form && state.form.wa) || '').replace(/[\s.\-()]/g, '');
      if (w && !/^0\d{9}$/.test(w)) {
        state.msg = 'Entre un numéro WhatsApp valide : 10 chiffres, qui commence par 0 (exemple : 0612345678).';
        render(); return;
      }
    } catch (x) {}
    return oldSave.apply(this, arguments);
  };
})();
