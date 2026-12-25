/* Cotable : petit message « Installe Cotable » (iPhone, Safari), une seule fois */
(function () {
  try {
    var ua = navigator.userAgent || '';
    var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    var safari = ios && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|Instagram|FBAN|FBAV|Line|TikTok/.test(ua);
    var installed = window.navigator.standalone === true || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
    if (!safari || installed) return;
    if (localStorage.getItem('ct_install_off') === '1') return;
    setTimeout(function () {
      if (document.getElementById('ct-install')) return;
      var d = document.createElement('div');
      d.id = 'ct-install';
      d.setAttribute('role', 'dialog');
      d.style.cssText = 'position:fixed;left:12px;right:12px;bottom:14px;z-index:60;max-width:456px;margin:0 auto;padding:14px 44px 14px 16px;border-radius:18px;background:#2B1356;border:2px solid #FFC83D;color:#fff;font-family:"DM Sans",sans-serif;font-size:15px;line-height:1.35;box-shadow:0 8px 28px rgba(0,0,0,.45)';
      d.innerHTML = '<b style="color:#FFC83D">Installe Cotable</b><br>Touche <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFC83D" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px"><path d="M12 3v12M8 7l4-4 4 4M5 12v8h14v-8"/></svg> <b>Partager</b>, puis <b>Sur l\'écran d\'accueil</b>.' + '<button type="button" aria-label="Fermer" style="position:absolute;top:6px;right:6px;width:36px;height:36px;border:0;border-radius:50%;background:transparent;color:#CBB8F0;font-size:22px;line-height:1">×</button>';
      d.querySelector('button').onclick = function () { try { localStorage.setItem('ct_install_off', '1'); } catch (e) {} d.remove(); };
      document.body.appendChild(d);
    }, 4000);
  } catch (e) {}
})();
/* Test : avec ?install=1 dans l'adresse, affiche tout de suite un cadre de contrôle */
(function () {
  if (location.search.indexOf('install=1') < 0) return;
  var ua = navigator.userAgent || '', off = '?';
  try { off = localStorage.getItem('ct_install_off'); } catch (e) { off = 'erreur'; }
  var d = document.createElement('div');
  d.style.cssText = 'position:fixed;left:12px;right:12px;top:70px;z-index:99;padding:14px;border-radius:16px;background:#FF2E93;color:#fff;font:14px/1.4 sans-serif';
  d.textContent = 'Test Cotable OK | safari=' + /Safari/.test(ua) + ' | installee=' + (window.navigator.standalone === true) + ' | ferme=' + off + ' | ' + ua.slice(0, 110);
  document.body.appendChild(d);
})();
