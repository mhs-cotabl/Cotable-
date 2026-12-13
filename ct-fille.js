/* Cotable : parcours "Je suis avec des copines, je reserve ma table" (2 a 4 personnes, sans match).
   La fille inscrite reserve et paie pour toute la table. Elle indique le nom et l'age de chaque copine
   et atteste sur l'honneur que ce sont des femmes de 18 ans ou plus. */
(function () {
  var NOTHING = '';
  state.group = false; state.gdecl = false;

  /* 1) Accueil : deux boutons */
  var oldHome = viewHome;
  viewHome = function () {
    var h = oldHome.apply(this, arguments);
    if (typeof h !== 'string') return h;
    var re = /<button data-act="restos"[\s\S]*?<\/button>/;
    var m = re.exec(h);
    if (!m) return h;
    var solo = m[0].replace(/<span>[^<]*<\/span>/, '<span>Je suis seule, je partage ma table</span>');
    var grp = m[0].replace('data-act="restos"', 'data-act="ct-grp"')
      .replace(/<span>[^<]*<\/span>/, '<span>Je suis avec des copines, je réserve ma table</span>')
      .replace('margin:16px 0 8px', 'margin:0 0 8px')
      .replace('background:#FFC83D;color:#1B0B3A', 'background:#FF2E93;color:#FFFFFF');
    return h.replace(re, solo + grp);
  };

  /* sur window (capture) : passe avant tous les autres gestionnaires */
  window.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el) return;
    var act = el.getAttribute('data-act');

    if (act === 'restos') { state.group = false; return; }
    if (act === 'ct-grp') { state.group = true; state.gdecl = false; el.setAttribute('data-act', 'restos'); return; }

    if (!state.group) return;

    /* 2) Page "Important" validee : directement au choix des menus, sans match */
    if (act === 'gomenu') {
      var s = state.soiree;
      var ok = state.session && s && !(isActive(s) && !state.ag.t) && !(!isActive(s) && !state.slot) && state.ag.c && state.ag.r;
      if (!ok) return; /* l'ancien code affiche le message */
      e.stopImmediatePropagation(); e.preventDefault();
      state.msg = ''; state.nb = Math.min(2, Math.max(2, 2)); state.guests = []; state.gdecl = false;
      state.pm = ['', '']; state.screen = 'menu'; render();
      return;
    }
    if (act === 'ct-gnb') {
      e.stopImmediatePropagation(); e.preventDefault();
      captureGuests();
      var top = Math.min(4, maxNb());
      state.nb = Math.max(2, Math.min(top, state.nb + (+el.getAttribute('data-d'))));
      while (state.pm.length < state.nb) state.pm.push('');
      state.pm.length = state.nb; state.guests.length = Math.max(0, state.nb - 1);
      state.msg = ''; render();
      return;
    }
    if (act === 'ct-gdecl') {
      e.stopImmediatePropagation(); e.preventDefault();
      captureGuests(); state.gdecl = !state.gdecl; state.msg = ''; render();
      return;
    }
    if (act === 'book') {
      captureGuests();
      var bad = '';
      if (state.nb < 2) bad = 'Une réservation de groupe, c\'est au minimum 2 personnes.';
      for (var k = 0; k < state.nb && !bad; k++) if (!state.pm[k]) bad = 'Choisis un menu pour chaque personne.';
      for (var g = 1; g < state.nb && !bad; g++) {
        var x = state.guests[g - 1] || {};
        if (!String(x.pn || '').trim()) bad = 'Écris le nom de la personne ' + (g + 1) + '.';
        else if (!(parseInt(x.ag, 10) >= 18)) bad = 'Écris l\'âge de la personne ' + (g + 1) + ' (18 ans minimum).';
      }
      if (!bad && !state.gdecl) bad = 'Coche la case : tu attestes que les personnes avec toi sont des filles de 18 ans ou plus.';
      if (bad) { e.stopImmediatePropagation(); e.preventDefault(); state.msg = bad; render(); }
      return;
    }
  }, true);

  /* le nom de la copine suffit : le reste est rempli automatiquement */
  var oldCapture = captureGuests;
  captureGuests = function () {
    oldCapture.apply(this, arguments);
    if (!state.group) return;
    (state.guests || []).forEach(function (g) { if (g) { if (!String(g.nm || '').trim()) g.nm = '-'; if (!String(g.wa || '').trim()) g.wa = '-'; } });
  };

  /* 3) Page des menus (groupe) */
  var oldMenu = viewMenu;
  viewMenu = function () {
    if (!state.group) return oldMenu.apply(this, arguments);
    var r = state.rest, s = state.soiree, active = isActive(s), fee = Number(r.service_fee || 0);
    var top = Math.min(4, maxNb());
    var h = headTable('menu-back');
    h += '<p class="muted" style="margin:0 0 16px">Arrivée à ' + esc(hr(active ? s.arrival_time : state.slot)) + '</p>';
    if (top < 2) {
      return h + '<div class="err">Il n\'y a plus assez de places à cette table pour un groupe. Choisis une autre date.</div></div>';
    }
    h += '<h3 style="font-size:22px;margin:0 0 10px">Combien de personnes ?</h3>';
    h += '<div style="display:flex;align-items:center;gap:16px;margin:0 0 6px"><button data-act="ct-gnb" data-d="-1" aria-label="Moins" style="width:52px;height:52px;border-radius:16px;border:2px solid #4A2A8A;background:#2B1356;color:#FFC83D;font-size:26px;font-weight:800">−</button><b style="font-size:30px;min-width:40px;text-align:center">' + state.nb + '</b><button data-act="ct-gnb" data-d="1" aria-label="Plus" style="width:52px;height:52px;border-radius:16px;border:2px solid #4A2A8A;background:#2B1356;color:#FFC83D;font-size:26px;font-weight:800">+</button></div>';
    h += '<p class="muted" style="margin:0 0 18px">Tu réserves et tu paies pour toute la table. De 2 à ' + top + ' personnes.</p>';
    h += '<h3 style="font-size:22px;margin:0 0 10px">Les menus</h3>';
    if (state.error) h += '<div class="err">' + esc(state.error) + '</div>';
    else if (!state.menus) h += '<p class="muted">Chargement…</p>';
    else {
      state.menus.forEach(function (m) {
        h += '<div class="card" style="cursor:default"><span class="pill">Menu ' + esc(m.letter) + '</span> <span style="font-weight:800;font-size:18px">' + esc(m.name) + '</span><span class="muted" style="display:block;margin:8px 0">' + esc(m.description || '') + '</span><span style="font-weight:800;color:#FFC83D">' + esc(m.price_mad) + ' MAD</span> <span class="muted">· hors boisson</span></div>';
      });
      for (var i = 0; i < state.nb; i++) {
        h += '<div class="card" style="cursor:default"><b style="font-size:18px">' + (i === 0 ? 'Toi' : 'Personne ' + (i + 1)) + '</b><p class="muted" style="margin:6px 0 8px">Choisis ' + (i === 0 ? 'ton' : 'son') + ' menu</p><div>';
        state.menus.forEach(function (m) { var on = state.pm[i] === m.letter; h += '<button data-act="pickp" data-p="' + i + '" data-l="' + esc(m.letter) + '" aria-pressed="' + (on ? 'true' : 'false') + '" style="' + chipStyle(on) + '">Menu ' + esc(m.letter) + '</button>'; });
        h += '</div>';
        if (i > 0) {
          var g = state.guests[i - 1] || {};
          h += '<input id="g' + i + '_pn" value="' + esc(g.pn || '') + '" placeholder="Nom de la fille" style="' + GI + ';margin-top:12px">' +
            '<input id="g' + i + '_ag" value="' + esc(g.ag || '') + '" type="number" inputmode="numeric" placeholder="Âge" style="' + GI + '">' +
            '<input id="g' + i + '_nm" type="hidden" value="-"><input id="g' + i + '_wa" type="hidden" value="-">';
        }
        h += '</div>';
      }
    }
    h += '<div class="card" style="cursor:pointer;border-color:' + (state.gdecl ? '#3DDC84' : '#FFC83D') + '"><button data-act="ct-gdecl" aria-pressed="' + (state.gdecl ? 'true' : 'false') + '" style="width:100%;display:flex;gap:12px;align-items:flex-start;text-align:left;border:0;background:transparent;color:#FFFFFF;font-size:15px;line-height:1.4;padding:0"><span style="flex:none;width:26px;height:26px;border-radius:8px;border:2px solid ' + (state.gdecl ? '#3DDC84' : '#FFC83D') + ';background:' + (state.gdecl ? '#3DDC84' : 'transparent') + ';color:#0B2A1A;font-weight:800;text-align:center;line-height:22px">' + (state.gdecl ? '✓' : '') + '</span><span>J\'atteste sur l\'honneur que les personnes que je réserve avec moi sont des filles de 18 ans ou plus.</span></button></div>';
    h += '<p class="muted" style="margin:0 0 16px">Frais de service : ' + esc(fee) + ' MAD par personne.</p>';
    h += '<div style="margin:0 0 16px;padding:14px 16px;border-radius:16px;background:#3A0F25;border:2px solid #FF5C5C"><b style="color:#FF8A8A">Conditions d\'annulation et de paiement</b><ul style="margin:8px 0 0;padding-left:20px;color:#FFFFFF;font-size:15px"><li><b>Non remboursable une fois la table confirmée</b> (dès que ton paiement est accepté).</li><li>Tu paies pour toute la table, en une seule fois.</li><li>Tolérance de retard : 30 minutes.</li><li>Le paiement se fait en ligne par carte bancaire, sur la page sécurisée de la banque (CMI).</li></ul></div>';
    if (state.msg) h += '<div class="err" style="margin-bottom:12px">' + esc(state.msg) + '</div>';
    h += '<div style="position:sticky;bottom:0;margin:0 -24px -32px;padding:12px 24px 20px;background:#1B0B3A;border-top:1px solid #3A2370"><p style="margin:0 0 8px;font-weight:800;font-size:18px">Total : <span style="color:#FFC83D">' + totalNow() + ' MAD</span> <span class="muted" style="font-weight:400;font-size:13px">(menus + frais de service)</span></p>' + bigBtn('book', state.busy ? 'Enregistrement…' : 'Réserver', !state.busy) + '</div>';
    return h + '</div>';
  };

  /* Page de confirmation : pas de regle de match pour un groupe */
  var oldDone = viewDone;
  viewDone = function () {
    var h = oldDone.apply(this, arguments);
    if (!state.group || typeof h !== 'string') return h;
    var re = /<div style="margin:0 0 16px;padding:14px 16px;border-radius:16px;background:#3A0F25;border:2px solid #FF5C5C"><b style="color:#FF8A8A">Conditions d\'?annulation[\s\S]*?<\/ul><\/div>/;
    return h.replace(re, '<div style="margin:0 0 16px;padding:14px 16px;border-radius:16px;background:#3A0F25;border:2px solid #FF5C5C"><b style="color:#FF8A8A">Conditions d\'annulation et de paiement</b><ul style="margin:8px 0 0;padding-left:20px;color:#FFFFFF;font-size:15px"><li><b>Non remboursable une fois la table confirmée</b> (dès que ton paiement est accepté).</li><li>Tolérance de retard : 30 minutes.</li><li>Le paiement se fait en ligne par carte bancaire, sur la page sécurisée de la banque (CMI).</li></ul></div>');
  };

  /* 4) Page "Important" : texte adapte au groupe */
  var oldHour = viewHour;
  viewHour = function () {
    var h = oldHour.apply(this, arguments);
    if (!state.group || typeof h !== 'string') return h;
    var re1 = /<p style="margin:8px 0 0;font-size:15px;line-height:1\.45">Après avoir choisi[\s\S]*?<\/p>/;
    var re2 = /<p style="margin:8px 0 0;font-size:15px;line-height:1\.45">Une table peut accueillir[\s\S]*?<\/p>/;
    h = h.replace(re1, '<p style="margin:8px 0 0;font-size:15px;line-height:1.45">Après avoir choisi le restaurant, la date et l\'heure, tu réserves une table pour toi et tes copines (de 2 à 4 personnes). Tu choisis les menus, tu indiques le nom et l\'âge de chacune, et tu paies pour toute la table. <b>Une fois la table confirmée, elle n\'est plus remboursable.</b></p>');
    h = h.replace(re2, '');
    return h;
  };
})();
