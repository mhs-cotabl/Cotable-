var SB_URL = 'https://eqrwgycokydlxawhpcnp.supabase.co';
var SB_KEY = 'sb_publishable_RA94hrzTN7L-r2ZWdp7_4Q_4f_0jgCn';
var SK = 'cotable_admin_s', SEEN = 'cotable_admin_seen';
var OK_STATUS = 'confirme', MIN_P = 2;
var CLOSED = ['complet','full','closed','ferme','annule','cancelled'];
var MOIS = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
var JOURS = ['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
var st = { revs: [], rf: 'all', fm: null, allRests: [], em: '', s: null, ok: null, busy: false, msg: '', tab: 'home', rests: [], rid: '', soirees: [], menus: [], list: [], profs: [], month: '', sel: '', toast: '', ask: '', view: '', search: '', open: {}, rp: false, loaded: false, seen: 0 };

function esc(t){ return String(t == null ? '' : t).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function saveS(s){ try { if (s) localStorage.setItem(SK, JSON.stringify(s)); else localStorage.removeItem(SK); } catch(e){} }
function loadS(){ try { return JSON.parse(localStorage.getItem(SK) || 'null'); } catch(e){ return null; } }
function todayIso(){ return new Date().toISOString().slice(0, 10); }
function fmtDate(iso){ var p = String(iso).split('-'); var d = new Date(Date.UTC(+p[0], +p[1]-1, +p[2])); var j = JOURS[d.getUTCDay()]; return j.charAt(0).toUpperCase() + j.slice(1) + ' ' + (+p[2]) + ' ' + MOIS[+p[1]-1] + ' ' + p[0]; }
function monthLabel(ym){ var p = ym.split('-'); return MOIS[+p[1]-1].charAt(0).toUpperCase() + MOIS[+p[1]-1].slice(1) + ' ' + p[0]; }
function shiftMonth(ym, d){ var p = ym.split('-'); var t = new Date(Date.UTC(+p[0], +p[1]-1+d, 1)); return t.getUTCFullYear() + '-' + ('0' + (t.getUTCMonth()+1)).slice(-2); }
function hr(t){ return String(t).slice(0, 2) + 'h'; }
function mad(n){ return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' MAD'; }
function codeOf(id){ return 'CT-' + String(id).replace(/-/g, '').slice(0, 6).toUpperCase(); }
function waLink(n){ var d = String(n || '').replace(/\D/g, ''); if (d.charAt(0) === '0') d = '212' + d.slice(1); return d ? 'https://wa.me/' + d : ''; }
function ago(ts){ if (!ts) return ''; var m = Math.round((Date.now() - new Date(ts).getTime()) / 60000); if (m < 1) return 'à l\'instant'; if (m < 60) return 'il y a ' + m + ' min'; if (m < 1440) return 'il y a ' + Math.round(m / 60) + ' h'; return 'il y a ' + Math.round(m / 1440) + ' j'; }

function api(path, opts){
  opts = opts || {}; opts.headers = opts.headers || {};
  opts.headers.apikey = SB_KEY;
  if (st.s) opts.headers.Authorization = 'Bearer ' + st.s.access_token;
  return fetch(SB_URL + path, opts);
}
function rpc(name, body){
  return api('/rest/v1/rpc/' + name, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) }).then(function(r){
    if (r.status === 401) { st.s = null; saveS(null); throw new Error('session'); }
    return r.json().catch(function(){ return null; }).then(function(j){ if (!r.ok) throw new Error((j && (j.message || j.hint)) || ('erreur ' + r.status)); return j; });
  });
}
function refreshTok(){
  var s = st.s; if (!s || !s.refresh_token || s.expires_at - 90 > Date.now() / 1000) return Promise.resolve();
  return fetch(SB_URL + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: s.refresh_token }) })
    .then(function(r){ if (!r.ok) throw new Error('x'); return r.json(); })
    .then(function(j){ st.s = { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: Math.floor(Date.now() / 1000) + (j.expires_in || 3600) }; saveS(st.s); })
    .catch(function(){ st.s = null; saveS(null); });
}
function pub(path){ return fetch(SB_URL + '/rest/v1/' + path, { headers: { apikey: SB_KEY } }).then(function(r){ if (!r.ok) throw new Error('Erreur ' + r.status); return r.json(); }); }

