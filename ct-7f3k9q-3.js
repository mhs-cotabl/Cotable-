/* Choix de la ville a l'entree de l'admin : on travaille ville par ville */
(function () {
  var KEY = 'ct_admin_cities';
  var VILLES = ['Casablanca', 'Rabat', 'Tanger', 'Agadir', 'Ouarzazate', 'Essaouira', 'Fès'];
  function extra() {
    var a = [];
    try { a = JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch (e) {}
    VILLES.forEach(function (c) { if (a.indexOf(c) < 0) a.push(c); });
    return a;
  }
  function saveExtra(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} }
  function cityOfRest(r) { return (r.city && String(r.city).trim()) || 'Marrakech'; }
  var raw = null;

  function applyCity() {
    if (!raw) return;
    var rs = raw.rests.filter(function (r) { return cityOfRest(r) === st.city; });
    var ids = {}; rs.forEach(function (r) { ids[String(r.id)] = 1; });
    st.allRests = rs;
    st.rests = rs.filter(function (r) { return r.active !== false; });
    st.soirees = raw.soirees.filter(function (x) { return ids[String(x.restaurant_id)]; });
    st.menus = raw.menus.filter(function (m) { return ids[String(m.restaurant_id)]; });
    st.list = raw.list.filter(function (x) { return ids[String(x.restaurant_id)]; });
    if (!st.rests.some(function (r) { return String(r.id) === st.rid; })) st.rid = st.rests.length ? String(st.rests[0].id) : '';
  }

  loadAll = function () {
    var from = new Date(Date.now() - 60 * 86400000).toISOString().slice(0, 10);
    return Promise.all([
      rpc('admin_restaurants'),
      pub('soirees?select=id,date,arrival_time,places,status,restaurant_id&date=gte.' + from + '&order=date'),
      pub('menus?select=restaurant_id,letter,name,price_mad&order=letter'),
      rpc('admin_list'), rpc('admin_profiles'), rpc('admin_reviews').catch(function () { return []; })
    ]).then(function (a) {
      raw = { rests: a[0] || [], soirees: a[1] || [], menus: a[2] || [], list: a[3] || [] };
      st.profs = a[4] || []; st.revs = a[5] || [];
      if (st.city) applyCity();
      else { st.allRests = []; st.rests = []; st.soirees = []; st.menus = []; st.list = []; st.rid = ''; }
      if (!st.month) st.month = todayIso().slice(0, 7);
      st.loaded = true; render();
    });
  };

  function allCities() {
    var seen = {}, out = [];
    ((raw && raw.rests) || []).forEach(function (r) { var c = cityOfRest(r); if (!seen[c]) { seen[c] = 1; out.push(c); } });
    extra().forEach(function (c) { if (c && !seen[c]) { seen[c] = 1; out.push(c); } });
    return out.sort();
  }
  function countIn(c) { return ((raw && raw.rests) || []).filter(function (r) { return cityOfRest(r) === c; }).length; }

  function drawChooser() {
    var h = '<div class="top" style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:14px">Admin Cotable</b><a href="#" data-act="logout" style="color:#CBB8F0">Déconnexion</a></div><div class="pad">';
    h += '<h2 style="font-size:28px;color:#FFC83D;margin:8px 0 6px">Choisis la ville</h2><p class="muted" style="margin:0 0 14px">Tu travailles ensuite uniquement sur cette ville : ses restaurants, son calendrier, ses réservations.</p>';
    allCities().forEach(function (c) {
      var n = countIn(c);
      h += '<button class="card" data-act="admcity" data-c="' + esc(c) + '"><span style="font-weight:800;font-size:22px">' + esc(c) + '</span><br><span class="muted">' + n + ' restaurant' + (n > 1 ? 's' : '') + '</span></button>';
    });
    h += '<p style="margin:18px 0 6px"><b>Ajouter une autre ville</b></p><input id="admnewcity" placeholder="ex. Meknès" style="' + INPUT + '">' + btn('admaddcity', 'Ajouter cette ville', '#FF2E93');
    h += '</div>';
    document.getElementById('app').innerHTML = h;
    window.scrollTo(0, 0);
  }

  var oldRender = render;
  render = function () {
    if (st.s && st.ok && st.loaded && !st.city) { drawChooser(); return; }
    if (st.city && st.ok && st.loaded && !st.rests.length && st.tab !== 'resto' && st.tab !== 'girls') st.tab = 'resto';
    oldRender();
    setTimeout(function () { var f = document.getElementById('f_city'); if (f && !f.value && st.city) f.value = st.city; }, 0);
  };

  var oldHead = head;
  head = function () {
    var h = oldHead();
    var k = h.indexOf('<a href="#" data-act="logout"');
    if (k < 0 || !st.city) return h;
    return h.slice(0, k) + '<a href="#" data-act="admchange" style="color:#FFC83D;margin-right:14px">📍 ' + esc(st.city) + ' · changer</a>' + h.slice(k);
  };

  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el) return;
    var a = el.getAttribute('data-act');
    if (a !== 'admcity' && a !== 'admchange' && a !== 'admaddcity') return;
    e.stopPropagation(); e.preventDefault();
    if (a === 'admcity') { st.city = el.getAttribute('data-c'); st.tab = 'home'; st.toast = ''; st.fm = null; applyCity(); render(); }
    else if (a === 'admchange') { st.city = ''; st.toast = ''; st.fm = null; render(); }
    else {
      var v = ((document.getElementById('admnewcity') || {}).value || '').trim();
      if (v) { var x = extra(); if (x.indexOf(v) < 0) { x.push(v); saveExtra(x); } }
      render();
    }
  }, true);
})();
