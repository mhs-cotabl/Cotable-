/* Admin : supprimer ou bloquer une fille */
(function () {
  var oldGirls = viewGirls;
  viewGirls = function () {
    var h = oldGirls();
    (st.profs || []).forEach(function (p) {
      var id = String(p.id);
      if (!st.open[id]) return;
      var i = h.indexOf('data-act="girl" data-id="' + esc(id) + '"');
      if (i < 0) return;
      var marker = '<p style="margin:8px 0 0;font-weight:800">Réservations (';
      var j = h.indexOf(marker, i);
      if (j < 0) return;
      var box;
      if (st.ask === 'gdel' + id) box = '<div style="margin-top:8px;padding:10px;border-radius:12px;background:#3A0F25"><b>Supprimer ce compte pour toujours ? Son profil, ses réservations et son email seront effacés.</b><br>' + btn('girldel', 'Oui, supprimer', '#FF5C5C', 'data-id="' + esc(id) + '"') + btn('ask', 'Non', '#4A2A8A', 'data-k=""') + '</div>';
      else if (st.ask === 'gban' + id) box = '<div style="margin-top:8px;padding:10px;border-radius:12px;background:#3A0F25"><b>Bloquer ce compte ? Elle ne pourra plus se connecter, et cet email ne pourra pas se réinscrire.</b><br>' + btn('girlban', 'Oui, bloquer', '#FF5C5C', 'data-id="' + esc(id) + '" data-b="1"') + btn('ask', 'Non', '#4A2A8A', 'data-k=""') + '</div>';
      else box = '<div style="margin:8px 0 4px">' + btn('ask', 'Bloquer', '#FFC83D', 'data-k="gban' + esc(id) + '"') + btn('girlban', 'Débloquer', '#4A2A8A', 'data-id="' + esc(id) + '" data-b="0"') + btn('ask', 'Supprimer le compte', '#FF5C5C', 'data-k="gdel' + esc(id) + '"') + '</div>';
      h = h.slice(0, j) + box + h.slice(j);
    });
    return h;
  };

  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el) return;
    var a = el.getAttribute('data-act');
    if (a !== 'girldel' && a !== 'girlban') return;
    e.stopPropagation(); e.preventDefault();
    var id = el.getAttribute('data-id');
    st.ask = ''; st.toast = '';
    var call = a === 'girldel' ? rpc('admin_delete_girl', { p_id: id }) : rpc('admin_ban_girl', { p_id: id, p_ban: el.getAttribute('data-b') === '1' });
    call.then(reload).then(function () {
      st.toast = a === 'girldel' ? 'Compte supprimé. Cet email peut se réinscrire.' : (el.getAttribute('data-b') === '1' ? 'Compte bloqué.' : 'Compte débloqué.');
      keep();
    }).catch(function (x) { st.toast = 'Impossible : ' + x.message; keep(); });
  }, true);
  /* Rubrique : Tables confirmees */
  function confirmedTables() {
    var by = {};
    st.list.forEach(function (x) {
      if (!active(x) || !isPaid(x)) return;
      var so = soOf(x);
      if (!so || !tableOk(so)) return;
      var k = String(x.res.soiree_id);
      if (!by[k]) by[k] = { date: x.date, rid: x.restaurant_id, rows: [], n: 0 };
      by[k].rows.push(x);
      by[k].n += Number(x.res.nb_personnes) || 1;
    });
    return Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return String(a.date) < String(b.date) ? -1 : 1; });
  }

  function viewTables() {
    var T = confirmedTables();
    var h = head() + '<h2 style="font-size:26px;color:#FFC83D;margin:4px 0 10px">🎉 Tables confirmées (' + T.length + ')</h2>';
    if (!T.length) h += '<p class="muted">Aucune table confirmée pour le moment. Une table est confirmée dès que 2 places sont payées.</p>';
    T.forEach(function (t) {
      h += '<div style="margin:14px 0 4px"><b style="font-size:18px">' + esc(restOf(t.rid).name) + '</b><br><span class="muted">' + esc(fmtDate(t.date)) + ' · ' + t.n + ' places payées</span></div>';
      t.rows.forEach(function (x) { h += resCard(x, false); });
    });
    return h + '</div>';
  }

  var oldHome = viewHome;
  viewHome = function () {
    if (st.tab === 'tables') return viewTables();
    var h = oldHome();
    var n = confirmedTables().length;
    var tile = '<button data-act="tab" data-t="tables" style="min-height:150px;padding:14px;border-radius:24px;border:3px solid #4A2A8A;background:#2B1356;color:#fff;text-align:center;font-size:19px;font-weight:800"><span style="font-size:52px;display:block;line-height:1.1;margin-bottom:6px">🎉</span>Tables confirmées' + (n ? '<br><span style="font-weight:700;font-size:14px;color:#3DDC84">' + n + '</span>' : '') + '</button>';
    var j = h.lastIndexOf('</div>');
    return j < 0 ? h : h.slice(0, j) + tile + h.slice(j);
  };
})();

