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
})();
