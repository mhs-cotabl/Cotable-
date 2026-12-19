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
    return h.slice(0, j) + fld('f_city', 'Ville (ex. Marrakech)', st.fm.city || st.city || '', 'Marrakech') + h.slice(j);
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

/* Choix de la ville a l'entree de l'admin : on travaille ville par ville */
(function () {
  var KEY = 'ct_admin_cities';
  function extra() { try { var a = JSON.parse(localStorage.getItem(KEY) || 'null'); if (a && a.length) return a; } catch (e) {} return ['Casablanca']; }
  function saveExtra(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} }
  function cityOfRest(r) { return (r.city && String(r.city).trim()) || 'Marrakech'; }
  var raw = null;

  function applyCity() {
    if (!raw) return;
    var rs = raw.rests.filter(function (r) { return cityOfRest(r) === st.city; });
    var ids = {}; rs.forEach(function (r) { ids[String(r.id)] = 1; });
    st.allRests = rs;
    st.rests = rs.filter(function (r) { return r.active !== false; });
    st.soirees = raw.soirees.filter(function (x) { return ids[String(x.restaurant_id)]; });
    st.menus = raw.menus.filter(function (m) { return ids[String(m.restaurant_id)]; });
    st.list = raw.list.filter(function (x) { return ids[String(x.restaurant_id)]; });
    if (!st.rests.some(function (r) { return String(r.id) === st.rid; })) st.rid = st.rests.length ? String(st.rests[0].id) : '';
  }

  loadAll = function () {
    var from = new Date(Date.now() - 60 * 86400000).toISOString().slice(0, 10);
    return Promise.all([
      rpc('admin_restaurants'),
      pub('soirees?select=id,date,arrival_time,places,status,restaurant_id&date=gte.' + from + '&order=date'),
      pub('menus?select=restaurant_id,letter,name,price_mad&order=letter'),
      rpc('admin_list'), rpc('admin_profiles'), rpc('admin_reviews').catch(function () { return []; })
    ]).then(function (a) {
      raw = { rests: a[0] || [], soirees: a[1] || [], menus: a[2] || [], list: a[3] || [] };
      st.profs = a[4] || []; st.revs = a[5] || [];
      if (st.city) applyCity();
      else { st.allRests = []; st.rests = []; st.soirees = []; st.menus = []; st.list = []; st.rid = ''; }
      if (!st.month) st.month = todayIso().slice(0, 7);
      st.loaded = true; render();
    });
  };

  function allCities() {
    var seen = {}, out = [];
    ((raw && raw.rests) || []).forEach(function (r) { var c = cityOfRest(r); if (!seen[c]) { seen[c] = 1; out.push(c); } });
    extra().forEach(function (c) { if (c && !seen[c]) { seen[c] = 1; out.push(c); } });
    return out.sort();
  }
  function countIn(c) { return ((raw && raw.rests) || []).filter(function (r) { return cityOfRest(r) === c; }).length; }

  function drawChooser() {
    var h = '<div class="top" style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:14px">Admin Cotable</b><a href="#" data-act="logout" style="color:#CBB8F0">Déconnexion</a></div><div class="pad">';
    h += '<h2 style="font-size:28px;color:#FFC83D;margin:8px 0 6px">Choisis la ville</h2><p class="muted" style="margin:0 0 14px">Tu travailles ensuite uniquement sur cette ville : ses restaurants, son calendrier, ses réservations.</p>';
    allCities().forEach(function (c) {
      var n = countIn(c);
      h += '<button class="card" data-act="admcity" data-c="' + esc(c) + '"><span style="font-weight:800;font-size:22px">' + esc(c) + '</span><br><span class="muted">' + n + ' restaurant' + (n > 1 ? 's' : '') + '</span></button>';
    });
    h += '<p style="margin:18px 0 6px"><b>Ajouter une ville</b></p><input id="admnewcity" placeholder="ex. Rabat" style="' + INPUT + '">' + btn('admaddcity', 'Ajouter cette ville', '#FF2E93');
    h += '</div>';
    document.getElementById('app').innerHTML = h;
    window.scrollTo(0, 0);
  }

  var oldRender = render;
    render = function () {
    if (st.s && st.ok && st.loaded && !st.city) { drawChooser(); return; }
    if (st.city && st.ok && st.loaded && !st.rests.length && st.tab !== 'resto' && st.tab !== 'girls') st.tab = 'resto';
    oldRender();
    setTimeout(function () { var f = document.getElementById('f_city'); if (f && !f.value && st.city) f.value = st.city; }, 0);
  };

  var oldHead = head;
  head = function () {
    var h = oldHead();
    var k = h.indexOf('<a href="#" data-act="logout"');
    if (k < 0 || !st.city) return h;
    return h.slice(0, k) + '<a href="#" data-act="admchange" style="color:#FFC83D;margin-right:14px">📍 ' + esc(st.city) + ' · changer</a>' + h.slice(k);
  };

  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el) return;
    var a = el.getAttribute('data-act');
    if (a !== 'admcity' && a !== 'admchange' && a !== 'admaddcity') return;
    e.stopPropagation(); e.preventDefault();
    if (a === 'admcity') { st.city = el.getAttribute('data-c'); st.tab = 'home'; st.toast = ''; st.fm = null; applyCity(); render(); }
    else if (a === 'admchange') { st.city = ''; st.toast = ''; st.fm = null; render(); }
    else {
      var v = ((document.getElementById('admnewcity') || {}).value || '').trim();
      if (v) { var x = extra(); if (x.indexOf(v) < 0) { x.push(v); saveExtra(x); } }
      render();
    }
  }, true);
})();

