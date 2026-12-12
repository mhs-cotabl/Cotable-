/* Cotable : une seule personne par compte + règle d'annulation à jour partout */
(function () {
  var OLD = '<li>Annulation gratuite jusqu\'à 48 heures avant la soirée.</li>';
  var NEW = '<li><b>Non remboursable une fois la table confirmée</b> (quand vous avez toutes les deux payé).</li><li>Si l\'autre fille n\'a pas payé 24 heures avant la soirée, la table n\'est pas confirmée et tu es remboursée à 100 %.</li>';
  function fixRule(h) { return typeof h === 'string' ? h.split(OLD).join(NEW) : h; }

  var oldMenu = viewMenu;
  viewMenu = function () {
    state.nb = 1;
    if (state.pm && state.pm.length > 1) state.pm.length = 1;
    state.guests = [];
    var h = oldMenu.apply(this, arguments);
    if (typeof h !== 'string') return h;
    h = h.replace(/<h3 style="font-size:22px;margin:0 0 10px">Combien de personnes \?<\/h3>[\s\S]*?Maximum \d+\.<\/p>/, '').replace('Choisis son menu', 'Choisis ton menu');
    if (state.menus && state.menus.length && !state.error) {
      var cur = (state.pm && state.pm[0]) || '';
      var cards = '<h3 style="font-size:22px;margin:0 0 10px">Choisis ton menu</h3>';
      state.menus.forEach(function (m) {
        var on = cur === m.letter;
        cards += '<button data-act="pickp" data-p="0" data-l="' + esc(m.letter) + '" aria-pressed="' + (on ? 'true' : 'false') + '" style="display:block;width:100%;text-align:left;padding:16px;margin:0 0 12px;border:3px solid ' + (on ? '#FF2E93' : '#4A2A8A') + ';border-radius:20px;background:' + (on ? '#3A1A6E' : '#2B1356') + ';color:#FFFFFF;font-size:16px;font-family:inherit">' +
          '<span class="pill">Menu ' + esc(m.letter) + '</span> <span style="font-weight:800;font-size:18px">' + esc(m.name) + '</span>' +
          (on ? ' <span style="float:right;color:#3DDC84;font-weight:800;font-size:20px">✓</span>' : '') +
          '<span class="muted" style="display:block;margin:8px 0">' + esc(m.description || '') + '</span>' +
          '<span class="price" style="font-size:24px">' + esc(m.price_mad) + ' MAD</span> <span class="muted">· hors boisson</span></button>';
      });
      var a = h.indexOf('<h3 style="font-size:22px;margin:0 0 10px">Les menus</h3>'), b = h.indexOf('<p class="muted" style="margin:0 0 16px">Frais de service');
      if (a >= 0 && b > a) h = h.slice(0, a) + cards + h.slice(b);
    }
    h = h.replace(/<div style="margin:0 0 12px;padding:14px 16px;border-radius:16px;background:#2B1356;border:2px solid #FFC83D"><b style="color:#FFC83D">À savoir avant de payer<\/b>[\s\S]*?<\/p><\/div>/g, '');
    return fixRule(h);
  };
  if (typeof viewDone === 'function') {
    var oldDone = viewDone;
    viewDone = function () { return fixRule(oldDone.apply(this, arguments)); };
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-act="nb"]') : null;
    if (el) { e.stopImmediatePropagation(); e.preventDefault(); }
  }, true);
})();
