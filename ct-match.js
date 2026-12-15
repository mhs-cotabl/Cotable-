/* Cotable : etape 2 - profils a glisser, invitations, match, puis menu et paiement */
(function () {
  var mt = state.mt = { sid: '', tab: 'same', cands: null, others: null, inbox: [], sent: [], matches: [], loading: false, err: '', msg: '', detail: null, ctx: '', ph: 0, ready: false, swiped: false, back: '' };
  var PINK = '#FF2E93', YEL = '#FFC83D', VIO = '#4A2A8A', GRN = '#3DDC84';

  function rpc(n, b) {
    return refreshIfNeeded().then(function () {
      return authFetch('/rest/v1/rpc/' + n, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b || {}) });
    }).then(function (r) {
      return r.text().then(function (t) {
        var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) {}
        if (!r.ok) throw new Error((j && j.message) || 'Erreur');
        return j;
      });
    });
  }
  function limitFr(iso) {
    var tz = 'Africa/Casablanca', d = new Date(iso), now = new Date();
    function day(x) { return x.toLocaleDateString('en-CA', { timeZone: tz }); }
    var lab = day(d) === day(now) ? 'aujourd\'hui' : (day(d) === day(new Date(now.getTime() + 86400000)) ? 'demain' : d.toLocaleDateString('fr-FR', { timeZone: tz, weekday: 'long', day: 'numeric', month: 'long' }));
    var p = d.toLocaleTimeString('fr-FR', { timeZone: tz, hour: '2-digit', minute: '2-digit' }).split(':');
    return lab + ' à ' + Number(p[0]) + 'h' + (p[1] === '00' ? '' : p[1]);
  }
  function friendly(e) {
    var m = String((e && e.message) || e || '');
    if (m.indexOf('pour inviter') >= 0) return 'Trop tard pour inviter : une invitation doit partir au moins 26 h avant la soirée, pour laisser le temps de répondre et de payer.';
    if (m.indexOf('trop tard') >= 0) return 'Trop tard : on ne peut plus rejoindre une table moins de 20 h avant l\'arrivée.';
    if (m.indexOf('non validee') >= 0) return 'Ton inscription est en cours de vérification. Tu pourras glisser les profils dès qu\'elle sera validée.';
    if (m.indexOf('ne cherche plus') >= 0) return 'Cette fille ne cherche plus de table pour cette soirée.';
    if (m.indexOf('expiree') >= 0) return 'Cette invitation a expiré.';
    if (m.indexOf('deja traitee') >= 0) return 'Cette invitation a déjà été traitée.';
    if (m.indexOf('connexion') >= 0) return 'Reconnecte-toi pour continuer.';
    return 'Un souci est survenu. Réessaie dans un instant.';
  }
  function passedKey() { return 'ct_pass_' + (state.profile && state.profile.id || 'x'); }
  function passed() { try { return JSON.parse(localStorage.getItem(passedKey()) || '{}'); } catch (e) { return {}; } }
  function addPassed(sid, id) { try { var p = passed(); p[sid + ':' + id] = 1; localStorage.setItem(passedKey(), JSON.stringify(p)); } catch (e) {} }
  function isPassed(c) { return !!passed()[c.soiree_id + ':' + c.id]; }
  function slotOf(s) { return isActive(s) ? String(s.arrival_time).slice(0, 5) : (state.slot || ''); }
  function left(iso) {
    var ms = new Date(iso).getTime() - Date.now(); if (ms <= 0) return 'expirée';
    var h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000);
    return h > 0 ? h + ' h ' + (m < 10 ? '0' : '') + m : m + ' min';
  }
  function tagsOf(p) {
    return [].concat(chipTxt(p.ambiance), chipTxt(p.sortie), p.fume ? ['Fume : ' + p.fume] : [], p.alcool ? ['Boissons : ' + p.alcool] : [], chipTxt(p.interets), chipTxt(p.langues), chipTxt(p.venue), chipTxt(p.cherche));
  }
  function queue() {
    var L = (mt.tab === 'same' ? mt.cands : mt.others) || [];
    return L.filter(function (c) { return !isPassed(c); });
  }

  /* ---------- chargement ---------- */
  function loadInbox() {
    if (!state.session || !state.profile) return Promise.resolve();
    return Promise.all([rpc('invite_inbox'), rpc('my_matches'), rpc('invite_sent')]).then(function (a) {
      mt.inbox = a[0] || []; mt.matches = a[1] || []; mt.sent = a[2] || []; mt.ready = true;
    }).catch(function () {});
  }
  function loadLists() {
    var sid = mt.sid;
    return Promise.all([rpc('seek_candidates', { p_soiree: sid }), rpc('seek_others', { p_soiree: sid }), loadInbox()]).then(function (a) {
      mt.cands = a[0] || []; mt.others = a[1] || [];
    });
  }
  function matchFor(sid) { var r = null; (mt.matches || []).forEach(function (m) { if (String(m.soiree_id) === String(sid)) r = m; }); return r; }

  /* ---------- entree dans le flux ---------- */
  function enterMatch() {
    var s = state.soiree; mt.sid = String(s.id); mt.tab = 'same'; mt.cands = null; mt.others = null; mt.err = ''; mt.msg = ''; mt.detail = null; mt.loading = true;
    mt.back = isActive(s) ? 'soiree' : 'hour';
    state.screen = 'match'; render();
    rpc('my_matches').then(function (list) {
      mt.matches = list || [];
      var m = matchFor(mt.sid);
      if (m) { mt.loading = false; goMenu(m); return; }
      return rpc('seek_join', { p_soiree: mt.sid, p_time: slotOf(s) }).then(loadLists).then(function () { mt.loading = false; render(); });
    }).catch(function (e) { mt.loading = false; mt.err = friendly(e); render(); });
  }
  function goMenu(m) {
    var s = state.soiree;
    if (!isActive(s)) { var a = m.my_slot, b = m.with_slot; state.slot = (a && b) ? (a < b ? a : b) : (a || b || state.slot); }
    state.msg = ''; state.nb = 1; state.guests = [];
    state.pm = [(state.menus && state.menus[0]) ? state.menus[0].letter : ''];
    state.screen = 'menu'; render();
  }

  /* ---------- actions ---------- */
  function like(c, ctxInbox) {
    if (c && c.deja_match) { mt.msg = c.prenom + ' a déjà sa soirée ce jour-là : tu ne peux pas l\'inviter.'; render(); return; }
    if (mt.busy) return; mt.busy = true;
    rpc('invite_send', { p_soiree: c.soiree_id, p_to: c.id }).then(function (res) {
      mt.busy = false; mt.detail = null;
      ['cands', 'others'].forEach(function (k) { mt[k] = (mt[k] || []).filter(function (x) { return !(x.id === c.id && x.soiree_id === c.soiree_id); }); });
      mt.msg = 'Invitation envoyée à ' + c.prenom + '. ' + (res && res.expires_at ? 'Elle a jusqu\'à ' + limitFr(res.expires_at) + ' pour répondre.' : 'Elle a un délai limité pour répondre.') + ' Tu verras sa réponse dans « Mes invitations et matchs ».';
      loadInbox().then(render);
    }).catch(function (e) { mt.busy = false; mt.msg = friendly(e); mt.detail = null; render(); });
  }
  function pass(c) { addPassed(c.soiree_id, c.id); mt.detail = null; mt.msg = ''; render(); }
  function answer(i, ok) {
    var inv = mt.inbox[i]; if (!inv || mt.busy) return; mt.busy = true;
    rpc('invite_answer', { p_id: inv.id, p_accept: ok }).then(function (r) {
      mt.busy = false; mt.detail = null;
      mt.msg = ok ? 'C\'est un match avec ' + inv.from.prenom + ' ! Continue pour choisir ta formule et payer ta part.' : 'Invitation refusée.';
      return loadInbox().then(render);
    }).catch(function (e) { mt.busy = false; mt.msg = friendly(e); loadInbox().then(render); });
  }
  function goMatch(i) {
    var m = mt.matches[i]; if (!m) return;
    var r = null; (state.restaurants || []).forEach(function (x) { if (String(x.id) === String(m.restaurant_id)) r = x; });
    if (!r) { mt.msg = 'Restaurant introuvable, réessaie dans un instant.'; render(); return; }
    state.rest = r; mt.msg = '';
    q('soirees?select=id,date,arrival_time,places,status&id=eq.' + encodeURIComponent(m.soiree_id)).then(function (rows) {
      var s = rows[0]; if (!s) throw new Error('x');
      return q('soiree_activity?select=soiree_id,has_reservations,taken').catch(function () { return []; }).then(function (a) {
        var act = {}, tk = {}; a.forEach(function (x) { if (x.has_reservations) { act[x.soiree_id] = true; tk[x.soiree_id] = Number(x.taken) || 0; } });
        state.activity = act; state.taken = tk; state.soirees = [s];
        openSoiree(s);
        if (!isActive(s)) state.slot = (m.my_slot && m.with_slot) ? (m.my_slot < m.with_slot ? m.my_slot : m.with_slot) : (m.my_slot || m.with_slot || '');
        render();
      });
    }).catch(function () { mt.msg = 'Impossible de charger la soirée. Réessaie.'; render(); });
  }

  /* ---------- ecrans ---------- */
  function photoBox(c, h) {
    var u = (c.photos && c.photos[0]) || '';
    return u ? '<img src="' + esc(u) + '" alt="" style="width:100%;height:' + h + ';object-fit:cover;display:block;pointer-events:none">'
      : '<div style="width:100%;height:' + h + ';display:flex;align-items:center;justify-content:center;background:#4A2A8A;font-size:80px;font-weight:800">' + esc((c.prenom || '?').charAt(0)) + '</div>';
  }
  function takenBox(c) {
    return '<div style="margin:16px 0 4px;padding:12px 14px;border-radius:14px;background:#3A0F25;border:2px solid #FF8A8A;text-align:center"><b style="color:#FF8A8A">Elle a déjà sa soirée</b><p style="margin:4px 0 0;font-size:14px">' + esc(c.prenom) + ' a déjà sa soirée ce jour-là : tu ne peux pas l\'inviter.</p></div>';
  }
  function btnRound(act, sym, col) {
    return '<button data-act="' + act + '" aria-label="' + (act === 'mt-like' ? 'Inviter' : 'Passer') + '" style="width:76px;height:76px;border-radius:50%;border:3px solid ' + col + ';background:#2B1356;color:' + col + ';font-size:34px;font-weight:800">' + sym + '</button>';
  }
  function head(back) {
    return topBar() + '<div class="pad"><button class="back" data-act="' + back + '">Retour</button>';
  }
  function badge() { return mt.inbox.length ? ' <span style="display:inline-block;min-width:24px;padding:0 7px;border-radius:99px;background:' + PINK + ';color:#fff;font-size:14px;text-align:center">' + mt.inbox.length + '</span>' : ''; }
  function inboxBtn() {
    return '<button data-act="mt-inbox" style="width:100%;min-height:52px;margin:0 0 14px;border:2px solid ' + YEL + ';border-radius:16px;background:rgba(255,200,61,.12);color:' + YEL + ';font-weight:800;font-size:16px">Mes invitations et matchs' + badge() + '</button>';
  }

  function viewMatch() {
    if (mt.detail) return viewDetail();
    var s = state.soiree, r = state.rest;
    var h = head('mt-back') + '<h2 style="font-size:28px;color:' + YEL + ';margin:8px 0 4px">' + esc(r.name) + '</h2><p style="margin:0 0 12px;font-weight:700">' + esc(fmtDate(s.date)) + '</p>';
    if (mt.loading) return h + '<p class="muted">Chargement des profils…</p></div>';
    if (mt.err) return h + '<div class="err">' + esc(mt.err) + '</div></div>';
    h += '<p class="muted" style="margin:0 0 12px">Glisse vers la droite (ou ♥) pour inviter, vers la gauche (ou ✕) pour passer. Tu ne paies que lorsqu\'une fille accepte ton invitation.</p>';
    h += inboxBtn();
    if (mt.msg) h += '<div style="margin:0 0 12px;padding:12px 14px;border-radius:14px;background:#14381F;border:2px solid ' + GRN + '">' + esc(mt.msg) + '</div>';
    var nS = (mt.cands || []).filter(function (c) { return !isPassed(c); }).length, nO = (mt.others || []).filter(function (c) { return !isPassed(c); }).length;
    h += '<div style="margin:0 0 12px"><button data-act="mt-tab" data-v="same" aria-pressed="' + (mt.tab === 'same') + '" style="' + chipStyle(mt.tab === 'same') + '">Cette soirée (' + nS + ')</button><button data-act="mt-tab" data-v="others" aria-pressed="' + (mt.tab === 'others') + '" style="' + chipStyle(mt.tab === 'others') + '">Autres dates (' + nO + ')</button></div>';
    var Q = queue();
    if (!Q.length) {
      h += '<div class="card" style="cursor:default"><b>Pas de profil à montrer pour le moment.</b><p class="muted" style="margin:8px 0 0">Tu es visible des autres filles : dès que l\'une d\'elles t\'invite, tu la retrouves dans « Mes invitations et matchs ». Reviens voir plus tard.</p></div>';
    } else {
      var c = Q[0];
      h += '<div id="mtcard" data-act="mt-open" style="position:relative;border-radius:24px;overflow:hidden;border:3px solid ' + PINK + ';background:#24104A;touch-action:pan-y;user-select:none">' + photoBox(c, '56vh');
      h += '<div style="position:absolute;left:0;right:0;bottom:0;padding:40px 16px 14px;background:linear-gradient(transparent,rgba(20,6,45,.92))"><b style="font-size:26px">' + esc(c.prenom) + '</b> <span style="font-size:20px">' + esc(c.age) + ' ans</span>';
      if (mt.tab === 'others') h += '<p style="margin:4px 0 0;font-weight:700;color:' + YEL + '">' + esc(fmtDate(c.date)) + ' · ' + esc(c.resto) + '</p>';
      else if (c.slot) h += '<p style="margin:4px 0 0;color:' + YEL + ';font-weight:700">Arrivée vers ' + esc(hr(c.slot)) + '</p>';
      h += '<p style="margin:4px 0 0;font-size:13px" class="muted">Touche la photo pour voir son profil</p></div></div>';
      if (c.deja_match) h += takenBox(c) + '<div style="display:flex;justify-content:center;margin:10px 0 4px">' + btnRound('mt-pass', '✕', '#FF8A8A') + '</div>';
      else h += '<div style="display:flex;justify-content:center;gap:40px;margin:16px 0 4px">' + btnRound('mt-pass', '✕', '#FF8A8A') + btnRound('mt-like', '♥', GRN) + '</div>';
    }
    h += '<button data-act="mt-refresh" style="width:100%;min-height:48px;margin:14px 0 0;border:2px solid ' + VIO + ';border-radius:14px;background:transparent;color:' + YEL + ';font-weight:700;font-size:15px">Actualiser</button>';
    return h + '</div>';
  }

  function viewDetail() {
    var p = mt.detail, ph = p.photos || [], i = Math.min(mt.ph, Math.max(0, ph.length - 1));
    var h = head('mt-close');
    h += '<div style="border-radius:22px;overflow:hidden;border:3px solid ' + PINK + '">' + (ph[i] ? '<img src="' + esc(ph[i]) + '" alt="" style="width:100%;max-height:62vh;object-fit:cover;display:block">' : photoBox(p, '50vh')) + '</div>';
    if (ph.length > 1) {
      h += '<div style="display:flex;gap:8px;margin:10px 0">';
      ph.forEach(function (u, k) { h += '<button data-act="mt-ph" data-i="' + k + '" aria-label="Photo ' + (k + 1) + '" style="flex:1;padding:0;border-radius:12px;overflow:hidden;border:3px solid ' + (k === i ? PINK : VIO) + ';background:#24104A;height:70px"><img src="' + esc(u) + '" alt="" style="width:100%;height:100%;object-fit:cover;display:block"></button>'; });
      h += '</div>';
    }
    h += '<h2 style="font-size:28px;margin:10px 0 2px">' + esc(p.prenom) + ' <span style="font-weight:500;font-size:22px">' + esc(p.age) + ' ans</span></h2>';
    h += '<p class="muted" style="margin:0 0 10px">' + [p.ville, p.metier].filter(Boolean).map(esc).join(' · ') + '</p>';
    var T = tagsOf(p);
    if (T.length) { h += '<div style="margin:0 0 8px">'; T.forEach(function (t) { h += '<span class="pill" style="background:' + VIO + ';color:#fff;margin:0 6px 6px 0;font-weight:700">' + esc(t) + '</span>'; }); h += '</div>'; }
    if (p.bio) h += '<p style="margin:8px 0 12px;font-style:italic">« ' + esc(p.bio) + ' »</p>';
    if (p.nb_avis > 0) {
      var open = !!state.openAvis[p.id];
      h += '<button data-act="mateavis" data-id="' + esc(p.id) + '" aria-expanded="' + open + '" style="display:block;width:100%;text-align:left;margin:8px 0 0;min-height:44px;padding:8px 12px;border:2px solid ' + YEL + ';border-radius:14px;background:rgba(255,200,61,.12);color:' + YEL + ';font-weight:800;font-size:16px;font-family:inherit">★ ' + esc(String(p.note).replace('.', ',')) + ' <span style="font-weight:500;color:#fff">· ' + esc(p.nb_avis) + ' avis</span> <span style="float:right">' + (open ? '▲ Masquer' : 'Voir les avis ▼') + '</span></button>';
      if (open) {
        var L = state.avis[p.id];
        if (!L) h += '<p class="muted" style="margin:8px 0 0">Chargement…</p>';
        else if (!L.length) h += '<p class="muted" style="margin:8px 0 0">Aucun avis à afficher.</p>';
        else L.forEach(function (a) { h += '<div style="margin:8px 0 0;padding:10px 12px;border-radius:12px;background:#24104A"><span style="color:' + YEL + '">' + stars(a.rating) + '</span>' + (a.comment ? '<p style="margin:4px 0 0">' + esc(a.comment) + '</p>' : '') + '