/* Rubrique Inscriptions : verification des pieces d'identite et selfies */
(function () {
  function sign(path) {
    return api('/storage/v1/object/sign/verif/' + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ expiresIn: 900 }) })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { return j && j.signedURL ? SB_URL + '/storage/v1' + j.signedURL : ''; })
      .catch(function () { return ''; });
  }
  function loadVerifs(force) {
    if (st.verifs !== undefined && !force) return;
    st.verifs = null;
    rpc('admin_verifs').then(function (rows) {
      rows = rows || [];
      return Promise.all(rows.map(function (r) {
        return Promise.all([r.id_doc_path ? sign(r.id_doc_path) : '', r.selfie_path ? sign(r.selfie_path) : '']).then(function (u) { r.idUrl = u[0]; r.selfUrl = u[1]; return r; });
      }));
    }).then(function (rows) { st.verifs = rows; keep(); })
      .catch(function () { st.verifs = []; st.toast = 'Impossible de charger les inscriptions (le SQL a-t-il été lancé ?).'; keep(); });
  }
  function img(url, label) {
    return '<div style="flex:1;min-width:0;text-align:center"><div class="muted" style="font-size:12px;margin-bottom:4px">' + label + '</div>' +
      (url ? '<a href="' + esc(url) + '" target="_blank"><img src="' + esc(url) + '" style="width:100%;max-height:260px;object-fit:contain;border-radius:12px;background:#1B0B3A"></a>' : '<div class="muted" style="padding:30px 0">—</div>') + '</div>';
  }
  function socialUrl(v) {
    v = String(v || '').trim(); if (!v) return '';
    if (/^https?:\/\//i.test(v)) return v;
    if (/^(www\.)?(instagram|facebook|fb)\.[a-z.]+\//i.test(v) || /^(m\.)?facebook\.com/i.test(v)) return 'https://' + v;
    return 'https://instagram.com/' + v.replace(/^@/, '').replace(/[^A-Za-z0-9._]/g, '');
  }
  function social(v) {
    var u = socialUrl(v);
    return '<p style="margin:0 0 10px"><b>Instagram / Facebook :</b> ' + (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener" style="color:#FFC83D;font-weight:800;word-break:break-all">' + esc(v) + ' ↗</a>' : '<span class="muted">non renseigné</span>') + '</p>';
  }
  function viewVerifs() {
    loadVerifs();
    var h = '<div class="pad">' + head() + '<h2 style="margin:14px 0 4px">🪪 Inscriptions à valider</h2>' +
      '<p class="muted" style="margin:0 0 8px">Compare le selfie (avec la pose demandée), l\'Instagram ou Facebook et les photos de profil. Après ta décision, le selfie est supprimé.</p>';
    if (st.toast) h += '<p style="color:#FFC83D;font-weight:700">' + esc(st.toast) + '</p>';
    if (st.verifs === null || st.verifs === undefined) return h + '<p class="muted">Chargement…</p></div>';
    if (!st.verifs.length) return h + '<p class="muted" style="margin-top:20px">Aucune inscription en attente. 🎉</p>' + btn('tab', 'Retour', '#4A2A8A', 'data-t="home"') + '</div>';
    st.verifs.forEach(function (r) {
      var id = String(r.id);
      h += '<div class="card" style="cursor:default;margin-top:12px"><b style="font-size:18px">' + esc(r.prenom || '') + (r.age ? ', ' + esc(r.age) + ' ans' : '') + '</b>' +
        '<p class="muted" style="margin:2px 0 8px">' + esc(r.ville || '') + ' · ' + esc(r.email || '') + (r.submitted ? ' · ' + ago(r.submitted) : '') + '</p>' +
        social(r.social) +
        (r.selfie_pose ? '<p style="margin:0 0 10px"><b>Pose demandée :</b> ' + esc(r.selfie_pose) + '</p>' : '') +
        '<div style="display:flex;gap:8px">' + (r.idUrl ? img(r.idUrl, 'Pièce d\'identité') : '') + img(r.selfUrl, 'Selfie') + img(r.photo_url, 'Photo 1') + '</div>' +
        '<div style="display:flex;gap:8px;margin-top:8px">' + img(r.photo2_url, 'Photo 2') + img(r.photo3_url, 'Photo 3') + '</div>';
      if (st.ask === 'vno' + id) {
        h += '<div style="margin-top:10px;padding:10px;border-radius:12px;background:#3A0F25"><b>Refuser : explique pourquoi (la fille le verra)</b>' +
          '<input id="vnote" placeholder="Ex : photo floue, refais le selfie" style="width:100%;margin-top:8px;padding:12px;border-radius:12px;border:0;font-size:16px;box-sizing:border-box">' +
          btn('verifno', 'Confirmer le refus', '#C0245E', 'data-id="' + esc(id) + '"') + btn('ask', 'Annuler', '#4A2A8A', 'data-k=""') + '</div>';
      } else {
        h += btn('verifok', '✅ Valider', '#1E9E5A', 'data-id="' + esc(id) + '"') + btn('ask', '❌ Refuser', '#3A0F25', 'data-k="vno' + esc(id) + '"');
      }
      h += '</div>';
    });
    return h + btn('tab', 'Retour', '#4A2A8A', 'data-t="home"') + '</div>';
  }

  var oldHome = viewHome;
  viewHome = function () {
    if (st.tab === 'verifs') return viewVerifs();
    if (st.verifs === undefined && st.ok && st.loaded) loadVerifs();
    var h = oldHome();
    var n = st.verifs && st.verifs.length ? st.verifs.length : 0;
    var tile = '<button data-act="tab" data-t="verifs" style="min-height:150px;padding:14px;border-radius:24px;border:3px solid ' + (n ? '#FFC83D' : '#4A2A8A') + ';background:#2B1356;color:#fff;text-align:center;font-size:19px;font-weight:800"><span style="font-size:52px;display:block;line-height:1.1;margin-bottom:6px">🪪</span>Inscriptions' + (n ? '<br><span style="font-weight:700;font-size:14px;color:#FFC83D">' + n + ' à valider</span>' : '') + '</button>';
    var j = h.lastIndexOf('</div>');
    return j < 0 ? h : h.slice(0, j) + tile + h.slice(j);
  };

  function del(path) { return path ? api('/storage/v1/object/verif/' + path, { method: 'DELETE' }).catch(function () {}) : Promise.resolve(); }

  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el) return;
    var a = el.getAttribute('data-act');
    if (a !== 'verifok' && a !== 'verifno') return;
    e.stopPropagation(); e.preventDefault();
    var id = el.getAttribute('data-id');
    var row = (st.verifs || []).filter(function (r) { return String(r.id) === id; })[0];
    if (!row) return;
    var note = a === 'verifno' ? ((document.getElementById('vnote') || {}).value || '').trim() : '';
    if (a === 'verifno' && !note) { st.toast = 'Écris une raison pour le refus.'; keep(); return; }
    st.toast = 'Enregistrement…'; keep();
    refreshTok().then(function () {
      return rpc('admin_set_verif', { p_id: id, p_status: a === 'verifok' ? 'approved' : 'rejected', p_note: note || null });
    }).then(function () {
      return Promise.all([del(row.id_doc_path), del(row.selfie_path)]);
    }).then(function () {
      st.ask = ''; st.toast = a === 'verifok' ? 'Inscription validée.' : 'Inscription refusée.';
      loadVerifs(true);
    }).catch(function (x) { st.toast = 'Impossible : ' + x.message; keep(); });
  }, true);
})();
