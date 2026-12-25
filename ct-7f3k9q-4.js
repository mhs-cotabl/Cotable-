/* Rubrique Matchs (lecture seule) : les tables formees par les invitations acceptees */
(function () {
  function loadMatches(force) {
    if (st.matchs !== undefined && !force) return;
    st.matchs = null;
    rpc('admin_matches').then(function (rows) { st.matchs = rows || []; keep(); })
      .catch(function () { st.matchs = []; st.toast = 'Impossible de charger les matchs (le SQL a-t-il été lancé ?).'; keep(); });
  }
  var PAY = { en_attente: ['⏳ en attente de paiement', '#FFC83D'], confirme: ['✅ payé et confirmé', '#3DDC84'], annule: ['annulé', '#FF8A8A'] };
  function pay(g) {
    var p = g.pay;
    if (!p) return '<span style="color:#CBB8F0">aucune réservation</span>';
    var x = PAY[p] || ['💳 ' + esc(p), '#FFC83D'];
    return '<span style="color:' + x[1] + ';font-weight:700">' + x[0] + '</span>';
  }
  function viewMatchs() {
    loadMatches();
    var h = '<div class="pad">' + head() + '<h2 style="margin:14px 0 4px">💞 Matchs</h2><p class="muted" style="margin:0 0 8px">Lecture seule. Les paiements se valident dans « Réservations ».</p>';
    if (st.toast) h += '<p style="color:#FFC83D;font-weight:700">' + esc(st.toast) + '</p>';
    if (st.matchs === null || st.matchs === undefined) return h + '<p class="muted">Chargement…</p></div>';
    if (!st.matchs.length) h += '<p class="muted" style="margin-top:20px">Aucun match pour le moment.</p>';
    st.matchs.forEach(function (m) {
      h += '<div class="card" style="cursor:default;margin-top:12px"><b style="font-size:17px">' + esc(m.resto || '') + '</b> <span class="muted">· ' + esc(m.date || '') + '</span>' +
        '<p style="margin:8px 0 2px"><b>' + esc(m.a.prenom || '') + '</b> : ' + pay(m.a) + '</p>' +
        '<p style="margin:0"><b>' + esc(m.b.prenom || '') + '</b> : ' + pay(m.b) + '</p>' +
        '<p class="muted" style="margin:6px 0 0;font-size:12px">Match ' + (m.created_at ? ago(m.created_at) : '') + '</p></div>';
    });
    return h + btn('tab', 'Retour', '#4A2A8A', 'data-t="home"') + '<button data-act="matchsrefresh" style="margin:10px 0 0;width:100%;min-height:48px;border:2px solid #4A2A8A;border-radius:14px;background:transparent;color:#FFC83D;font-weight:700;font-size:15px">Actualiser</button></div>';
  }
  var oldHome = viewHome;
  viewHome = function () {
    if (st.tab === 'matchs') return viewMatchs();
    if (st.matchs === undefined && st.ok && st.loaded) loadMatches();
    var h = oldHome();
    if (st.tab && st.tab !== 'home') return h; /* la tuile Matchs seulement sur l'accueil */
    var n = st.matchs ? st.matchs.length : 0;
    var tile = '<button data-act="tab" data-t="matchs" style="min-height:150px;padding:14px;border-radius:24px;border:3px solid ' + (n ? '#FF2E93' : '#4A2A8A') + ';background:#2B1356;color:#fff;text-align:center;font-size:19px;font-weight:800"><span style="font-size:52px;display:block;line-height:1.1;margin-bottom:6px">💞</span>Matchs' + (n ? '<br><span style="font-weight:700;font-size:14px;color:#FF2E93">' + n + '</span>' : '') + '</button>';
    var j = h.lastIndexOf('</div>');
    return j < 0 ? h : h.slice(0, j) + tile + h.slice(j);
  };
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el) return;
    if (el.getAttribute('data-act') === 'matchsrefresh') { e.stopImmediatePropagation(); loadMatches(true); }
  }, true);
})();

/* Lien de l'email « Nouvelle inscription » : ouvre directement la rubrique Inscriptions */
(function () {
  var m = /[?&]tab=([a-z]+)/.exec(location.search);
  if (!m) return;
  var want = m[1], n = 0;
  try { history.replaceState(null, '', location.pathname); } catch (e) {}
  var t = setInterval(function () {
    n++;
    if (n > 1000) { clearInterval(t); return; }
    if (st.ok === false) { clearInterval(t); return; }
    if (st.ok && st.loaded) { clearInterval(t); st.tab = want; st.toast = ''; st.ask = ''; render(); }
  }, 300);
})();

