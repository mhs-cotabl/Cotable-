/* Cotable : l'appli est reservee aux FEMMES. Partout ou le texte dit "fille(s)", on affiche "femme(s)". */
(function () {
  function fix(t) {
    t = t.replace(/Les droits que la loi marocaine te garantit comme consommatrice \(loi n° 31-08\) restent applicables\./, 'Les droits que la loi te garantit comme consommatrice (loi n° 31-08) restent applicables.');
    /* delai de 2 heures pour payer apres un match + reinvitation jusqu'a 28 h avant la soiree */
    var DEL = 'Vous avez toutes les deux 2 heures pour payer après le match (de minuit à 8 h, le délai est suspendu). Si l\'autre fille ne paie pas dans ce délai, le match est annulé : celle qui a déjà payé garde sa place et peut inviter une autre fille jusqu\'à 28 heures avant la soirée.';
    t = t.replace(/Si l.autre (?:fille|femme) n.a pas payé 24 (?:heures|h) avant la soirée, la table n.est pas confirmée et tu es /, DEL + ' Si la table n\'est pas confirmée à ce moment-là, tu es ');
    t = t.replace(/Si l.autre (?:fille|femme) n.a pas payé 24 heures avant la soirée, la table est annulée et tu es remboursée\./, DEL + ' Si la table n\'est pas confirmée à ce moment-là, elle est annulée et tu es remboursée.');
    t = t.replace(/Si la table n.est pas confirmée 24 heures avant la soirée, elle est annulée et tu es remboursée de la totalité des sommes versées\./, DEL + ' Si la table n\'est pas confirmée 28 heures avant la soirée, elle est annulée et tu es remboursée de la totalité des sommes versées.');
    t = t.replace(/(n.est pas confirmée) 24 heures avant la soirée/g, '$1 28 heures avant la soirée');
    t = t.replace(/\bAlcool \?/g, 'Boissons ?').replace(/\bAlcool : /g, 'Boissons : ');
    return t.replace(/\bfilles\b/g, 'femmes').replace(/\bFilles\b/g, 'Femmes')
            .replace(/\bfille\b/g, 'femme').replace(/\bFille\b/g, 'Femme');
  }
  function walk() {
    try {
      var app = document.getElementById('app'); if (!app) return;
      var w = document.createTreeWalker(app, NodeFilter.SHOW_TEXT, null), n, list = [];
      while ((n = w.nextNode())) list.push(n);
      list.forEach(function (t) {
        var v = t.nodeValue, f = fix(v);
        if (f !== v) t.nodeValue = f;
      });
      /* ancien paragraphe "jusqu'a quatre femmes" : on le retire */
      var ps = app.querySelectorAll('p');
      for (var j = 0; j < ps.length; j++) {
        if (/^\s*Une table peut accueillir/.test(ps[j].textContent || '')) ps[j].parentNode.removeChild(ps[j]);
      }
      /* pied de page : plus aucune mention de societe, de lieu ni d'email */
      var ft = app.querySelectorAll('.foot');
      for (var q = 0; q < ft.length; q++) ft[q].style.display = 'none';
      var els = app.querySelectorAll('[placeholder],[aria-label],[title]');
      for (var i = 0; i < els.length; i++) {
        ['placeholder', 'aria-label', 'title'].forEach(function (a) {
          var v = els[i].getAttribute(a);
          if (v) { var f = fix(v); if (f !== v) els[i].setAttribute(a, f); }
        });
      }
    } catch (x) {}
  }

  /* Une table = toujours deux femmes : "1 place prise, il en reste 1 sur 2" */
  try {
    var oldSeats = seatsLine;
    seatsLine = function (s) {
      var c = {}; for (var k in s) c[k] = s[k]; c.places = 2;
      return oldSeats(c);
    };
    var oldHour = viewHour;
    viewHour = function () {
      return oldHour().replace(/\d+ places maximum\./, '2 places : une table réunit deux femmes.');
    };
  } catch (x) {}

  /* Plusieurs tables le meme jour : on montre une table libre (celle ou une femme attend, sinon une vide) */
  var allS = null, lastOut = null;
  function tk(x) { return (state.taken && state.taken[x.id]) || 0; }
  function pickTables(list) {
    var by = {}, order = [];
    list.forEach(function (x) { if (!by[x.date]) { by[x.date] = []; order.push(x.date); } by[x.date].push(x); });
    return order.map(function (d) {
      var g = by[d], c = g.filter(function (x) { return tk(x) < 2; });
      var one = c.filter(function (x) { return tk(x) === 1; })[0];
      if (one) return one;
      if (c.length) return c[0];
      var f = {}; for (var k in g[0]) f[k] = g[0][k]; f.status = 'ferme'; return f;
    });
  }
  var oldRender = render;
  render = function () {
    try {
      if (state.soirees && state.soirees !== lastOut) allS = state.soirees;
      if (allS && state.soirees && state.screen === 'rest') { lastOut = pickTables(allS); state.soirees = lastOut; }
    } catch (x) {}
    oldRender.apply(this, arguments); walk();
  };
  walk();
})();