function login(){
  var em = (document.getElementById('em').value || '').trim(); st.em = em; var pw = document.getElementById('pw').value || '';
  if (!em || !pw) { st.msg = 'Entre ton email et ton mot de passe.'; render(); return; }
  st.busy = true; st.msg = ''; render();
  fetch(SB_URL + '/auth/v1/token?grant_type=password', { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: em, password: pw }) })
    .then(function(r){ return r.json().then(function(j){ return { ok: r.ok, j: j }; }); })
    .then(function(x){
      if (!x.ok) { st.busy = false; st.msg = 'Email ou mot de passe incorrect.'; render(); return; }
      st.s = { access_token: x.j.access_token, refresh_token: x.j.refresh_token, expires_at: Math.floor(Date.now() / 1000) + (x.j.expires_in || 3600) };
      saveS(st.s); st.busy = false; start();
    })
    .catch(function(){ st.busy = false; st.msg = 'Connexion impossible. Vérifie ta connexion internet.'; render(); });
}
function start(){
  st.ok = null; render();
  refreshTok().then(function(){ return rpc('is_admin'); }).then(function(ok){
    st.ok = ok === true; if (!st.ok) { render(); return; }
    try { st.seen = +localStorage.getItem(SEEN) || 0; } catch(e){}
    return loadAll();
  }).catch(function(e){ if (!st.s) { st.ok = null; } else { st.ok = false; st.msg = 'Erreur : ' + e.message; } render(); });
}
function loadAll(){
  var from = new Date(Date.now() - 60 * 86400000).toISOString().slice(0, 10);
  return Promise.all([
    rpc('admin_restaurants'),
    pub('soirees?select=id,date,arrival_time,places,status,restaurant_id&date=gte.' + from + '&order=date'),
    pub('menus?select=restaurant_id,letter,name,price_mad&order=letter'),
    rpc('admin_list'), rpc('admin_profiles'), rpc('admin_reviews').catch(function(){ return []; })
  ]).then(function(a){
    st.allRests = a[0]; st.rests = a[0].filter(function(r){ return r.active !== false; }); st.soirees = a[1]; st.menus = a[2]; st.list = a[3] || []; st.profs = a[4] || []; st.revs = a[5] || [];
    if ((!st.rid || !st.rests.some(function(r){ return String(r.id) === st.rid; })) && st.rests.length) st.rid = String(st.rests[0].id);
    if (!st.month) st.month = todayIso().slice(0, 7);
    st.loaded = true; render();
  });
}
function reload(){ return loadAll().catch(function(e){ st.toast = 'Mise à jour impossible : ' + e.message; render(); }); }

/* ---------- données ---------- */
function rest(){ var r = null; st.rests.forEach(function(x){ if (String(x.id) === st.rid) r = x; }); return r || { name: '', service_fee: 0 }; }
function restOf(id){ var r = null; st.rests.forEach(function(x){ if (String(x.id) === String(id)) r = x; }); return r || { name: '', service_fee: 0 }; }
function rowFor(iso){ var o = null; st.soirees.forEach(function(s){ if (String(s.restaurant_id) === st.rid && s.date === iso) o = s; }); return o; }
function isOpenRow(s){ return !!s && CLOSED.indexOf(String(s.status || '').toLowerCase()) < 0; }
function resOf(s){ return st.list.filter(function(x){ return String(x.res.soiree_id) === String(s.id); }); }
function active(x){ return x.res.payment_status !== 'annule'; }
function isPaid(x){ return x.res.payment_status !== 'en_attente' && x.res.payment_status !== 'annule'; }
function soOf(x){ var o = null; st.soirees.forEach(function(s){ if (String(s.id) === String(x.res.soiree_id)) o = s; }); return o; }
function paidN(so){ var n = 0; if (so) resOf(so).forEach(function(x){ if (active(x) && isPaid(x)) n += persons(x); }); return n; }
function tableOk(so){ return paidN(so) >= MIN_P; }
function persons(x){ return Number(x.res.nb_personnes) || 1; }
function menuName(rid, l){ var n = ''; st.menus.forEach(function(m){ if (String(m.restaurant_id) === String(rid) && m.letter === l) n = m.name; }); return n; }
function menusOf(x){ var a = x.res.menus_choisis; return Array.isArray(a) && a.length ? a : (x.res.menu ? [x.res.menu] : []); }
function fee(x){ return persons(x) * Number(restOf(x.restaurant_id).service_fee || 0); }
function createdTs(x){ return x.res && x.res.created_at ? new Date(x.res.created_at).getTime() : 0; }

