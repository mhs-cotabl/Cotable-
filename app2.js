function viewMates(){
  if (!state.mates || !state.mates.length) return '';
  var h = '<h3 style="font-size:22px;margin:8px 0 12px">Les filles de cette table</h3>';
  state.mates.forEach(function(p){
    var tags = [].concat(chipTxt(p.ambiance), chipTxt(p.sortie), p.fume ? ['Fume : ' + p.fume] : [], p.alcool ? ['Alcool : ' + p.alcool] : [], chipTxt(p.interets), chipTxt(p.langues), chipTxt(p.venue), chipTxt(p.cherche));
    h += '<div class="card" style="cursor:default"><div style="display:flex;gap:12px;align-items:center">' + avatar(p.photo_url, p.prenom, 64) + '<div><b style="font-size:18px">' + esc(p.prenom) + '</b> <span class="muted">· ' + esc(p.age) + ' ans' + (p.ville ? ' · ' + esc(p.ville) : '') + (p.metier ? ' · ' + esc(p.metier) : '') + '</span></div></div>';
    if (p.nb_avis > 0) {
      var open = !!state.openAvis[p.id];
      h += '<button data-act="mateavis" data-id="' + esc(p.id) + '" aria-expanded="' + (open ? 'true' : 'false') + '" style="display:block;width:100%;text-align:left;margin:8px 0 0;min-height:44px;padding:8px 12px;border:2px solid #FFC83D;border-radius:14px;background:rgba(255,200,61,.12);color:#FFC83D;font-weight:800;font-size:16px;font-family:inherit">★ ' + esc(String(p.note).replace('.', ',')) + ' <span style="font-weight:500;color:#FFFFFF">· ' + esc(p.nb_avis) + ' avis' + (p.tags && p.tags.length ? ' · ' + esc(p.tags.join(', ')) : '') + '</span> <span style="float:right">' + (open ? '▲ Masquer' : 'Voir les avis ▼') + '</span></button>';
      if (open) {
        var L = state.avis[p.id];
        if (!L) h += '<p class="muted" style="margin:8px 0 0">Chargement…</p>';
        else if (!L.length) h += '<p class="muted" style="margin:8px 0 0">Aucun avis à afficher.</p>';
        else L.forEach(function(a){ h += '<div style="margin:8px 0 0;padding:10px 12px;border-radius:12px;background:#24104A"><span style="color:#FFC83D">' + stars(a.rating) + '</span>' + (a.tags && a.tags.length ? ' <span class="muted">· ' + esc(a.tags.join(', ')) + '</span>' : '') + (a.comment ? '<p style="margin:4px 0 0">' + esc(a.comment) + '</p>' : '') + '<p class="muted" style="margin:4px 0 0;font-size:12px">Une fille de sa table</p></div>'; });
      }
    }
    if (Array.isArray(p.invites) && p.invites.length) h += '<p style="margin:6px 0 0" class="muted">Vient avec : ' + p.invites.map(function(g){ return esc(g.pn) + (g.ag ? ', ' + esc(g.ag) + ' ans' : ''); }).join(' · ') + '</p>';
    if (p.menu) { var mn = ''; (state.menus || []).forEach(function(m){ if (m.letter === p.menu) mn = m.name; }); h += '<p style="margin:6px 0 0" class="muted">Menu choisi : ' + esc(p.menu) + (mn ? ' · ' + esc(mn) : '') + '</p>'; }
    if (Array.isArray(p.commentaires)) p.commentaires.slice(0, 2).forEach(function(c){ h += '<p class="muted" style="margin:6px 0 0">💬 ' + esc(c) + '</p>'; });
    if (p.bio) h += '<p style="margin:8px 0 0;font-style:italic">« ' + esc(p.bio) + ' »</p>';
    if (tags.length) { h += '<div style="margin-top:10px">'; tags.forEach(function(t){ h += '<span class="pill" style="background:#4A2A8A;color:#FFFFFF;margin:0 6px 6px 0;font-weight:700">' + esc(t) + '</span>'; }); h += '</div>'; }
    h += '</div>';
  });
  return h;
}

