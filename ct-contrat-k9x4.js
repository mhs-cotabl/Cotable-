var SB_URL = 'https://eqrwgycokydlxawhpcnp.supabase.co';
var SB_KEY = 'sb_publishable_RA94hrzTN7L-r2ZWdp7_4Q_4f_0jgCn';
var TOKEN = (new URLSearchParams(location.search).get('t') || '').replace(/[^A-Za-z0-9]/g, '');
var st = { c: null, step: 'load', msg: '', ok: '', busy: false, f: {}, fm: [{ n: '', p: '', d: '' }, { n: '', p: '', d: '' }, { n: '', p: '', d: '' }], drawn: false, read: false, power: false, code: '', photos: [], upl: false };

var ARTS = [
['Article 1 – Parties', ['Le présent contrat est conclu entre Morocco Hospitality Services, agence de voyages, d’organisation et de distribution, licenciée (licence ODV-29117), dont le siège est à la Place du 3 Mars, Ouarzazate (« MHS »), et le restaurant désigné dans la fiche de signature (le « Restaurant »).']],
['Article 2 – Objet', ['MHS exploite Cotable, un service d’intermédiation en ligne qui assure la commercialisation du Restaurant et la réservation de tables, sur le principe d’un club privé de femmes. À ce titre, MHS présente le Restaurant, avec ses formules et ses prix tels qu’il les communique, et lui amène des clientes (les « Clientes »). Les Clientes réservent et paient leur table en ligne, et MHS encaisse le prix de la formule pour le compte du Restaurant. Le Restaurant accueille les Clientes et leur sert la formule. MHS intervient uniquement en qualité d’intermédiaire de réservation : le repas est vendu et servi directement par le Restaurant à la Cliente, et MHS n’est pas partie à cette vente.']],
['Article 3 – Formules et tarifs', [
'3.1 Le Restaurant détermine librement ses formules (les « Formules ») et leur prix par personne, toutes taxes comprises, et les communique à MHS pour publication sur Cotable. Chaque Formule couvre exclusivement les mets.',
'3.2 Le Restaurant n’applique aucun supplément au prix de la Formule affiché sur Cotable. Les boissons et toute prestation non expressément incluse dans la Formule sont commandées par la Cliente sur place et facturées directement par le Restaurant, qui en perçoit seul le montant.',
'3.3 Le Restaurant peut modifier ses Formules et ses prix moyennant un préavis d’un mois, notifié à MHS par email. Les tables déjà confirmées restent soumises aux prix en vigueur au moment de leur confirmation.']],
['Article 4 – Commission de MHS', [
'4.1 En contrepartie de ses services, MHS perçoit sur chaque table confirmée une commission égale au taux indiqué dans la fiche de signature, appliqué au prix de la Formule, toutes taxes comprises.',
'4.2 La commission est calculée sur le seul prix de la Formule. Elle n’est due ni sur les boissons, ni sur les prestations hors Formule, réglées directement au Restaurant.',
'4.3 Aucune commission n’est due sur une table remboursée aux Clientes.',
'4.4 Exemple : pour une Formule à 300 MAD par personne et une commission de 10 %, une table de deux femmes représente 600 MAD. La commission de MHS est de 60 MAD, et le Restaurant reçoit 540 MAD.']],
['Article 5 – Table confirmée', [
'5.1 Une table est réservée par deux Clientes. Elle est confirmée lorsque les deux Clientes ont réglé leur place sur Cotable.',
'5.2 Dès la confirmation, Cotable adresse automatiquement au Restaurant, par email, une confirmation de réservation indiquant la date de la soirée, le nombre de personnes et la Formule choisie. L’équipe de Cotable confirme en outre la réservation par téléphone, environ 24 heures avant la soirée, au numéro de réservation indiqué par le Restaurant dans la fiche de signature.',
'5.3 Le Restaurant s’engage à honorer toute table confirmée et à accueillir les Clientes à la date indiquée.']],
['Article 6 – Paiement du Restaurant', [
'6.1 MHS encaisse le prix des Formules pour le compte du Restaurant. Pour chaque table confirmée, elle lui reverse le prix de la Formule, diminué de la commission prévue à l’article 4, au plus tard 6 heures avant l’heure de la soirée.',
'6.2 Le versement est effectué par virement sur le compte bancaire indiqué dans la fiche de signature. Cotable adresse au Restaurant un relevé par email.',
//////// fin partie 1
  '6.3 Le Restaurant ne peut rien réclamer aux Clientes au titre de la Formule.',
'6.4 Si le Restaurant annule une table confirmée, MHS rembourse les Clientes, et le Restaurant restitue à MHS toute somme déjà perçue pour cette table.',
'6.5 Lorsqu’une table confirmée est annulée à la demande des Clientes, Cotable en informe le Restaurant au plus tard 6 heures avant l’heure de la soirée. Les sommes encaissées ne sont pas remboursées aux Clientes. MHS verse alors au Restaurant 50 % du prix de la Formule encaissé pour la table, après déduction de la commission prévue à l’article 4. MHS conserve le solde.']],
['Article 7 – Remboursements des Clientes', [
'7.1 MHS gère seule, par l’intermédiaire de Cotable, les paiements et les remboursements des Clientes, selon les conditions générales de Cotable.',
'7.2 Le Restaurant n’est tenu d’aucun remboursement envers les Clientes, quelle qu’en soit la cause, y compris en cas d’absence ou de retard d’une Cliente. MHS prend à sa charge tout remboursement dû aux Clientes. Toute demande d’une Cliente relève exclusivement de Cotable.',
'7.3 En cas de difficulté constatée sur place, notamment si la Formule n’est pas servie ou ne l’est qu’en partie, la Cliente s’adresse à Cotable, et le Restaurant ne lui rembourse rien. MHS rembourse la Cliente si elle est fondée à l’être. Les comptes qui en résultent se règlent ensuite entre MHS et le Restaurant, après échange entre eux.']],
['Article 8 – Fermeture de dates', [
'8.1 Le Restaurant peut fermer des dates à la réservation en en informant Cotable par email. Cette fermeture ne concerne que les nouvelles réservations.',
'8.2 Le Restaurant ne peut pas fermer une date pour laquelle une table est confirmée, sauf cas de force majeure. Il en informe alors Cotable sans délai. MHS rembourse les Clientes, et le Restaurant restitue les sommes déjà reçues pour cette table.']],
['Article 9 – Accueil des Clientes et règlement du Restaurant', [
'9.1 Le Restaurant accueille les Clientes comme ses propres clientes. Dès leur arrivée, elles sont soumises à son règlement intérieur (tenue, comportement, âge, horaires, règles de sécurité), qu’il communique à Cotable pour affichage sur la plateforme.',
'9.2 Le Restaurant peut refuser l’accès ou mettre fin au service à toute personne qui ne respecte pas ce règlement ou qui trouble l’ordre, dans le respect de la loi.',
'9.3 L’exclusion d’une Cliente pour manquement à ce règlement n’ouvre droit à aucun remboursement à la charge du Restaurant. L’article 7 s’applique.']],
['Article 10 – Responsabilité', [
'10.1 Le Restaurant est seul responsable de l’exécution de sa prestation et de tout ce qui se passe dans ses locaux pendant le service : qualité, hygiène et sécurité des repas et des boissons, accueil, comportement de son personnel, incidents, accidents, litiges entre personnes présentes, objets perdus ou volés.',
'10.2 Le Restaurant est seul responsable de ses autorisations et licences, notamment pour le service des boissons. Il déclare disposer d’une assurance de responsabilité civile couvrant son activité.',
'10.3 MHS n’est responsable que de la réservation, de l’encaissement et du reversement. Elle n’est pas partie aux litiges entre une Cliente et le Restaurant, ni entre Clientes.',
'10.4 Le Restaurant garantit MHS contre toute réclamation, action ou condamnation liée à un fait survenu dans ses locaux ou à ses services, et en supporte les frais, sauf faute prouvée de MHS.',
'10.5 La responsabilité de MHS envers le Restaurant ne peut pas dépasser le montant de la commission perçue par MHS sur la table concernée.']],
['Article 11 – Image du Restaurant', [
'11.1 Le Restaurant autorise MHS, pour la durée du contrat, à utiliser son nom, son logo, son image et ses photographies, à titre gratuit et non exclusif, sur l’application Cotable, sur Instagram et dans la communication de Cotable.',
'11.2 MHS utilise ces contenus uniquement pour promouvoir le Restaurant et présenter son offre. Elle ne les cède pas à des tiers et ne les utilise à aucune autre fin.',
//////// fin partie 2
  '11.3 Le Restaurant garantit détenir les droits sur les contenus qu’il fournit.',
'11.4 Cette autorisation prend fin avec le contrat, sous réserve des publications déjà diffusées.']],
['Article 12 – Confidentialité et discrétion', [
'12.1 MHS présente le service aux Clientes sous le seul nom « Cotable ». Le Restaurant s’engage à ne pas révéler aux Clientes ni au public l’identité de MHS ni son lien avec Cotable.',
'12.2 Le Restaurant communique avec les Clientes, au nom de MHS, uniquement par les canaux de Cotable. Il ne les contacte pas en dehors de la réservation.',
'12.3 Le Restaurant utilise les informations reçues sur les Clientes (prénom, date de la table) uniquement pour le service de la table. Il ne les communique pas à des tiers.',
'12.4 Ces engagements s’appliquent pendant la durée du contrat et pendant dix ans après sa fin.']],
['Article 13 – Absence d’exclusivité', [
'13.1 Le contrat est conclu sans exclusivité. Le Restaurant reste libre de commercialiser ses services par d’autres plateformes ou par tout autre canal, et de fixer ses prix.',
'13.2 MHS reste libre de travailler avec d’autres restaurants, y compris des restaurants concurrents.']],
['Article 14 – Durée et résiliation', [
'14.1 Le contrat est conclu pour une durée indéterminée.',
'14.2 Chaque partie peut y mettre fin à tout moment, sans avoir à justifier sa décision, en prévenant l’autre par email 30 jours à l’avance.',
'14.3 En cas de manquement grave du Restaurant, notamment s’il n’honore pas une table confirmée ou s’il ne respecte pas ses engagements, MHS peut suspendre le contrat ou y mettre fin immédiatement, par email, sans préavis.',
'14.4 En cas de manquement grave de MHS, notamment si elle ne verse pas au Restaurant les sommes dues au titre de l’article 6, le Restaurant peut suspendre le contrat ou y mettre fin, par email, si MHS n’a pas régularisé sa situation dans un délai de cinq jours ouvrables suivant sa mise en demeure, week-ends et jours fériés exclus.',
'14.5 Les tables confirmées avant la fin du contrat sont honorées par le Restaurant et réglées selon les articles 4 et 6.',
'14.6 Les articles 6, 7, 10 et 12 continuent de s’appliquer après la fin du contrat.']],
['Article 15 – Droit applicable et litiges', [
'15.1 Le contrat est soumis au droit marocain.',
'15.2 En cas de différend, les parties cherchent d’abord, de bonne foi, une solution amiable.',
'15.3 À défaut d’accord amiable, le litige est porté devant le tribunal compétent du lieu où est situé le Restaurant.']],
['Article 16 – Signature électronique', [
'16.1 Le Restaurant signe le contrat en ligne, par un lien envoyé par Cotable.',
'16.2 Le gérant remplit la fiche de signature (nom du Restaurant, gérant, adresse, téléphone, numéro de réservation, email, compte bancaire, Formules et prix, taux de commission), déclare avoir le pouvoir d’engager le Restaurant, appose sa signature manuscrite à l’écran, coche « lu et approuvé » et confirme avec un code reçu par email.',
'16.3 Les parties reconnaissent que cette signature électronique a la même valeur qu’une signature manuscrite. MHS conserve la date, l’heure, l’adresse email et la trace de confirmation, qui font foi entre les parties. Le contrat prend effet à la confirmation.',
'16.4 MHS envoie une copie PDF du contrat signé au Restaurant.']]
];

