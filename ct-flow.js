/* Cotable : parcours en 2 pages. 1) date + heure, "Continuer". 2) Important / Comment ca marche + case, "Continuer". */
(function () {
  var flag = false;

  /* Clic sur une date libre : on reste sur le calendrier, les heures apparaissent dessous */
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-act="soiree"]') : null;
    if (el) flag = true;
  }, true);

  var oldOpen = openSoiree;
  openSoiree = function (s) {
    var mine = flag; flag = false;
    oldOpen(s);
    if (mine && s && !isActive(s)) { state.pick = true; state.screen = 'rest'; render(); }
    else state.pick = false;
  };
  var oldOpenRest = openRest;
  openRest = function (r) { state.pick = false; return oldOpenRest(r); };

  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-act="ct-dh"]') : null;
    if (!el) return;
    e.stopImmediatePropagation(); e.preventDefault();
    if (!state.pick) { state.msg = 'Choisis d\'abord une date.'; render(); return; }
    if (!state.slot) { state.msg = 'Choisis ton heure pour continuer.'; render(); return; }
    state.msg = ''; state.screen = 'hour'; render();
  }, true);

  /* Garde la position de l'ecran quand on touche une date ou une heure */
  var lastScr = '';
  var oldRender = render;
  render = function () {
    var y = window.pageYOffset || 0, same = state.screen === 'rest' && lastScr === 'rest';
    lastScr = state.screen;
    oldRender.apply(this, arguments);
    if (same) window.scrollTo(0, y);
  };

  /* Heure touchee avant d'avoir choisi une date */
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-act="slot"]') : null;
    if (!el || state.screen !== 'rest') return;
    e.stopImmediatePropagation(); e.preventDefault();
    if (!state.pick) { state.msg = 'Choisis d\'abord une date.'; render(); return; }
    state.slot = el.getAttribute('data-v'); state.msg = ''; render();
  }, true);

  var oldRest = viewRest;
  viewRest = function () {
    var h = oldRest.apply(this, arguments);
    if (typeof h !== 'string') return h;
    h = h.replace('Choisis la date de ta soirée.', 'Choisis la date et l\'heure de ta soirée.');
    /* un seul vert : la date choisie. Les tables deja animees passent en jaune */
    h = h.split('background:#3DDC84;color:#0B2A1A;cursor:pointer').join('background:#FFC83D;color:#1B0B3A;cursor:pointer');
    h = h.split('background:#3DDC84;vertical-align:-1px').join('background:#FFC83D;vertical-align:-1px');
    h = h.replace('class="pill" style="background:#3DDC84;color:#0B2A1A">', 'class="pill" style="background:#FFC83D;color:#1B0B3A">');
    if (!state.soirees || !state.soirees.length) return h;
    /* page plus compacte : date et heure tiennent sur l'ecran */
    h = h.split('min-height:42px').join('min-height:36px').replace('gap:6px;text-align:center', 'gap:4px;text-align:center');
    h = h.replace('font-size:30px;color:#FFC83D;margin:8px 0 4px', 'font-size:24px;color:#FFC83D;margin:2px 0 2px');
    var s = state.soiree, i = s && state.soirees ? state.soirees.indexOf(s) : -1;
    var on0 = !!(state.pick && i >= 0);
    if (on0) {
      var tag = '<button data-act="soiree" data-i="' + i + '"', k = h.indexOf(tag);
      if (k >= 0) {
        var e2 = h.indexOf('>', k), seg = h.slice(k, e2);
        seg = seg.replace('background:#FF2E93;color:#FFFFFF;', 'background:#3DDC84;color:#0B2A1A;').replace('background:#FFC83D;color:#1B0B3A;', 'background:#3DDC84;color:#0B2A1A;');
        h = h.slice(0, k) + seg + h.slice(e2);
      }
    }
    var b = '<div style="margin:12px 0 0"><p style="margin:0 0 6px;font-weight:800;font-size:17px">' + (on0 ? esc(fmtDate(s.date)) : 'Choisis ton heure') + '</p><div style="margin-bottom:10px;' + (on0 ? '' : 'opacity:.5') + '">';
    ['19:00', '20:00', '21:00'].forEach(function (t) {
      var on = on0 && state.slot === t;
      var st2 = chipStyle(false);
      if (on) st2 = 'min-height:44px;padding:0 16px;margin:0 8px 0 0;border-radius:99px;font-weight:800;border:2px solid #3DDC84;background:#3DDC84;color:#0B2A1A';
      else st2 = st2.replace('margin:0 8px 8px 0', 'margin:0 8px 0 0');
      b += '<button data-act="slot" data-v="' + t + '" aria-pressed="' + (on ? 'true' : 'false') + '" style="' + st2 + ';font-size:17px;padding:0 22px">' + hr(t) + '</button>';
    });
    b += '</div>';
    if (state.msg) b += '<div class="err" style="margin-bottom:10px">' + esc(state.msg) + '</div>';
    b += bigBtn('ct-dh', 'Continuer', !!(on0 && state.slot)) + '</div>';
    var m = h.lastIndexOf('</div>' + footer());
    return m < 0 ? h + b : h.slice(0, m) + b + h.slice(m);
  };

  /* Page 2 : Important / Comment ca marche */
  var oldHour = viewHour;
  viewHour = function () {
    if (!state.session) return oldHour.apply(this, arguments);
    var s = state.soiree;
    var legal = '';
    try { legal = legalChecks(); } catch (x) {}
    var dk = legal.indexOf('<details'), de = legal.indexOf('</details>', dk);
    var details = dk >= 0 && de > dk ? legal.slice(dk, de + 10) : '';
    var h = topBar() + '<div class="pad"><button class="back" data-act="rest-back">Retour</button>';
    h += '<div style="margin:0 0 12px;padding:12px 16px;border-radius:16px;background:#3A0F25;border:2px solid #FF5C5C;color:#FF8A8A;font-weight:800;font-size:22px">⚠ Important !</div>';
    h += '<div style="margin:0 0 12px;padding:14px 16px;border-radius:16px;background:#2B1356;border:2px solid #FFC83D"><b style="color:#FFC83D;font-size:18px">Comment ça marche</b>' +
      '<p style="margin:8px 0 0;font-size:15px;line-height:1.45">Après avoir choisi le restaurant, la date et l\'heure, tu choisis une fille pour partager ta table autour d\'un dîner. Elle reçoit ton invitation par email. Si elle accepte, c\'est un match : vous recevez toutes les deux une confirmation par email. Tu choisis alors ta formule et tu paies ta part. La table est confirmée lorsque vous avez toutes les deux payé. <b>Une fois la table confirmée, ta part n\'est plus remboursable.</b> Si l\'autre fille n\'a pas payé 24 heures avant la soirée, la table n\'est pas confirmée et tu es <b>remboursée à 100 %</b>.</p>' +
      '<p style="margin:8px 0 0;font-size:15px;line-height:1.45">Une table peut accueillir jusqu\'à quatre filles. Si une troisième ou une quatrième fille souhaite rejoindre la table, toutes celles qui y sont déjà doivent accepter. Si l\'une d\'elles refuse, la nouvelle fille ne peut pas rejoindre la table.</p></div>';
    h += '<div style="margin:0 0 14px;padding:16px;border-radius:18px;background:linear-gradient(135deg,#3A1360,#2B1356);border:3px solid #FF2E93;box-shadow:0 0 0 2px rgba(255,200,61,.35)"><b style="color:#FFC83D;font-size:18px">Une table pour un dîner convivial et respectueux</b><p style="margin:8px 0 0;font-size:15px;line-height:1.45">Cotable réunit des femmes autour d\'une table. Tout comportement déplacé, harcèlement ou propos à caractère sexuel est interdit et entraîne l\'exclusion du club, conformément à la loi (article 503-1 du Code pénal).</p></div>';
    h += checkRow('c', 'J\'ai lu et j\'accepte.', details);
    if (state.msg) h += '<div class="err" style="margin-bottom:12px">' + esc(state.msg) + '</div>';
    h += bigBtn('gomenu', 'Continuer', !!state.slot && state.ag.c && state.ag.r);
    return h + '</div>';
  };
})();