/* Rubrique Photos : photos de la page d'accueil, envoyees depuis l'admin */
(function () {
  var SLOTS = [
    { k: 'accueil_1', t: 'Photo 1 : ta soirée' },
    { k: 'accueil_2', t: 'Photo 2 : la table' },
    { k: 'accueil_3', t: 'Photo 3 : les filles' },
    { k: 'accueil_4', t: 'Photo 4' },
    { k: 'accueil_5', t: 'Photo 5' },
    { k: 'accueil_6', t: 'Photo 6' }
  ];
  function publicUrl(name) { return SB_URL + '/storage/v1/object/public/site-photos/' + name; }
  function loadPhotos() {
    if (st.photos !== undefined) return;
    st.photos = null;
    pub('site_photos?select=slot,url').then(function (rows) {
      var o = {}; rows.forEach(function (r) { o[r.slot] = r.url; });
      st.photos = o; keep();
    }).catch(function () { st.photos = {}; st.toast = 'Impossible de charger les photos.'; keep(); });
  }
  function viewPhotos() {
    loadPhotos();
    var h = head() + '<h2 style="font-size:26px;color:#FFC83D;margin:4px 0 6px">📷 Photos</h2><p class="muted" style="margin:0 0 12px">Ces photos s\'affichent sur la page d\'accueil. Choisis une photo dans ta galerie : elle remplace l\'ancienne tout de suite.</p>';
    if (st.photos === null || st.photos === undefined) return h + '<p class="muted">Chargement…</p></div>';
    SLOTS.forEach(function (s) {
      var u = st.photos[s.k];
      h += '<div class="card" style="cursor:default"><b>' + esc(s.t) + '</b>';
      h += u ? '<img src="' + esc(u) + '" alt="" style="display:block;width:100%;height:200px;object-fit:cover;border-radius:16px;margin:10px 0 0">'
             : '<div style="height:120px;border-radius:16px;margin:10px 0 0;background:#3A2370;display:flex;align-items:center;justify-content:center;color:#CBB8F0">Pas encore de photo</div>';
      h += '<label style="display:inline-flex;align-items:center;min-height:46px;padding:0 16px;border-radius:14px;background:#FF2E93;color:#fff;font-weight:800;font-size:15px;margin:10px 8px 0 0;cursor:pointer">' + (u ? 'Changer la photo' : 'Choisir une photo') + '<input type="file" accept="image/*" data-slot="' + esc(s.k) + '" style="display:none"></label>';
      if (u) h += btn('phrm', 'Retirer', '#3A0F25', 'data-k="' + esc(s.k) + '"');
      h += '</div>';
    });
    return h + '</div>';
  }
  var oldHome2 = viewHome;
  viewHome = function () {
    if (st.tab === 'photos') return viewPhotos();
    var h = oldHome2();
    var tile = '<button data-act="tab" data-t="photos" style="min-height:150px;padding:14px;border-radius:24px;border:3px solid #4A2A8A;background:#2B1356;color:#fff;text-align:center;font-size:19px;font-weight:800"><span style="font-size:52px;display:block;line-height:1.1;margin-bottom:6px">📷</span>Photos</button>';
    var j = h.lastIndexOf('</div>');
    return j < 0 ? h : h.slice(0, j) + tile + h.slice(j);
  };
  function compress(file) {
    return new Promise(function (ok, ko) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var m = 1000, w = img.naturalWidth, hh = img.naturalHeight, r = Math.min(1, m / Math.max(w, hh));
        var c = document.createElement('canvas'); c.width = Math.round(w * r); c.height = Math.round(hh * r);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(function (b) { b ? ok(b) : ko(new Error('image')); }, 'image/jpeg', 0.85);
      };
      img.onerror = function () { URL.revokeObjectURL(url); ko(new Error('Image illisible')); };
      img.src = url;
    });
  }
  document.addEventListener('change', function (e) {
    var inp = e.target;
    if (!inp || !inp.getAttribute || !inp.getAttribute('data-slot') || !inp.files || !inp.files[0]) return;
    var slot = inp.getAttribute('data-slot'), file = inp.files[0], name = slot + '-' + Date.now() + '.jpg';
    st.toast = 'Envoi de la photo…'; keep();
    compress(file).then(function (blob) {
      return refreshTok().then(function () {
        return api('/storage/v1/object/site-photos/' + name, { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: blob });
      });
    }).then(function (r) {
      if (!r.ok) throw new Error('envoi refusé (' + r.status + ')');
      return api('/rest/v1/site_photos?on_conflict=slot', { method: 'POST', headers: { 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ slot: slot, url: publicUrl(name), updated_at: new Date().toISOString() }) });
    }).then(function (r) {
      if (!r.ok) throw new Error('enregistrement refusé (' + r.status + ')');
      if (!st.photos) st.photos = {};
      st.photos[slot] = publicUrl(name); st.toast = 'Photo enregistrée. Elle est déjà sur le site.'; keep();
    }).catch(function (x) { st.toast = 'Impossible : ' + x.message; keep(); });
  }, true);
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-act="phrm"]') : null;
    if (!el) return;
    e.stopPropagation(); e.preventDefault();
    var slot = el.getAttribute('data-k');
    refreshTok().then(function () { return api('/rest/v1/site_photos?slot=eq.' + encodeURIComponent(slot), { method: 'DELETE' }); }).then(function (r) {
      if (!r.ok) throw new Error('erreur ' + r.status);
      if (st.photos) delete st.photos[slot];
      st.toast = 'Photo retirée.'; keep();
    }).catch(function (x) { st.toast = 'Impossible : ' + x.message; keep(); });
  }, true);
})();
/* Ville de chaque restaurant : une case "Ville" dans la fiche */
(function () {
  var oldView = viewResto;
  viewResto = function () {
    var h = oldView();
    if (!st.fm) return h;
    var i = h.indexOf('id="f_address"');
    if (i < 0) return h;
    var j = h.indexOf('<label', i);
    if (j < 0) return h;
    return h.slice(0, j) + fld('f_city', 'Ville (ex. Marrakech)', st.fm.city, 'Marrakech') + h.slice(j);
  };
  var oldRpc = rpc;
  rpc = function (name, body) {
    if (name === 'admin_save_restaurant' && body && body.p) body.p.city = val('f_city');
    return oldRpc.apply(this, arguments);
  };
  var oldSave = saveResto;
  saveResto = function () {
    var c = val('f_city');
    oldSave();
    if (st.fm) st.fm.city = c;
  };
  var oldEdit = editResto;
  editResto = function (id) {
    oldEdit(id);
    var r = st.allRests.filter(function (x) { return String(x.id) === id; })[0] || {};
    if (st.fm) st.fm.city = r.city || 'Marrakech';
  };
})();