function esc(t){ return String(t == null ? '' : t).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function hdr(){ return { apikey: SB_KEY, 'Content-Type': 'application/json' }; }
function rpc(name, body){
  return fetch(SB_URL + '/rest/v1/rpc/' + name, { method: 'POST', headers: hdr(), body: JSON.stringify(body) })
    .then(function(r){ return r.json().catch(function(){ return null; }).then(function(j){ if (!r.ok) throw new Error((j && (j.message || j.hint)) || ('erreur ' + r.status)); return j; }); });
}
function field(id, label, ro, multi){
  var v = esc(st.f[id] || '');
//////// fin partie 3
    return '<label class="l" for="' + id + '">' + label + '</label>' + (multi ? '<textarea id="' + id + '" rows="3"' + (ro ? ' readonly' : '') + '>' + v + '</textarea>' : '<input id="' + id + '" value="' + v + '"' + (ro ? ' readonly' : '') + '>');
}
function fmBlocks(){
  var h = '<label class="l">Formules et prix (jusqu’à 3 formules ; laisse vide celles que tu n’as pas)</label>';
  for (var i = 0; i < 3; i++) {
    var m = st.fm[i];
    h += '<div class="box" style="margin:0 0 10px"><b style="color:#FFC83D">Formule ' + (i + 1) + '</b>' +
      '<label class="l" for="fm_n_' + i + '" style="margin-top:8px">Nom de la formule</label><input id="fm_n_' + i + '" value="' + esc(m.n) + '">' +
      '<label class="l" for="fm_p_' + i + '">Prix par personne, hors boissons, toutes taxes comprises (MAD)</label><input id="fm_p_' + i + '" inputmode="decimal" value="' + esc(m.p) + '">' +
      '<label class="l" for="fm_d_' + i + '">Description (ce qui est compris)</label><textarea id="fm_d_' + i + '" rows="3">' + esc(m.d) + '</textarea></div>';
  }
  return h;
}
function photoBlock(){
  var h = '<label class="l">Photos du Restaurant (1 à 3 photos : la salle, les plats)</label><div class="box">';
  st.photos.forEach(function(u, i){ h += '<span style="display:inline-block;width:31%;margin:0 2% 8px 0;vertical-align:top"><img src="' + esc(u) + '" alt="" style="width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:12px"><button class="b g" data-act="rmph" data-i="' + i + '" style="min-height:34px;font-size:12px;margin-top:4px">Retirer</button></span>'; });
  if (st.upl) h += '<p class="muted">Envoi de la photo…</p>';
  else if (st.photos.length < 3) h += '<input type="file" accept="image/*" id="ph_in">';
  return h + '</div>';
}
function shrink(file){
  return new Promise(function(res, rej){
    var im = new Image(), u = URL.createObjectURL(file);
    im.onload = function(){ var r = Math.min(1, 1400 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * r); c.height = Math.round(im.height * r); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(function(b){ b ? res(b) : rej(new Error('photo')); }, 'image/jpeg', 0.82); };
    im.onerror = function(){ rej(new Error('photo illisible')); }; im.src = u;
  });
}
function readF(){
  ['restaurant_name','manager','address','city','hours','rules','phone','booking_phone','bank_account'].forEach(function(k){ var e = document.getElementById(k); if (e) st.f[k] = e.value; });
  for (var i = 0; i < 3; i++) {
    var a = document.getElementById('fm_n_' + i), b = document.getElementById('fm_p_' + i), d = document.getElementById('fm_d_' + i);
    if (a) st.fm[i].n = a.value; if (b) st.fm[i].p = b.value; if (d) st.fm[i].d = d.value;
  }
  var c = document.getElementById('code'); if (c) st.code = c.value;
}

function render(){
  var a = document.getElementById('app'), h = '<div class="top">CONTRAT DE PARTENARIAT</div><div class="pad">';
  if (st.step === 'load') { h += '<p class="muted">Chargement…</p>'; }
  else if (st.step === 'bad') { h += '<div class="err">Ce lien n’est pas valide. Demande un nouveau lien à ton interlocutrice.</div>'; }
  else if (st.step === 'signed') { h += '<div class="ok"><b>Contrat signé.</b><br>Merci. Tu recevras une copie du contrat signé par email.</div>'; }
  else {
    h += '<h1 style="font-size:22px;margin:0 0 6px">Contrat de partenariat</h1><p class="muted" style="margin:0 0 16px">Lis le contrat, vérifie ta fiche, puis signe en bas de la page.</p>';
    h += '<div class="box">' + ARTS.map(function(x){ return '<div class="art"><h3>' + esc(x[0]) + '</h3>' + x[1].map(function(p){ return '<p>' + esc(p) + '</p>'; }).join('') + '</div>'; }).join('') + '</div>';
    h += '<h2 style="font-size:18px;margin:6px 0 10px">Fiche de signature</h2><div class="box">';
//////// fin partie 4
        h += field('restaurant_name', 'Nom du Restaurant') + field('manager', 'Gérant') + field('address', 'Adresse', false, true) + field('city', 'Ville') + field('hours', 'Heures possibles (ex. 19h, 20h, 21h)') + field('phone', 'Téléphone') + field('booking_phone', 'Numéro de réservation (appelé par Cotable 24 h avant la soirée)') + field('email', 'Email (le code de confirmation sera envoyé ici)', true) + field('bank_account', 'Compte bancaire (RIB)') + fmBlocks() + field('rules', 'Règlement intérieur (tenue, comportement, âge, horaires, règles de sécurité)', false, true) + photoBlock();
    h += '<label class="l">Taux de commission de MHS</label><input value="' + (st.c.commission == null ? 'à confirmer' : esc(st.c.commission) + ' %') + '" readonly>';
    h += '</div>';
    h += '<h2 style="font-size:18px;margin:6px 0 10px">Signature</h2><div class="box"><p class="muted" style="margin:0 0 8px">Signe avec ton doigt dans le cadre.</p><canvas id="cv"></canvas><button class="b g" data-act="clear">Effacer</button></div>';
    h += '<label class="c"><input type="checkbox" id="power"' + (st.power ? ' checked' : '') + '><span>Je déclare avoir le pouvoir d’engager le Restaurant.</span></label>';
    h += '<label class="c"><input type="checkbox" id="read"' + (st.read ? ' checked' : '') + '><span>Lu et approuvé.</span></label>';
    if (st.msg) h += '<div class="err">' + esc(st.msg) + '</div>';
    if (st.ok) h += '<div class="ok">' + esc(st.ok) + '</div>';
    if (st.step === 'form') { h += '<button class="b" data-act="sendcode"' + (st.busy ? ' disabled' : '') + '>Recevoir le code par email</button>'; }
    else { h += '<label class="l" for="code">Code reçu par email (6 chiffres)</label><input id="code" inputmode="numeric" maxlength="6" value="' + esc(st.code) + '"><button class="b" data-act="sign"' + (st.busy ? ' disabled' : '') + '>Signer le contrat</button><button class="b g" data-act="sendcode">Renvoyer le code</button>'; }
  }
  h += '</div>';
  a.innerHTML = h;
  if (document.getElementById('cv')) initCanvas();
}

var cvPaths = [];
function initCanvas(){
  var cv = document.getElementById('cv'), dpr = window.devicePixelRatio || 1, w = cv.clientWidth, hh = cv.clientHeight;
  cv.width = w * dpr; cv.height = hh * dpr;
  var ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
  ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#1B0B3A';
  cvPaths.forEach(function(p){ ctx.beginPath(); p.forEach(function(q, i){ if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.stroke(); });
  var drawing = false, cur = null;
  function pos(e){ var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  cv.addEventListener('pointerdown', function(e){ e.preventDefault(); drawing = true; cur = [pos(e)]; cvPaths.push(cur); cv.setPointerCapture(e.pointerId); var p = cur[0]; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + .1, p[1] + .1); ctx.stroke(); st.drawn = true; });
  cv.addEventListener('pointermove', function(e){ if (!drawing) return; e.preventDefault(); var p = pos(e), l = cur[cur.length - 1]; cur.push(p); ctx.beginPath(); ctx.moveTo(l[0], l[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); });
  function up(){ drawing = false; }
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
}

function check(){
  readF();
  var f = st.f;
  st.power = document.getElementById('power').checked; st.read = document.getElementById('read').checked;
  if (!f.restaurant_name || !f.manager || !f.address || !(f.city || '').trim() || !(f.hours || '').trim() || !(f.rules || '').trim() || !f.phone || !f.booking_phone || !f.bank_account) { st.msg = 'Remplis tous les champs de la fiche.'; return false; }
  var ph = String(f.phone).replace(/[\s.\-]/g, ''), bp = String(f.booking_phone).replace(/[\s.\-]/g, ''), rb = String(f.bank_account).replace(/\s/g, '');
  if (!/^[0-9]{9,10}$/.test(ph)) { st.msg = 'Téléphone : 10 chiffres au maximum, sans lettres (ex. 0612345678).'; return false; }
  if (!/^[0-9]{9,10}$/.test(bp)) { st.msg = 'Numéro de réservation : 10 chiffres au maximum, sans lettres (ex. 0612345678).'; return false; }
//////// fin partie 5
    if (!/^[0-9]{24}$/.test(rb)) { st.msg = 'RIB : il faut exactement 24 chiffres, sans lettres.'; return false; }
  f.phone = ph; f.booking_phone = bp; f.bank_account = rb;
  var lines = [], menus = [];
  for (var i = 0; i < 3; i++) {
    var m = st.fm[i], n = (m.n || '').trim(), pr = (m.p || '').trim().replace(',', '.'), de = (m.d || '').trim();
    if (!n && !pr && !de) { if (i === 0) { st.msg = 'Remplis au moins la formule 1 : nom, prix et description.'; return false; } continue; }
    if (!n || !pr || !de || isNaN(Number(pr)) || Number(pr) <= 0) { st.msg = 'Formule ' + (i + 1) + ' : remplis le nom, un prix valide et la description.'; return false; }
    menus.push({ letter: ['A', 'B', 'C'][i], name: n, price: Number(pr), description: de.replace(/\s*\n\s*/g, ' ') });
    lines.push('Formule ' + (i + 1) + ' : ' + n + ' – ' + pr + ' MAD par personne, hors boissons – ' + de.replace(/\s*\n\s*/g, ' '));
  }
  f.formulas = lines.join('\n'); f.menus = menus;
  if (!st.photos.length) { st.msg = 'Ajoute au moins une photo du Restaurant.'; return false; }
  if (!st.drawn) { st.msg = 'Dessine ta signature dans le cadre.'; return false; }
  if (!st.power || !st.read) { st.msg = 'Coche les deux cases : pouvoir d’engager le Restaurant, et « lu et approuvé ».'; return false; }
  return true;
}

function sendCode(){
  st.msg = ''; st.ok = '';
  if (!check()) { render(); return; }
  st.busy = true; render();
  fetch(SB_URL + '/functions/v1/rapid-action', { method: 'POST', headers: hdr(), body: JSON.stringify({ token: TOKEN }) })
    .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ if (!r.ok) throw new Error(j.error || 'Envoi impossible pour le moment.'); }); })
    .then(function(){ st.busy = false; st.step = 'code'; st.ok = 'Code envoyé à ' + (st.f.email || 'ton email') + '. Il est valable 15 minutes.'; render(); })
    .catch(function(e){ st.busy = false; st.msg = e.message; render(); });
}

