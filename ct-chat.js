/* Cotable : discussion entre les deux femmes d'une table confirmee (les deux ont paye) */
(function () {
  var ch = state.ch = { threads: null, at: 0, sid: '', who: '', msgs: [], err: '', busy: false, rep: '' };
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
  function hm(iso) {
    try { return new Date(iso).toLocaleTimeString('fr-FR', { timeZone: 'Africa/Casablanca', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; }
  }
  function friendly(e) {
    var m = String((e && e.message) || e || '');
    if (m.indexOf('trop de messages') >= 0) return 'Doucement : attends un instant avant d\'envoyer un autre message.';
    if (m.indexOf('trop de signalements') >= 0) return 'Tu as déjà fait plusieurs signalements aujourd\'hui. Cotable les examine.';
    if (m.indexOf('chat ferme') >= 0) return 'Cette discussion n\'est pas ouverte.';
    return 'Un souci est survenu. Réessaie dans un instant.';
  }

  function loadThreads() {
    ch.at = Date.now();
    return rpc('chat_threads').then(function (t) { ch.threads = t || []; }).catch(function () { ch.threads = []; });
  }

  function bubbles() {
    if (!ch.msgs.length) return '<p class="muted" style="text-align:center;margin:30px 0">Pas encore de message. Dis bonjour à ' + esc(ch.who) + ' !</p>';
    return ch.msgs.map(function (m) {
      return '<div style="display:flex;justify-content:' + (m.mine ? 'flex-end' : 'flex-start') + ';margin:0 0 8px"><div style="max-width:80%;padding:10px 14px;border-radius:18px;background:' + (m.mine ? PINK : '#2B1356') + ';color:#fff;word-wrap:break-word;overflow-wrap:anywhere"><span>' + esc(m.body) + '</span><span style="display:block;font-size:11px;opacity:.7;margin-top:2px;text-align:right">' + esc(hm(m.at)) + '</span></div></div>';
    }).join('');
  }
  function paint(stick) {
    var box = document.getElementById('chmsgs');
    if (!box) return;
    var near = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
    box.innerHTML = bubbles();
    if (stick || near) box.scrollTop = box.scrollHeight;
  }
  function refresh(stick) {
    if (state.screen !== 'chat' || !ch.sid) return Promise.resolve();
    return rpc('chat_list', { p_soiree: ch.sid }).then(function (r) {
      ch.who = (r && r.with) || ch.who; ch.msgs = (r && r.msgs) || []; ch.err = '';
      paint(stick);
    }).catch(function (e) { ch.err = friendly(e); var el = document.getElementById('cherr'); if (el) el.textContent = ch.err; });
  }

  function viewChat() {
    var h = topBar() + '<div class="pad"><button class="back" data-act="ch-back">Retour</button>';
    h += '<h2 style="font-size:26px;color:' + YEL + ';margin:8px 0 4px">Discussion avec ' + esc(ch.who) + '</h2>';
    h += '<p class="muted" style="margin:0 0 10px;font-size:13px">Sois respectueuse. Pas de coordonnées bancaires, pas de propos injurieux ou déplacés. Les conversations peuvent être relues en cas de signalement.</p>';
    h += '<div id="chmsgs" style="height:48vh;overflow-y:auto;padding:12px;border-radius:18px;background:#1F0E45;border:2px solid ' + VIO + '">' + bubbles() + '</div>';
    h += '<p id="cherr" style="color:#FF8A8A;margin:6px 0 0;min-height:18px;font-size:14px">' + esc(ch.err) + '</p>';
    h += '<div style="display:flex;gap:8px;margin-top:6px"><input id="chin" maxlength="500" autocomplete="off" placeholder="Ton message" style="flex:1;min-width:0;padding:14px;border-radius:14px;border:0;font-size:16px;box-sizing:border-box"><button data-act="ch-send" style="min-width:84px;border:0;border-radius:14px;background:' + PINK + ';color:#fff;font-weight:800;font-size:16px">Envoyer</button></div>';
    h += repBox();
    return h + '</div>';
  }

  function repBox() {
    if (ch.rep === 'sent') return '<p style="margin:14px 0 0;padding:12px 14px;border-radius:14px;background:#12351F;border:2px solid ' + GRN + ';font-size:14px">Merci. Cotable a bien reçu ton signalement et va l\'examiner.</p>';
    if (ch.rep === 'open') {
      return '<div style="margin:14px 0 0;padding:14px;border-radius:16px;background:#2B1356;border:2px solid ' + PINK + '"><b>Signaler un problème</b>' +
        '<p class="muted" style="margin:6px 0 8px;font-size:13px">Un signalement n\'ouvre pas de remboursement. Cotable examine chaque cas, avec la conversation de la table. Un signalement abusif peut entraîner la suspension du compte.</p>' +
        '<textarea id="chrep" maxlength="300" rows="3" placeholder="Que s\'est-il passé ? (facultatif)" style="width:100%;padding:12px;border-radius:12px;border:0;font-size:16px;box-sizing:border-box;font-family:inherit"></textarea>' +
        '<p id="chreperr" style="color:#FF8A8A;margin:6px 0 0;min-height:18px;font-size:14px"></p>' +
        '<div style="display:flex;gap:8px;margin-top:6px"><button data-act="ch-repsend" style="flex:1;min-height:48px;border:0;border-radius:14px;background:' + PINK + ';color:#fff;font-weight:800;font-size:16px">Envoyer le signalement</button><button data-act="ch-repcancel" style="min-height:48px;padding:0 16px;border:2px solid ' + VIO + ';border-radius:14px;background:transparent;color:#fff;font-size:16px">Annuler</button></div></div>';
    }
    return '<button data-act="ch-rep" style="margin:14px 0 0;min-height:44px;padding:0 4px;border:0;background:transparent;color:#CBB8F0;text-decoration:underline;font-size:14px">Signaler un problème</button>';
  }
    function sendReport() {
    var ta = document.getElementById('chrep'), er = document.getElementById('chreperr');
    if (!ta || ch.busy) return;
    ch.busy = true;
    rpc('chat_report', { p_soiree: ch.sid, p_reason: ta.value.trim() }).then(function (id) {
      ch.busy = false; ch.rep = 'sent';
      try {
        authFetch('/functions/v1/notify-report', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: id }) }).catch(function () {});
      } catch (e) {}
      render(); refresh(true);
    }).catch(function (e) { ch.busy = false; if (er) er.textContent = friendly(e); });
  }

  var oldProfile = viewProfile;
  viewProfile = function () {
    if (state.screen === 'chat') return viewChat();
    var h = oldProfile.apply(this, arguments);
    if (state.screen !== 'inbox' || typeof h !== 'string') return h;
    if (ch.threads === null || Date.now() - ch.at > 20000) {
      loadThreads().then(function () { if (state.screen === 'inbox') render(); });
    }
    if (!ch.threads || !ch.threads.length) return h;
    var sec = '<h3 style="font-size:20px;margin:6px 0 8px">Discussions</h3>';
    ch.threads.forEach(function (t) {
      sec += '<div class="card" style="cursor:default;border-color:' + GRN + '"><b>Table confirmée avec ' + esc(t.with.prenom) + '</b><p class="muted" style="margin:2px 0 0">' + esc(fmtDate(t.date)) + ' · ' + esc(t.resto) + '</p>' +
        '<button data-act="ch-open" data-sid="' + esc(t.soiree_id) + '" data-w="' + esc(t.with.prenom) + '" style="width:100%;min-height:50px;margin-top:10px;border:0;border-radius:14px;background:' + GRN + ';color:#1B0B3A;font-weight:800;font-size:16px">💬 Discuter avec ' + esc(t.with.prenom) + '</button></div>';
    });
    var k = h.indexOf('Invitations et matchs</h2>');
    if (k < 0) return h;
    k += 'Invitations et matchs</h2>'.length;
    return h.slice(0, k) + sec + h.slice(k);
  };

  function send() {
    var inp = document.getElementById('chin');
    if (!inp || ch.busy) return;
    var v = inp.value.trim();
    if (!v) return;
    ch.busy = true;
    rpc('chat_send', { p_soiree: ch.sid, p_body: v }).then(function () {
      ch.busy = false; inp.value = ''; return refresh(true);
    }).catch(function (e) { ch.busy = false; var el = document.getElementById('cherr'); if (el) el.textContent = friendly(e); });
  }

  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el) return;
    var act = el.getAttribute('data-act');
    if (act === 'ch-open') {
      ch.sid = el.getAttribute('data-sid'); ch.who = el.getAttribute('data-w') || ''; ch.msgs = []; ch.err = ''; ch.rep = '';
      state.screen = 'chat'; render();
      refresh(true);
    } else if (act === 'ch-back') {
      state.screen = 'inbox'; ch.at = 0; render();
    } else if (act === 'ch-send') {
      send();
    } else if (act === 'ch-rep') {
      ch.rep = 'open'; render(); refresh(true);
    } else if (act === 'ch-repcancel') {
      ch.rep = ''; render(); refresh(true);
    } else if (act === 'ch-repsend') {
      sendReport();
    } else return;
    e.stopImmediatePropagation(); e.preventDefault();
  }, true);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target && e.target.id === 'chin') { e.preventDefault(); send(); }
  }, true);

  setInterval(function () { if (state.screen === 'chat') refresh(false); }, 5000);
})();