function stats(){
  var r = { comm: 0, paid: 0, wait: 0, fees: 0, nbPaid: 0, nbWait: 0, girls: st.profs.length, persons: 0 };
  st.list.forEach(function(x){
    if (!active(x)) return;
    var t = Number(x.res.total_mad) || 0;
    if (isPaid(x)) { r.paid += t; r.fees += fee(x); r.comm += Math.max(0, t - fee(x)) * Number(restOf(x.restaurant_id).commission_pct || 0) / 100; r.nbPaid++; r.persons += persons(x); } else { r.wait += t; r.nbWait++; }
  });
  return r;
}
function alerts(){
  var a = [], now = Date.now();
  st.profs.forEach(function(p){ var t = p.created_at ? new Date(p.created_at).getTime() : 0; if (t > st.seen) a.push({ k: 'new', ts: t, tab: 'girls', t: 'Nouvelle inscription : ' + (p.prenom || '?') + (p.age ? ', ' + p.age + ' ans' : '') + (p.ville ? ', ' + p.ville : ''), c: '#3DDC84' }); });
  st.list.forEach(function(x){
    if (!active(x)) return;
    var t = createdTs(x), who = x.prenom || '?';
    if (t > st.seen) a.push({ k: 'res', ts: t, tab: 'comp', t: 'Nouvelle réservation : ' + who + ' · ' + fmtDate(x.date) + ' · ' + mad(x.res.total_mad), c: '#FFC83D' });
    if (x.res.payment_status === 'en_attente' && x.res.receipt_url) a.push({ k: 'rc', ts: t + 1, tab: 'comp', t: 'Reçu à vérifier : ' + who + ' · ' + mad(x.res.total_mad), c: '#FF2E93' });
    if (x.res.payment_status === 'en_attente' && !x.res.receipt_url && t && now - t > 2 * 3600000) a.push({ k: 'late', ts: t + 2, tab: 'comp', t: 'Pas de reçu après 2 h : ' + who + ' (libérer la place ?)', c: '#FF5C5C' });
  });
  st.revs.forEach(function(v){ var t = v.created_at ? new Date(v.created_at).getTime() : 0; if (Number(v.rating) <= 2 && t > st.seen) a.push({ k: 'rev', ts: t, tab: 'com', t: 'Mauvais avis (' + v.rating + '/5) sur ' + profName(v.target_id), c: '#FF5C5C' }); });
  var canc = {}; st.list.forEach(function(x){ if (x.res.payment_status === 'annule') canc[x.res.profile_id] = (canc[x.res.profile_id] || 0) + 1; });
  st.profs.forEach(function(p){ if (canc[p.id] >= 2) a.push({ k: 'canc', ts: 1, tab: 'girls', t: 'Annulations répétées : ' + (p.prenom || '?') + ' (' + canc[p.id] + ')', c: '#FF5C5C' }); });
  var tom = new Date(Date.now() + 86400000).toISOString().slice(0, 10), td = todayIso(), seenSo = {};
  st.list.forEach(function(x){ if (!active(x) || !isPaid(x) || seenSo[x.res.soiree_id]) return; if (x.date === tom || x.date === td) { seenSo[x.res.soiree_id] = 1; var so0 = soOf(x); if (!tableOk(so0)) { a.push({ k: 'ref', ts: now, tab: 'cal', iso: x.date, rid: String(x.restaurant_id), t: 'Table non confirmée (' + paidN(so0) + ' personne payée, minimum ' + MIN_P + ') : ' + fmtDate(x.date) + ' · 24 h avant : sans 2e personne, rembourser', c: '#FF5C5C' }); return; } a.push({ k: 'rep', ts: now, tab: 'cal', iso: x.date, rid: String(x.restaurant_id), t: 'Rapport à envoyer au restaurant : ' + fmtDate(x.date), c: '#CBB8F0' }); } });
  return a.sort(function(p, q){ return q.ts - p.ts; });
}