function doSign(){
  st.msg = ''; st.ok = '';
  if (!check()) { render(); return; }
  if (!/^\d{6}$/.test(st.code.trim())) { st.msg = 'Entre le code à 6 chiffres.'; render(); return; }
  var cv = document.getElementById('cv'), png = cv.toDataURL('image/png');
  st.busy = true; render();
  var f = st.f;
  rpc('contract_sign', { p_token: TOKEN, p_code: st.code.trim(), p: { restaurant_name: f.restaurant_name, manager: f.manager, address: f.address, phone: f.phone, booking_phone: f.booking_phone, bank_account: f.bank_account, formulas: f.formulas, city: f.city, hours: f.hours, rules: f.rules, menus: f.menus, photos: st.photos, signature_png: png, user_agent: navigator.userAgent, client_time: new Date().toISOString() } })
    .then(function(){ st.busy = false; st.step = 'signed'; render(); window.scrollTo(0, 0); })
        .catch(function(e){ st.busy = false; st.msg = e.message; render(); });
}

document.addEventListener('click', function(e){
  var b = e.target.closest ? e.target.closest('[data-act]') : null; if (!b) return;
  var a = b.getAttribute('data-act');
  if (a === 'clear') { cvPaths = []; st.drawn = false; readF(); render(); }
  else if (a === 'sendcode') sendCode();
  else if (a === 'sign') doSign();
  else if (a === 'rmph') { readF(); st.photos.splice(Number(b.getAttribute('data-i')), 1); render(); }
});