function render(){
  var app = document.getElementById('app');
  var views = { home: viewHome, rest: viewRest, soiree: viewTable, hour: viewHour, menu: viewMenu, login: viewLogin, done: viewDone, mine: viewMine, review: viewReview, profile: viewProfile };
  app.innerHTML = (views[state.screen] || viewProfile)() + (state.zoom ? '<div data-act="unzoom" role="dialog" aria-label="Photo" style="position:fixed;inset:0;z-index:20;background:rgba(10,4,24,.92);display:flex;align-items:center;justify-content:center;padding:24px"><img src="' + esc(state.zoom) + '" alt="" style="max-width:100%;max-height:85vh;border-radius:20px"></div>' : '');
  window.scrollTo(0, 0);
}

document.addEventListener('click', function(e){
  var el = e.target.closest ? e.target.closest('[data-act]') : null;
  if (!el) return;
  var act = el.getAttribute('data-act'), i = +el.getAttribute('data-i');
  captureGuests();
  if (act === 'logout' || act === 'login' || act === 'signup' || act === 'editprofile') e.preventDefault();
  if ((act === 'login' || act === 'signup') && (state.screen === 'soiree' || state.screen === 'hour')) state.ret = state.screen;
  if (act === 'login') { state.screen = 'login'; state.mode = 'login'; state.msg = ''; render(); }
  else if (act === 'logout') { state.session = null; state.profile = null; saveSession(null); state.screen = 'home'; render(); }
  else if (act === 'send') { sendLink(); }
  else if (act === 'saveprofile') { saveProfile(); }
  else if (act === 'home') { state.screen = 'home'; state.error = ''; state.msg = ''; state.flash = ''; render(); }
  else if (act === 'rest') { openRest(state.restaurants[i]); }
  else if (act === 'rest-back') { state.screen = 'rest'; state.error = ''; render(); }
  else if (act === 'soiree') { openSoiree(state.soirees[i]); }
  else if (act === 'editprofile') { e.preventDefault(); if (state.profile) { fillForm(state.profile); state.msg = ''; state.screen = 'profile'; render(); } }
  else if (act === 'chip') {
    captureForm();
    var k = el.getAttribute('data-k'), v = el.getAttribute('data-v');
    if (MULTI.indexOf(k) >= 0) { var arr = state.form[k] || []; var ix = arr.indexOf(v); if (ix >= 0) arr.splice(ix, 1); else arr.push(v); state.form[k] = arr; }
    else { state.form[k] = state.form[k] === v ? '' : v; }
    render();
  }
  else if (act === 'mine') { openMine(); }
  else if (act === 'review') { openReview(i); }
  else if (act === 'rstar') { captureRv(); state.rv.restRating = +el.getAttribute('data-v'); render(); }
  else if (act === 'gstar' || act === 'gtag') {
    captureRv();
    var gid = el.getAttribute('data-id'), gv = el.getAttribute('data-v');
    state.rv.mates.forEach(function(m){
      if (String(m.id) !== gid) return;
      if (act === 'gstar') m.rating = +gv;
      else { var ix2 = m.tags.indexOf(gv); if (ix2 >= 0) m.tags.splice(ix2, 1); else m.tags.push(gv); }
    });
    render();
  }
  else if (act === 'sendreviews') { sendReviews(); }
  else if (act === 'signup') { state.screen = 'login'; state.mode = 'signup'; state.msg = ''; render(); }
  else if (act === 'agree') { var ak = el.getAttribute('data-k'); state.ag[ak] = !state.ag[ak]; if (ak === 'c') state.ag.r = state.ag.c; state.msg = ''; render(); }
  else if (act === 'menu-back') { state.screen = isActive(state.soiree) ? 'soiree' : 'hour'; state.msg = ''; render(); }
  else if (act === 'gomenu') {
    if (!state.session) { state.ret = state.screen; state.screen = 'login'; render(); return; }
    if (isActive(state.soiree) && !state.ag.t) { state.msg = 'Coche la case pour rejoindre la table.'; render(); return; }
    if (!isActive(state.soiree) && !state.slot) { state.msg = 'Choisis ton heure.'; render(); return; }
    if (!state.ag.c || !state.ag.r) { state.msg = 'Accepte les conditions générales et le règlement intérieur pour continuer.'; render(); return; }
    state.msg = ''; state.nb = 1; state.guests = []; state.pm = [(state.menus && state.menus[0]) ? state.menus[0].letter : '']; state.screen = 'menu'; render();
  }
  else if (act === 'slot') { state.slot = el.getAttribute('data-v'); state.msg = ''; render(); }
  else if (act === 'mateavis') {
    var mid = el.getAttribute('data-id');
    state.openAvis[mid] = !state.openAvis[mid];
    if (state.openAvis[mid] && !state.avis[mid]) {
      refreshIfNeeded().then(function(){ return authFetch('/rest/v1/rpc/girl_reviews_public', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ p_target: mid }) }); })
        .then(function(r){ return r.ok ? r.json() : []; }).then(function(rows){ state.avis[mid] = rows; render(); }).catch(function(){ state.avis[mid] = []; render(); });
    }
    render();
  }
  else if (act === 'zoom') { state.zoom = el.getAttribute('data-src'); render(); }
  else if (act === 'unzoom') { state.zoom = ''; render(); }
  else if (act === 'pickp') { state.pm[+el.getAttribute('data-p')] = el.getAttribute('data-l'); state.msg = ''; render(); }
  else if (act === 'sendreceipt') { sendReceipt(); }
  else if (act === 'nb') { state.nb = Math.max(1, Math.min(maxNb(), state.nb + (+el.getAttribute('data-d')))); while (state.pm.length < state.nb) state.pm.push(state.pm[0] || ''); state.pm.length = state.nb; state.guests.length = Math.max(0, state.nb - 1); render(); }
  else if (act === 'book') { book(); }
  else if (act === 'cal') { state.month = shiftMonth(state.month, +el.getAttribute('data-d')); render(); }
});

