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