document.addEventListener('change', function(e){
  var el = e.target; if (!el || el.id !== 'ph_in' || !el.files || !el.files[0]) return;
  var file = el.files[0]; readF(); st.msg = ''; st.upl = true; render();
  shrink(file).then(function(blob){
    var name = Date.now() + '.jpg', path = 'contract/' + TOKEN + '/' + name;
    return fetch(SB_URL + '/storage/v1/object/restphotos/' + path, { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'image/jpeg' }, body: blob }).then(function(r){
      if (!r.ok) throw new Error('envoi de la photo refusé');
      st.photos.push(SB_URL + '/storage/v1/object/public/restphotos/' + path);
    });
  }).catch(function(x){ st.msg = 'Photo : ' + x.message; }).then(function(){ st.upl = false; render(); });
});

if (!TOKEN) { st.step = 'bad'; render(); }
else {
  render();
  rpc('contract_get', { p_token: TOKEN }).then(function(c){
//////// fin partie 6
        if (!c) { st.step = 'bad'; render(); return; }
    if (c.status === 'signe') { st.step = 'signed'; render(); return; }
    st.c = c; st.f = { restaurant_name: c.restaurant_name, manager: c.manager, address: c.address, phone: c.phone, booking_phone: c.booking_phone, email: c.email, bank_account: c.bank_account, formulas: c.formulas, city: c.city || 'Marrakech', hours: c.hours, rules: c.rules };
    st.step = 'form'; render();
  }).catch(function(){ st.step = 'bad'; render(); });
}

//////// fin du fichier
      
