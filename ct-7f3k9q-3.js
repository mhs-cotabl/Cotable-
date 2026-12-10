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
      .catch(function () { st.verifs = []; st.toast = 'Impossible de charger les inscriptions.'; keep(); });
  }
  function img(url, label) {
    return '<div style="flex:1;min-width:0;text-align:center"><div class="muted" style="font-size:12px;margin-bottom:4px">' + label + '</div>' +
      (url ? '<a href="' + esc(url) + '" target="_blank"><img src="' + esc(url) + '" style="width:100%;max-height:260px;object-fit:contain;border-radius:12px;background:#1B0B3A"></a>' : '<div class="muted" style="padding:30px 0">—</div>') + '</div>';
  }
  function viewVerifs() {
    loadVerifs();
    var h = '<div class="pad">' + head() + '<h2 style="margin:14px 0 4px">🪪 Inscriptions à valider</h2>' +
      '<p class="muted" style="margin:0 0 8px">Compare la pièce d\'identité, le selfie et la photo de profil. Après ta décision, les deux images sont supprimées.</p>';
    if (st.toast) h += '<p style="color:#FFC83D;font-weight:700">' + esc(st.toast) + '</p>';
    if (st.verifs === null || st.verifs === undefined) return h + '<p class="muted">Chargement…</p></div>';
    if (!st.verifs.length) return h + '<p class="muted" style="margin-top:20px">Aucune inscription en attente. 🎉</p>' + btn('tab', 'Retour', '#4A2A8A', 'data-t="home"') + '</div>';
    st.verifs.forEach(function (r) {
      var id = String(r.id);
      h += '<div class="card" style="cursor:default;margin-top:12px"><b style="font-size:18px">' + esc(r.prenom || '') + (r.age ? ', ' + esc(r.age) + ' ans' : '') + '</b>' +
        '<p class="muted" style="margin:2px 0 8px">' + esc(r.ville || '') + ' · ' + esc(r.email || '') + (r.submitted ? ' · ' + ago(r.submitted) : '') + '</p>' +
        '<div style="display:flex;gap:8px">' + img(r.idUrl, 'Pièce d\'identité') + img(r.selfUrl, 'Selfie') + img(r.photo_url, 'Profil') + '</div>';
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