function captureGuests(){
  if (state.screen !== 'menu') return;
  for (var i = 1; i < state.nb; i++) {
    var a = document.getElementById('g' + i + '_pn'); if (!a) continue;
    state.guests[i - 1] = { pn: a.value, nm: document.getElementById('g' + i + '_nm').value, ag: document.getElementById('g' + i + '_ag').value, wa: document.getElementById('g' + i + '_wa').value };
  }
}
function openRest(r){
  state.rest = r; state.soirees = null; state.reviews = []; state.activity = {}; state.error = ''; state.screen = 'rest'; render();
  var today = new Date().toISOString().slice(0, 10);
  q('restaurant_reviews_public?select=rating,comment,created_at,prenom&restaurant_id=eq.' + encodeURIComponent(r.id) + '&order=created_at.desc&limit=20').then(function(rows){ if (state.rest === r) { state.reviews = rows; render(); } }).catch(function(){});
  q('soirees?select=id,date,arrival_time,places,status&restaurant_id=eq.' + encodeURIComponent(r.id) + '&date=gte.' + today + '&order=date')
    .then(function(rows){
      state.soirees = rows;
      state.month = (rows.length ? rows[0].date : today).slice(0, 7);
      render();
      return q('soiree_activity?select=soiree_id,has_reservations,taken').then(function(a){
        var m = {}, tk = {}; a.forEach(function(x){ if (x.has_reservations) { m[x.soiree_id] = true; tk[x.soiree_id] = Number(x.taken) || 0; } });
        state.activity = m; state.taken = tk; render();
      }).catch(function(){});
    })
    .catch(function(err){ state.error = 'Impossible de charger les soirées. ' + err.message; render(); });
}
function loadMates(s){
  state.mates = null;
  refreshIfNeeded().then(function(){
    return authFetch('/rest/v1/rpc/table_profiles', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ p_soiree: String(s.id) }) });
  }).then(function(r){ return r.ok ? r.json() : []; })
    .then(function(rows){ if (state.soiree === s) { state.mates = rows; render(); } })
    .catch(function(){ if (state.soiree === s) { state.mates = []; render(); } });
}
function goRet(){
  if (state.ret && state.soiree) { var sc = state.ret; state.ret = ''; state.screen = sc; if (sc === 'soiree') loadMates(state.soiree); }
  else state.screen = 'home';
}
function afterLogin(){
  loadProfile().then(function(){ if (!state.profile) state.screen = 'profile'; else goRet(); render(); });
}
function openSoiree(s){
  state.soiree = s; state.mates = null; state.menus = null; state.error = ''; state.msg = ''; state.sel = ''; state.slot = ''; state.agree = false; state.ag = { t: false, c: false, r: false }; state.pm = []; state.guests = []; state.nb = 1; state.screen = isActive(s) ? 'soiree' : 'hour'; render();
  q('menus?select=letter,name,description,price_mad&restaurant_id=eq.' + encodeURIComponent(state.rest.id) + '&order=letter')
    .then(function(rows){ state.menus = rows; render(); })
    .catch(function(err){ state.error = 'Impossible de charger les menus. ' + err.message; render(); });
  if (state.session && isActive(s)) loadMates(s);
}


