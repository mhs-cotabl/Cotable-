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
