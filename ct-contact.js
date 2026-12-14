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

/* Formulaire de profil : caracteres speciaux refuses (protection) */
(function () {
  var NAME = /[^\p{L}\p{M}' \-.]/gu;          /* prenom, ville, metier : lettres, espace, apostrophe, tiret, point */
  var BIO = /[<>{}\[\]`\\$;|^~=]/g;   /* bio : signes dangereux retires */
  var SEXY = /[\u{1F346}\u{1F351}\u{1F34C}\u{1F352}\u{1F4A6}\u{1F51E}\u{1F445}\u{1F608}\u{1F47F}\u{1F48B}\u{1F975}\u{1F924}\u{1F36D}\u{1F32D}\u{1F595}\u{1F459}\u{1F4A5}]/gu;   /* bio : emojis a caractere sexuel retires */
  function clean(id, v) {
    if (id === 'wa') return v.replace(/\D/g, '').slice(0, 10);
    if (id === 'ag') return v.replace(/\D/g, '').slice(0, 2);
    if (id === 'pn' || id === 'vi' || id === 'me') return v.replace(NAME, '').slice(0, 60);
    if (id === 'bio') return v.replace(BIO, '').replace(SEXY, '');
    return v;
  }
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t && /^(pn|vi|me|wa|ag|bio)$/.test(t.id || '')) {
      var v = clean(t.id, String(t.value));
      if (v !== t.value) t.value = v;
    }
  }, true);
  var BAD = ["pute","putain","salope","connard","connasse","encule","enculer","baiser","baise","bite","chatte","couille","nique","niquer","sexe","sexy","sex","escort","escorte","nude","nudes","porn","porno","fuck","fucking","bitch","slut","whore","pussy","dick","cock","horny","tits","boobs","asshole","bastard","zebi","zebbi","zeb","9a7ba","qahba","kahba","gahba","zamel","zaml","nik","nayek","tezmer","khanzir"];
  function norm(t) { return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[@4]/g, 'a').replace(/[3]/g, 'e').replace(/[1!|]/g, 'i').replace(/[0]/g, 'o').replace(/[$5]/g, 's'); }
  function hasBad(t) {
    var w = norm(t).split(/[^a-z0-9]+/);
    for (var i = 0; i < w.length; i++) { if (w[i] && BAD.indexOf(w[i]) > -1) return true; }
    return false;
  }
  var oldSave = saveProfile;
  saveProfile = function () {
    try {
      captureForm();
      var f = state.form || {};
      ['pn', 'vi', 'me', 'bio', 'ag', 'wa'].forEach(function (id) { if (typeof f[id] === 'string') f[id] = clean(id, f[id]); });
      if (hasBad([f.pn, f.me, f.vi, f.bio].join(' '))) {
        state.msg = 'Ton profil contient un mot interdit. Cotable est un espace respectueux : retire ce mot pour continuer.';
        render(); return;
      }
      var w = String(f.wa || '').trim();
      if (w && !/^0\d{9}$/.test(w)) {
        state.msg = 'Entre un numéro WhatsApp valide : 10 chiffres, sans espace ni caractère spécial, qui commence par 0 (exemple : 0612345678).';
        render(); return;
      }
    } catch (x) {}
    return oldSave.apply(this, arguments);
  };
})();

/* Page "choisir la formule" : le cadre rouge "Conditions d'annulation et de paiement" est retire (il reste sur la page de paiement) */
(function () {
  var oldMenu = viewMenu;
  viewMenu = function () {
    var keep = conditionsRed;
    conditionsRed = function () { return ''; };
    try { return oldMenu.apply(this, arguments); }
    finally { conditionsRed = keep; }
  };
})();
