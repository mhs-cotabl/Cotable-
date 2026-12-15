/* Cotable : controle automatique des photos (une photo sexuelle ou suggestive est refusee) */
(function () {
  var MSG = 'Cette photo est refusée : elle ne respecte pas les règles de Cotable (photo intime, sexuelle ou suggestive). Choisis une autre photo, avec ton visage et en tenue correcte.';
  var old = resizePhoto;
  resizePhoto = function (file) {
    return old(file).then(function (r) {
      var tok = state.session && state.session.access_token;
      if (!tok) return r;
      var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 12000);
      return fetch(SB_URL + '/functions/v1/check-photo', {
        method: 'POST', signal: ctl.signal,
        headers: { 'Content-Type': 'application/json', apikey: SB_KEY, Authorization: 'Bearer ' + tok },
        body: JSON.stringify({ image: r.data })
      }).then(function (x) { clearTimeout(t); return x.ok ? x.json() : { ok: true }; })
        .catch(function () { clearTimeout(t); return { ok: true }; })
        .then(function (j) {
          if (j && j.ok === false) {
            setTimeout(function () { state.msg = MSG; render(); }, 0);
            throw new Error('modo');
          }
          return r;
        });
    });
  };
})();
