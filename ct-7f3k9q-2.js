function tiles(){
  var nw = st.list.filter(function(x){ return x.res.payment_status === 'en_attente'; }).length, ca = st.list.filter(function(x){ return x.res.payment_status === 'annule'; }).length, nr = st.revs.length;
  var nv = st.list.filter(function(x){ return x.res.payment_status === 'en_attente'; }).length, na = alerts().length, T = [['rap', '🔔', 'Rappels', na ? na + ' nouveau' + (na > 1 ? 'x' : '') : ''], ['res', '📋', 'Réservations', nw ? nw + ' à suivre' : ''], ['val', '✅', 'Validation paiements', nv ? nv + ' à valider' : ''], ['comp', '💰', 'Comptabilité', ''], ['resto', '🍽️', 'Partenaires', st.rests.length + ' actif' + (st.rests.length > 1 ? 's' : '')], ['cal', '📅', 'Disponibilités', ''], ['girls', '👯', 'Filles', st.profs.length + ''], ['canc', '❌', 'Annulations', ca ? ca + '' : ''], ['mod', '✏️', 'Modifications', ''], ['com', '💬', 'Commentaires', nr ? nr + '' : ''], ['msg', '✉️', 'Messages', '']];
  var h = '<h3 style="font-size:20px;margin:0 0 8px">Rubriques</h3><div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:22px">';
  T.forEach(function(t){ h += '<button data-act="tab" data-t="' + t[0] + '" style="min-height:150px;padding:14px;border-radius:24px;border:3px solid #4A2A8A;background:#2B1356;color:#fff;text-align:center;font-size:19px;font-weight:800"><span style="font-size:52px;display:block;line-height:1.1;margin-bottom:6px">' + t[1] + '</span>' + t[2] + (t[3] ? '<br><span style="font-weight:700;font-size:14px;color:' + (t[0] === 'rap' || t[0] === 'val' ? '#FF2E93' : '#FFC83D') + '">' + esc(t[3]) + '</span>' : '') + '</button>'; });
  return h + '</div>';
}
function viewRes(){
  var F = { all: 'Toutes', chk: 'À suivre', ok: 'Confirmées' }, h = head() + '<h2 style="font-size:26px;color:#FFC83D;margin:4px 0 10px">📋 Réservations</h2><div>';
  Object.keys(F).forEach(function(k){ var on = st.rf === k; h += '<button data-act="rf" data-k="' + k + '" style="min-height:40px;padding:0 14px;margin:0 8px 8px 0;border-radius:99px;border:2px solid ' + (on ? '#FF2E93' : '#4A2A8A') + ';background:' + (on ? '#FF2E93' : '#2B1356') + ';color:#fff;font-weight:700">' + F[k] + '</button>'; });
  var rows = st.list.filter(function(x){ return active(x) && (st.rf === 'all' || (st.rf === 'chk' ? !isPaid(x) : isPaid(x))); });
  h += '</div>' + (rows.length ? '' : '<p class="muted">Aucune réservation.</p>');
  rows.forEach(function(x){ h += '<p class="muted" style="margin:10px 0 0">' + esc(restOf(x.restaurant_id).name) + '</p>' + resCard(x, true); });
  return h + '</div>';
}
function viewCanc(){
  var rows = st.list.filter(function(x){ return x.res.payment_status === 'annule'; }), h = head() + '<h2 style="font-size:26px;color:#FFC83D;margin:4px 0 10px">Annulations (' + rows.length + ')</h2>';
  if (!rows.length) h += '<p class="muted">Aucune annulation.</p>';
  rows.forEach(function(x){ h += resCard(x, true); });
  return h + '</div>';
}
function viewComp(){
  var s = stats(), h = head() + '<h2 style="font-size:26px;color:#FFC83D;margin:4px 0 12px">💰 Comptabilité</h2>';
  h += '<div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:16px">' + kpi('Encaissé', mad(s.paid), '#3DDC84', s.nbPaid + ' paiement' + (s.nbPaid > 1 ? 's' : '')) + kpi('En attente', mad(s.wait), '#FFC83D', s.nbWait + ' à valider') + kpi('Frais de service', mad(s.fees), '#FF2E93', '') + kpi('Commissions', mad(s.comm), '#FFC83D', '') + kpi('Total que je touche', mad(s.fees + s.comm), '#3DDC84', 'frais + commissions') + kpi('Chiffre d\'affaires total', mad(s.paid + s.wait), '#FFFFFF', 'encaissé + en attente') + kpi('Personnes confirmées', s.persons, '#FFFFFF', s.girls + ' filles inscrites') + '</div>';
  h += '<h3 style="font-size:20px;margin:0 0 6px">Par restaurant</h3>';
  st.allRests.forEach(function(r){
    var p = 0, w = 0, f = 0, n = 0;
    st.list.forEach(function(x){ if (String(x.restaurant_id) !== String(r.id) || !active(x)) return; var t = Number(x.res.total_mad) || 0; if (isPaid(x)) { p += t; f += fee(x); n += persons(x); } else w += t; });
    h += '<div class="card" style="cursor:default"><b>' + esc(r.name) + '</b><br><span class="muted">' + n + ' personne' + (n > 1 ? 's' : '') + ' · encaissé ' + mad(p) + ' · en attente ' + mad(w) + '<br>Frais ' + mad(f) + ' · commission (' + (r.commission_pct || 0) + ' %) ' + mad(Math.max(0, p - f) * Number(r.commission_pct || 0) / 100) + '</span></div>';
  });
  var wait = st.list.filter(function(x){ return x.res.payment_status === 'en_attente'; }), done = st.list.filter(isPaid);
  h += '<h3 style="font-size:20px;margin:18px 0 4px">Paiements à valider (' + wait.length + ')</h3><p class="muted" style="margin:0 0 4px">Compare avec le relevé bancaire (montant + référence), puis valide.</p>';
  if (!wait.length) h += '<p class="muted">Aucun paiement en attente.</p>';
  wait.forEach(function(x){ h += resCard(x, true); });
  h += '<h3 style="font-size:20px;margin:18px 0 4px">Paiements confirmés (' + done.length + ')</h3>';
  if (!done.length) h += '<p class="muted">Aucun pour le moment.</p>';
  done.forEach(function(x){ h += resCard(x, true); });
  st.allRests.forEach(function(r){ var rs = st.soirees.filter(function(so){ return String(so.restaurant_id) === String(r.id) && resOf(so).some(active); }); if (!rs.length) return;
    h += '<h3 style="font-size:20px;margin:18px 0 4px">Rapports · ' + esc(r.name) + '</h3>';
    rs.slice(-6).reverse().forEach(function(so){ h += '<button class="card" data-act="alert" data-t="cal" data-iso="' + so.date + '" data-rid="' + esc(r.id) + '">' + esc(fmtDate(so.date)) + ' <span class="muted">· ouvrir le rapport</span></button>'; }); });
  return h + '</div>';
}
function viewCom(){
  var h = head() + '<h2 style="font-size:26px;color:#FFC83D;margin:4px 0 10px">Commentaires (' + st.revs.length + ')</h2>';
  if (!st.revs.length) h += '<p class="muted">Aucun commentaire pour le moment.</p>';
  st.revs.slice().sort(function(a, b){ return String(b.created_at).localeCompare(String(a.created_at)); }).forEach(function(v){
    var id = String(v.id), bad = Number(v.rating) <= 2;
    h += '<div class="card" style="cursor:default;margin-top:8px;border-left:6px solid ' + (bad ? '#FF5C5C' : '#3DDC84') + ';' + (v.hidden ? 'opacity:.6' : '') + '"><b>' + esc(profName(v.target_id)) + '</b> · ' + v.rating + '/5 ' + (v.hidden ? pill('Masqué', '#8A8A99', '#fff') : '') + '<p style="margin:6px 0">' + esc(v.comment || '(sans commentaire)') + '</p>' + (Array.isArray(v.tags) && v.tags.length ? '<p class="muted" style="margin:0">' + esc(v.tags.join(' · ')) + '</p>' : '') + btn('hide', v.hidden ? 'Réafficher' : 'Masquer', '#4A2A8A', 'data-id="' + esc(id) + '" data-h="' + (v.hidden ? 0 : 1) + '"') + '</div>';
  });
  return h + '</div>';
}
function viewVal(){
  var w = st.list.filter(function(x){ return x.res.payment_status === 'en_attente'; }).sort(function(a, b){ return (b.res.receipt_url ? 1 : 0) - (a.res.receipt_url ? 1 : 0) || createdTs(a) - createdTs(b); });
  var h = head() + '<h2 style="font-size:26px;color:#FFC83D;margin:4px 0 6px">✅ Validation paiements (' + w.length + ')</h2><p class="muted" style="margin:0 0 6px">1. Ouvre le reçu. 2. Vérifie sur le compte de MHS le montant et la référence. 3. Valide. Les reçus envoyés passent en premier.</p>';
  if (!w.length) h += '<p style="margin:14px 0">Tout est à jour, aucun paiement à valider. 🎉</p>';
  w.forEach(function(x){ h += '<p class="muted" style="margin:12px 0 0">' + esc(restOf(x.restaurant_id).name) + '</p>' + resCard(x, true); });
  return h + '</div>';
}
function viewRap(){
  var a = alerts(), h = head() + '<h2 style="font-size:26px;color:#FFC83D;margin:4px 0 8px">🔔 Rappels</h2>' + (a.length ? '<button data-act="seen" style="border:0;background:transparent;color:#CBB8F0;font-weight:700;font-size:14px;min-height:40px;padding:0">Tout marquer comme vu</button>' : '');
  if (!a.length) h += '<p class="muted" style="margin:8px 0">Rien à signaler pour le moment.</p>';
  a.forEach(function(x){ h += '<button class="card" data-act="alert" data-t="' + x.tab + '"' + (x.iso ? ' data-iso="' + x.iso + '" data-rid="' + esc(x.rid) + '"' : '') + ' style="border-left:6px solid ' + x.c + ';margin-top:8px;padding:12px 14px"><span style="font-size:15px">' + esc(x.t) + '</span>' + (x.ts > 10 && x.k !== 'rep' && x.k !== 'ref' ? '<br><span class="muted" style="font-size:12px">' + ago(x.ts) + '</span>' : '') + '</button>'; });
  return h + '</div>';
}
function viewSoon(title, txt){ return head() + '<h2 style="font-size:26px;color:#FFC83D;margin:4px 0 10px">' + title + '</h2><div class="card" style="cursor:default"><p style="margin:0">' + txt + '</p></div></div>'; }
function viewPay(){
  var h = head() + '<h2 style="font-size:26px;color:#FFC83D;margin:4px 0 4px">Paiements</h2><p class="muted" style="margin:0 0 6px">Compare avec le relevé du compte de MHS (montant + référence), puis valide.</p>';
  var td = todayIso(), wait = st.list.filter(function(x){ return x.res.payment_status === 'en_attente'; }).sort(function(a, b){ return String(a.date).localeCompare(String(b.date)); });
  h += '<h3 style="font-size:20px;margin:14px 0 4px">À valider (' + wait.length + ')</h3>';
  if (!wait.length) h += '<p class="muted">Aucun paiement en attente.</p>';
  wait.forEach(function(x){ h += resCard(x, true); });
  var done = st.list.filter(function(x){ return isPaid(x); }).sort(function(a, b){ return String(b.date).localeCompare(String(a.date)); }).slice(0, 15);
  h += '<h3 style="font-size:20px;margin:22px 0 4px">Confirmés</h3>';
  if (!done.length) h += '<p class="muted">Aucun paiement confirmé pour le moment.</p>';
  done.forEach(function(x){ h += resCard(x, true); });
  return h + '</div>';
}
var TAGF = ['ambiance','sortie','interets','langues','venue','cherche'];
function viewGirls(){
  var q = (st.search || '').toLowerCase();
  var rows = st.profs.filter(function(p){ return !q || String(p.prenom || '').toLowerCase().indexOf(q) >= 0 || String(p.ville || '').toLowerCase().indexOf(q) >= 0 || String(p.whatsapp || '').indexOf(q) >= 0 || String(p.email || '').toLowerCase().indexOf(q) >= 0; });
  var h = head() + '<h2 style="font-size:26px;color:#FFC83D;margin:4px 0 8px">Les filles (' + st.profs.length + ')</h2><input id="sq" value="' + esc(st.search) + '" placeholder="Chercher un prénom, une ville, un numéro…" style="' + INPUT + '">';
  if (!rows.length) h += '<p class="muted">Aucune fille trouvée.</p>';
  rows.forEach(function(p){
    var id = String(p.id), open = !!st.open[id], mine = st.list.filter(function(x){ return String(x.res.profile_id) === id; }), tot = 0, nres = 0;
    mine.forEach(function(x){ if (active(x) && isPaid(x)) { tot += Number(x.res.total_mad) || 0; nres++; } });
    var isNew = p.created_at && new Date(p.created_at).getTime() > st.seen;
    h += '<div class="card" style="cursor:default;margin-top:8px"><button data-act="girl" data-id="' + esc(id) + '" style="display:flex;gap:12px;align-items:center;width:100%;border:0;background:transparent;color:#fff;text-align:left;padding:0">' + (p.photo_url ? '<img src="' + esc(p.photo_url) + '" alt="" style="width:56px;height:56px;border-radius:50%;object-fit:cover;border:2px solid #FF2E93">' : '<span style="width:56px;height:56px;border-radius:50%;background:#4A2A8A;display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:22px">' + esc(String(p.prenom || '?').charAt(0).toUpperCase()) + '</span>') + '<span style="flex:1"><b style="font-size:18px">' + esc(p.prenom || '?') + '</b> ' + (isNew ? pill('Nouvelle', '#3DDC84', '#0B2A1A') : '') + '<br><span class="muted">' + (p.age ? p.age + ' ans' : '') + (p.ville ? ' · ' + esc(p.ville) : '') + ' · ' + nres + ' soirée' + (nres > 1 ? 's' : '') + ' payée' + (nres > 1 ? 's' : '') + '</span></span><span class="muted">' + (open ? '▲' : '▼') + '</span></button>';
    if (open) {
      var wl = waLink(p.whatsapp);
      h += '<div style="margin-top:10px">' + (wl ? '<p style="margin:0 0 4px">WhatsApp : <a href="' + wl + '" target="_blank" rel="noopener">' + esc(p.whatsapp) + '</a></p>' : '') + '<p style="margin:0 0 4px">Email : ' + esc(p.email || '—') + '</p>' + (p.metier ? '<p style="margin:0 0 4px">Métier : ' + esc(p.metier) + '</p>' : '') + (p.created_at ? '<p class="muted" style="margin:0 0 6px">Inscrite ' + ago(p.created_at) + ' · ' + (p.newsletter ? 'accepte les nouvelles' : 'sans newsletter') + '</p>' : '');
      var tags = [].concat(p.fume ? ['Fume : ' + p.fume] : [], p.alcool ? ['Alcool : ' + p.alcool] : []); TAGF.forEach(function(k){ if (Array.isArray(p[k])) tags = tags.concat(p[k]); });
      if (p.bio) h += '<p style="font-style:italic;margin:0 0 6px">« ' + esc(p.bio) + ' »</p>';
      tags.forEach(function(t){ h += '<span class="pill" style="background:#4A2A8A;color:#fff;margin:0 6px 6px 0;font-weight:700">' + esc(t) + '</span>'; });
      h += '<p style="margin:8px 0 0;font-weight:800">Réservations (' + mine.length + ') · payé : ' + mad(tot) + '</p>';
      if (!mine.length) h += '<p class="muted" style="margin:4px 0 0">Aucune réservation.</p>';
      mine.forEach(function(x){ h += resCard(x, true); });
      h += '</div>';
    }
    h += '</div>';
  });
  return h + '</div>';
}
function fld(id, label, val, ph, type){ return '<label class="muted" style="display:block;margin:0 0 4px">' + label + '</label><input id="' + id + '" value="' + esc(val == null ? '' : val) + '" placeholder="' + esc(ph || '') + '"' + (type ? ' inputmode="' + type + '"' : '') + ' style="' + INPUT + '">'; }
function menusFor(id){ return st.menus.filter(function(m){ return String(m.restaurant_id) === String(id); }); }
function viewResto(){
  var f = st.fm, h = head();
  if (f) {
    h += '<h2 style="font-size:24px;color:#FFC83D;margin:4px 0 12px">' + (f.id ? 'Modifier le restaurant' : 'Nouveau restaurant') + '</h2>';
    h += fld('f_name', 'Nom du restaurant', f.name) + fld('f_manager', 'Nom du gérant', f.manager) + fld('f_phone', 'Téléphone (urgences)', f.phone, '06…', 'tel') + fld('f_email', 'Email (rapport de réservation)', f.email, '', 'email') + fld('f_address', 'Adresse / quartier', f.address) + fld('f_fee', 'Frais de service par personne (MAD)', f.fee, '50', 'numeric') + fld('f_comm', 'Ma commission sur le chiffre d\'affaires (%)', f.comm, '10', 'numeric') + fld('f_hours', 'Heures possibles (ex. 19h, 20h, 21h)', f.hours);
    h += '<p style="margin:6px 0 8px"><b>Menus</b> <span class="muted">(nom + prix par personne)</span></p>';
    ['A', 'B', 'C'].forEach(function(L, i){ var m = (f.menus || [])[i] || {}; h += '<div style="display:flex;gap:8px"><input id="m_n' + i + '" value="' + esc(m.name || '') + '" placeholder="Menu ' + L + ' : nom" style="' + INPUT + ';flex:2"><input id="m_p' + i + '" value="' + esc(m.price || '') + '" placeholder="Prix" inputmode="numeric" style="' + INPUT + ';flex:1"></div>'; });
    h += '<label class="muted" style="display:block;margin:0 0 4px">Règlement intérieur (dress code, annulation…)</label><textarea id="f_rules" rows="4" style="' + INPUT + ';padding:12px 14px">' + esc(f.rules || '') + '</textarea>';
    h += '<p class="muted" style="margin:0 0 6px">Quand la table est complète, le rapport part par email au restaurant (à brancher à l\'étape suivante).</p>';
    if (st.msg) h += '<div class="err" style="margin:8px 0">' + esc(st.msg) + '</div>';
    return h + btn('saveresto', 'Enregistrer', '#3DDC84') + btn('cancelresto', 'Annuler', '#4A2A8A') + '</div>';
  }
  h += '<h2 style="font-size:26px;color:#FFC83D;margin:4px 0 8px">🍽️ Partenaires</h2>' + btn('newresto', '+ Ajouter un restaurant', '#FF2E93');
  st.allRests.forEach(function(r){
    var on = r.active !== false, id = String(r.id);
    h += '<div class="card" style="cursor:default;margin-top:12px;' + (on ? '' : 'opacity:.6') + '"><b style="font-size:18px">' + esc(r.name) + '</b> ' + (on ? pill('Actif', '#3DDC84', '#0B2A1A') : pill('Retiré', '#8A8A99', '#fff')) + '<p class="muted" style="margin:6px 0 0">' + esc(r.manager || 'gérant ?') + (r.phone ? ' · ' + esc(r.phone) : '') + '<br>' + esc(r.email || 'pas d\'email') + '<br>Frais de service : ' + mad(r.service_fee) + ' · Ma commission : ' + (r.commission_pct || 0) + ' %</p>';
    menusFor(id).forEach(function(m){ h += '<p class="muted" style="margin:2px 0 0">Menu ' + esc(m.letter) + ' · ' + esc(m.name) + ' · ' + mad(m.price_mad) + '</p>'; });
    h += btn('editresto', 'Modifier', '#4A2A8A', 'data-id="' + esc(id) + '"');
    if (st.ask === 'rm' + id) h += '<div style="margin-top:8px;padding:10px;border-radius:12px;background:#3A0F25"><b>' + (on ? 'Retirer ce restaurant ? Ses jours ne seront plus proposés.' : 'Remettre ce restaurant ?') + '</b><br>' + btn('toggleresto', 'Oui', '#FF5C5C', 'data-id="' + esc(id) + '" data-o="' + (on ? 0 : 1) + '"') + btn('ask', 'Non', '#4A2A8A', 'data-k=""') + '</div>';
    else h += btn('ask', on ? 'Retirer' : 'Remettre', '#3A0F25', 'data-k="rm' + esc(id) + '"');
    h += '</div>';
  });
  return h + '</div>';
}
function render(){
  var app = document.getElementById('app'), h;
  if (!st.s) h = viewLogin();
  else if (st.ok === null || !st.loaded && st.ok) h = '<div class="pad"><p class="muted" style="margin-top:40px">Chargement…</p></div>';
  else if (!st.ok) h = '<div class="pad"><h2 style="color:#FFC83D;margin-top:30px">Accès refusé</h2><p class="muted">Ce compte n\'est pas administrateur.' + (st.msg ? '<br>' + esc(st.msg) : '') + '</p><button data-act="logout" style="min-height:50px;padding:0 20px;border:0;border-radius:14px;background:#FF2E93;color:#fff;font-weight:800">Se déconnecter</button></div>';
  else h = ({ home: viewHome, rap: viewRap, val: viewVal, cal: viewCal, res: viewRes, comp: viewComp, canc: viewCanc, com: viewCom, girls: viewGirls, resto: viewResto, mod: function(){ return viewSoon('Modifications', 'Ici tu verras les changements faits par les filles (menu, nombre de personnes). Ce journal sera branché à l\'étape suivante.'); }, msg: function(){ return viewSoon('Messages', 'Ici tu enverras les messages aux filles et aux restaurants (WhatsApp, email). Il demande un service d\'envoi, prévu à l\'étape suivante.'); } }[st.tab] || viewHome)() + (st.view ? '<div data-act="unview" style="position:fixed;inset:0;z-index:20;background:rgba(10,4,24,.94);display:flex;align-items:center;justify-content:center;padding:16px">' + st.view + '</div>' : '');
  var y = window.scrollY; app.innerHTML = h; window.scrollTo(0, st.keep ? y : 0); st.keep = false;
}

