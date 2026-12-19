/* Cotable : club prive de femmes. Verification d'identite a l'inscription. */
(function () {
  var BUCKET = 'verif';
  var ready = false;
  var oldFetch = authFetch;

  function mine() { return state.session && jwtUser(state.session.access_token); }

  /* Reduit une photo (max 1400 px) pour que la piece reste lisible */
  function bigPhoto(file) {
    return new Promise(function (res, rej) {
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var M = 1400, k = Math.min(1, M / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k));
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(function (b) { b ? res(b) : rej(new Error('x')); }, 'image/jpeg', 0.8);
      };
      im.onerror = function () { URL.revokeObjectURL(url); rej(new Error('x')); };
      im.src = url;
    });
  }

  function upload(path, blob) {
    return oldFetch('/storage/v1/object/' + BUCKET + '/' + path, { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: blob })
      .then(function (r) { if (!r.ok) throw new Error('upload'); });
  }

  /* Les colonnes existent-elles dans la base ? (sinon on ne bloque rien) */
  oldFetch('/rest/v1/profiles?select=verif_status&limit=1').then(function (r) {
    if (r.ok) { ready = true; render(); }
  }).catch(function () {});

  /* A la creation du profil : on envoie d'abord les deux photos, puis on ajoute leurs chemins */
  authFetch = function (path, opts) {
    opts = opts || {};
    var f = state.form || {};
    if (ready && path === '/rest/v1/profiles' && opts.method === 'POST' && f.selfieBlob && state.session) {
      var u = mine(), t = Date.now(), sp = u.id + '/selfie-' + t + '.jpg';
      return upload(sp, f.selfieBlob).then(function () {
        var b = JSON.parse(opts.body);
        b.selfie_path = sp; b.verif_status = 'pending'; if (f.pose) b.selfie_pose = f.pose;
        if (f.social && String(f.social).trim()) b.social = String(f.social).trim().slice(0, 200);
        opts.body = JSON.stringify(b);
        return oldFetch(path, opts);
      });
    }
    return oldFetch(path, opts);
  };

  /* Les deux cases photo (piece d'identite et selfie) */
  function slot(id, title, hint, done, selfie) {
    return '<div style="margin:0 0 12px;padding:12px 14px;border-radius:14px;background:#24104A;border:2px solid ' + (done ? '#3DDC84' : '#4A2A8A') + '">' +
      '<b>' + title + '</b>' + (done ? ' <span style="color:#3DDC84">✓ ajoutée</span>' : '') +
      '<p class="muted" style="margin:4px 0 8px">' + hint + '</p>' +
      '<label style="display:inline-flex;align-items:center;min-height:46px;padding:0 16px;border-radius:14px;background:#FF2E93;color:#fff;font-weight:800;font-size:15px;cursor:pointer">' + (done ? 'Changer la photo' : 'Prendre ou choisir une photo') +
      '<input id="' + id + '" type="file" accept="image/*"' + (selfie ? ' capture="user"' : '') + ' style="display:none"></label></div>';
  }
  var POSES = ['Lève ta main droite, paume ouverte, à côté de ton visage', 'Pose un doigt sur ton nez', 'Fais un clin d\'œil, un doigt sur la joue', 'Lève le pouce à côté de ton visage', 'Pose ta main sur ta tête', 'Fais le signe de la victoire (deux doigts) à côté de ton visage', 'Pose ta main gauche sur ton menton', 'Lève ta main gauche, paume ouverte, à côté de ton visage'];
  function newPose() { return POSES[Math.floor(Math.random() * POSES.length)]; }
  function slots() {
    var f = state.form = state.form || {};
    if (!f.pose) f.pose = newPose();
    return '<div style="margin:0 0 10px;padding:12px 14px;border-radius:14px;background:#FFC83D;color:#1B0B3A"><b>Ta pose du selfie :</b><br><span style="font-size:17px;font-weight:800">' + esc(f.pose) + '</span></div>' +
                 slot('vself', 'Selfie', 'Un selfie de ton visage, à découvert, pris maintenant, en faisant la pose ci-dessus.', !!f.selfieBlob, true);
  }
  function socialField() {
    var f = state.form || {}, v = f.social || '';
    return '<div style="margin:0 0 12px;padding:12px 14px;border-radius:14px;background:#24104A;border:2px solid ' + (String(v).trim().length >= 3 ? '#3DDC84' : '#4A2A8A') + '">' +
      '<b>Ton compte Instagram ou Facebook</b>' +
      '<p class="muted" style="margin:4px 0 8px">Écris ton @pseudo Instagram ou le lien de ta page Facebook. Visible uniquement par l\'équipe Cotable, jamais par les autres femmes.</p>' +
      '<input id="vsocial" type="text" inputmode="url" autocomplete="off" autocapitalize="off" maxlength="200" placeholder="@ton_pseudo ou lien de ta page" value="' + esc(v) + '" style="width:100%;box-sizing:border-box;min-height:48px;padding:0 14px;border-radius:12px;border:0;font-size:16px"></div>';
  }
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t && t.id === 'vsocial') { state.form = state.form || {}; state.form.social = t.value; }
  });
  var PROTECT = 'Cotable sert uniquement à réserver et à partager un dîner entre femmes, dans le respect de chacune. Tout comportement déplacé, harcèlement ou propos à caractère sexuel est strictement interdit et entraîne l\'exclusion immédiate du club.';

  document.addEventListener('change', function (e) {
    var t = e.target;
    if (!t || t.id !== 'vself') return;
    var file = t.files && t.files[0]; if (!file) return;
    try { captureForm(); } catch (x) {}
    bigPhoto(file).then(function (b) {
      state.form.selfieBlob = b;
      state.msg = ''; render();
    }).catch(function () { state.msg = 'Cette photo ne peut pas être lue. Essaie une autre photo.'; render(); });
  });

  /* Formulaire d'inscription : on ajoute le bloc de verification (creation seulement) */
  var oldProfile = viewProfile;
  viewProfile = function () {
    var h = oldProfile();
    if (!ready || state.profile) return h;
    var block = '<div style="margin:6px 0 16px;padding:16px;border-radius:18px;background:#2B1356;border:2px solid #FFC83D">' +
      '<b style="color:#FFC83D;font-size:26px;line-height:1.1;display:block">Vérification de ton profil</b>' +
      '<p style="margin:6px 0 0;font-weight:700;font-size:16px">Pour garder le club sûr, on vérifie chaque femme avant son entrée.</p>' +
      '<p class="muted" style="margin:6px 0 12px">Cotable est un club privé de femmes qui se retrouvent pour partager une table autour d\'un dîner, dans un cadre convivial et respectueux. Pour garantir la sécurité et l\'intimité de nos groupes, notre équipe vérifie chaque inscription avant de l\'activer. Ton selfie n\'est vu que par l\'équipe Cotable et il est supprimé dès la vérification faite.</p>' +
      slots() + socialField() + '<p class="muted" style="margin:0">' + PROTECT + '</p></div>';
    var k = h.indexOf('<button data-act="saveprofile"');
    return k < 0 ? h : h.slice(0, k) + block + h.slice(k);
  };

  var oldSave = saveProfile;
  saveProfile = function () {
    if (ready && !state.profile) {
      try { captureForm(); } catch (x) {}
      if (!state.form.selfieBlob) {
        state.msg = 'Ajoute ton selfie avec la pose demandée pour continuer.'; render(); return;
      }
      if (String(state.form.social || '').trim().length < 3) {
        state.msg = 'Écris ton compte Instagram ou Facebook pour continuer.'; render(); return;
      }
    }
    return oldSave();
  };

  /* Ecran affiche tant que l'inscription n'est pas validee */
  function viewVerif(status) {
    var p = state.profile || {};
    var h = topBar() + '<div class="pad">';
    if (status === 'rejected') {
      h += '<h2 style="font-size:28px;color:#FFC83D;margin:8px 0 10px">Ton inscription n\'a pas pu être validée</h2>';
      if (p.verif_note) h += '<div class="err" style="margin-bottom:12px">' + esc(p.verif_note) + '</div>';
      h += '<p class="muted" style="margin:0 0 12px">Tu peux envoyer un nouveau selfie. Notre équipe le vérifiera à nouveau.</p>';
      if (state.msg) h += '<div class="err" style="margin-bottom:12px">' + esc(state.msg) + '</div>';
      h += slots();
      h += '<button data-act="verifsend" style="width:100%;min-height:54px;border:0;border-radius:16px;background:#FF2E93;color:#FFFFFF;font-weight:800;font-size:17px">' + (state.busy ? 'Envoi…' : 'Envoyer à nouveau') + '</button>';
          } else {
      var nm = p.prenom ? ' ' + esc(String(p.prenom).trim()) + ',' : '';
      h += '<div style="margin:8px 0 12px;padding:18px 16px;border-radius:20px;background:#FFC83D;color:#1B0B3A;text-align:center"><p style="margin:0 0 8px;font-size:22px;line-height:1.2;font-weight:800">Merci' + nm + ' pour ton inscription !</p><p style="margin:0 0 6px;font-size:15px;line-height:1.3;font-weight:600">Tu recevras un email de confirmation dès que c\'est validé.</p><p style="margin:0;font-size:15px;line-height:1.3;font-weight:600">Pense à regarder tes emails, et aussi tes spams.</p></div>';
      h += '<div style="padding:14px 16px;border-radius:18px;background:#2B1356;border:2px solid #4A2A8A"><p style="margin:0;font-size:15px;line-height:1.45">Cotable est un club privé de femmes qui se retrouvent autour d\'une table, dans un cadre convivial et respectueux. Pour garantir la sécurité et l\'intimité de chacune, notre équipe vérifie ton profil avant d\'activer ton compte.</p></div>';
      h += '<p class="muted" style="margin:12px 0">' + PROTECT + '</p>';
      h += '<button data-act="verifrefresh" style="width:100%;min-height:54px;border:0;border-radius:16px;background:#FF2E93;color:#FFFFFF;font-weight:800;font-size:17px">' + (state.busy ? 'Vérification…' : 'Actualiser') + '</button>';
    }
    return h + '</div>' + footer();
  }

  var oldRender = render;
  render = function () {
    if (ready && state.session && state.profile) {
      var s = state.profile.verif_status;
      if (s === undefined && !state.verifLoading) {
        state.verifLoading = true;
        loadProfile().then(function () {
          state.verifLoading = false;
          if (state.profile && state.profile.verif_status === undefined) state.profile.verif_status = 'approved';
          render();
        });
      }
      if (s === 'pending' || s === 'rejected') {
        document.getElementById('app').innerHTML = viewVerif(s);
        window.scrollTo(0, 0);
        return;
      }
      if (s === undefined) { document.getElementById('app').innerHTML = '<div class="pad"><p class="muted">Chargement…</p></div>'; return; }
    }
    oldRender();
  };

  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el) return;
    var a = el.getAttribute('data-act');
    if (a !== 'verifrefresh' && a !== 'verifsend') return;
    e.stopPropagation(); e.preventDefault();
    if (state.busy) return;
    if (a === 'verifrefresh') {
      state.busy = true; render();
      loadProfile().then(function () { state.busy = false; render(); });
      return;
    }
    var f = state.form || {};
    if (!f.selfieBlob) { state.msg = 'Ajoute ton selfie avec la pose demandée.'; render(); return; }
    var u = mine(), t = Date.now(), sp = u.id + '/selfie-' + t + '.jpg';
    state.busy = true; state.msg = ''; render();
    refreshIfNeeded().then(function () { return upload(sp, f.selfieBlob); }).then(function () {
      return authFetch('/rest/v1/profiles?id=eq.' + encodeURIComponent(u.id), { method: 'PATCH', headers: { 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ selfie_path: sp, selfie_pose: f.pose || null, verif_status: 'pending' }) });
    }).then(function (r) {
      if (!r.ok) throw new Error('save');
      f.selfieBlob = null; f.pose = null; state.busy = false;
      return loadProfile();
    }).then(function () { render(); }).catch(function () { state.busy = false; state.msg = 'Envoi impossible. Réessaie.'; render(); });
  }, true);

  /* Page d'accueil : nouvelle pastille */
  var oldHome = viewHome;
  viewHome = function () {
    var h = oldHome();
    return h.replace('background:#FFC83D;color:#1B0B3A;border-radius:999px;padding:6px 13px;font-size:13px;font-weight:700">100 % filles',
                     'background:linear-gradient(90deg,#FFC83D,#FF2E93);color:#1B0B3A;border-radius:999px;padding:6px 12px;font-size:12px;font-weight:800">Club privé 100 % femmes');
  };
})();