/* Les boutons des restaurants en haut de page : seulement dans le calendrier (le seul endroit où il faut choisir) */
(function () {
  var oldHead = head;
  head = function () {
    var h = oldHead.apply(this, arguments);
    if (st.tab === 'cal') return h;
    return h.replace(/<div style="margin-bottom:10px">(<button data-act="rest"[\s\S]*?<\/button>)+<\/div>/, '');
  };
})();
/* Interrupteur : ouvrir ou fermer le « Relevé par restaurant » de la commerciale */
(function () {
  function loadFlag(force) {
    if (st.flagStmt !== undefined && !force) return;
    st.flagStmt = null;
    rpc('admin_get_flag', { p_key: 'agent_statement_open' }).then(function (v) { st.flagStmt = v === true; keep(); })
      .catch(function () { st.flagStmt = false; st.toast = 'Impossible de lire l\'interrupteur (le SQL a-t-il été lancé ?).'; keep(); });
  }
  var oldHome2 = viewHome;
  viewHome = function () {
    var h = oldHome2();
    if (st.tab && st.tab !== 'home') return h;
    if (st.flagStmt === undefined && st.ok && st.loaded) loadFlag();
    var open = st.flagStmt === true;
    var card = '<div class="card" style="cursor:default;margin-top:14px"><b>Relevé de la commerciale</b> <span class="pill" style="background:' + (open ? '#3DDC84' : '#8A8A99') + ';color:#1B0B3A">' + (st.flagStmt === null || st.flagStmt === undefined ? '…' : (open ? 'Ouvert' : 'Fermé')) + '</span>' +
      '<p class="muted" style="margin:6px 0 0">Quand c\'est fermé, sa rubrique « Relevé par restaurant » est grisée et vide.</p>' +
      (st.flagStmt === null || st.flagStmt === undefined ? '' : btn('flagstmt', open ? 'Fermer' : 'Ouvrir', open ? '#3A0F25' : '#3DDC84')) + '</div>';
    var j = h.lastIndexOf('</div>');
    return j < 0 ? h : h.slice(0, j) + card + h.slice(j);
  };
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el || el.getAttribute('data-act') !== 'flagstmt') return;
    e.stopImmediatePropagation();
    var want = !(st.flagStmt === true);
    rpc('admin_set_flag', { p_key: 'agent_statement_open', p_value: want })
      .then(function () { st.flagStmt = want; st.toast = want ? 'Relevé ouvert pour la commerciale.' : 'Relevé fermé pour la commerciale.'; keep(); })
      .catch(function (x) { st.toast = 'Impossible : ' + x.message; keep(); });
  }, true);
})();
/* Un restaurant avec une table confirmée à venir ne peut pas être retiré */
(function () {
  function hasTable(rid) {
    return (st.soirees || []).some(function (so) { return String(so.restaurant_id) === String(rid) && String(so.date) >= todayIso() && tableOk(so); });
  }
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el) return;
    var act = el.getAttribute('data-act'), rid = '';
    if (act === 'ask') { var k = el.getAttribute('data-k') || ''; if (k.indexOf('rm') !== 0) return; rid = k.slice(2); }
    else if (act === 'toggleresto' && el.getAttribute('data-o') === '0') rid = el.getAttribute('data-id') || '';
    else return;
    var r = (st.allRests || []).filter(function (x) { return String(x.id) === String(rid); })[0];
    if (!r || r.active === false) return;
    if (!hasTable(rid)) return;
    e.stopImmediatePropagation(); e.preventDefault();
    st.ask = '';
    st.toast = 'Impossible de retirer ' + (r.name || 'ce restaurant') + ' : une table est confirmée. Tu pourras le retirer quand il n\'y aura plus de table confirmée.';
    keep();
  }, true);
})();
/* Restaurants retirés : cachés partout dans l'admin, regroupés dans une rubrique « Retirés » */
(function () {
  var gone = {};
  function cut() {
    (st.allRests || []).forEach(function (r) { if (r.active === false) gone[String(r.id)] = r; else delete gone[String(r.id)]; });
    var has = false; for (var k in gone) { has = true; break; }
    if (!has) return;
    st.allRests = (st.allRests || []).filter(function (r) { return !gone[String(r.id)]; });
    st.rests = (st.rests || []).filter(function (r) { return !gone[String(r.id)]; });
    st.soirees = (st.soirees || []).filter(function (x) { return !gone[String(x.restaurant_id)]; });
    st.menus = (st.menus || []).filter(function (m) { return !gone[String(m.restaurant_id)]; });
    st.list = (st.list || []).filter(function (x) { return !gone[String(x.restaurant_id)]; });
    if (gone[String(st.rid)]) st.rid = st.rests.length ? String(st.rests[0].id) : '';
  }
  function list() { var a = []; for (var k in gone) a.push(gone[k]); return a; }
  var oldRender = render;
  render = function () { cut(); return oldRender(); };
  function viewRetires() {
    var h = head() + '<h2 style="font-size:26px;color:#FFC83D;margin:4px 0 8px">📦 Retirés</h2><p class="muted" style="margin:0 0 8px">Ces restaurants n\'apparaissent plus nulle part dans l\'admin ni sur le site. « Remettre » les ramène partout.</p>';
    var rs = list();
    if (!rs.length) return h + '<p class="muted" style="margin-top:16px">Aucun restaurant retiré.</p></div>';
    rs.forEach(function (r) {
      var id = String(r.id);
      h += '<div class="card" style="cursor:default;margin-top:12px;opacity:.85"><b style="font-size:18px">' + esc(r.name) + '</b> ' + pill('Retiré', '#8A8A99', '#fff') + '<p class="muted" style="margin:6px 0 0">' + esc(r.manager || 'gérant ?') + (r.phone ? ' · ' + esc(r.phone) : '') + '<br>' + esc(r.email || 'pas d\'email') + '</p>';
      if (st.ask === 'rm' + id) h += '<div style="margin-top:8px;padding:10px;border-radius:12px;background:#3A0F25"><b>Remettre ce restaurant ?</b><br>' + btn('toggleresto', 'Oui, remettre', '#3DDC84', 'data-id="' + esc(id) + '" data-o="1"') + btn('ask', 'Non', '#4A2A8A', 'data-k=""') + '</div>';
      else h += btn('ask', 'Remettre', '#3DDC84', 'data-k="rm' + esc(id) + '"');
      h += '</div>';
    });
    return h + '</div>';
  }
  var oldHome = viewHome;
  viewHome = function () {
    if (st.tab === 'retires') return viewRetires();
    var h = oldHome();
    if (st.tab && st.tab !== 'home') return h;
    var n = list().length;
    var tile = '<button data-act="tab" data-t="retires" style="width:100%;min-height:70px;margin-top:6px;padding:12px;border-radius:20px;border:3px solid #4A2A8A;background:#2B1356;color:#fff;text-align:center;font-size:17px;font-weight:800">📦 Retirés<span style="font-weight:700;font-size:14px;color:#FFC83D"> · ' + n + '</span></button>';
    var j = h.lastIndexOf('</div>');
    return j < 0 ? h : h.slice(0, j) + tile + h.slice(j);
  };
})();
/* Correctif : quand tous les restaurants sont retirés, on peut toujours aller à l'accueil et à « Retirés » */ (function () { var fake = false, oldR = render, oldH = viewHome; render = function () { var orig = st.rests, did = false; if (st.ok && st.loaded && st.city && !(st.rests || []).length && (st.tab === 'home' || st.tab === 'retires')) { st.rests = [{ id: '__aucun__', name: '', active: false }]; did = true; } fake = did; try { return oldR(); } finally { if (did) st.rests = orig; fake = false; } }; viewHome = function () { var h = oldH(); return fake ? h.replace('1 actif', 'aucun actif') : h; }; })();
/* Nouveaux restaurants (contrat signé) : ils attendent ton activation, avec leurs photos */
(function () {
  var pend = {}, ph = {}, asked = false;
  function scan() {
    (st.allRests || []).forEach(function (r) {
      if (r.active === false && r.removed !== true) pend[String(r.id)] = r;
      else if (r.active !== false) delete pend[String(r.id)];
    });
  }
  function loadPh() {
    if (asked || !Object.keys(pend).length) return;
    asked = true;
    pub('restaurant_photos?select=restaurant_id,url&order=id').then(function (a) {
      (a || []).forEach(function (x) { var k = String(x.restaurant_id); (ph[k] = ph[k] || []).push(x.url); });
      keep();
    }).catch(function () {});
  }
  var oldRender = render;
  render = function () { scan(); loadPh(); return oldRender(); };
  var oldHome = viewHome;
  viewHome = function () {
    var h = oldHome(), ids = Object.keys(pend);
    if (!ids.length) return h;
    if (st.tab === 'retires') {
      var parts = h.split('<div class="card"');
      ids.forEach(function (id) {
        var r = pend[id], key = '<b style="font-size:18px">' + esc(r.name) + '</b>';
        for (var i = 1; i < parts.length; i++) {
          if (parts[i].indexOf(key) < 0) continue;
          var c = parts[i].replace('Retiré', 'En attente').replace('Remettre ce restaurant ?', 'Activer ce restaurant ?').replace('Oui, remettre', 'Oui, activer').replace('>Remettre<', '>Activer<');
          var imgs = (ph[id] || []).map(function (u) { return '<img src="' + esc(u) + '" alt="" style="width:31%;margin:6px 2% 0 0;aspect-ratio:3/4;object-fit:cover;border-radius:10px">'; }).join('');
          var j = c.indexOf('</p>');
          parts[i] = j < 0 ? c : c.slice(0, j + 4) + (imgs ? '<div>' + imgs + '</div>' : '');
          if (j >= 0) parts[i] += c.slice(j + 4);
          break;
        }
      });
      return parts.join('<div class="card"').replace(/(📦 Retirés<span[^>]*> · )(\d+)/, function (m, a, n) { return a + Math.max(0, Number(n) - ids.length); });
    }
    if (st.tab && st.tab !== 'home') return h;
    var cards = '';
    ids.forEach(function (id) {
      cards += '<div class="card" style="cursor:default;margin-top:10px;border-color:#FFC83D"><b>🆕 ' + esc(pend[id].name) + '</b> : contrat signé, à vérifier et activer<br>' + btn('tab', 'Voir et activer', '#4A2A8A', 'data-t="retires"') + '</div>';
    });
    var k = h.lastIndexOf('</div>');
    h = k < 0 ? h : h.slice(0, k) + cards + h.slice(k);
    return h.replace(/(📦 Retirés<span[^>]*> · )(\d+)/, function (m, a, n) { return a + Math.max(0, Number(n) - ids.length); });
  };
})();
/* « Voir et activer » : n'affiche que le(s) nouveau(x) restaurant(s) en attente */
(function () {
  var only = false;
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('button,[data-act]') : null;
    if (!b) return;
    if (b.getAttribute('data-pend')) only = true;
    else if (b.getAttribute('data-act') === 'tab') only = false;
  }, true);
  var oldHome = viewHome;
  viewHome = function () {
    var h = oldHome();
    if (st.tab === 'retires' && only) {
      var parts = h.split('<div class="card"');
      var n = 0;
      for (var i = 1; i < parts.length; i++) if (parts[i].indexOf('En attente') >= 0) n++;
      if (!n) { only = false; return h; }
      var out = parts[0].replace('📦 Retirés', '🆕 Nouveau restaurant').replace(/Ces restaurants n'apparaissent[\s\S]*?partout\./, 'Contrat signé : vérifie la fiche et les photos, puis active.');
      for (var j = 1; j < parts.length; j++) {
        out += (parts[j].indexOf('En attente') >= 0 ? '<div class="card"' : '<div class="card" style="display:none"') + parts[j];
      }
      return out;
    }
    return h.replace(/<button[^>]*data-t="retires"[^>]*>(?=\s*Voir et activer)/g, function (m) { return m.slice(0, -1) + ' data-pend="1">'; });
  };
})();
/* Accueil compact : toutes les rubriques sur un seul écran, les plus importantes en haut */
(function () {
  var ORDER = ['rap', 'val', 'verifs', 'res', 'tables', 'matchs', 'cal', 'resto', 'comp', 'girls', 'canc', 'com', 'photos', 'mod', 'msg'];
  var oldHome = viewHome;
  viewHome = function () {
    var h = oldHome();
    if (st.tab && st.tab !== 'home') return h;
    var re = /<button data-act="tab" data-t="(\w+)"[^>]*min-height:150px[\s\S]*?<\/button>/g;
    var tl = [], m;
    while ((m = re.exec(h))) tl.push({ k: m[1], s: m[0] });
    if (!tl.length) return h;
    h = h.replace(re, '');
    tl.sort(function (a, b) {
      var i = ORDER.indexOf(a.k), j = ORDER.indexOf(b.k);
      return (i < 0 ? 99 : i) - (j < 0 ? 99 : j);
    });
    var tiles = tl.map(function (t) {
      return t.s.replace('min-height:150px;padding:14px;border-radius:24px;border:3px solid', 'min-height:92px;padding:6px 4px;border-radius:16px;border:2px solid')
        .replace('font-size:19px', 'font-size:13px')
        .replace('font-size:52px;display:block;line-height:1.1;margin-bottom:6px', 'font-size:28px;display:block;line-height:1.1;margin-bottom:2px')
        .replace('font-size:14px', 'font-size:12px');
    }).join('');
    var pend = (h.match(/<div class="card" style="cursor:default;margin-top:10px;border-color:#FFC83D">[\s\S]*?<\/button><\/div>/g) || []);
    pend.forEach(function (p) { h = h.replace(p, ''); });
    h = h.replace(/<h3 style="font-size:20px;margin:0 0 8px">Rubriques<\/h3>/, '');
    var g = h.replace(/<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:22px">\s*<\/div>/, function () {
      return pend.join('') + '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0 14px">' + tiles + '</div>';
    });
    return g === h ? oldHome() : g;
  };
})();
/* Accès de la commerciale : interrupteur pour tout son espace + journal de ses connexions */
(function () {
  function load() {
    if (st.accBusy) return;
    st.accBusy = true;
    rpc('admin_agent_access').then(function (j) { st.acc = j || { open: true, logins: [] }; st.accBusy = false; keep(); })
      .catch(function () { st.acc = null; st.accBusy = false; });
  }
  function when(ts) {
    try { return new Date(ts).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; }
  }
  var oldHome = viewHome;
  viewHome = function () {
    var h = oldHome();
    if (st.tab && st.tab !== 'home') return h;
    if (st.acc === undefined && st.ok && st.loaded) load();
    if (!st.acc) return h;
    var open = st.acc.open !== false, lg = (st.acc.logins || []).slice(0, 5);
    var c = '<div class="card" style="cursor:default;margin-top:10px"><b style="font-size:17px">Accès de la commerciale</b> ' + (open ? pill('Ouvert', '#3DDC84') : pill('Fermé', '#FF5C5C', '#FFFFFF'));
    c += '<p class="muted" style="margin:6px 0 8px">Fermé : même avec son mot de passe, elle ne peut plus entrer.</p>';
    if (open) {
      if (st.ask === 'accclose') c += '<div style="padding:10px;border-radius:12px;background:#3A0F25"><b>Fermer tout son espace ?</b><br>' + btn('accset', 'Oui, fermer', '#FF5C5C', 'data-o="0"') + btn('ask', 'Non', '#4A2A8A', 'data-k=""') + '</div>';
      else c += btn('ask', 'Fermer son accès', '#3A0F25', 'data-k="accclose"');
    } else c += btn('accset', 'Rouvrir son accès', '#3DDC84', 'data-o="1"');
    c += '<p style="margin:12px 0 4px;font-weight:700">Dernières connexions</p>';
    if (!lg.length) c += '<p class="muted" style="margin:0">Aucune connexion pour le moment.</p>';
    lg.forEach(function (x) { c += '<p class="muted" style="margin:0 0 2px">' + esc(when(x.at)) + (x.allowed === false ? ' · refusée (accès fermé)' : '') + '</p>'; });
    c += '</div>';
    var j = h.lastIndexOf('</div>');
    return j < 0 ? h : h.slice(0, j) + c + h.slice(j);
  };
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-act="accset"]') : null;
    if (!el) return;
    e.stopImmediatePropagation(); e.preventDefault();
    var o = el.getAttribute('data-o') === '1';
    rpc('admin_set_agent_access', { p_open: o }).then(function () { st.ask = ''; st.acc = undefined; st.accBusy = false; load(); })
      .catch(function (er) { st.toast = 'Impossible : ' + er.message; keep(); });
  }, true);
})();