function book(){
  var u = state.session && jwtUser(state.session.access_token);
  if (!u) { state.screen = 'login'; state.msg = ''; render(); return; }
  if (state.busy) return;
  captureGuests();
  var s = state.soiree, act0 = isActive(s), slot = act0 ? s.arrival_time : state.slot;
  if (!slot) { state.msg = 'Choisis ton heure d\'arrivée.'; render(); return; }
  for (var k = 0; k < state.nb; k++) if (!state.pm[k]) { state.msg = 'Choisis un menu pour chaque personne.'; render(); return; }
  var guests = [];
  for (var g = 1; g < state.nb; g++) {
    var x = state.guests[g - 1] || {};
    var pn = (x.pn || '').trim(), nm = (x.nm || '').trim(), ag = parseInt(x.ag, 10), wa = (x.wa || '').trim();
    if (!pn || !nm || !ag || !wa) { state.msg = 'Remplis le prénom, le nom, l\'âge et le WhatsApp de la personne ' + (g + 1) + '.'; render(); return; }
    guests.push({ pn: pn, nm: nm, ag: ag, wa: wa });
  }
  var total = totalNow();
  var body = { soiree_id: s.id, profile_id: u.id, nb_personnes: state.nb, menu: state.pm[0], menus_choisis: state.pm.slice(), invites: guests, total_mad: total };
  state.busy = true; state.msg = ''; render();
  refreshIfNeeded().then(function(){
    return authFetch('/rest/v1/reservations', { method: 'POST', headers: { 'Content-Type': 'application/json', Prefer: 'return=representation' }, body: JSON.stringify(body) });
  }).then(function(r){
    if (r.status === 409) { state.busy = false; state.msg = 'Tu as déjà une réservation pour cette soirée.'; render(); return; }
    if (r.status === 401 || r.status === 403) { state.busy = false; state.msg = 'Reconnecte-toi pour réserver (erreur ' + r.status + ').'; render(); return; }
    if (r.status === 400) { state.busy = false; state.msg = 'Il n\'y a plus assez de places à cette table. Recharge la page.'; render(); return; }
    if (!r.ok) { state.busy = false; state.msg = 'Réservation impossible (erreur ' + r.status + ').'; render(); return; }
    return r.json().catch(function(){ return []; }).then(function(rows){
      state.busy = false;
      var id = rows && rows[0] && rows[0].id ? String(rows[0].id) : String(Math.random()).slice(2, 8);
      if (!act0) { authFetch('/rest/v1/rpc/set_arrival', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ p_soiree: String(s.id), p_time: slot }) }).catch(function(){}); s.arrival_time = slot; }
      state.done = { date: s.date, time: slot, pm: state.pm.slice(), guests: guests, nb: state.nb, total: total, code: 'CT-' + id.replace(/-/g, '').slice(0, 6).toUpperCase(), soiree_id: s.id, sent: false };
      state.rmsg = '';
      state.activity[s.id] = true; state.taken[s.id] = (act0 ? (state.taken[s.id] || 0) : 0) + state.nb;
      state.screen = 'done'; render();
    });
  }).catch(function(){ state.busy = false; state.msg = 'Réservation impossible. Vérifie ta connexion.'; render(); });
}
function sendReceipt(){
  var u = state.session && jwtUser(state.session.access_token), d = state.done;
  var f = document.getElementById('rf') && document.getElementById('rf').files[0];
  if (!u || !d || state.busy) return;
  if (!f) { state.rmsg = 'Choisis d\'abord la photo ou le fichier de ton reçu.'; render(); return; }
  if (f.size > 8 * 1024 * 1024) { state.rmsg = 'Fichier trop lourd (8 Mo maximum).'; render(); return; }
  var ext = (f.name.split('.').pop() || 'jpg').replace(/[^a-z0-9]/gi, '').slice(0, 5) || 'jpg';
  var path = u.id + '/' + d.soiree_id + '-' + Date.now() + '.' + ext;
  state.busy = true; state.rmsg = ''; render();
  refreshIfNeeded().then(function(){
    return authFetch('/storage/v1/object/receipts/' + path, { method: 'POST', headers: { 'Content-Type': f.type || 'application/octet-stream' }, body: f });
  }).then(function(r){
    if (!r.ok) throw new Error('up');
    return authFetch('/rest/v1/reservations?soiree_id=eq.' + encodeURIComponent(d.soiree_id) + '&profile_id=eq.' + encodeURIComponent(u.id), { method: 'PATCH', headers: { 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ receipt_url: path }) });
  }).then(function(r){
    state.busy = false;
    if (!r.ok) { state.rmsg = 'Reçu enregistré, mais le suivi a échoué (erreur ' + r.status + '). Réessaie.'; render(); return; }
    d.sent = true; render();
  }).catch(function(e){ console.error('ERR', e); state.busy = false; state.rmsg = 'Envoi impossible. Vérifie ta connexion et réessaie.'; render(); });
}
var GTAGS = ['Sympa','Drôle','Ponctuelle','À l\'aise','Bienveillante'];
function starRow(act, cur, extra){
  var h = '<div style="margin:0 0 6px">';
  for (var n = 1; n <= 5; n++) h += '<button data-act="' + act + '" data-v="' + n + '"' + (extra || '') + ' aria-label="' + n + ' sur 5" aria-pressed="' + (cur === n ? 'true' : 'false') + '" style="width:48px;height:48px;margin-right:6px;border-radius:14px;border:2px solid ' + (n <= cur ? '#FFC83D' : '#4A2A8A') + ';background:' + (n <= cur ? '#FFC83D' : '#2B1356') + ';color:' + (n <= cur ? '#1B0B3A' : '#CBB8F0') + ';font-size:22px">★</button>';
  return h + '</div>';
}
function statusLabel(st, rc){ return st === 'en_attente' ? (rc ? 'Reçu envoyé · en attente de confirmation' : 'En attente de paiement') : (st === 'annule' ? 'Annulée' : 'Confirmée'); }
function isPast(x){ return !!x.date && x.date < new Date().toISOString().slice(0, 10); }
function canReview(x){ return x.date && x.date < new Date().toISOString().slice(0, 10) && x.status !== 'annule' && x.status !== 'en_attente'; }
function openMine(){
  var u = state.session && jwtUser(state.session.access_token);
  if (!u) { state.screen = 'login'; render(); return; }
  state.screen = 'mine'; state.mine = null; state.msg = ''; render();
  refreshIfNeeded().then(function(){
    return authFetch('/rest/v1/reservations?select=soiree_id,nb_personnes,menu,total_mad,payment_status,receipt_url&profile_id=eq.' + encodeURIComponent(u.id));
  }).then(function(r){ if (!r.ok) throw new Error('x'); return r.json(); }).then(function(rows){
    if (!rows.length) { state.mine = []; render(); return; }
    var ids = rows.map(function(x){ return x.soiree_id; }).join(',');
    return q('soirees?select=id,date,restaurant_id&id=in.(' + ids + ')').then(function(ss){
      var m = {}; ss.forEach(function(x){ m[x.id] = x; });
      state.mine = rows.map(function(x){
        var so = m[x.soiree_id] || {}, rn = '';
        (state.restaurants || []).forEach(function(r){ if (String(r.id) === String(so.restaurant_id)) rn = r.name; });
        return { soiree_id: x.soiree_id, date: so.date, restaurant_id: so.restaurant_id, restaurant: rn, menu: x.menu, nb: x.nb_personnes, total: x.total_mad, status: x.payment_status, receipt: x.receipt_url };
      }).sort(function(a, b){ var pa = isPast(a), pb = isPast(b); if (pa !== pb) return pa ? 1 : -1; return pa ? String(b.date).localeCompare(String(a.date)) : String(a.date).localeCompare(String(b.date)); });
      render();
    });
  }).catch(function(){ state.mine = []; state.msg = 'Impossible de charger tes soirées.'; render(); });
}
function viewMine(){
  var h = topBar() + '<div class="pad"><button class="back" data-act="home">Retour</button><h2 style="font-size:30px;color:#FFC83D;margin:8px 0 12px">Mes soirées</h2>';
  if (state.flash) h += '<div class="card" style="cursor:default;border-color:#FFC83D"><b>' + esc(state.flash) + '</b></div>';
  if (state.msg) h += '<div class="err" style="margin-bottom:12px">' + esc(state.msg) + '</div>';
  if (!state.mine) h += '<p class="muted">Chargement…</p>';
  else if (!state.mine.length) h += '<p class="muted">Tu n\'as pas encore de réservation.</p>';
  else state.mine.forEach(function(x, i){
    var past = isPast(x);
    h += '<div class="card" style="cursor:default;' + (past ? 'opacity:.6;filter:grayscale(1);background:#2A2A33;border-color:#555566' : '') + '"><span class="pill"' + (past ? ' style="background:#8A8A99;color:#FFFFFF"' : '') + '>' + esc(past ? 'Soirée passée' : statusLabel(x.status, x.receipt)) + '</span><p style="margin:10px 0 4px;font-weight:800;font-size:18px">' + esc(x.restaurant) + '</p><p style="margin:0 0 4px">' + esc(x.date ? fmtDate(x.date) : '') + '</p><p class="muted" style="margin:0">Menu ' + esc(x.menu) + ' · ' + esc(x.nb) + ' personne' + (x.nb > 1 ? 's' : '') + ' · ' + esc(x.total) + ' MAD</p>';
    if (canReview(x)) h += '<button data-act="review" data-i="' + i + '" style="width:100%;min-height:48px;margin-top:12px;border:0;border-radius:14px;background:#FF2E93;color:#FFFFFF;font-weight:800;font-size:16px">Donner mon avis</button>';
    h += '</div>';
  });
  return h + '</div>' + footer();
}
function openReview(i){
  var x = state.mine && state.mine[i]; if (!x) return;
  state.rv = { item: x, restRating: 0, comment: '', mates: null }; state.msg = ''; state.flash = ''; state.screen = 'review'; render();
  refreshIfNeeded().then(function(){
    return authFetch('/rest/v1/rpc/table_profiles', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ p_soiree: String(x.soiree_id) }) });
  }).then(function(r){ return r.ok ? r.json() : []; }).then(function(rows){
    if (state.rv && state.rv.item === x) { state.rv.mates = rows.map(function(p){ return { id: p.id, prenom: p.prenom, photo_url: p.photo_url, rating: 0, tags: [], comment: '' }; }); render(); }
  }).catch(function(){ if (state.rv) { state.rv.mates = []; render(); } });
}
function captureRv(){ var c = document.getElementById('rvc'); if (c && state.rv) state.rv.comment = c.value; if (state.rv && state.rv.mates) state.rv.mates.forEach(function(m){ var e = document.getElementById('gc_' + m.id); if (e) m.comment = e.value; }); }
function viewReview(){
  var rv = state.rv, x = rv.item;
  var h = topBar() + '<div class="pad"><button class="back" data-act="mine">Retour</button><h2 style="font-size:28px;color:#FFC83D;margin:8px 0 4px">Ton avis</h2><p class="muted" style="margin:0 0 16px">' + esc(x.restaurant) + ' · ' + esc(fmtDate(x.date)) + '</p>';
  if (state.msg) h += '<div class="err" style="margin-bottom:12px">' + esc(state.msg) + '</div>';
  h += '<h3 style="font-size:20px;margin:0 0 8px">Le restaurant</h3>' + starRow('rstar', rv.restRating);
  h += '<textarea id="rvc" maxlength="300" rows="2" placeholder="Un petit mot (facultatif)" style="' + INPUT + ';padding:12px 14px;min-height:80px">' + esc(rv.comment) + '</textarea>';
  h += '<h3 style="font-size:20px;margin:16px 0 8px">Les filles de ta table</h3>';
  if (rv.mates === null) h += '<p class="muted">Chargement…</p>';
  else if (!rv.mates.length) h += '<p class="muted">Pas d\'autres filles sur cette soirée.</p>';
  else rv.mates.forEach(function(m){
    h += '<div class="card" style="cursor:default"><div style="display:flex;gap:10px;align-items:center;margin-bottom:8px">' + avatar(m.photo_url, m.prenom, 44) + '<b style="font-size:18px">' + esc(m.prenom) + '</b></div>' + starRow('gstar', m.rating, ' data-id="' + esc(m.id) + '"') + '<div>';
    GTAGS.forEach(function(t){ var on = m.tags.indexOf(t) >= 0; h += '<button data-act="gtag" data-id="' + esc(m.id) + '" data-v="' + esc(t) + '" aria-pressed="' + (on ? 'true' : 'false') + '" style="' + chipStyle(on) + '">' + esc(t) + '</button>'; });
    h += '</div><textarea id="gc_' + esc(m.id) + '" maxlength="300" rows="2" placeholder="Un petit mot sur ' + esc(m.prenom) + ' (facultatif)" style="' + INPUT + ';padding:12px 14px;min-height:70px;margin:8px 0 0">' + esc(m.comment || '') + '</textarea></div>';
  });
  h += '<button data-act="sendreviews" style="width:100%;min-height:54px;margin-top:8px;border:0;border-radius:16px;background:' + (state.busy ? '#4A2A8A' : '#FF2E93') + ';color:#FFFFFF;font-weight:800;font-size:17px">' + (state.busy ? 'Envoi…' : 'Envoyer mes avis') + '</button>';
  return h + '</div>' + footer();
}
function sendReviews(){
  var u = state.session && jwtUser(state.session.access_token), rv = state.rv;
  if (!u || !rv || state.busy) return;
  captureRv();
  var x = rv.item, mates = (rv.mates || []).filter(function(m){ return m.rating > 0; });
  if (!rv.restRating && !mates.length) { state.msg = 'Choisis au moins une note.'; render(); return; }
  var jobs = [];
  if (rv.restRating) jobs.push({ t: 'restaurant_reviews', b: { soiree_id: x.soiree_id, restaurant_id: x.restaurant_id, profile_id: u.id, rating: rv.restRating, comment: (rv.comment || '').trim() || null } });
  if (mates.length) jobs.push({ t: 'girl_reviews', b: mates.map(function(m){ return { soiree_id: x.soiree_id, author_id: u.id, target_id: m.id, rating: m.rating, tags: m.tags, comment: (m.comment || '').trim() || null }; }) });
  state.busy = true; state.msg = ''; render();
  var fail = '';
  refreshIfNeeded().then(function(){
    return jobs.reduce(function(p, j){
      return p.then(function(){
        return authFetch('/rest/v1/' + j.t, { method: 'POST', headers: { 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(j.b) }).then(function(r){
          if (r.status === 409) fail = 'Tu as déjà donné cet avis.';
          else if (r.status === 401 || r.status === 403) fail = 'Les avis sont possibles après la soirée, une fois ton paiement confirmé.';
          else if (!r.ok && !fail) fail = 'Envoi impossible (erreur ' + r.status + ').';
        });
      });
    }, Promise.resolve());
  }).then(function(){
    state.busy = false;
    if (fail) { state.msg = fail; render(); return; }
    state.flash = 'Merci, tes avis sont enregistrés.'; state.rv = null; state.screen = 'mine'; render();
  }).catch(function(){ state.busy = false; state.msg = 'Envoi impossible. Vérifie ta connexion.'; render(); });
}
function val(id){ var e = document.getElementById(id); return e ? e.value.trim() : ''; }
function sendLink(){
  var email = val('em'); state.form.em = email;
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { state.msg = 'Entre un email valide.'; render(); return; }
  state.busy = true; state.msg = ''; render();
  fetch(SB_URL + '/auth/v1/otp', { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email, create_user: true }) })
    .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ return { ok: r.ok, j: j }; }); })
    .then(function(x){
      state.busy = false;
      state.msg = x.ok ? 'sent' : (x.j && (x.j.msg || x.j.error_description || x.j.message) ? 'Erreur : ' + (x.j.msg || x.j.error_description || x.j.message) : 'Envoi impossible. Réessaie dans un instant.');
      render();
    })
    .catch(function(){ state.busy = false; state.msg = 'Envoi impossible. Vérifie ta connexion.'; render(); });
}
function saveProfile(){
  var u = state.session && jwtUser(state.session.access_token);
  if (!u) { state.screen = 'login'; render(); return; }
  captureForm();
  var f = state.form, prenom = (f.pn || '').trim(), age = parseInt(f.ag, 10), ville = (f.vi || '').trim(), wa = (f.wa || '').trim();
  if (!f.photoBlob && !f.photo_url) { state.msg = 'Ajoute ta photo pour continuer.'; render(); return; }
  if (!prenom || !ville || !wa || !age) { state.msg = 'Remplis le prénom, l\'âge, la ville et le WhatsApp.'; render(); return; }
  if (age < 18) { state.msg = 'Cotable est réservé aux femmes de 18 ans et plus.'; render(); return; }
  var body = { prenom: prenom, age: age, ville: ville, whatsapp: wa, metier: (f.me || '').trim() || null, newsletter: !!f.nl,
    fume: f.fume || null, alcool: f.alcool || null, bio: (f.bio || '').trim() || null };
  MULTI.forEach(function(k){ body[k] = f[k] || []; });
  var editing = !!state.profile;
  if (!editing) { body.id = u.id; body.email = u.email; }
  body.photo_url = f.photo_url || null;
  state.busy = true; state.msg = ''; render();
  refreshIfNeeded().then(function(){
    if (!f.photoBlob) return;
    var ppath = u.id + '/' + Date.now() + '.jpg';
    return authFetch('/storage/v1/object/photos/' + ppath, { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: f.photoBlob }).then(function(r){
      if (!r.ok) throw new Error('photo');
      body.photo_url = SB_URL + '/storage/v1/object/public/photos/' + ppath;
    });
  }).then(function(){
    var url = '/rest/v1/profiles' + (editing ? '?id=eq.' + encodeURIComponent(u.id) : '');
    return authFetch(url, { method: editing ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(body) });
  }).then(function(r){
    state.busy = false;
    if (!r.ok) { state.msg = 'Enregistrement impossible (erreur ' + r.status + ').'; render(); return; }
    var merged = {}; for (var k in (state.profile || {})) merged[k] = state.profile[k];
    for (var k2 in body) merged[k2] = body[k2];
    merged.id = u.id; state.profile = merged; goRet(); render();
  }).catch(function(){ state.busy = false; state.msg = 'Enregistrement impossible. Réessaie.'; render(); });
}

var fromLink = parseHash();
if (fromLink) { saveSession(fromLink); try { history.replaceState(null, '', location.pathname + location.search); } catch(e){} }
state.session = fromLink || loadSession();
render();
q('restaurants?select=id,name,gamme,service_fee,google_note&order=name')
  .then(function(rows){ state.restaurants = rows; render(); })
  .catch(function(err){ state.error = err.message; render(); });
refreshIfNeeded().then(loadProfile).then(function(){
  if (state.session && !state.profile && state.screen !== 'profile') state.screen = 'profile';
  render();
});
