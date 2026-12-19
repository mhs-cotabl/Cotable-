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
    t = t.replace(/Pour vérifier ton compte, tu fournis une pièce d.identité et un selfie\. Ils servent uniquement à vérifier que tu es une femme majeure, ils ne sont jamais affichés aux autres participantes, et ils sont conservés de façon sécurisée\./, 'Pour vérifier ton compte, tu fournis un selfie (avec une pose demandée) et ton compte Instagram ou Facebook. Ils servent uniquement à vérifier que tu es une femme réelle correspondant à tes photos, ils ne sont jamais affichés aux autres participantes, et le selfie est supprimé dès la vérification faite.');
    t = t.replace(/\bAlcool \?/g, 'Boissons ?').replace(/\bAlcool : /g, 'Boissons : ');
    return t.replace(/\bfilles\b/g, 'femmes').replace(/\bFilles\b/g, 'Femmes')
            .replace(/\bfille\b/g, 'femme').replace(/\bFille\b/g, 'Femme');
  }
  /* Accueil : 1-2-3 au-dessus des photos, puis le bouton jaune, puis inscription / connexion tout en bas ; fleches bien visibles */
  function homeFix(app) {
    try {
      if (state.screen !== 'home') return;
      var btn = app.querySelector('[data-act="restos"]');
      if (!btn || btn.getAttribute('data-ct') === '1') return;
      btn.setAttribute('data-ct', '1');
      var box = btn.parentNode, kids = Array.prototype.slice.call(box.children), past = null, authDiv = null, photos = null;
      kids.forEach(function (k) {
        if (k.tagName !== 'DIV') return;
        if (/^\s*1\s*·\s*Choisis/.test(k.textContent || '')) past = k;
        else if (k.querySelector('[data-act="signup"]')) authDiv = k;
        else if (!photos && (k.querySelector('img') || k.querySelector('[data-act="gal"]'))) photos = k;
      });
      var first = box.firstChild;
      if (past) box.insertBefore(past, first);
      if (photos) box.insertBefore(photos, past ? past.nextSibling : first);
      box.insertBefore(btn, photos ? photos.nextSibling : (past ? past.nextSibling : first));
      if (authDiv) { box.insertBefore(authDiv, btn.nextSibling); authDiv.style.margin = '4px 0 16px'; }
      var spans = btn.querySelectorAll('span'), ar = spans[spans.length - 1];
      if (ar && /›/.test(ar.textContent)) {
        ar.style.cssText = 'display:flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:50%;background:#1B0B3A;color:#FFC83D;font-size:28px;line-height:1;padding-bottom:3px';
      }
      btn.style.boxShadow = '0 6px 0 #B8860B, 0 8px 18px rgba(0,0,0,.35)';
      btn.style.marginBottom = '14px';
      var ab = box.querySelectorAll('[data-act="signup"],[data-act="login"]');
      for (var i = 0; i < ab.length; i++) { if (!/›\s*$/.test(ab[i].textContent)) ab[i].textContent = ab[i].textContent + '\u00a0›'; ab[i].style.fontSize = '15px'; ab[i].style.padding = '0 6px'; }
    } catch (x) {}
  }
  function walk() {
    try {
      var app = document.getElementById('app'); if (!app) return;
      homeFix(app);
      var w = document.createTreeWalker(app, NodeFilter.SHOW_TEXT, null), n, list = [];
      while ((n = w.nextNode())) list.push(n);
      list.forEach(function (t) {
        var v = t.nodeValue, f = fix(v);
        if (f !== v) t.nodeValue = f;
      });