/* ---------- vues ---------- */
var INPUT = 'width:100%;min-height:50px;padding:0 14px;border:2px solid #4A2A8A;border-radius:14px;background:#2B1356;color:#FFFFFF;font-size:16px;font-family:inherit;margin:0 0 12px';
function btn(act, label, bg, extra){ return '<button data-act="' + act + '" ' + (extra || '') + ' style="min-height:46px;padding:0 16px;border:0;border-radius:14px;background:' + (bg || '#FF2E93') + ';color:' + (bg === '#FFC83D' || bg === '#3DDC84' ? '#1B0B3A' : '#FFFFFF') + ';font-weight:800;font-size:15px;margin:6px 8px 0 0">' + label + '</button>'; }
function pill(t, bg, col){ return '<span class="pill" style="background:' + bg + ';color:' + (col || '#1B0B3A') + '">' + esc(t) + '</span>'; }

function viewLogin(){
  var h = '<div class="pad"><h1 style="font-size:34px;margin-top:24px">Admin <span class="grad">Cotable</span></h1><p class="muted" style="margin:6px 0 20px">Espace réservé à Mohamed Ali.</p>';
  if (st.msg) h += '<div class="err" style="margin-bottom:12px">' + esc(st.msg) + '</div>';
  h += '<input id="em" type="email" inputmode="email" autocomplete="username" placeholder="Email" value="' + esc(st.em) + '" style="' + INPUT + '"><input id="pw" type="password" autocomplete="current-password" placeholder="Mot de passe" style="' + INPUT + '">';
  h += '<button data-act="login" style="width:100%;min-height:54px;border:0;border-radius:16px;background:#FF2E93;color:#FFFFFF;font-weight:800;font-size:17px">' + (st.busy ? 'Connexion…' : 'Entrer') + '</button></div>';
  return h;
}
function head(){
  var h = '<div class="top" style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:14px">Admin Cotable</b><a href="#" data-act="logout" style="color:#CBB8F0">Déconnexion</a></div><div class="pad" style="padding-bottom:40px">' + (st.tab !== 'home' ? '<button class="back" data-act="tab" data-t="home" style="margin:-8px 0 4px">‹ Rubriques</button>' : '');
  if (st.rests.length > 1) { h += '<div style="margin-bottom:10px">'; st.rests.forEach(function(r){ var on = String(r.id) === st.rid; h += '<button data-act="rest" data-id="' + esc(r.id) + '" style="min-height:40px;padding:0 14px;margin:0 8px 8px 0;border-radius:99px;border:2px solid ' + (on ? '#FF2E93' : '#4A2A8A') + ';background:' + (on ? '#FF2E93' : '#2B1356') + ';color:#FFFFFF;font-weight:700">' + esc(r.name) + '</button>'; }); h += '</div>'; }
  if (st.toast) h += '<div class="card" style="cursor:default;border-color:#FFC83D;padding:12px 14px"><b>' + esc(st.toast) + '</b></div>';
  return h;
}
function nav(){
  var n = alerts().length, items = [['home', 'Accueil', '🏠'], ['cal', 'Calendrier', '📅'], ['pay', 'Paiements', '💳'], ['girls', 'Filles', '👯'], ['resto', 'Restos', '🍽️']];
  var h = '<nav style="position:fixed;left:0;right:0;bottom:0;max-width:480px;margin:0 auto;display:flex;background:#140829;border-top:1px solid #3A2370">';
  items.forEach(function(i){ var on = st.tab === i[0]; h += '<button data-act="tab" data-t="' + i[0] + '" style="flex:1;min-height:64px;border:0;background:transparent;color:' + (on ? '#FFC83D' : '#CBB8F0') + ';font-weight:' + (on ? '800' : '600') + ';font-size:12px;position:relative"><span style="display:block;font-size:20px">' + i[2] + '</span>' + i[1] + (i[0] === 'home' && n ? '<span style="position:absolute;top:6px;right:22%;min-width:20px;height:20px;border-radius:10px;background:#FF2E93;color:#fff;font-size:12px;line-height:20px">' + n + '</span>' : '') + '</button>'; });
  return h + '</nav>';
}
function kpi(label, val, col, sub){ return '<div style="flex:1 1 45%;min-width:140px;padding:14px;border-radius:18px;background:#2B1356;border:2px solid #4A2A8A"><p class="muted" style="margin:0 0 4px;font-size:13px">' + label + '</p><p style="margin:0;font-family:\'Bricolage Grotesque\',sans-serif;font-weight:800;font-size:24px;color:' + col + '">' + val + '</p>' + (sub ? '<p class="muted" style="margin:2px 0 0;font-size:12px">' + sub + '</p>' : '') + '</div>'; }
function viewHome(){
  var a = alerts();
  var h = head() + '<h2 style="font-size:26px;color:#FFC83D;margin:4px 0 12px">Admin Cotable</h2>';
  h += tiles();
  return h + '</div>';
}

