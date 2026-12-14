/* Cotable : l'appli est reservee aux FEMMES. Partout ou le texte dit "fille(s)", on affiche "femme(s)". */
(function () {
  function fix(t) {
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

  var oldRender = render;
  render = function () { oldRender.apply(this, arguments); walk(); };
  walk();
})();
