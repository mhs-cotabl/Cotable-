/* Cotable : etape 2 - profils a glisser, invitations, match, puis menu et paiement */
(function () {
  var mt = state.mt = { sid: '', tab: 'same', cands: null, others: null, inbox: [], sent: [], ended: [], matches: [], loading: false, err: '', msg: '', detail: null, ctx: '', ph: 0, ready: false, swiped: false, back: '' };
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
  var TAKEN_MSG = 'Tu es un peu en retard : une autre femme vient de prendre cette place. Tu n\'as rien payé. La prochaine fois, réponds vite : les places partent vite.';
  var LATE_MSG = 'Le délai de 2 heures pour payer est passé : ce match est terminé. Tu n\'as rien payé.';
  var OTHER_MSG = 'Tu as choisi une autre table pour ce soir.';
  var CLOSED_MSG = 'Cette femme a choisi une autre table. Ce match est fermé.';
  var TWO_MSG = 'Tu as déjà accepté une autre invitation ce soir. La première que tu paies ferme l\'autre.';
  function dim(st) { return st === 'taken' || st === 'wait' || st === 'other' || st === 'closed'; }
  var AHEAD_MSG = 'Une autre femme a déjà accepté, mais elle n\'a pas encore payé. La première qui paie prend la table : tu peux choisir ton menu et payer maintenant.';
  function aheadBox() {
    return '<div style="margin:10px 0 0;padding:12px 14px;border-radius:14px;background:rgba(255,200,61,.12);border:2px solid ' + YEL + '"><b style="color:' + YEL + '">En attente</b><p style="margin:4px 0 0;font-size:14px">' + esc(AHEAD_MSG) + '</p></div>';
  }
  function friendly(e) {
    var m = String((e && e.message) || e || '');
    if (m.indexOf('pour inviter') >= 0) return 'Trop tard pour inviter : une invitation doit partir au moins 28 h avant la soirée, pour laisser le temps de répondre et de payer.';
    if (m.indexOf('trop tard') >= 0) return 'Trop tard : on ne peut plus rejoindre une table moins de 20 h avant l\'arrivée.';
    if (m.indexOf('non validee') >= 0) return 'Ton inscription est en cours de vérification. Tu pourras glisser les profils dès qu\'elle sera validée.';
    if (m.indexOf('ne cherche plus') >= 0) return 'Cette fille ne cherche plus de table pour cette soirée.';
    if (m.indexOf('table prise') >= 0) return TAKEN_MSG;
    if (m.indexOf('deja prise') >= 0) return OTHER_MSG;
    if (m.indexOf('delai depasse') >= 0) return LATE_MSG;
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
    return L.filter(function (c) { return !isPassed(c) && !c.deja_match; });
  }

  /* ---------- chargement ---------- */
  function loadInbox() {
    if (!state.session || !state.profile) return Promise.resolve();
    return Promise.all([rpc('invite_inbox'), rpc('my_matches'), rpc('invite_sent'), rpc('my_ended').catch(function () { return []; })]).then(function (a) {
      mt.inbox = a[0] || []; mt.matches = a[1] || []; mt.sent = a[2] || []; mt.ended = a[3] || []; mt.ready = true;
    }).catch(function () {});
  }
  function loadLists() {
    var sid = mt.sid;
    return Promise.all([rpc('seek_candidates', { p_soiree: sid }), rpc('seek_others', { p_soiree: sid }), loadInbox()]).then(function (a) {
      var drop = function (L) { return (L || []).filter(function (c) { return !c.deja_match; }); };
      mt.cands = drop(a[0]); mt.others = drop(a[1]);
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
    var two = ok && (mt.matches || []).some(function (x) { return String(x.date) === String(inv.date) && !dim(x.state) && !x.paid; });
    rpc('invite_answer', { p_id: inv.id, p_accept: ok }).then(function (r) {
      mt.busy = false; mt.detail = null;
      mt.msg = ok ? 'C\'est un match avec ' + inv.from.prenom + ' ! Tu as 2 heures pour payer ta part' + (r && r.deadline ? ' (jusqu\'à ' + limitFr(r.deadline) + ')' : '') + ', toutes les deux : sinon le match est annulé.' + (two ? ' ' + TWO_MSG : '') : 'Invitation refusée.';
      return loadInbox().then(render);
    }).catch(function (e) { mt.busy = false; mt.msg = friendly(e); loadInbox().then(render); });
  }
  function goMatch(i, again) {
    var m = again || mt.matches[i]; if (!m) return;
    if (!again && dim(m.state)) { mt.msg = ''; render(); return; }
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
        if (again) { enterMatch(); return; }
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
    var nS = (mt.cands || []).filter(function (c) { return !isPassed(c) && !c.deja_match; }).length, nO = (mt.others || []).filter(function (c) { return !isPassed(c) && !c.deja_match; }).length;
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
        else L.forEach(function (a) { h += '<div style="margin:8px 0 0;padding:10px 12px;border-radius:12px;background:#24104A"><span style="color:' + YEL + '">' + stars(a.rating) + '</span>' + (a.comment ? '<p style="margin:4px 0 0">' + esc(a.comment) + '</p>' : '') + '</div>'; });
      }
    } else h += '<p class="muted" style="margin:8px 0 0">Pas encore d\'avis.</p>';
    if (mt.ctx === 'cand' && p.deja_match) h += takenBox(p) + '<div style="display:flex;justify-content:center;margin:10px 0 4px">' + btnRound('mt-pass', '✕', '#FF8A8A') + '</div>';
    else if (mt.ctx === 'cand') h += '<div style="display:flex;justify-content:center;gap:40px;margin:20px 0 4px">' + btnRound('mt-pass', '✕', '#FF8A8A') + btnRound('mt-like', '♥', GRN) + '</div>';
    if (mt.ctx === 'inbox') h += '<div style="display:flex;gap:10px;margin:20px 0 4px"><button data-act="mt-no" data-i="' + mt.di + '" style="flex:1;min-height:54px;border:2px solid #FF8A8A;border-radius:16px;background:transparent;color:#FF8A8A;font-weight:800;font-size:16px">Refuser</button><button data-act="mt-yes" data-i="' + mt.di + '" style="flex:1;min-height:54px;border:0;border-radius:16px;background:' + GRN + ';color:#1B0B3A;font-weight:800;font-size:16px">Accepter</button></div>';
    return h + '</div>';
  }
    function viewInbox() {
    if (mt.detail) return viewDetail();
    var h = head('mt-ibback') + '<h2 style="font-size:28px;color:' + YEL + ';margin:8px 0 12px">Invitations et matchs</h2>';
    if (mt.msg) h += '<div style="margin:0 0 12px;padding:12px 14px;border-radius:14px;background:#14381F;border:2px solid ' + GRN + '">' + esc(mt.msg) + '</div>';
    h += '<h3 style="font-size:20px;margin:6px 0 8px">Mes matchs</h3>';
    if (!mt.matches.length) h += '<p class="muted">Pas encore de match.</p>';
    mt.matches.forEach(function (m, i) {
      h += '<div class="card" style="cursor:default;border-color:' + (dim(m.state) ? '#4A2A8A' : GRN) + ';' + (dim(m.state) ? 'opacity:.85' : '') + '"><div style="display:flex;gap:12px;align-items:center">' + avatar(m.with.photo, m.with.prenom, 56) + '<div><b>Match avec ' + esc(m.with.prenom) + '</b><p class="muted" style="margin:2px 0 0">' + esc(fmtDate(m.date)) + ' · ' + esc(m.resto) + '</p></div></div>';
      var st = m.state || 'active', first = '';
      if (st === 'wait') (mt.matches || []).forEach(function (x) { if (x.soiree_id === m.soiree_id && x.role === 'inviter' && x.state === 'active') first = x.with.prenom; });
      if (st === 'other') {
        h += '<div style="margin:10px 0 0;padding:12px 14px;border-radius:14px;background:#2B1356;border:2px solid #4A2A8A"><b style="color:#CBB8F0">Match fermé</b><p style="margin:4px 0 0;font-size:14px">' + esc(OTHER_MSG) + '</p></div>';
      } else if (st === 'closed') {
        h += '<div style="margin:10px 0 0;padding:12px 14px;border-radius:14px;background:#2B1356;border:2px solid #4A2A8A"><b style="color:#CBB8F0">Match fermé</b><p style="margin:4px 0 0;font-size:14px">' + esc(CLOSED_MSG) + '</p></div>';
      } else if (st === 'taken' && m.role === 'invitee') {
        h += '<div style="margin:10px 0 0;padding:12px 14px;border-radius:14px;background:#3A0F25;border:2px solid #FF8A8A"><b style="color:#FF8A8A">Table prise</b><p style="margin:4px 0 0;font-size:14px">' + esc(TAKEN_MSG) + '</p></div>';
      } else if (st === 'taken') {
        h += '<div style="margin:10px 0 0;padding:12px 14px;border-radius:14px;background:#3A0F25;border:2px solid #FF8A8A"><b style="color:#FF8A8A">Table prise</b><p style="margin:4px 0 0;font-size:14px">Une autre femme a pris la table. Ce match est fermé.</p></div>';
      } else if (st === 'wait') {
        h += '<button disabled style="width:100%;min-height:52px;margin-top:10px;border:2px solid #4A2A8A;border-radius:16px;background:#2B1356;color:#8F7BB8;font-weight:800;font-size:16px;cursor:not-allowed">En attente</button><p class="muted" style="margin:6px 0 0">Tu continues d\'abord avec ' + esc(first || 'la première femme qui a accepté') + '. Si elle ne paie pas, ' + esc(m.with.prenom) + ' garde sa chance : dès qu\'elle paie, ce bouton s\'ouvre.</p>';
      } else {
        if (m.ahead && !m.paid) h += aheadBox();
        if (!m.paid && m.deadline) h += '<p style="margin:10px 0 0;font-size:14px;color:' + YEL + ';font-weight:700">Vous avez toutes les deux jusqu\'à ' + esc(limitFr(m.deadline)) + ' pour payer. Passé ce délai, le match est annulé.</p>';
        h += m.paid ? '<p style="margin:10px 0 0;color:' + GRN + ';font-weight:700">Ta réservation est enregistrée.</p><button data-act="mine" style="width:100%;min-height:48px;margin-top:8px;border:2px solid ' + VIO + ';border-radius:14px;background:transparent;color:' + YEL + ';font-weight:700;font-size:15px">Voir mes réservations</button>'
          : '<button data-act="mt-go" data-i="' + i + '" style="width:100%;min-height:52px;margin-top:10px;border:0;border-radius:16px;background:' + PINK + ';color:#fff;font-weight:800;font-size:16px">Choisir ma formule et payer ma part</button>';
      }
      h += '</div>';
    });
    (mt.ended || []).forEach(function (g, gi) {
      var box = null;
      if (g.kept && g.refund) box = ['Remboursement', 'Aucune femme n\'a rejoint ta table à temps : tu es remboursée à 100 %.', '#FF8A8A'];
      else if (g.kept && g.can_reinvite) box = [g.with.prenom + ' n\'a pas payé à temps', 'Tu as déjà payé : tu gardes ta place. Tu peux inviter une autre femme jusqu\'à ' + limitFr(g.limit) + '. Si personne ne rejoint ta table, tu seras remboursée à 100 %.', YEL];
      else if (g.lost) box = ['Match annulé', 'Tu n\'as pas payé dans les 2 heures : le match avec ' + g.with.prenom + ' est annulé.', '#FF8A8A'];
      else if (!g.kept) box = ['Match annulé', 'Ni l\'une ni l\'autre n\'avez payé dans les 2 heures : le match avec ' + g.with.prenom + ' est annulé.', '#FF8A8A'];
      if (!box) return;
      h += '<div class="card" style="cursor:default;border-color:' + box[2] + '"><b style="color:' + box[2] + '">' + esc(box[0]) + '</b><p class="muted" style="margin:2px 0 0">' + esc(fmtDate(g.date)) + ' · ' + esc(g.resto) + '</p><p style="margin:6px 0 0;font-size:14px">' + esc(box[1]) + '</p>';
      if (g.kept && g.can_reinvite) h += '<button data-act="mt-reinvite" data-i="' + gi + '" style="width:100%;min-height:50px;margin-top:10px;border:0;border-radius:14px;background:' + PINK + ';color:#fff;font-weight:800;font-size:16px">Inviter une autre femme</button>';
      h += '</div>';
    });
    h += '<h3 style="font-size:20px;margin:18px 0 8px">Invitations reçues</h3>';
    if (!mt.inbox.length) h += '<p class="muted">Aucune invitation en attente.</p>';
    mt.inbox.forEach(function (v, i) {
      h += '<div class="card" style="cursor:default"><div style="display:flex;gap:12px;align-items:center">' + avatar(v.from.photos && v.from.photos[0], v.from.prenom, 56) + '<div><b>' + esc(v.from.prenom) + ', ' + esc(v.from.age) + ' ans</b><p class="muted" style="margin:2px 0 0">t\'invite : ' + esc(fmtDate(v.date)) + ' · ' + esc(v.resto) + '</p><p style="margin:2px 0 0;color:' + YEL + ';font-size:13px;font-weight:700">Il te reste ' + esc(left(v.expires_at)) + ' pour répondre</p></div></div>';
      h += '<button data-act="mt-view" data-i="' + i + '" style="width:100%;min-height:46px;margin-top:10px;border:2px solid ' + VIO + ';border-radius:14px;background:transparent;color:' + YEL + ';font-weight:700;font-size:15px">Voir son profil</button>';
      h += '<div style="display:flex;gap:10px;margin-top:8px"><button data-act="mt-no" data-i="' + i + '" style="flex:1;min-height:50px;border:2px solid #FF8A8A;border-radius:14px;background:transparent;color:#FF8A8A;font-weight:800;font-size:16px">Refuser</button><button data-act="mt-yes" data-i="' + i + '" style="flex:1;min-height:50px;border:0;border-radius:14px;background:' + GRN + ';color:#1B0B3A;font-weight:800;font-size:16px">Accepter</button></div></div>';
    });
    h += '<h3 style="font-size:20px;margin:18px 0 8px">Invitations envoyées</h3>';
    if (!mt.sent.length) h += '<p class="muted">Aucune.</p>';
    var LAB = { pending: 'En attente de réponse', accepted: 'Acceptée', declined: 'Refusée', expired: 'Expirée' };
    mt.sent.forEach(function (v) {
      h += '<div class="card" style="cursor:default"><b>' + esc(v.prenom) + '</b> <span class="muted">· ' + esc(fmtDate(v.date)) + ' · ' + esc(v.resto) + '</span><p style="margin:4px 0 0;font-weight:700;color:' + (v.status === 'accepted' ? GRN : (v.status === 'pending' ? YEL : '#CBB8F0')) + '">' + (LAB[v.status] || esc(v.status)) + (v.status === 'pending' ? ' · ' + esc(left(v.expires_at)) : '') + '</p></div>';
    });
    h += '<button data-act="mt-refresh" style="width:100%;min-height:48px;margin:14px 0 0;border:2px solid ' + VIO + ';border-radius:14px;background:transparent;color:' + YEL + ';font-weight:700;font-size:15px">Actualiser</button>';
    return h + '</div>';
  }

  /* les ecrans inconnus de render() tombent sur viewProfile : on s'y branche */
  var oldProfile = viewProfile;
  viewProfile = function () {
    if (state.screen === 'match') return viewMatch();
    if (state.screen === 'inbox') return viewInbox();
    return oldProfile.apply(this, arguments);
  };

  /* bandeau sur l'accueil */
  var oldHome = viewHome;
  viewHome = function () {
    var h = oldHome.apply(this, arguments);
    if (!state.session || !state.profile) return h;
    if (!mt.ready) { loadInbox().then(function () { if (state.screen === 'home' && (mt.inbox.length || mt.matches.length)) render(); }); return h; }
    if (!mt.inbox.length && !mt.matches.length) return h;
    var open = mt.matches.filter(function (m) { return !m.paid && (m.state || 'active') === 'active'; }).length;
    var txt = mt.inbox.length ? (mt.inbox.length + ' invitation' + (mt.inbox.length > 1 ? 's' : '') + ' en attente') : (open ? open + ' match' + (open > 1 ? 's' : '') + ' à finaliser' : 'Mes matchs');
    var b = '<button data-act="mt-inbox" style="display:block;width:calc(100% - 36px);margin:10px 18px 0;min-height:52px;border:2px solid ' + YEL + ';border-radius:16px;background:rgba(255,200,61,.14);color:' + YEL + ';font-weight:800;font-size:16px">💌 ' + esc(txt) + '</button>';
    var k = h.indexOf('</div>');
    return k < 0 ? b + h : h.slice(0, k + 6) + b + h.slice(k + 6);
  };


  /* Reserver : si le serveur repond "table prise", on affiche le message poli a la place du message generique */
  var _af = window.authFetch;
  if (typeof _af === 'function') {
    window.authFetch = function (url) {
      var p = _af.apply(this, arguments);
      try {
        if (String(url).indexOf('/rest/v1/reservations') >= 0 && p && p.then) {
          return p.then(function (r) {
            if (r && r.status === 400 && r.clone) return r.clone().text().then(function (t) { mt.taken = t.indexOf('table prise') >= 0 ? 'taken' : (t.indexOf('deja prise') >= 0 ? 'other' : (t.indexOf('delai depasse') >= 0 ? 'late' : false)); return r; }, function () { return r; });
            return r;
          });
        }
      } catch (e) {}
      return p;
    };
  }
  var _vm = window.viewMenu;
  if (typeof _vm === 'function') {
    window.viewMenu = function () {
      var h = _vm.apply(this, arguments);
      if (typeof h === 'string' && mt.taken) {
        h = h.replace(/Il n(?:'|&#39;|&#x27;)y a plus assez de places à cette table\. Recharge la page\./, esc(mt.taken === 'other' ? OTHER_MSG : (mt.taken === 'late' ? LATE_MSG : TAKEN_MSG)));
      }
      return h;
    };
  }


  /* Page de la table : si une autre femme a accepte avant moi, je vois seulement la note d'attente */
  var _vt = window.viewTable;
  if (typeof _vt === 'function') {
    window.viewTable = function () {
      var h = _vt.apply(this, arguments);
      if (typeof h !== 'string' || !state.soiree || !state.session || !state.profile) return h;
      if (!mt.ready) { mt.ready = 'loading'; loadInbox().then(function () { if (state.screen === 'soiree') render(); }); return h; }
      var me = null; (mt.matches || []).forEach(function (m) { if (String(m.soiree_id) === String(state.soiree.id) && m.ahead && !m.paid && (m.state || 'active') === 'active') me = m; });
      if (!me) return h;
      var box = aheadBox().replace('margin:10px 0 0', 'margin:0 0 14px');
      var re = /<p class="muted">Tu seras la première sur cette table\.<\/p>/;
      if (re.test(h)) return h.replace(re, function () { return box; });
      var k = h.indexOf('<h3 style="font-size:22px;margin:8px 0 12px">');
      if (k < 0) return h;
      return h.slice(0, k) + box + h.slice(k);
    };
  }
    /* ---------- clics ---------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el) return;
    var act = el.getAttribute('data-act'), i = +el.getAttribute('data-i');
    var own = true;
    if (act === 'gomenu') {
      var s = state.soiree;
      var ok = state.session && s && !(isActive(s) && !state.ag.t) && !(!isActive(s) && !state.slot) && state.ag.c && state.ag.r;
      if (!ok) return; /* l'ancien code affiche le message */
      enterMatch();
    }
    else if (act === 'mt-back') { state.screen = mt.back || 'hour'; state.msg = ''; render(); }
    else if (act === 'mt-tab') { mt.tab = el.getAttribute('data-v'); mt.msg = ''; render(); }
    else if (act === 'mt-open') { if (mt.swiped) { own = true; } else { var Q = queue(); if (Q[0]) { mt.detail = Q[0]; mt.ctx = 'cand'; mt.ph = 0; render(); } } }
    else if (act === 'mt-close') { mt.detail = null; render(); }
    else if (act === 'mt-ph') { mt.ph = i; render(); }
    else if (act === 'mt-like') { var q1 = mt.detail && mt.ctx === 'cand' ? mt.detail : queue()[0]; if (q1) like(q1); }
    else if (act === 'mt-pass') { var q2 = mt.detail && mt.ctx === 'cand' ? mt.detail : queue()[0]; if (q2) pass(q2); }
    else if (act === 'mt-inbox') { mt.msg = ''; mt.detail = null; mt.back = state.screen === 'match' ? 'match' : 'home'; state.screen = 'inbox'; render(); loadInbox().then(function () { if (state.screen === 'inbox' && !mt.detail) render(); }); }
    else if (act === 'mt-ibback') { mt.msg = ''; if (mt.back === 'match' && state.soiree) state.screen = 'match'; else state.screen = 'home'; render(); }
    else if (act === 'mt-refresh') {
      mt.msg = '';
      (state.screen === 'match' ? loadLists() : loadInbox()).then(function () {
        var m = state.screen === 'match' ? matchFor(mt.sid) : null;
        if (m) goMenu(m); else render();
      }).catch(function () { render(); });
    }
    else if (act === 'mt-view') { var v = mt.inbox[i]; if (v) { mt.detail = v.from; mt.ctx = 'inbox'; mt.di = i; mt.ph = 0; render(); } }
    else if (act === 'mt-yes') { answer(i, true); }
    else if (act === 'mt-no') { answer(i, false); }
    else if (act === 'mt-go') { goMatch(i); }
    else if (act === 'mt-reinvite') { var g = (mt.ended || [])[i]; if (g) goMatch(0, { restaurant_id: g.restaurant_id, soiree_id: g.soiree_id }); }
    else own = false;
    if (own) { e.stopImmediatePropagation(); e.preventDefault(); }
  }, true);

  /* ---------- glisser avec le doigt ---------- */
  var sx = 0, sy = 0, dx = 0, dragging = false, card = null;
  document.addEventListener('touchstart', function (e) {
    card = e.target.closest ? e.target.closest('#mtcard') : null;
    if (!card || e.touches.length !== 1) { card = null; return; }
    sx = e.touches[0].clientX; sy = e.touches[0].clientY; dx = 0; dragging = true; mt.swiped = false;
  }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    if (!dragging || !card) return;
    dx = e.touches[0].clientX - sx;
    var dy = e.touches[0].clientY - sy;
    if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy)) {
      mt.swiped = true;
      card.style.transform = 'translateX(' + dx + 'px) rotate(' + (dx / 20) + 'deg)';
      card.style.borderColor = dx > 0 ? GRN : '#FF8A8A';
    }
  }, { passive: true });
  document.addEventListener('touchend', function () {
    if (!dragging || !card) return;
    dragging = false;
    var c = queue()[0], moved = dx;
    if (mt.swiped && c && Math.abs(moved) > 90) { if (moved > 0) like(c); else pass(c); }
    else if (card) { card.style.transform = ''; card.style.borderColor = PINK; }
    card = null;
    setTimeout(function () { mt.swiped = false; }, 350);
  }, { passive: true });
})();