/* ---------- actions ---------- */
function keep(){ st.keep = true; render(); }
function setPay(id, v, rf){
  st.ask = ''; st.toast = ''; st.busy = true; keep();
  rpc('admin_set_payment', { p_res: id, p_status: v }).then(function(){ st.toast = rf ? 'Remboursement noté. Fais le virement retour à la fille.' : (v === 'annule' ? 'Réservation annulée.' : 'Paiement validé.'); st.busy = false; return reload(); }).then(function(){ keep(); })
    .catch(function(e){ st.busy = false; st.toast = 'Impossible : ' + e.message; keep(); });
}
function setDay(iso, open){
  st.ask = ''; st.toast = ''; keep();
  rpc('admin_set_day', { p_restaurant: st.rid, p_date: iso, p_open: open }).then(function(r){
    if (r === 'reservations') { st.toast = 'Ce jour a des réservations : annule-les d\'abord.'; keep(); return; }
    st.toast = open ? fmtDate(iso) + ' est ouvert. Touche-le pour le voir.' : fmtDate(iso) + ' est fermé.';
    if (!open) st.sel = '';
    return reload().then(function(){ keep(); });
  }).catch(function(e){ st.toast = 'Impossible : ' + e.message; keep(); });
}
function showReceipt(path){
  st.toast = 'Chargement du reçu…'; keep();
  refreshTok().then(function(){ return api('/storage/v1/object/receipts/' + path); }).then(function(r){ if (!r.ok) throw new Error('x'); return r.blob(); }).then(function(b){
    var u = URL.createObjectURL(b); st.toast = '';
    st.view = (b.type || '').indexOf('pdf') >= 0 ? '<iframe src="' + u + '" style="width:100%;height:85vh;border:0;border-radius:12px;background:#fff"></iframe>' : '<img src="' + u + '" alt="Reçu" style="max-width:100%;max-height:88vh;border-radius:12px">';
    keep();
  }).catch(function(){ st.toast = 'Impossible d\'ouvrir le reçu.'; keep(); });
}
document.addEventListener('input', function(e){ if (e.target && e.target.id === 'sq') { st.search = e.target.value; var p = e.target.selectionStart; st.keep = true; render(); var n = document.getElementById('sq'); if (n) { n.focus(); try { n.setSelectionRange(p, p); } catch(x){} } } });
function val(id){ var e = document.getElementById(id); return e ? e.value.trim() : ''; }
function saveResto(){
  var f = st.fm, ms = [];
  ['A', 'B', 'C'].forEach(function(L, i){ var n = val('m_n' + i), p = Number(val('m_p' + i)); if (n && p > 0) ms.push({ letter: L, name: n, price: p }); });
  var o = { name: val('f_name'), manager: val('f_manager'), phone: val('f_phone'), email: val('f_email'), address: val('f_address'), hours: val('f_hours'), rules: val('f_rules'), fee: Number(val('f_fee')) || 0, comm: Number(val('f_comm')) || 0, menus: ms, id: f.id || null };
  st.fm = Object.assign({}, o, { menus: [0, 1, 2].map(function(i){ return { name: val('m_n' + i), price: val('m_p' + i) }; }) });
  if (!o.name) { st.msg = 'Le nom du restaurant est obligatoire.'; keep(); return; }
  if (!ms.length) { st.msg = 'Ajoute au moins un menu avec son prix.'; keep(); return; }
  if (o.comm < 0 || o.comm > 100) { st.msg = 'La commission doit être entre 0 et 100.'; keep(); return; }
  st.msg = '';
  rpc('admin_save_restaurant', { p: o }).then(function(){ st.fm = null; st.toast = 'Restaurant enregistré.'; return reload(); }).then(function(){ keep(); }).catch(function(e){ st.msg = 'Impossible : ' + e.message; keep(); });
}
function editResto(id){
  var r = st.allRests.filter(function(x){ return String(x.id) === id; })[0] || {};
  st.fm = { id: id, name: r.name, manager: r.manager, phone: r.phone, email: r.email, address: r.address, hours: r.hours_text, rules: r.rules, fee: r.service_fee, comm: r.commission_pct, menus: menusFor(id).map(function(m){ return { name: m.name, price: m.price_mad }; }) };
  st.msg = ''; keep();
}
document.addEventListener('click', function(e){
  var el = e.target.closest ? e.target.closest('[data-act]') : null; if (!el) return;
  var a = el.getAttribute('data-act');
  if (a === 'logout' || a === 'unview') { if (a === 'logout') e.preventDefault(); }
  if (a === 'login') login();
  else if (a === 'newresto') { st.fm = { menus: [] }; st.msg = ''; keep(); }
  else if (a === 'editresto') editResto(el.getAttribute('data-id'));
  else if (a === 'cancelresto') { st.fm = null; st.msg = ''; keep(); }
  else if (a === 'saveresto') saveResto();
  else if (a === 'toggleresto') { st.ask = ''; rpc('admin_set_restaurant_active', { p_id: el.getAttribute('data-id'), p_active: el.getAttribute('data-o') === '1' }).then(reload).then(function(){ st.toast = 'Restaurant mis à jour.'; keep(); }).catch(function(x){ st.toast = 'Impossible : ' + x.message; keep(); }); }
  else if (a === 'logout') { st.s = null; st.ok = null; st.loaded = false; saveS(null); render(); }
  else if (a === 'tab') { st.tab = el.getAttribute('data-t'); st.toast = ''; st.ask = ''; render(); }
  else if (a === 'rf') { st.rf = el.getAttribute('data-k'); keep(); }
  else if (a === 'hide') { rpc('admin_hide_review', { p_id: el.getAttribute('data-id'), p_hidden: el.getAttribute('data-h') === '1' }).then(reload).then(function(){ keep(); }).catch(function(x){ st.toast = 'Impossible : ' + x.message; keep(); }); }
  else if (a === 'rest') { st.rid = el.getAttribute('data-id'); st.sel = ''; render(); }
  else if (a === 'cal') { st.month = shiftMonth(st.month, +el.getAttribute('data-d')); st.sel = ''; st.toast = ''; keep(); }
  else if (a === 'day') {
    var iso = el.getAttribute('data-iso'), row = rowFor(iso); st.toast = ''; st.ask = ''; st.rp = false;
    if (!isOpenRow(row)) { if (iso < todayIso()) { st.toast = 'Ce jour est passé.'; keep(); } else { st.sel = iso; setDay(iso, true); } }
    else { st.sel = st.sel === iso ? '' : iso; keep(); }
  }
  else if (a === 'wamsg') { var id2 = el.getAttribute('data-id'), x2 = st.list.filter(function(y){ return String(y.res.id) === id2; })[0], tb2 = document.getElementById('nm_' + id2); if (x2 && tb2) window.open(waLink(x2.whatsapp) + '?text=' + encodeURIComponent(tb2.value), '_blank'); }
  else if (a === 'refuse') { var id3 = el.getAttribute('data-id'), tb3 = document.getElementById('nm_' + id3); st.ask = ''; rpc('admin_refuse_receipt', { p_res: id3, p_note: tb3 ? tb3.value : '' }).then(function(){ st.toast = 'Reçu refusé. La fille peut en renvoyer un.'; return reload(); }).then(function(){ keep(); }).catch(function(x){ st.toast = 'Impossible : ' + x.message; keep(); }); }
  else if (a === 'ask') { st.ask = el.getAttribute('data-k') || ''; keep(); }
  else if (a === 'pay') setPay(el.getAttribute('data-id'), el.getAttribute('data-v'), el.getAttribute('data-rf') === '1');
  else if (a === 'setday') setDay(st.sel, el.getAttribute('data-o') === '1');
  else if (a === 'receipt') showReceipt(el.getAttribute('data-p'));
  else if (a === 'unview') { st.view = ''; keep(); }
  else if (a === 'report') { st.rp = !st.rp; keep(); }
  else if (a === 'copy') { var t = document.getElementById('rp'); if (t) { t.focus(); t.select(); try { t.setSelectionRange(0, 99999); } catch(x){} var done = false; try { done = document.execCommand('copy'); } catch(x){} if (navigator.clipboard) { navigator.clipboard.writeText(t.value).then(function(){ st.toast = 'Rapport copié.'; keep(); }, function(){}); } else if (done) { st.toast = 'Rapport copié.'; keep(); } } }
  else if (a === 'girl') { var id = el.getAttribute('data-id'); st.open[id] = !st.open[id]; keep(); }
  else if (a === 'seen') { st.seen = Date.now(); try { localStorage.setItem(SEEN, String(st.seen)); } catch(x){} keep(); }
  else if (a === 'alert') {
    var tb = el.getAttribute('data-t'); st.tab = tb; st.toast = ''; st.ask = '';
    var di = el.getAttribute('data-iso'); if (di) { st.rid = el.getAttribute('data-rid') || st.rid; st.month = di.slice(0, 7); st.sel = di; st.rp = true; }
    render();
  }
});
st.s = loadS();
if (st.s) start(); else render();
