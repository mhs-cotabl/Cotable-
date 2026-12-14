/* Cotable : ordre du formulaire d'inscription + case "nouvelles et invitations" obligatoire */
(function () {
  var NL_OLD = 'Je veux recevoir les nouvelles soirées (facultatif).';
  var NL_NEW = 'J\'accepte de recevoir les nouvelles des soirées et les invitations des autres filles, et que les autres filles puissent m\'envoyer des invitations.';
  var NL_START = '<label style="display:flex;gap:10px;align-items:flex-start;margin:4px 0 16px"><input id="nl"';
  var CGU_START = '<details style="margin:0 0 8px"><summary class="muted" style="cursor:pointer;padding:6px 4px">Lire les conditions générales';
  var P_START = '<div style="margin:6px 0 16px;padding:16px;border-radius:18px;background:#2B1356;border:2px solid #FF2E93">';
  var V_START = '<div style="margin:6px 0 16px;padding:16px;border-radius:18px;background:#2B1356;border:2px solid #FFC83D">';
  var BTN = '<button data-act="saveprofile"';

  var oldProfile = viewProfile;
  viewProfile = function () {
    var h = oldProfile().split(NL_OLD).join(NL_NEW)
      .split('Métier ou études (facultatif)').join('Métier ou études')
      .split('Tout est facultatif sauf prénom, âge, ville et WhatsApp.').join('Tout est facultatif sauf prénom, âge, ville, WhatsApp et métier ou études.');
    if (state.profile) return h;
    var n = h.indexOf(NL_START), c = h.indexOf(CGU_START), p = h.indexOf(P_START), v = h.indexOf(V_START), b = h.indexOf(BTN);
    if (n < 0 || c < 0 || b < 0) return h;
    var head = h.slice(0, n), nl = h.slice(n, c).replace(NL_OLD, NL_NEW);
    var rest = h.slice(c, b), tail = h.slice(b);
    var cgu = rest, mid = '';
    if (p > c && v > p && v < b) { cgu = h.slice(c, p); mid = h.slice(p, v) + h.slice(v, b); mid = h.slice(v, b) + h.slice(p, v); }
    else if (v > c && v < b) { cgu = h.slice(c, v); mid = h.slice(v, b); }
    else if (p > c && p < b) { cgu = h.slice(c, p); mid = h.slice(p, b); }
    return head + mid + cgu + nl + tail;
  };

  var oldSave = saveProfile;
  saveProfile = function () {
    if (!state.profile) {
      try { captureForm(); } catch (x) {}
      if (!state.form || !state.form.nl) { state.msg = 'Coche la case pour accepter de recevoir les nouvelles des soirées et les invitations.'; render(); return; }
    }
    return oldSave();
  };
})();
