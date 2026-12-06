var SB_URL = 'https://eqrwgycokydlxawhpcnp.supabase.co';
var SB_KEY = 'sb_publishable_RA94hrzTN7L-r2ZWdp7_4Q_4f_0jgCn';
var state = { screen: 'home', restaurants: null, soirees: null, menus: null, rest: null, soiree: null, error: '', session: null, profile: null, msg: '', busy: false, form: {}, activity: {}, month: '', sel: '', nb: 1, done: null, mates: null, reviews: [], mine: null, rv: null, flash: '', slot: '', agree: false, ag: { t: false, c: false, r: false }, mode: 'login', zoom: '', openAvis: {}, avis: {}, pm: [], guests: [], taken: {}, ret: '', done: null, rcpt: '', rmsg: '' };

function saveSession(s){ try { if (s) localStorage.setItem('cotable_s', JSON.stringify(s)); else localStorage.removeItem('cotable_s'); } catch(e){} }
function loadSession(){ try { return JSON.parse(localStorage.getItem('cotable_s') || 'null'); } catch(e){ return null; } }
function parseHash(){
  var h = location.hash ? location.hash.slice(1) : '';
  if (h.indexOf('access_token=') < 0) return null;
  var o = {}; h.split('&').forEach(function(kv){ var p = kv.split('='); o[p[0]] = decodeURIComponent(p[1] || ''); });
  if (!o.access_token) return null;
  return { access_token: o.access_token, refresh_token: o.refresh_token, expires_at: Math.floor(Date.now()/1000) + (+o.expires_in || 3600) };
}
function authFetch(path, opts){
  opts = opts || {}; opts.headers = opts.headers || {};
  opts.headers.apikey = SB_KEY;
  if (state.session) opts.headers.Authorization = 'Bearer ' + state.session.access_token;
  return fetch(SB_URL + path, opts);
}
function jwtUser(tok){
  try { var p = tok.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'); var j = JSON.parse(decodeURIComponent(escape(atob(p)))); return { id: j.sub, email: j.email }; } catch(e){ return null; }
}
function refreshIfNeeded(){
  var s = state.session;
  if (!s) return Promise.resolve();
  if (s.expires_at - 60 > Date.now()/1000) return Promise.resolve();
  if (!s.refresh_token) { state.session = null; saveSession(null); return Promise.resolve(); }
  return fetch(SB_URL + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: s.refresh_token }) })
    .then(function(r){ if (!r.ok) throw new Error('x'); return r.json(); })
    .then(function(j){ state.session = { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: Math.floor(Date.now()/1000) + (j.expires_in || 3600) }; saveSession(state.session); })
    .catch(function(){ state.session = null; saveSession(null); });
}
function loadProfile(){
  var u = state.session && jwtUser(state.session.access_token);
  if (!u) { state.profile = null; return Promise.resolve(); }
  return authFetch('/rest/v1/profiles?select=*&id=eq.' + encodeURIComponent(u.id)).then(function(r){
    if (r.status === 401) { state.session = null; saveSession(null); return []; }
    return r.json();
  }).then(function(rows){ state.profile = (rows && rows[0]) || null; }).catch(function(){ state.profile = null; });
}

