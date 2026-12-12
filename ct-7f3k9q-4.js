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
