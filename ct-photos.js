/* Cotable : 3 photos de profil (photo 1 = photo principale existante, photos 2 et 3 ajoutees ici) */
(function () {
  var ready3 = true;
  var oldFetch = authFetch;

  function mine() { return state.session && jwtUser(state.session.access_token); }
  function pubUpload(blob) {
    var u = mine(), path = u.id + '/' + Date.now() + '-' + Math.floor(Math.random() * 1e6) + '.jpg';
    return oldFetch('/storage/v1/object/photos/' + path, { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: blob })
      .then(function (r) { if (!r.ok) throw new Error('photo'); return SB_URL + '/storage/v1/object/public/photos/' + path; });
  }

  authFetch = function (path, opts) {
    opts = opts || {};
    var f = state.form || {};
    var isProf = ready3 && state.session && opts.body && typeof opts.body === 'string' && path.indexOf('/rest/v1/profiles') === 0 && (opts.method === 'POST' || opts.method === 'PATCH');
    if (!isProf || (!f.p2Blob && !f.p3Blob)) return oldFetch(path, opts);
    var b = JSON.parse(opts.body), chain = Promise.resolve();
    if (f.p2Blob) chain = chain.then(function () { return pubUpload(f.p2Blob); }).then(function (u) { b.photo2_url = u; });
    if (f.p3Blob) chain = chain.then(function () { return pubUpload(f.p3Blob); }).then(function (u) { b.photo3_url = u; });
    return chain.then(function () {
      opts.body = JSON.stringify(b);
      return oldFetch(path, opts);
    }).then(function (r) {
      if (r && r.ok) { f.p2Blob = null; f.p3Blob = null; f.p2Data = null; f.p3Data = null; }
      return r;
    });
  };

  function pslot(id, n, data, url) {
    var shown = data || url || '';
    return '<div style="display:inline-block;width:48%;vertical-align:top;margin:0 1% 10px 0;text-align:center"><label style="display:block;cursor:pointer">' +
      (shown ? '<img src="' + esc(shown) + '" alt="Photo ' + n + '" style="width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:16px;border:3px solid #FF2E93">' :
        '<span style="display:flex;width:100%;aspect-ratio:3/4;border-radius:16px;background:#2B1356;border:2px dashed #FF2E93;align-items:center;justify-content:center;font-size:34px">📷</span>') +
      '<span style="display:block;margin-top:6px;font-weight:800;font-size:14px">Photo ' + n + (shown ? ' ✓' : '') + '</span>' +
      '<input id="' + id + '" type="file" accept="image/*" style="display:none"></label></div>';
  }
  function photosBlock() {
    var f = state.form || {}, p = state.profile || {};
    return '<div style="margin:6px 0 16px;padding:16px;border-radius:18px;background:#2B1356;border:2px solid #FF2E93">' +
      '<b style="color:#FF2E93;font-size:18px">Tes 3 photos de profil</b>' +
      '<p class="muted" style="margin:6px 0 12px">Les autres filles verront ces photos quand elles choisiront avec qui partager une table. La photo 1 est ta photo principale. Les 3 photos sont obligatoires : visage visible, pas de photo de groupe.</p>' +
      '<p style="margin:0 0 12px;font-size:14px">Mets des photos réelles de toi, avec ton visage, en tenue correcte. <b style="color:#FF5C5C">Interdit : photos sans visage, photos intimes, sexuelles ou suggestives. Toute photo non conforme sera refusée.</b></p>' +
      pslot('pf', 1, f.photoData, f.photo_url) + pslot('p2', 2, f.p2Data, p.photo2_url) + pslot('p3', 3, f.p3Data, p.photo3_url) + '</div>';
  }

  document.addEventListener('change', function (e) {
    var t = e.target;
    if (!t || (t.id !== 'p2' && t.id !== 'p3')) return;
    var file = t.files && t.files[0]; if (!file) return;
    try { captureForm(); } catch (x) {}
    resizePhoto(file).then(function (r) {
      if (t.id === 'p2') { state.form.p2Blob = r.blob; state.form.p2Data = r.data; } else { state.form.p3Blob = r.blob; state.form.p3Data = r.data; }
      state.msg = ''; render();
    }).catch(function () { state.msg = 'Cette photo ne peut pas être lue. Essaie une autre photo.'; render(); });
  });

  var oldProfile = viewProfile;
  viewProfile = function () {
    var h = oldProfile();
    if (!ready3) return h;
    var a0 = h.indexOf('<div style="display:flex;align-items:center;gap:14px;margin:0 0 16px">');
    var endM = 'Les filles de ta table pourront voir ta photo, comme toi la leur.</p>';
    var a1 = h.indexOf(endM);
    if (a0 >= 0 && a1 > a0) h = h.slice(0, a0) + h.slice(a1 + endM.length);
    var k = h.indexOf('<button data-act="saveprofile"');
    return k < 0 ? h : h.slice(0, k) + photosBlock() + h.slice(k);
  };

  var oldSave = saveProfile;
  saveProfile = function () {
    if (ready3 && !state.profile) {
      try { captureForm(); } catch (x) {}
      var g = state.form;
      if ((!g.photoBlob && !g.photo_url) || !g.p2Blob || !g.p3Blob) {
        state.msg = 'Ajoute tes 3 photos de profil pour continuer.'; render(); return;
      }
    }
    return oldSave();
  };
})();
