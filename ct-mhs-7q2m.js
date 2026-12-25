var SB_URL = 'https://eqrwgycokydlxawhpcnp.supabase.co';
var SB_KEY = 'sb_publishable_RA94hrzTN7L-r2ZWdp7_4Q_4f_0jgCn';
var SK = 'mhs_espace_s';
var MOIS = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
var st = { s: null, ok: null, tab: 'home', msg: '', toast: '', busy: false, em: '', verifs: null, rests: null, stmt: null, cts: null, newLink: '', f: {}, ask: '', edit: '' };

function esc(t){ return String(t == null ? '' : t).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function saveS(s){ try { if (s) localStorage.setItem(SK, JSON.stringify(s)); else localStorage.removeItem(SK); } catch(e){} }
function loadS(){ try { return JSON.parse(localStorage.getItem(SK) || 'null'); } catch(e){ return null; } }
function mad(n){ return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' MAD'; }
function fmtDate(iso){ if (!iso) return ''; var p = String(iso).slice(0, 10).split('-'); return (+p[2]) + ' ' + MOIS[+p[1] - 1] + ' ' + p[0]; }
function daysTo(iso){ var p = String(iso).slice(0, 10).split('-'); return Math.round((Date.UTC(+p[0], +p[1] - 1, +p[2]) - Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())) / 86400000); }
function waLink(n, text){ var d = String(n || '').replace(/\D/g, ''); if (d.charAt(0) === '0') d = '212' + d.slice(1); return d ? 'https://wa.me/' + d + '?text=' + encodeURIComponent(text || '') : ''; }
function socialUrl(v){
  v = String(v || '').trim(); if (!v) return '';
  if (/^https?:\/\//i.test(v)) return v;
  if (/^(www\.)?(instagram|facebook|fb)\.[a-z.]+\//i.test(v) || /^(m\.)?facebook\.com/i.test(v)) return 'https://' + v;
  return 'https://instagram.com/' + v.replace(/^@/, '').replace(/[^A-Za-z0-9._]/g, '');
}
function btn(act, label, bg, extra){ return '<button data-act="' + act + '" ' + (extra || '') + ' style="min-height:46px;padding:0 16px;border:0;border-radius:14px;background:' + (bg || '#FF2E93') + ';color:' + (bg === '#FFC83D' || bg === '#3DDC84' ? '#1B0B3A' : '#FFFFFF') + ';font-weight:800;font-size:15px;margin:6px 8px 0 0">' + label + '</button>'; }
function pill(t, bg, col){ return '<span class="pill" style="background:' + bg + ';color:' + (col || '#1B0B3A') + '">' + esc(t) + '</span>'; }
function wa(label, link){ return link ? '<a href="' + esc(link) + '" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;min-height:46px;padding:0 16px;border-radius:14px;background:#3DDC84;color:#1B0B3A;font-weight:800;font-size:15px;text-decoration:none;margin:6px 8px 0 0">' + label + '</a>' : '<span class="muted">Pas de numéro WhatsApp.</span>'; }

function api(path, opts){
  opts = opts || {}; opts.headers = opts.headers || {};
  opts.headers.apikey = SB_KEY;
  if (st.s) opts.headers.Authorization = 'Bearer ' + st.s.access_token;
  return fetch(SB_URL + path, opts);
}
function rpc(name, body){
  return refreshTok().then(function(){
    return api('/rest/v1/rpc/' + name, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
  }).then(function(r){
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
function login(){
//////// fin partie 1
    var em = (document.getElementById('em').value || '').trim(), pw = document.getElementById('pw').value || '';
  st.em = em;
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
function logout(){ st.s = null; st.ok = null; st.verifs = st.rests = st.stmt = null; saveS(null); render(); }
function start(){
  st.ok = null; render();
  rpc('is_agent').then(function(ok){
    st.ok = ok === true; if (!st.ok) { render(); return; }
    return loadAll();
  }).catch(function(e){ if (!st.s) { st.ok = null; } else { st.ok = false; st.msg = 'Erreur : ' + e.message; } render(); });
}
function sign(path){
  return api('/storage/v1/object/sign/verif/' + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ expiresIn: 900 }) })
    .then(function(r){ return r.ok ? r.json() : null; })
    .then(function(j){ return j && j.signedURL ? SB_URL + '/storage/v1' + j.signedURL : ''; }).catch(function(){ return ''; });
}
function loadAll(){
  return Promise.all([rpc('agent_verifs'), rpc('agent_restaurants'), rpc('agent_statement'), rpc('agent_contracts').catch(function(){ return []; }), rpc('agent_flags').catch(function(){ return {}; })]).then(function(a){
    st.rests = a[1] || []; st.stmt = a[2] || []; st.cts = a[3] || []; st.flags = a[4] || {};
    return Promise.all((a[0] || []).map(function(v){ return (v.selfie_path ? sign(v.selfie_path) : Promise.resolve('')).then(function(u){ v.selfUrl = u; return v; }); }));
  }).then(function(v){ st.verifs = v; render(); });
}
function reload(){ return loadAll().catch(function(e){ st.toast = 'Impossible de recharger : ' + e.message; render(); }); }

function restOf(id){ var r = null; (st.rests || []).forEach(function(x){ if (String(x.id) === String(id)) r = x; }); return r || {}; }
function head(title){
  return '<div class="top"><span>MHS COTABLE</span><span data-act="logout" style="cursor:pointer">Sortir</span></div><div class="pad">' +
    (st.tab !== 'home' ? '<button data-act="tab" data-t="home" style="min-height:44px;border:0;background:transparent;color:#FFC83D;font-weight:700;font-size:16px;padding:0">← Retour</button>' : '') +
    '<h2 style="font-size:26px;color:#FFC83D;margin:4px 0 12px">' + title + '</h2>' + (st.toast ? '<div class="ok">' + esc(st.toast) + '</div>' : '');
}

function viewLogin(){
  var h = '<div class="pad" style="padding-top:60px"><h1 style="font-size:32px;color:#FFC83D;margin:0 0 6px">MHS Cotable</h1><p class="muted" style="margin:0 0 24px">Espace réservé au personnel de l\'agence.</p>';
  if (st.msg) h += '<div class="err">' + esc(st.msg) + '</div>';
  h += '<input id="em" type="email" inputmode="email" autocomplete="username" placeholder="Email" value="' + esc(st.em) + '"><input id="pw" type="password" autocomplete="current-password" placeholder="Mot de passe">';
  return h + '<button data-act="login" style="width:100%;min-height:54px;border:0;border-radius:16px;background:#FF2E93;color:#fff;font-weight:800;font-size:17px">' + (st.busy ? 'Connexion…' : 'Entrer') + '</button></div>';
}

function workItems(){
  var a = [], nv = (st.verifs || []).length;
  if (nv) a.push({ c: '#FFC83D', t: nv + ' inscription' + (nv > 1 ? 's' : '') + ' à examiner', go: 'verifs' });
  (st.stmt || []).forEach(function(s){
    var r = restOf(s.id);
//////// fin partie 2
        if (s.next_date) { var d = daysTo(s.next_date); if (d >= 0 && d <= 3) a.push({ c: '#FF2E93', t: 'Prévenir ' + s.name + ' : soirée ' + (d === 0 ? 'aujourd\'hui' : d === 1 ? 'demain' : 'le ' + fmtDate(s.next_date)), link: waLink(r.phone, 'Bonjour ' + (r.manager || '') + ', petit rappel : soirée MHS Cotable le ' + fmtDate(s.next_date) + '. À très vite !'), lab: 'Prévenir sur WhatsApp' }); }
    if (Number(s.due) > 0) a.push({ c: '#3DDC84', t: 'Relevé ' + s.name + ' : reste ' + mad(s.due) + ' à verser', go: 'stmt' });
  });
  return a;
}
function viewHome(){
  var h = head('Aujourd\'hui'), w = workItems();
  if (!w.length) h += '<p class="muted">Rien à faire pour le moment. 🎉</p>';
  w.forEach(function(x){
    h += '<div class="card" style="border-color:' + x.c + '"><b>' + esc(x.t) + '</b><br>' + (x.go ? btn('tab', 'Ouvrir', '#4A2A8A', 'data-t="' + x.go + '"') : '') + (x.link ? wa(x.lab, x.link) : '') + '</div>';
  });
  var T = [['verifs', '✅', 'Inscriptions', (st.verifs || []).length + ' à examiner'], ['rests', '🍽️', 'Restaurants', ''], ['stmt', '💰', 'Relevé par restaurant', ''], ['contrats', '📄', 'Contrats', '']];
  h += '<div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:8px">';
  T.forEach(function(t){ if (t[0] === 'stmt' && !(st.flags && st.flags.statement_open)) { h += '<div style="flex:1 1 44%;min-height:110px;padding:12px;border-radius:22px;border:3px solid #3A3A4A;background:#2A2A33;color:#8A8A99;font-weight:800;font-size:16px;text-align:center;opacity:.7"><div style="font-size:30px">' + t[1] + '</div>' + t[2] + '<div style="font-weight:400">Bientôt disponible</div></div>'; return; } h += '<button data-act="tab" data-t="' + t[0] + '" style="flex:1 1 44%;min-height:110px;padding:12px;border-radius:22px;border:3px solid #4A2A8A;background:#2B1356;color:#fff;font-weight:800;font-size:16px"><div style="font-size:30px">' + t[1] + '</div>' + t[2] + '<div class="muted" style="font-weight:400">' + t[3] + '</div></button>'; });
  return h + '</div></div>';
}

function viewVerifs(){
  var h = head('Inscriptions');
  if (!(st.verifs || []).length) return h + '<p class="muted">Aucune inscription en attente. 🎉</p></div>';
  st.verifs.forEach(function(v){
    var id = String(v.id), u = socialUrl(v.social);
    h += '<div class="card" style="cursor:default"><b style="font-size:20px">' + esc(v.prenom || '?') + '</b> · ' + esc(v.age || '?') + ' ans · ' + esc(v.ville || '') + '<p class="muted" style="margin:6px 0">Email : ' + esc(v.email || '—') + '<br>WhatsApp : ' + esc(v.whatsapp || '—') + '<br>Inscrite le ' + fmtDate(v.created_at || v.submitted) + '</p>';
    h += '<p style="margin:0 0 8px"><b>Instagram / Facebook :</b> ' + (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener" style="font-weight:800;word-break:break-all">' + esc(v.social) + ' ↗</a>' : '<span class="muted">non renseigné</span>') + '</p>';
    if (v.selfie_pose) h += '<p style="margin:0 0 6px"><b>Pose demandée :</b> ' + esc(v.selfie_pose) + '</p>';
    h += v.selfUrl ? '<img class="sf" src="' + esc(v.selfUrl) + '" alt="selfie">' : '<p class="muted">Selfie introuvable.</p>';
    h += '<div style="margin-top:8px">';
    [v.photo_url, v.photo2_url, v.photo3_url].forEach(function(p){ if (p) h += '<img class="ph" src="' + esc(p) + '" alt="">'; });
    h += '</div><p class="muted" style="margin:4px 0">Compare le selfie (avec la pose), l\'Instagram ou Facebook et les photos. Si tu as un doute, ne valide pas : préviens Ali.</p>';
    h += st.ask === 'ok' + id ? '<div class="ok"><b>Valider cette inscription ?</b><br>' + btn('approve', 'Oui, valider', '#3DDC84', 'data-id="' + esc(id) + '" data-p="' + esc(v.selfie_path || '') + '"') + btn('ask', 'Non', '#4A2A8A', 'data-k=""') + '</div>' : btn('ask', '✅ Valider', '#1E9E5A', 'data-k="ok' + esc(id) + '"');
    h += '</div>';
  });
  return h + '</div>';
}

function fld(id, label, ph, type){ return '<label>' + label + '</label><input id="' + id + '" type="' + (type || 'text') + '" placeholder="' + esc(ph || '') + '" value="' + esc(st.f[id] || '') + '">'; }
function viewRests(){
  var h = head('Restaurants');
  if (st.f.f_city === undefined) st.f.f_city = 'Marrakech';
//////// fin partie 3
    if (st.msg) h += '<div class="err">' + esc(st.msg) + '</div>';
  h += '<div class="card" style="cursor:default"><b>' + (st.edit ? 'Modifier le restaurant' : 'Ajouter un restaurant partenaire') + '</b><p class="muted" style="margin:4px 0 10px">Ali s\'occupe de la suite.</p>' +
    fld('f_name', 'Nom du restaurant', 'La Cueva') + fld('f_manager', 'Nom du gérant', '') + fld('f_phone', 'Téléphone / WhatsApp', '06…', 'tel') + fld('f_email', 'Email', '', 'email') + fld('f_address', 'Adresse / quartier', '') + fld('f_city', 'Ville', 'Marrakech') + fld('f_hours', 'Heures possibles', '19h, 20h, 21h') + fld('f_comm', 'Commission proposée (%)', '10', 'number') +
    '<p style="margin:10px 0 6px"><b>Formules</b> <span class="muted">(nom, prix par personne hors boissons, description)</span></p>' + ['A', 'B', 'C'].map(function(L, i){ return '<div class="box" style="margin:0 0 10px;padding:10px;border:2px solid #4A2A8A;border-radius:14px"><b style="color:#FFC83D">Formule ' + L + '</b>' + fld('f_m' + i + 'n', 'Nom de la formule', '') + fld('f_m' + i + 'p', 'Prix par personne, hors boissons (MAD)', '', 'text') + '<label>Description (ce qui est compris)</label><textarea id="f_m' + i + 'd" rows="3">' + esc(st.f['f_m' + i + 'd'] || '') + '</textarea></div>'; }).join('') +
    '<label>Règlement intérieur (dress code, annulation…)</label><textarea id="f_rules" rows="4">' + esc(st.f.f_rules || '') + '</textarea>' +
    btn('saverest', st.busy ? 'Enregistrement…' : 'Enregistrer', '#FF2E93') + (st.edit ? btn('canceledit', 'Annuler', '#4A2A8A') : '') + '</div>';
  (st.rests || []).filter(function(r){ return st.lastRid && String(r.id) === String(st.lastRid); }).forEach(function(r){
    var id = String(r.id);
    h += '<div class="card" style="cursor:default;border-color:#3DDC84"><b style="font-size:18px">' + esc(r.name) + '</b> ' + pill('Enregistré', '#3DDC84', '#0B2A1A') + '<p class="muted" style="margin:6px 0">' + esc(r.manager || 'gérant ?') + (r.phone ? ' · ' + esc(r.phone) : '') + '<br>' + esc(r.email || 'pas d\'email') + (r.address ? '<br>' + esc(r.address) : '') + '<br>Commission : ' + esc(r.comm || 0) + ' %</p>';
    (r.menus || []).forEach(function(m){ h += '<p class="muted" style="margin:2px 0 0">Formule ' + esc(m.letter) + ' · ' + esc(m.name) + ' · ' + esc(m.price) + ' MAD' + (m.description ? '<br>' + esc(m.description) : '') + '</p>'; });
    h += '<div>'; (r.photos || []).forEach(function(p){ h += '<span style="display:inline-block;width:31%;margin:0 2% 8px 0;vertical-align:top"><img src="' + esc(p.url) + '" alt="" style="width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:12px">' + '<button data-act="rmphoto" data-id="' + esc(p.id) + '" style="width:100%;min-height:34px;border:0;border-radius:10px;background:#3A0F25;color:#fff;font-size:12px">Retirer</button></span>'; }); h += '</div>';
    h += '<label style="margin-top:6px">Ajouter une photo</label><input type="file" accept="image/*" data-rid="' + esc(id) + '" class="up" style="padding:8px">';
    if (r.mine && !r.active) h += btn('editrest', 'Modifier', '#4A2A8A', 'data-id="' + esc(id) + '"');
    h += '</div>';
  });
  return h + '</div>';
}
function viewStmt(){
  var h = head('Relevé par restaurant');
  if (!(st.flags && st.flags.statement_open)) return h + '<p class="muted">Cette rubrique n\'est pas encore disponible.</p></div>';
  h += '<p class="muted">Calculé sur les tables confirmées : encaissé − frais de service − commission d\'Ali − déjà réglé. Tu ne paies rien : tu envoies le point au restaurant.</p>';
  if (!(st.stmt || []).length) return h + '<p class="muted">Aucun restaurant.</p></div>';
  st.stmt.forEach(function(s){
    var r = restOf(s.id), msg = 'Bonjour ' + (r.manager || '') + ', voici le point MHS Cotable : ' + s.persons + ' personne(s) confirmée(s) sur ' + s.tables + ' soirée(s). Montant à vous verser : ' + mad(s.owed) + ', déjà réglé : ' + mad(s.settled) + ', reste : ' + mad(s.due) + '. Merci !';
//////// fin partie 4
        h += '<div class="card" style="cursor:default"><b style="font-size:18px">' + esc(s.name) + '</b><p class="muted" style="margin:6px 0">' + s.tables + ' soirée(s) · ' + s.persons + ' personne(s) · ' + s.cancelled + ' annulée(s)' + (s.next_date ? '<br>Prochaine soirée : ' + fmtDate(s.next_date) : '') + '</p>' +
      '<p style="margin:0"><b>À verser : ' + mad(s.owed) + '</b><br>Déjà réglé : ' + mad(s.settled) + '<br><b style="color:#3DDC84;font-size:18px">Reste : ' + mad(s.due) + '</b></p>' + wa('Envoyer le relevé', waLink(r.phone, msg)) + '</div>';
  });
  return h + '</div>';
}
var CT_URL = 'https://cotable.club/contrat-signature-k9x4.html?t=';
function ctWa(token, name){ return 'https://wa.me/?text=' + encodeURIComponent('Bonjour, voici le lien pour lire et signer le contrat de partenariat Cotable' + (name ? ' (' + name + ')' : '') + ' : ' + CT_URL + token); }
function viewContrats(){
  var h = head('Contrats');
  if (st.msg) h += '<div class="err">' + esc(st.msg) + '</div>';
  h += '<div class="card" style="cursor:default"><b>Nouveau contrat</b><p class="muted" style="margin:4px 0 10px">Le gérant remplit lui-même le reste de la fiche sur la page de signature.</p>' +
    fld('f_cn', 'Nom du restaurant', 'La Cueva') + fld('f_ce', 'Email du gérant (il y reçoit son code)', '', 'email') + fld('f_cc', 'Taux de commission (%)', '10', 'number') +
    btn('savecontract', st.busy ? 'Création…' : 'Créer le lien', '#FF2E93') + '</div>';
  if (st.newLink) {
    h += '<div class="card" style="cursor:default;border-color:#3DDC84"><b>Lien prêt</b><p class="muted" style="margin:4px 0 8px">Envoie-le uniquement au gérant concerné.</p>' +
      '<input readonly value="' + esc(st.newLink.url) + '" onclick="this.select()" style="width:100%;margin-bottom:10px">' +
      wa('Envoyer par WhatsApp', ctWa(st.newLink.token, st.newLink.name)) + ' ' + btn('copylink', 'Copier le lien', '#4A2A8A', 'data-u="' + esc(st.newLink.url) + '"') + '</div>';
  }
  return h + '</div>';
}

function render(){
  var a = document.getElementById('app'), h;
  if (!st.s) h = viewLogin();
  else if (st.ok === null) h = '<div class="pad"><p class="muted">Chargement…</p></div>';
  else if (!st.ok) h = '<div class="pad" style="padding-top:60px"><div class="err">' + esc(st.msg || 'Ce compte n\'a pas accès à cet espace.') + '</div>' + btn('logout', 'Sortir', '#4A2A8A') + '</div>';
  else if (st.verifs === null) h = '<div class="pad"><p class="muted">Chargement…</p></div>';
  else h = st.tab === 'verifs' ? viewVerifs() : st.tab === 'rests' ? viewRests() : st.tab === 'stmt' ? viewStmt() : st.tab === 'contrats' ? viewContrats() : viewHome();
  a.innerHTML = h;
}

function shrink(file){
  return new Promise(function(res, rej){
    var im = new Image(), u = URL.createObjectURL(file);
    im.onload = function(){ var r = Math.min(1, 1400 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * r); c.height = Math.round(im.height * r); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(function(b){ b ? res(b) : rej(new Error('photo')); }, 'image/jpeg', 0.82); };
    im.onerror = function(){ rej(new Error('photo illisible')); }; im.src = u;
  });
}
document.addEventListener('input', function(e){ var el = e.target; if (el && el.id && el.id.indexOf('f_') === 0) st.f[el.id] = el.value; });
document.addEventListener('change', function(e){
  var el = e.target; if (!el || !el.classList || !el.classList.contains('up') || !el.files || !el.files[0]) return;
  var rid = el.getAttribute('data-rid'), file = el.files[0]; st.toast = ''; st.msg = '';
  shrink(file).then(function(blob){
    var path = rid + '/' + Date.now() + '.jpg';
    return refreshTok().then(function(){ return api('/storage/v1/object/restphotos/' + path, { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: blob }); }).then(function(r){
      if (!r.ok) throw new Error('envoi de la photo refusé');
      return rpc('agent_add_photo', { p_rid: rid, p_url: SB_URL + '/storage/v1/object/public/restphotos/' + path });
    });
//////// fin partie 5
      }).then(reload).then(function(){ st.toast = 'Photo ajoutée.'; render(); }).catch(function(x){ st.msg = 'Photo : ' + x.message; render(); });
});
document.addEventListener('click', function(e){
  var el = e.target && e.target.closest ? e.target.closest('[data-act]') : null; if (!el) return;
  var a = el.getAttribute('data-act'), id = el.getAttribute('data-id');
  if (a === 'login') return login();
  if (a === 'logout') return logout();
  if (a === 'tab') { st.tab = el.getAttribute('data-t'); st.ask = ''; st.toast = ''; st.msg = ''; render(); window.scrollTo(0, 0); return; }
  if (a === 'ask') { st.ask = el.getAttribute('data-k'); render(); return; }
  if (a === 'approve') {
    var path = el.getAttribute('data-p'); st.ask = ''; st.toast = '';
    rpc('agent_approve', { p_id: id }).then(function(){
      return path ? api('/storage/v1/object/verif/' + path, { method: 'DELETE' }).catch(function(){}) : null;
    }).then(reload).then(function(){ st.toast = 'Inscription validée. Le selfie a été effacé.'; render(); })
      .catch(function(x){ st.toast = 'Impossible : ' + x.message; render(); });
    return;
  }
  if (a === 'saverest') {
    var f = st.f; if (!(f.f_name || '').trim()) { st.msg = 'Écris le nom du restaurant.'; render(); return; }
    var c = f.f_comm === undefined || f.f_comm === '' ? 0 : Number(f.f_comm);
    if (isNaN(c) || c < 0 || c > 100) { st.msg = 'La commission doit être entre 0 et 100.'; render(); return; }
    var ms = [], bad = '';
    ['A', 'B', 'C'].forEach(function(L, i){ var mn = (f['f_m' + i + 'n'] || '').trim(), mp = Number(String(f['f_m' + i + 'p'] || '').replace(',', '.')); var md = (f['f_m' + i + 'd'] || '').trim(); if (mn && mp > 0) ms.push({ letter: L, name: mn, price: mp, description: md }); else if (mn || mp || md) { bad = 'Formule ' + L + ' : remplis le nom et un prix valide (ou vide-la).'; } });
    if (bad) { st.msg = bad; render(); return; }
    if (!ms.length) { st.msg = 'Ajoute au moins une formule avec son nom et son prix.'; render(); return; }
    st.busy = true; st.msg = ''; render();
    rpc('agent_save_restaurant', { p: { id: st.edit || '', name: f.f_name, manager: f.f_manager, phone: f.f_phone, email: f.f_email, address: f.f_address, city: f.f_city, hours: f.f_hours, rules: f.f_rules, menus: ms, comm: String(c) } })
      .then(function(rid){ st.lastRid = String(st.edit || rid); return reload(); }).then(function(){ st.busy = false; st.f = {}; st.edit = ''; st.toast = 'Restaurant enregistré. Tu peux ajouter ses photos ci-dessous.'; render(); })
      .catch(function(x){ st.busy = false; st.msg = 'Impossible : ' + x.message; render(); });
    return;
  }
  if (a === 'savecontract') {
    var g = st.f, nm = (g.f_cn || '').trim(), em = (g.f_ce || '').trim(), cm = (g.f_cc === undefined ? '' : String(g.f_cc).trim());
    if (!nm) { st.msg = 'Écris le nom du restaurant.'; render(); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { st.msg = 'Écris un email valide pour le gérant.'; render(); return; }
    var cn = Number(cm.replace(',', '.'));
    if (cm === '' || isNaN(cn) || cn < 0 || cn > 100) { st.msg = 'Écris le taux de commission, entre 0 et 100.'; render(); return; }
    st.busy = true; st.msg = ''; st.toast = ''; render();
    rpc('agent_contract_create', { p: { restaurant_name: nm, email: em, commission: String(cn) } })
      .then(function(r){ st.newLink = { url: CT_URL + r.token, token: r.token, name: nm }; return reload(); })
      .then(function(){ st.busy = false; st.f = {}; st.toast = 'Contrat créé. Envoie le lien au gérant.'; render(); })
      .catch(function(x){ st.busy = false; st.msg = 'Impossible : ' + x.message; render(); });
    return;
  }
  if (a === 'copylink') {
    var u = el.getAttribute('data-u'), done = function(){ st.toast = 'Lien copié.'; render(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(done).catch(function(){ st.toast = 'Copie impossible : touche le lien et copie-le à la main.'; render(); });
    else { st.toast = 'Copie impossible : touche le lien et copie-le à la main.'; render(); }
    return;
  }
//////// fin partie 6
    if (a === 'editrest') { var r = restOf(id); st.edit = id; st.f = { f_name: r.name, f_manager: r.manager, f_phone: r.phone, f_email: r.email, f_address: r.address, f_city: r.city || 'Marrakech', f_hours: r.hours, f_comm: r.comm, f_rules: r.rules }; (r.menus || []).forEach(function(m, i){ if (i < 3) { st.f['f_m' + i + 'n'] = m.name; st.f['f_m' + i + 'p'] = m.price; st.f['f_m' + i + 'd'] = m.description || ''; } }); render(); window.scrollTo(0, 0); return; }
  if (a === 'canceledit') { st.edit = ''; st.f = {}; render(); return; }
  if (a === 'rmphoto') { rpc('agent_remove_photo', { p_id: Number(id) }).then(reload).then(function(){ st.toast = 'Photo retirée.'; render(); }).catch(function(x){ st.toast = 'Impossible : ' + x.message; render(); }); return; }
});

st.s = loadS();
if (st.s) start(); else render();

//////// fin du fichier 
/* Plus de rubrique « Restaurants » : le gérant remplit tout dans le contrat */
(function () {
  var oldHome = viewHome;
  viewHome = function () {
    return oldHome().replace(/<button data-act="tab" data-t="rests"[\s\S]*?<\/button>/, '');
  };
})();
/* Journal : chaque connexion de la commerciale est enregistrée pour l'admin */
(function () {
  var fresh = false, oldLogin = login, oldStart = start;
  login = function () {
    fresh = true;
    setTimeout(function () { fresh = false; }, 20000);
    return oldLogin();
  };
  start = function () {
    if (fresh) { fresh = false; rpc('agent_log_login').catch(function () {}); }
    return oldStart();
  };
})();