function esc(t){ return String(t == null ? '' : t).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function q(path){
  return fetch(SB_URL + '/rest/v1/' + path, { headers: { apikey: SB_KEY } }).then(function(r){
    if (!r.ok) throw new Error('Erreur ' + r.status);
    return r.json();
  });
}
var MOIS = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
var JOURS = ['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
function fmtDate(iso){
  var p = String(iso).split('-'); var d = new Date(Date.UTC(+p[0], +p[1]-1, +p[2]));
  var j = JOURS[d.getUTCDay()]; j = j.charAt(0).toUpperCase() + j.slice(1);
  return j + ' ' + (+p[2]) + ' ' + MOIS[+p[1]-1] + ' ' + p[0];
}
function gammeLabel(g){ return g === 'luxe' ? 'Luxe' : (g === 'moyenne' ? 'Moyenne' : 'Normale'); }
function topBar(){
  var acc = '';
  if (state.session) acc = '<span style="float:right">' + (state.profile ? '<a href="#" data-act="editprofile" style="color:#FFC83D">' + esc(state.profile.prenom) + '</a> · ' : '') + '<a href="#" data-act="logout" style="color:#CBB8F0">Déconnexion</a></span>';
  else return '<div style="height:12px"></div>';
  return '<div class="top">' + acc + '</div>';
}
function footer(home){ return home ? '<div class="foot" style="font-size:11px;padding:12px 24px 24px">Cotable, un service de Morocco Hospitality Services, agence de voyage, DMC, événementiel.</div>' : ''; }

function viewHome(){
  var h = topBar() + '<div class="pad">';
  h += '<h1 style="font-size:40px;line-height:1.05;letter-spacing:-0.03em;margin-top:12px">Tu cherches de la compagnie ?</h1>';
  h += '<p class="grad" style="margin:4px 0 0;font-family:\'Bricolage Grotesque\',sans-serif;font-weight:800;font-size:52px;line-height:1.05;letter-spacing:-0.03em">Rejoins une table.</p>';
  h += '<p style="margin:14px 0 0"><span class="pill" style="font-size:16px;padding:6px 16px">100 % filles</span></p>';
  h += '<div style="margin:20px 0;padding:14px 16px;border-left:5px solid #FF2E93;border-radius:0 16px 16px 0;background:rgba(43,19,86,.7)"><p style="margin:0;font-size:20px;font-weight:800;line-height:1.3">Pas besoin de connaître quelqu\'un,<br><span style="color:#FFC83D">juste l\'envie de rencontrer.</span><br><span style="font-size:16px;font-weight:700;color:#CBB8F0">Entre filles, en toute sécurité.</span></p></div>';
  if (!state.session) h += authButtons();
  h += '<h2 style="font-size:30px;color:#FFC83D;margin:24px 0 14px">Choisis ton restaurant</h2>';
  if (state.error) h += '<div class="err">Impossible de charger les restaurants. ' + esc(state.error) + '</div>';
  else if (!state.restaurants) h += '<p class="muted">Chargement…</p>';
  else if (!state.restaurants.length) h += '<p class="muted">Aucun restaurant pour le moment.</p>';
  else state.restaurants.forEach(function(r, i){
    h += '<button class="card" data-act="rest" data-i="' + i + '"><span style="font-family:\'Bricolage Grotesque\',sans-serif;font-weight:800;font-size:22px">' + esc(r.name) + '</span>';
    if (r.google_note) h += '<br><span style="color:#FFC83D">★ ' + esc(String(r.google_note).replace('.', ',')) + '</span> <span class="muted">sur Google</span>';
    h += '</button>';
  });
  if (state.session && state.profile) h += '<button data-act="mine" style="width:100%;min-height:54px;margin-top:8px;border:2px solid #4A2A8A;border-radius:16px;background:transparent;color:#FFC83D;font-weight:800;font-size:17px">Mes soirées et mes avis</button>';
  h += '</div>' + footer(true);
  return h;
}

function monthLabel(ym){ var p = ym.split('-'); return MOIS[+p[1]-1].charAt(0).toUpperCase() + MOIS[+p[1]-1].slice(1) + ' ' + p[0]; }
function shiftMonth(ym, d){ var p = ym.split('-'); var t = new Date(Date.UTC(+p[0], +p[1]-1+d, 1)); return t.getUTCFullYear() + '-' + ('0' + (t.getUTCMonth()+1)).slice(-2); }
var CLOSED = ['complet','full','closed','ferme','annule','cancelled'];
function hr(t){ return String(t).slice(0, 2) + 'h'; }
function stars(n){ var t = ''; for (var i = 1; i <= 5; i++) t += i <= n ? '★' : '☆'; return t; }
function viewReviews(){
  var rv = state.reviews || [];
  if (!rv.length) return '';
  var sum = 0; rv.forEach(function(x){ sum += Number(x.rating) || 0; });
  var avg = (sum / rv.length).toFixed(1).replace('.', ',');
  var h = '<h3 style="font-size:22px;margin:22px 0 4px">Avis des filles</h3><p style="margin:0 0 12px;color:#FFC83D;font-weight:800">★ ' + esc(avg) + ' <span class="muted" style="font-weight:400">· ' + rv.length + ' avis</span></p>';
  rv.slice(0, 3).forEach(function(x){
    h += '<div class="card" style="cursor:default"><span style="color:#FFC83D">' + stars(x.rating) + '</span> <span class="muted">· ' + esc(x.prenom || '') + '</span>' + (x.comment ? '<p style="margin:6px 0 0">' + esc(x.comment) + '</p>' : '') + '</div>';
  });
  return h;
}
function viewRest(){
  var r = state.rest;
  var h = topBar() + '<div class="pad"><button class="back" data-act="home">Retour</button>';
  h += '<h2 style="font-size:30px;color:#FFC83D;margin:8px 0 4px">' + esc(r.name) + '</h2>';
  if (r.google_note) h += '<p style="margin:0 0 8px;color:#FFC83D">★ ' + esc(String(r.google_note).replace('.', ',')) + ' <span class="muted">sur Google</span></p>';
  var crowd = (state.soirees || []).some(function(s){ return state.activity[s.id]; });
  if (crowd) h += '<p style="margin:0 0 10px"><span class="pill" style="background:#3DDC84;color:#0B2A1A">● Déjà du monde</span></p>';
  h += '<p class="muted" style="margin:0 0 14px">Choisis la date de ta soirée.</p>';
  if (state.error) h += '<div class="err">' + esc(state.error) + '</div>';
  else if (!state.soirees) h += '<p class="muted">Chargement…</p>';
  else if (!state.soirees.length) h += '<p class="muted">Aucune soirée prévue pour le moment.</p>';
  else {
    var byDate = {};
    state.soirees.forEach(function(s, i){ byDate[s.date] = i; });
    var ym = state.month, p = ym.split('-');
    var first = new Date(Date.UTC(+p[0], +p[1]-1, 1));
    var lead = (first.getUTCDay() + 6) % 7;
    var days = new Date(Date.UTC(+p[0], +p[1], 0)).getUTCDate();
    h += '<div class="card" style="cursor:default;padding:14px">';
    h += '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px"><button class="back" data-act="cal" data-d="-1" aria-label="Mois précédent" style="min-width:44px">‹</button><b style="font-size:18px">' + esc(monthLabel(ym)) + '</b><button class="back" data-act="cal" data-d="1" aria-label="Mois suivant" style="min-width:44px">›</button></div>';
    h += '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;text-align:center">';
    ['L','M','M','J','V','S','D'].forEach(function(d){ h += '<div class="muted" style="font-size:12px">' + d + '</div>'; });
    for (var k = 0; k < lead; k++) h += '<div></div>';
    for (var d = 1; d <= days; d++) {
      var iso = ym + '-' + ('0' + d).slice(-2);
      var idx = byDate[iso];
      var base = 'min-height:42px;border-radius:12px;border:0;font-weight:800;font-size:15px;font-family:inherit;';
      if (idx === undefined || CLOSED.indexOf(String(state.soirees[idx].status || '').toLowerCase()) >= 0) {
        h += '<div style="' + base + 'background:#24104A;color:#8A76B8;text-decoration:line-through;display:flex;align-items:center;justify-content:center">' + d + '</div>';
      } else {
        var busy = state.activity[state.soirees[idx].id];
        var col = busy ? 'background:#3DDC84;color:#0B2A1A;' : 'background:#FF2E93;color:#FFFFFF;';
        h += '<button data-act="soiree" data-i="' + idx + '" aria-label="' + esc(fmtDate(iso)) + (busy ? ', déjà du monde' : ', disponible') + '" style="' + base + col + 'cursor:pointer">' + d + '</button>';
      }
    }
    h += '</div>';
    h += '<div class="muted" style="margin-top:12px;display:flex;flex-wrap:wrap;gap:12px;font-size:13px"><span><span style="display:inline-block;width:12px;height:12px;border-radius:4px;background:#FF2E93;vertical-align:-1px"></span> Table disponible</span><span><span style="display:inline-block;width:12px;height:12px;border-radius:4px;background:#3DDC84;vertical-align:-1px"></span> Déjà du monde</span><span><span style="display:inline-block;width:12px;height:12px;border-radius:4px;background:#24104A;border:1px solid #4A2A8A;vertical-align:-1px"></span> Pas de table</span></div>';
    h += '</div>';
  }
  h += '</div>' + footer();
  return h;
}

function isActive(s){ return !!(state.activity[s.id] && s.arrival_time); }
function headTable(back){
  var r = state.rest, s = state.soiree;
  var h = topBar() + '<div class="pad"><button class="back" data-act="' + back + '">Retour</button>';
  h += '<h2 style="font-size:28px;color:#FFC83D;margin:8px 0 4px">' + esc(r.name) + '</h2>';
  h += '<p style="margin:0 0 4px;font-weight:700">' + esc(fmtDate(s.date)) + '</p>';
  return h;
}
function authButtons(){
  return '<div style="display:flex;gap:10px;margin:0 0 16px"><button data-act="signup" style="flex:1;min-height:50px;border:0;border-radius:16px;background:#FF2E93;color:#FFFFFF;font-weight:800;font-size:16px">Je m\'inscris</button><button data-act="login" style="flex:1;min-height:50px;border:2px solid #4A2A8A;border-radius:16px;background:transparent;color:#FFC83D;font-weight:800;font-size:16px">J\'ai déjà un compte</button></div>';
}
function bigBtn(act, label, on){
  return '<button data-act="' + act + '" style="width:100%;min-height:54px;border:0;border-radius:16px;background:' + (on ? '#FF2E93' : '#4A2A8A') + ';color:' + (on ? '#FFFFFF' : '#CBB8F0') + ';font-weight:800;font-size:17px">' + label + '</button>';
}
function checkRow(k, label, extra){
  var on = !!state.ag[k];
  return '<div style="margin:0 0 10px"><button data-act="agree" data-k="' + k + '" aria-pressed="' + (on ? 'true' : 'false') + '" style="display:flex;gap:12px;align-items:center;width:100%;text-align:left;min-height:56px;padding:10px 14px;border:2px solid ' + (on ? '#3DDC84' : '#4A2A8A') + ';border-radius:16px;background:#2B1356;color:#FFFFFF;font-size:16px;font-weight:700"><span style="font-size:24px;color:#3DDC84">' + (on ? '☑' : '☐') + '</span><span>' + label + '</span></button>' + (extra || '') + '</div>';
}
function legalChecks(){
  var cgu = '<details style="margin:6px 4px 0"><summary class="muted" style="cursor:pointer">Lire les conditions générales</summary><p class="muted" style="margin:6px 0 0">Texte des conditions générales de Cotable : à insérer après relecture par un avocat.</p></details>';
  var reg = '<details style="margin:6px 4px 0"><summary class="muted" style="cursor:pointer">Lire le règlement intérieur</summary><p class="muted" style="margin:6px 0 0">Règlement intérieur de ' + esc(state.rest.name) + ' : texte à insérer (à fournir par le restaurant).</p></details>';
  return checkRow('c', 'J\'accepte les conditions générales de Cotable et le règlement intérieur de ' + esc(state.rest.name) + ', et je suis responsable de mes actes dans le restaurant.', cgu + reg);
}
function conditionsRed(){
  return '<div style="margin:0 0 16px;padding:14px 16px;border-radius:16px;background:#3A0F25;border:2px solid #FF5C5C"><b style="color:#FF8A8A">Conditions d\'annulation et de paiement</b><ul style="margin:8px 0 0;padding-left:20px;color:#FFFFFF;font-size:15px"><li>Annulation gratuite jusqu\'à 48 heures avant la soirée.</li><li>Tolérance de retard : 30 minutes.</li><li>Tu as 2 heures après ta réservation pour envoyer ton reçu de virement.</li></ul></div>';
}
function seatsLine(s){
  var taken = state.taken[s.id] || 0, left = Math.max(0, Number(s.places) - taken);
  return '<p style="margin:0 0 16px;font-weight:800;font-size:18px">Arrivée à <span style="color:#3DDC84">' + esc(hr(s.arrival_time)) + '</span></p><div class="card" style="cursor:default;border-color:#3DDC84"><b>' + taken + ' place' + (taken > 1 ? 's' : '') + ' prise' + (taken > 1 ? 's' : '') + '</b> · il en reste <b style="color:#3DDC84">' + left + '</b> sur ' + esc(s.places) + '</div>';
}
function maxNb(){
  var s = state.soiree, taken = isActive(s) ? (state.taken[s.id] || 0) : 0;
  return Math.max(1, Math.min(4, Number(s.places) - taken));
}
function viewTable(){
  var s = state.soiree;
  var h = headTable('rest-back') + seatsLine(s);
  if (!state.session) {
    var tk = Math.min(3, state.taken[s.id] || 0), bl = '';
    for (var q2 = 0; q2 < tk; q2++) bl += '<div class="card" style="cursor:default;filter:blur(5px);opacity:.75;user-select:none" aria-hidden="true"><span style="display:inline-block;width:56px;height:56px;border-radius:50%;background:#7A5BC0;vertical-align:middle;margin-right:10px"></span><b style="font-size:18px">Prénom</b> <span class="muted">· 2? ans · Marrakech</span><p style="margin:8px 0 0;color:#FFC83D">★ 4,5 <span class="muted">(avis)</span></p><p style="margin:8px 0 0;font-style:italic">« Elle aime danser, voyager… »</p></div>';
    h += '<div style="margin:0 0 16px;padding:18px 16px;border-radius:20px;background:linear-gradient(135deg,#FFC83D,#FF2E93);color:#1B0B3A;text-align:center"><p style="margin:0 0 6px;font-family:\'Bricolage Grotesque\',sans-serif;font-weight:800;font-size:26px;line-height:1.15">Viens voir les filles de cette table</p><p style="margin:0;font-weight:700;font-size:16px">Leurs profils, leurs goûts, leurs avis. Inscris-toi ou connecte-toi pour les découvrir.</p></div>' + bl + authButtons();
  } else {
    if (state.mates === null) h += '<p class="muted">Chargement…</p>';
    else if (!state.mates.length) h += '<p class="muted">Tu seras la première sur cette table.</p>';
    else h += viewMates();
    h += checkRow('t', 'Je suis d\'accord pour rejoindre cette table') + legalChecks();
    if (state.msg) h += '<div class="err" style="margin-bottom:12px">' + esc(state.msg) + '</div>';
    h += bigBtn('gomenu', 'Continuer', state.ag.t && state.ag.c && state.ag.r);
  }
  return h + '</div>';
}
function viewHour(){
  var s = state.soiree;
  var h = headTable('rest-back');
  h += '<p class="muted" style="margin:0 0 16px">Personne n\'est encore inscrit : tu es la première. ' + esc(s.places) + ' places maximum.</p>';
  if (!state.session) h += '<p class="muted" style="margin:0 0 12px">Inscris-toi ou connecte-toi pour continuer.</p>' + authButtons();
  else {
    h += '<h3 style="font-size:22px;margin:0 0 4px">Choisis ton heure</h3><p class="muted" style="margin:0 0 10px">Ton heure sera celle de la table.</p><div style="margin-bottom:18px">';
    ['19:00','20:00','21:00'].forEach(function(t){ var on = state.slot === t; h += '<button data-act="slot" data-v="' + t + '" aria-pressed="' + (on ? 'true' : 'false') + '" style="' + chipStyle(on) + ';font-size:17px;padding:0 22px">' + hr(t) + '</button>'; });
    h += '</div>' + legalChecks();
    if (state.msg) h += '<div class="err" style="margin-bottom:12px">' + esc(state.msg) + '</div>';
    h += bigBtn('gomenu', 'Continuer', !!state.slot && state.ag.c && state.ag.r);
  }
  return h + '</div>';
}
function priceOf(l){ var p = 0; (state.menus || []).forEach(function(m){ if (m.letter === l) p = Number(m.price_mad); }); return p; }
function totalNow(){
  var fee = Number(state.rest.service_fee || 0), t = 0;
  state.pm.forEach(function(l){ t += priceOf(l) + fee; });
  return t;
}
var GI = 'width:100%;min-height:46px;padding:0 12px;border:2px solid #4A2A8A;border-radius:12px;background:#24104A;color:#FFFFFF;font-size:16px;font-family:inherit;margin:0 0 8px';
function viewMenu(){
  var r = state.rest, s = state.soiree, active = isActive(s);
  var fee = Number(r.service_fee || 0);
  var h = headTable('menu-back');
  h += '<p class="muted" style="margin:0 0 16px">Arrivée à ' + esc(hr(active ? s.arrival_time : state.slot)) + '</p>';
  h += '<h3 style="font-size:22px;margin:0 0 10px">Combien de personnes ?</h3>';
  h += '<div style="display:flex;align-items:center;gap:16px;margin:0 0 6px"><button data-act="nb" data-d="-1" aria-label="Moins" style="width:52px;height:52px;border-radius:16px;border:2px solid #4A2A8A;background:#2B1356;color:#FFC83D;font-size:26px;font-weight:800">−</button><b style="font-size:26px;min-width:30px;text-align:center">' + state.nb + '</b><button data-act="nb" data-d="1" aria-label="Plus" style="width:52px;height:52px;border-radius:16px;border:2px solid #4A2A8A;background:#2B1356;color:#FFC83D;font-size:26px;font-weight:800">+</button></div>';
  h += '<p class="muted" style="margin:0 0 18px">Tu réserves et tu paies pour toutes les personnes. Maximum ' + maxNb() + '.</p>';
  h += '<h3 style="font-size:22px;margin:0 0 10px">Les menus</h3>';
  if (state.error) h += '<div class="err">' + esc(state.error) + '</div>';
  else if (!state.menus) h += '<p class="muted">Chargement…</p>';
  else {
    state.menus.forEach(function(m){
      h += '<div class="card" style="cursor:default"><span class="pill">Menu ' + esc(m.letter) + '</span> <span style="font-weight:800;font-size:18px">' + esc(m.name) + '</span><span class="muted" style="display:block;margin:8px 0">' + esc(m.description || '') + '</span><span class="price" style="font-size:24px">' + esc(m.price_mad) + ' MAD</span> <span class="muted">· hors boisson, par personne</span></div>';
    });
    for (var i = 0; i < state.nb; i++) {
      h += '<div class="card" style="cursor:default"><b style="font-size:18px">' + (i === 0 ? 'Toi' : 'Personne ' + (i + 1)) + '</b><p class="muted" style="margin:6px 0 8px">Choisis son menu</p><div>';
      state.menus.forEach(function(m){ var on = state.pm[i] === m.letter; h += '<button data-act="pickp" data-p="' + i + '" data-l="' + esc(m.letter) + '" aria-pressed="' + (on ? 'true' : 'false') + '" style="' + chipStyle(on) + '">Menu ' + esc(m.letter) + '</button>'; });
      h += '</div>';
      if (i > 0) {
        var g = state.guests[i - 1] || {};
        h += '<p class="muted" style="margin:10px 0 6px">Ses informations</p>';
        h += '<input id="g' + i + '_pn" value="' + esc(g.pn || '') + '" placeholder="Prénom" style="' + GI + '"><input id="g' + i + '_nm" value="' + esc(g.nm || '') + '" placeholder="Nom" style="' + GI + '"><input id="g' + i + '_ag" value="' + esc(g.ag || '') + '" type="number" inputmode="numeric" placeholder="Âge" style="' + GI + '"><input id="g' + i + '_wa" value="' + esc(g.wa || '') + '" type="tel" inputmode="tel" placeholder="WhatsApp" style="' + GI + '">';
      }
      h += '</div>';
    }
  }
  h += '<p class="muted" style="margin:0 0 16px">Frais de service : ' + esc(fee) + ' MAD par personne.</p>';
  h += conditionsRed();
  if (state.msg) h += '<div class="err" style="margin-bottom:12px">' + esc(state.msg) + '</div>';
  h += '<div style="position:sticky;bottom:0;margin:0 -24px -32px;padding:12px 24px 20px;background:#1B0B3A;border-top:1px solid #3A2370"><p style="margin:0 0 8px;font-weight:800;font-size:18px">Total : <span style="color:#FFC83D">' + totalNow() + ' MAD</span> <span class="muted" style="font-weight:400;font-size:13px">(menus + frais de service)</span></p>' + bigBtn('book', state.busy ? 'Enregistrement…' : 'Réserver', !state.busy) + '</div>';
  return h + '</div>';
}
function viewDone(){
  var d = state.done, r = state.rest;
  var h = topBar() + '<div class="pad"><h2 style="font-size:30px;color:#FFC83D;margin:8px 0 12px">Ta réservation</h2>';
  h += '<div class="card" style="cursor:default"><span class="pill">' + (d.sent ? 'Reçu envoyé · en attente de confirmation' : 'En attente de paiement') + '</span><p style="margin:10px 0 4px;font-weight:800;font-size:18px">' + esc(r.name) + '</p><p style="margin:0 0 4px">' + esc(fmtDate(d.date)) + ' · ' + esc(hr(d.time)) + '</p>';
  d.pm.forEach(function(l, i){ h += '<p class="muted" style="margin:0 0 2px">' + (i === 0 ? 'Toi' : esc((d.guests[i - 1] && d.guests[i - 1].pn) || 'Personne ' + (i + 1))) + ' · Menu ' + esc(l) + '</p>'; });
  h += '<p style="margin:10px 0 0"><span class="price">' + esc(d.total) + ' MAD</span></p></div>';
  h += conditionsRed();
  h += '<div class="card" style="cursor:default"><b style="font-size:18px">Paiement par virement</b><p style="margin:8px 0 4px">Bénéficiaire : <b>Morocco Hospitality Services (MHS)</b></p><p style="margin:0 0 4px">RIB : <span class="muted">(coordonnées bancaires de MHS à insérer)</span></p><p style="margin:0 0 4px">Montant : <b style="color:#FFC83D">' + esc(d.total) + ' MAD</b></p><p style="margin:0">Référence à mettre : <b style="color:#3DDC84;letter-spacing:.05em">' + esc(d.code) + '</b></p></div>';
  h += '<p class="muted" style="margin:0 0 16px">Fais ton virement de préférence depuis l\'application de ta banque. Si ta banque est la même que celle de MHS, le virement est visible tout de suite et ta place est confirmée plus vite.</p>';
  if (d.sent) {
    h += '<div class="card" style="cursor:default;border-color:#FFC83D"><b>Reçu bien reçu.</b><p style="margin:8px 0 0">Ta réservation n\'est pas encore confirmée. Elle le sera dès que l\'argent sera arrivé sur le compte de MHS, ce qui peut prendre jusqu\'à 2 heures.</p></div>';
  } else {
    h += '<h3 style="font-size:20px;margin:0 0 8px">Envoie ton reçu</h3><p class="muted" style="margin:0 0 10px">Photo ou fichier, dans les 2 heures. Même après l\'envoi, ta place n\'est confirmée qu\'une fois l\'argent arrivé sur le compte.</p>';
    h += '<input id="rf" type="file" accept="image/*,application/pdf" style="width:100%;margin:0 0 10px;color:#CBB8F0">';
    if (state.rmsg) h += '<div class="err" style="margin-bottom:12px">' + esc(state.rmsg) + '</div>';
    h += bigBtn('sendreceipt', state.busy ? 'Envoi…' : 'Envoyer mon reçu', !state.busy);
  }
  h += '<div style="height:12px"></div><button data-act="mine" style="width:100%;min-height:50px;margin-bottom:10px;border:2px solid #4A2A8A;border-radius:16px;background:transparent;color:#FFC83D;font-weight:800;font-size:16px">Mes soirées</button><button data-act="home" style="width:100%;min-height:50px;border:0;background:transparent;color:#CBB8F0;font-weight:700;font-size:16px">Retour à l\'accueil</button>';
  return h + '</div>';
}
var INPUT = 'width:100%;min-height:50px;padding:0 14px;border:2px solid #4A2A8A;border-radius:14px;background:#2B1356;color:#FFFFFF;font-size:16px;font-family:inherit;margin:0 0 12px';
function viewLogin(){
  var h = topBar() + '<div class="pad"><button class="back" data-act="home">Retour</button>';
  h += '<h2 style="font-size:30px;color:#FFC83D;margin:8px 0 8px">' + (state.mode === 'signup' ? 'Inscription' : 'Connexion') + '</h2>';
  if (state.msg === 'sent') {
    h += '<div class="card" style="cursor:default"><b>Regarde tes emails.</b><p class="muted" style="margin:8px 0 0">Nous t\'avons envoyé un lien. Touche-le pour te connecter. Pense à vérifier tes spams.</p></div>';
    return h + '</div>' + footer();
  }
  h += '<p class="muted" style="margin:0 0 16px">' + (state.mode === 'signup' ? 'Entre ton email. Tu recevras un lien, puis tu crées ton profil.' : 'Entre ton email. Tu recevras un lien pour te connecter, sans mot de passe.') + '</p>';
  if (state.msg) h += '<div class="err" style="margin-bottom:12px">' + esc(state.msg) + '</div>';
  h += '<input id="em" value="' + esc(state.form.em || '') + '" type="email" inputmode="email" autocomplete="email" placeholder="ton@email.com" style="' + INPUT + '">';
  h += '<button data-act="send" style="width:100%;min-height:54px;border:0;border-radius:16px;background:#FF2E93;color:#FFFFFF;font-weight:800;font-size:17px">' + (state.busy ? 'Envoi…' : 'Recevoir mon lien') + '</button>' + '<p style="text-align:center;margin:16px 0 0"><a href="#" data-act="' + (state.mode === 'signup' ? 'login' : 'signup') + '">' + (state.mode === 'signup' ? 'J\'ai déjà un compte' : 'Pas encore de compte ? Je m\'inscris') + '</a></p>';
  return h + '</div>' + footer();
}
var OPT = {
  fume: ['Non','Parfois','Oui'], alcool: ['Jamais','Rarement','En soirée','Souvent'],
  ambiance: ['Calme','Sociable'], sortie: ['Danse','Discussion','Dîner tranquille'],
  interets: ['Voyages','Cuisine','Sport','Mode','Musique','Cinéma','Lecture'],
  langues: ['Arabe','Français','Anglais','Espagnol'], venue: ['Seule','Avec une amie'],
  cherche: ['Rencontrer du monde','Fêter quelque chose','Passer un bon moment']
};
var MULTI = ['ambiance','sortie','interets','langues','venue','cherche'];
function chipStyle(on){ return 'min-height:44px;padding:0 16px;margin:0 8px 8px 0;border-radius:99px;font-weight:700;font-size:15px;border:2px solid ' + (on ? '#FF2E93' : '#4A2A8A') + ';background:' + (on ? '#FF2E93' : '#2B1356') + ';color:#FFFFFF'; }
function chipRow(title, k){
  var h = '<p style="margin:14px 0 8px;font-weight:700">' + title + '</p><div>';
  OPT[k].forEach(function(v){
    var on = MULTI.indexOf(k) >= 0 ? (state.form[k] || []).indexOf(v) >= 0 : state.form[k] === v;
    h += '<button data-act="chip" data-k="' + k + '" data-v="' + esc(v) + '" aria-pressed="' + (on ? 'true' : 'false') + '" style="' + chipStyle(on) + '">' + esc(v) + '</button>';
  });
  return h + '</div>';
}
function captureForm(){
  ['pn','ag','vi','wa','me','bio'].forEach(function(id){ var e = document.getElementById(id); if (e) state.form[id] = e.value; });
  var nl = document.getElementById('nl'); if (nl) state.form.nl = nl.checked;
}
function avatar(url, name, size){
  var s = size || 56, st = 'width:' + s + 'px;height:' + s + 'px;border-radius:50%;flex:none;';
  if (url) return '<button data-act="zoom" data-src="' + esc(url) + '" aria-label="Agrandir la photo" style="' + st + 'padding:0;border:2px solid #FF2E93;overflow:hidden;background:#24104A"><img src="' + esc(url) + '" alt="" style="width:100%;height:100%;object-fit:cover;display:block"></button>';
  return '<span style="' + st + 'display:inline-flex;align-items:center;justify-content:center;background:#4A2A8A;color:#FFFFFF;font-weight:800;font-size:' + Math.round(s / 2.4) + 'px">' + esc((name || '?').charAt(0).toUpperCase()) + '</span>';
}
function resizePhoto(file){
  return new Promise(function(res, rej){
    var url = URL.createObjectURL(file), im = new Image();
    im.onload = function(){
      var M = 640, k = Math.min(1, M / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k));
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      var data = c.toDataURL('image/jpeg', 0.82);
      c.toBlob(function(b){ b ? res({ blob: b, data: data }) : rej(new Error('x')); }, 'image/jpeg', 0.82);
    };
    im.onerror = function(){ URL.revokeObjectURL(url); rej(new Error('x')); };
    im.src = url;
  });
}
document.addEventListener('change', function(e){
  if (!e.target || e.target.id !== 'pf') return;
  var f = e.target.files && e.target.files[0]; if (!f) return;
  captureForm();
  resizePhoto(f).then(function(r){ state.form.photoBlob = r.blob; state.form.photoData = r.data; state.msg = ''; render(); })
    .catch(function(){ state.msg = 'Cette photo ne peut pas être lue. Essaie une autre photo.'; render(); });
});
function viewProfile(){
  var editing = !!state.profile;
  var h = topBar() + '<div class="pad">' + (editing ? '<button class="back" data-act="home">Retour</button>' : '') + '<h2 style="font-size:30px;color:#FFC83D;margin:8px 0 8px">' + (editing ? 'Mon profil' : 'Ton profil') + '</h2>';
  h += '<p class="muted" style="margin:0 0 16px">Présente-toi aux autres filles de la table. Elles verront ces infos, sauf ton WhatsApp et ton email. Tout est facultatif sauf prénom, âge, ville et WhatsApp.</p>';
  if (state.msg) h += '<div class="err" style="margin-bottom:12px">' + esc(state.msg) + '</div>';
  var shown = state.form.photoData || state.form.photo_url || '';
  h += '<div style="display:flex;align-items:center;gap:14px;margin:0 0 16px">' + (shown ? '<img src="' + esc(shown) + '" alt="Ta photo" style="width:88px;height:88px;border-radius:50%;object-fit:cover;border:3px solid #FF2E93">' : '<span style="width:88px;height:88px;border-radius:50%;background:#2B1356;border:2px dashed #FF2E93;display:inline-flex;align-items:center;justify-content:center;font-size:32px">📷</span>') + '<div style="flex:1"><p style="margin:0 0 6px;font-weight:800">Ta photo <span style="color:#FF2E93">(obligatoire)</span></p><label for="pf" style="display:inline-block;min-height:44px;line-height:44px;padding:0 16px;border-radius:14px;background:#FF2E93;color:#FFFFFF;font-weight:800;cursor:pointer">' + (shown ? 'Changer ma photo' : 'Ajouter ma photo') + '</label><input id="pf" type="file" accept="image/*" style="position:absolute;opacity:0;width:1px;height:1px"></div></div><p class="muted" style="margin:-6px 0 16px">Les filles de ta table pourront voir ta photo, comme toi la leur.</p>';
  h += '<input id="pn" value="' + esc(state.form.pn || '') + '" placeholder="Prénom" autocomplete="given-name" style="' + INPUT + '">';
  h += '<input id="ag" value="' + esc(state.form.ag || '') + '" type="number" inputmode="numeric" placeholder="Âge" style="' + INPUT + '">';
  h += '<input id="vi" value="' + esc(state.form.vi || '') + '" placeholder="Ville" autocomplete="address-level2" style="' + INPUT + '">';
  h += '<input id="wa" value="' + esc(state.form.wa || '') + '" type="tel" inputmode="tel" placeholder="WhatsApp (ex. +212 6…) · reste privé" autocomplete="tel" style="' + INPUT + '">';
  h += '<input id="me" value="' + esc(state.form.me || '') + '" placeholder="Métier ou études (facultatif)" style="' + INPUT + '">';
  h += chipRow('Ambiance (plusieurs choix possibles)', 'ambiance');
  h += chipRow('Ce que j\'aime en sortie', 'sortie');
  h += chipRow('Je fume ?', 'fume');
  h += chipRow('Alcool ?', 'alcool');
  h += chipRow('Mes centres d\'intérêt', 'interets');
  h += chipRow('Langues parlées', 'langues');
  h += chipRow('Je viens…', 'venue');
  h += chipRow('Ce que je cherche ce soir', 'cherche');
  h += '<p style="margin:14px 0 8px;font-weight:700">Une phrase sur moi (facultatif)</p>';
  h += '<textarea id="bio" maxlength="140" rows="2" placeholder="Ex. : j\'adore danser et rencontrer du monde" style="' + INPUT + ';padding:12px 14px;min-height:80px">' + esc(state.form.bio || '') + '</textarea>';
  h += '<label style="display:flex;gap:10px;align-items:flex-start;margin:4px 0 16px"><input id="nl" type="checkbox"' + (state.form.nl ? ' checked' : '') + ' style="width:22px;height:22px;margin-top:2px"><span class="muted">Je veux recevoir les nouvelles soirées (facultatif).</span></label>';
  h += '<button data-act="saveprofile" style="width:100%;min-height:54px;border:0;border-radius:16px;background:#FF2E93;color:#FFFFFF;font-weight:800;font-size:17px">' + (state.busy ? 'Enregistrement…' : 'Enregistrer mon profil') + '</button>';
  return h + '</div>' + footer();
}
function fillForm(p){
  state.form = { photo_url: p.photo_url || '', pn: p.prenom || '', ag: p.age == null ? '' : String(p.age), vi: p.ville || '', wa: p.whatsapp || '', me: p.metier || '', nl: !!p.newsletter, bio: p.bio || '', fume: p.fume || '', alcool: p.alcool || '' };
  MULTI.forEach(function(k){ state.form[k] = Array.isArray(p[k]) ? p[k].slice() : []; });
}
function chipTxt(a){ return Array.isArray(a) ? a : (a ? [a] : []); }