function viewCal(){
  var h = head() + '<h2 style="font-size:26px;color:#FFC83D;margin:4px 0 4px">📅 Disponibilités</h2><p class="muted" style="margin:0 0 12px">Touche un jour gris pour l\'ouvrir. Touche un jour rose ou vert pour le voir ou le fermer.</p>';
  var ym = st.month, p = ym.split('-'), first = new Date(Date.UTC(+p[0], +p[1]-1, 1)), lead = (first.getUTCDay() + 6) % 7, days = new Date(Date.UTC(+p[0], +p[1], 0)).getUTCDate(), td = todayIso();
  h += '<div class="card" style="cursor:default;padding:14px"><div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px"><button class="back" data-act="cal" data-d="-1" style="min-width:44px" aria-label="Mois précédent">‹</button><b style="font-size:18px">' + esc(monthLabel(ym)) + '</b><button class="back" data-act="cal" data-d="1" style="min-width:44px" aria-label="Mois suivant">›</button></div><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;text-align:center">';
  ['L','M','M','J','V','S','D'].forEach(function(d){ h += '<div class="muted" style="font-size:12px">' + d + '</div>'; });
  for (var k = 0; k < lead; k++) h += '<div></div>';
  for (var d = 1; d <= days; d++) {
    var iso = ym + '-' + ('0' + d).slice(-2), row = rowFor(iso), op = isOpenRow(row), has = op && resOf(row).some(active);
    var bg = has ? '#3DDC84' : (op ? '#FF2E93' : '#24104A'), col = has ? '#0B2A1A' : (op ? '#FFFFFF' : '#8A76B8'), past = iso < td;
    var ring = st.sel === iso ? 'box-shadow:0 0 0 3px #FFC83D;' : '';
    h += '<button data-act="day" data-iso="' + iso + '" style="min-height:44px;border-radius:12px;border:0;font-weight:800;font-size:15px;background:' + bg + ';color:' + col + ';' + (op ? '' : 'text-decoration:line-through;') + (past ? 'opacity:.55;' : '') + ring + '">' + d + '</button>';
  }
  h += '</div><div class="muted" style="margin-top:12px;display:flex;flex-wrap:wrap;gap:12px;font-size:13px"><span><span style="display:inline-block;width:12px;height:12px;border-radius:4px;background:#FF2E93"></span> Ouvert</span><span><span style="display:inline-block;width:12px;height:12px;border-radius:4px;background:#3DDC84"></span> Déjà du monde</span><span><span style="display:inline-block;width:12px;height:12px;border-radius:4px;background:#24104A;border:1px solid #4A2A8A"></span> Fermé</span></div></div>';
  if (st.sel) h += viewDay(st.sel);
  return h + '</div>';
}
function whoLine(x){ var g = (Array.isArray(x.res.invites) ? x.res.invites : []).map(function(i){ return (i.pn || '') + ' ' + (i.nm || '') + (i.ag ? ', ' + i.ag + ' ans' : '') + (i.wa ? ' · ' + i.wa : ''); }); return g; }
function resCard(x, showDate){
  var r = x.res, ask = st.ask, id = String(r.id), ml = menusOf(x).map(function(l){ return 'Menu ' + l; }).join(', '), s = r.payment_status;
  var label = s === 'annule' ? pill('Annulée', '#8A8A99', '#FFFFFF') : (isPaid(x) ? (tableOk(soOf(x)) ? pill('Payée · table confirmée', '#3DDC84', '#0B2A1A') : pill('Payée · table pas encore confirmée', '#FFC83D')) : (r.receipt_url ? pill('Reçu envoyé · à vérifier', '#FFC83D') : pill('En attente de paiement', '#FF5C5C', '#FFFFFF')));
  var h = '<div class="card" style="cursor:default;margin-top:8px">' + label + (showDate ? ' <span class="muted">' + esc(fmtDate(x.date)) + '</span>' : '');
  h += '<p style="margin:8px 0 2px;font-weight:800;font-size:18px">' + esc(x.prenom || '?') + ' <span class="muted" style="font-weight:400">' + (x.age ? x.age + ' ans' : '') + (x.ville ? ' · ' + esc(x.ville) : '') + '</span></p>';
  var wl = waLink(x.whatsapp);
  h += '<p style="margin:0 0 4px">' + (wl ? '<a href="' + wl + '" target="_blank" rel="noopener">' + esc(x.whatsapp) + ' (WhatsApp)</a>' : '<span class="muted">pas de numéro</span>') + '</p>';
  h += '<p style="margin:0 0 2px">' + persons(x) + ' personne' + (persons(x) > 1 ? 's' : '') + ' · ' + esc(ml) + '</p>';
  whoLine(x).forEach(function(g){ h += '<p class="muted" style="margin:0 0 2px">+ ' + esc(g) + '</p>'; });
  h += '<p style="margin:6px 0 2px"><b style="color:#FFC83D;font-size:18px">' + mad(r.total_mad) + '</b> <span class="muted">dont ' + mad(fee(x)) + ' de frais de service</span></p><p class="muted" style="margin:0 0 4px">Référence virement : <b style="color:#3DDC84">' + codeOf(id) + '</b>' + (r.created_at ? ' · ' + ago(r.created_at) : '') + '</p>';
  if (isPaid(x) && !tableOk(soOf(x))) h += '<p style="margin:6px 0 0;color:#FFC83D">⏳ Paiement confirmé, mais la table attend une 2e personne. Sans 2e personne, rembourse-la (bouton Annuler + virement retour).</p>';
  if (r.receipt_url) h += btn('receipt', 'Voir le reçu', '#4A2A8A', 'data-p="' + esc(r.receipt_url) + '"');
  if (s === 'en_attente') {
    if (ask === id + ':ok') h += '<div style="margin-top:8px;padding:10px;border-radius:12px;background:#24104A"><b>L\'argent est bien arrivé sur le compte ?</b><br>' + btn('pay', 'Oui, valider', '#3DDC84', 'data-id="' + esc(id) + '" data-v="' + OK_STATUS + '"') + btn('ask', 'Non', '#4A2A8A', 'data-k=""') + '</div>';
    else h += btn('ask', 'Valider le paiement', '#3DDC84', 'data-k="' + esc(id) + ':ok"');
    if (r.receipt_url && ask !== id + ':ok') {
      if (ask === id + ':nm') {
        var msg = 'Bonjour ' + (x.prenom || '') + ', nous ne voyons pas encore ton virement de ' + mad(r.total_mad) + ' (référence ' + codeOf(id) + ') sur notre compte. Peux-tu vérifier et renvoyer ton reçu ? Merci. Cotable';
        h += '<div style="margin-top:8px;padding:10px;border-radius:12px;background:#3A0F25"><b>Je ne vois pas l\'argent</b><p class="muted" style="margin:4px 0 6px">Écris un message à ' + esc(x.prenom || 'la fille') + ', ou refuse le reçu pour qu\'elle en renvoie un.</p><textarea id="nm_' + esc(id) + '" rows="5" style="' + INPUT + ';padding:12px 14px;font-size:14px">' + esc(msg) + '</textarea>' + (waLink(x.whatsapp) ? btn('wamsg', 'Envoyer par WhatsApp', '#3DDC84', 'data-id="' + esc(id) + '"') : '') + btn('refuse', 'Refuser le reçu', '#FF5C5C', 'data-id="' + esc(id) + '"') + btn('ask', 'Retour', '#4A2A8A', 'data-k=""') + '</div>';
      } else h += btn('ask', 'Argent non reçu', '#FF5C5C', 'data-k="' + esc(id) + ':nm"');
    }
  }
  if (s === 'en_attente' && !r.receipt_url && r.receipt_note) h += '<p style="margin:8px 0 0;color:#FF9C9C"><b>Reçu refusé</b> · ' + esc(r.receipt_note) + '</p>';
  if (isPaid(x) && !tableOk(soOf(x))) {
    if (ask === id + ':rf') h += '<div style="margin-top:8px;padding:10px;border-radius:12px;background:#3A0F25"><b>Rembourser ' + mad(r.total_mad) + ' à ' + esc(x.prenom || 'la fille') + ' ? La réservation sera annulée. Pense à faire le virement retour.</b><br>' + btn('pay', 'Oui, rembourser', '#FF5C5C', 'data-id="' + esc(id) + '" data-v="annule" data-rf="1"') + btn('ask', 'Non', '#4A2A8A', 'data-k=""') + '</div>';
    else h += btn('ask', 'Rembourser', '#FF5C5C', 'data-k="' + esc(id) + ':rf"');
  }
  if (s !== 'annule') {
    if (ask === id + ':no') h += '<div style="margin-top:8px;padding:10px;border-radius:12px;background:#3A0F25"><b>Annuler cette réservation ? La place sera libérée.</b><br>' + btn('pay', 'Oui, annuler', '#FF5C5C', 'data-id="' + esc(id) + '" data-v="annule"') + btn('ask', 'Non', '#4A2A8A', 'data-k=""') + '</div>';
    else h += btn('ask', 'Annuler', '#3A0F25', 'data-k="' + esc(id) + ':no"');
  }
  return h + '</div>';
}
function reportText(so){
  var rs = resOf(so).filter(active), paid = rs.filter(isPaid), wait = rs.filter(function(x){ return !isPaid(x); }), rn = restOf(so.restaurant_id), cnt = {}, n = 0, names = [];
  paid.forEach(function(x){
    var ms = menusOf(x), gs = Array.isArray(x.res.invites) ? x.res.invites : [];
    for (var i = 0; i < persons(x); i++) { var l = ms[i] || ms[0] || '?'; cnt[l] = (cnt[l] || 0) + 1; n++; names.push((i === 0 ? (x.prenom || '?') : ((gs[i - 1] && gs[i - 1].pn) || 'Invitée')) + ' (' + l + ')'); }
  });
  var t = (n >= MIN_P ? '' : '⚠️ TABLE NON CONFIRMÉE (minimum ' + MIN_P + ' personnes)\n\n') + rn.name + '\n' + fmtDate(so.date) + (so.arrival_time ? ' · Arrivée à ' + hr(so.arrival_time) : '') + '\n\nPersonnes confirmées : ' + n + '\n';
  Object.keys(cnt).sort().forEach(function(l){ var nm = menuName(so.restaurant_id, l); t += 'Menu ' + l + (nm ? ' · ' + nm : '') + ' : ' + cnt[l] + '\n'; });
  t += '\nPrénoms : ' + (names.length ? names.join(', ') : '—') + '\n';
  if (wait.length) t += '\n(' + wait.length + ' réservation' + (wait.length > 1 ? 's' : '') + ' en attente de paiement, non incluse' + (wait.length > 1 ? 's' : '') + ')\n';
  return t + '\nCotable, un service de Morocco Hospitality Services.';
}
function viewDay(iso){
  var so = rowFor(iso), op = isOpenRow(so);
  var h = '<div class="card" style="cursor:default;margin-top:14px;border-color:#FFC83D"><h3 style="font-size:22px;color:#FFC83D;margin:0 0 4px">' + esc(fmtDate(iso)) + '</h3>';
  if (!op) return h + '<p class="muted" style="margin:0">Jour fermé.</p></div>';
  var rs = resOf(so), act = rs.filter(active), paid = act.filter(isPaid), n = 0; paid.forEach(function(x){ n += persons(x); });
  var taken = 0; act.forEach(function(x){ taken += persons(x); });
  h += (n >= MIN_P ? '<p style="margin:0 0 6px;color:#3DDC84"><b>✅ Table confirmée</b> (' + n + ' personnes payées)</p>' : (n > 0 ? '<p style="margin:0 0 6px;color:#FFC83D"><b>⏳ Table pas encore confirmée</b> : ' + n + ' personne payée, il en faut ' + MIN_P + ' minimum. Décision 24 h avant la soirée.</p>' : '')) + '<p class="muted" style="margin:0 0 8px">' + (so.arrival_time ? 'Arrivée à ' + hr(so.arrival_time) + ' · ' : 'Heure pas encore choisie · ') + taken + ' place' + (taken > 1 ? 's' : '') + ' prise' + (taken > 1 ? 's' : '') + ' sur ' + (so.places || 4) + ' · ' + n + ' confirmée' + (n > 1 ? 's' : '') + '</p>';
  if (!rs.length) h += '<p style="margin:0 0 6px">Aucune réservation pour ce jour.</p>';
  rs.forEach(function(x){ h += resCard(x, false); });
  if (paid.length || act.length) h += btn('report', st.rp ? 'Cacher le rapport' : 'Rapport pour le restaurant', '#FFC83D');
  if (st.rp) h += '<textarea id="rp" readonly rows="9" style="' + INPUT + ';padding:12px 14px;margin-top:10px;font-size:14px;line-height:1.4">' + esc(reportText(so)) + '</textarea>' + btn('copy', 'Copier le rapport', '#3DDC84');
  if (!rs.length) h += (st.ask === 'close' ? '<div style="margin-top:10px;padding:10px;border-radius:12px;background:#3A0F25"><b>Fermer ce jour ?</b><br>' + btn('setday', 'Oui, fermer', '#FF5C5C', 'data-o="0"') + btn('ask', 'Non', '#4A2A8A', 'data-k=""') + '</div>' : btn('ask', 'Fermer ce jour', '#3A0F25', 'data-k="close"'));
  else h += '<p class="muted" style="margin:10px 0 0">Ce jour a des réservations : annule-les d\'abord pour pouvoir le fermer.</p>';
  return h + '</div>';
}
function profName(id){ var n = '?'; st.profs.forEach(function(p){ if (String(p.id) === String(id)) n = p.prenom || '?'; }); return n; }
