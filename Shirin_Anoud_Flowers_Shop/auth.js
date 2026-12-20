/* Sign up / log in for the shop.
   There is no server, so accounts live in this browser's localStorage (demo only).
   Passwords are stored as salted SHA-256 hashes, never as plain text. */
(function () {
  var USERS = 'users', SESSION = 'session';

  function sha256(str) {
    var ascii = unescape(encodeURIComponent(str));
    function rr(v, a) { return (v >>> a) | (v << (32 - a)); }
    var pow = Math.pow, max = pow(2, 32), i, j, result = '';
    var words = [], bitLen = ascii.length * 8, hash = [], k = [], pc = 0, comp = {};
    for (var c = 2; pc < 64; c++) {
      if (!comp[c]) {
        for (i = 0; i < 313; i += c) comp[i] = c;
        hash[pc] = (pow(c, 0.5) * max) | 0;
        k[pc++] = (pow(c, 1 / 3) * max) | 0;
      }
    }
    ascii += '\x80';
    while (ascii.length % 64 - 56) ascii += '\x00';
    for (i = 0; i < ascii.length; i++) words[i >> 2] |= ascii.charCodeAt(i) << ((3 - i) % 4) * 8;
    words[words.length] = (bitLen / max) | 0;
    words[words.length] = bitLen;
    for (j = 0; j < words.length;) {
      var w = words.slice(j, j += 16), old = hash;
      hash = hash.slice(0, 8);
      for (i = 0; i < 64; i++) {
        var w15 = w[i - 15], w2 = w[i - 2], a = hash[0], e = hash[4];
        var t1 = hash[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & hash[5]) ^ (~e & hash[6])) + k[i] +
          (w[i] = i < 16 ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] +
            (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
        var t2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash = [(t1 + t2) | 0].concat(hash);
        hash[4] = (hash[4] + t1) | 0;
      }
      for (i = 0; i < 8; i++) hash[i] = (hash[i] + old[i]) | 0;
    }
    for (i = 0; i < 8; i++) for (j = 3; j + 1; j--) {
      var b = (hash[i] >> (j * 8)) & 255;
      result += (b < 16 ? '0' : '') + b.toString(16);
    }
    return result;
  }

  function users() {
    try { var u = JSON.parse(localStorage.getItem(USERS)); return u && typeof u === 'object' ? u : {}; }
    catch (e) { return {}; }
  }
  function saveUsers(u) { localStorage.setItem(USERS, JSON.stringify(u)); }
  function salt() {
    var s = '';
    for (var i = 0; i < 16; i++) s += Math.floor(Math.random() * 16).toString(16);
    return s;
  }
  function norm(email) { return String(email || '').trim().toLowerCase(); }
  function validEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e); }

  var Auth = {
    current: function () {
      try {
        var email = localStorage.getItem(SESSION);
        var u = email && users()[email];
        return u ? { name: u.name, email: u.email, job: u.job || '' } : null;
      } catch (e) { return null; }
    },
    signup: function (name, email, password) {
      name = String(name || '').trim(); email = norm(email);
      if (!name) return { ok: false, error: 'Please enter your name.' };
      if (!validEmail(email)) return { ok: false, error: 'Please enter a valid email address.' };
      if (String(password || '').length < 6) return { ok: false, error: 'Password must be at least 6 characters.' };
      var all = users();
      if (all[email]) return { ok: false, error: 'An account with this email already exists. Please log in.' };
      var s = salt();
      all[email] = { name: name, email: email, job: '', salt: s, hash: sha256(s + password) };
      try { saveUsers(all); localStorage.setItem(SESSION, email); }
      catch (e) { return { ok: false, error: 'Could not save your account (browser storage is unavailable).' }; }
      return { ok: true };
    },
    login: function (email, password) {
      email = norm(email);
      var u = users()[email];
      if (!u || u.hash !== sha256(u.salt + String(password || ''))) {
        return { ok: false, error: 'Wrong email or password.' };
      }
      localStorage.setItem(SESSION, email);
      return { ok: true };
    },
    logout: function () { localStorage.removeItem(SESSION); },
    update: function (fields) {
      var me = this.current();
      if (!me) return { ok: false, error: 'You are not logged in.' };
      var all = users(), u = all[me.email];
      var name = String(fields.name || '').trim(), email = norm(fields.email);
      if (!name) return { ok: false, error: 'Please enter your name.' };
      if (!validEmail(email)) return { ok: false, error: 'Please enter a valid email address.' };
      if (email !== me.email && all[email]) return { ok: false, error: 'That email is already used by another account.' };
      u.name = name; u.job = String(fields.job || '').trim(); u.email = email;
      if (email !== me.email) { delete all[me.email]; all[email] = u; }
      saveUsers(all); localStorage.setItem(SESSION, email);
      return { ok: true };
    },
    changePassword: function (password) {
      var me = this.current();
      if (!me) return { ok: false, error: 'You are not logged in.' };
      if (String(password || '').length < 6) return { ok: false, error: 'Password must be at least 6 characters.' };
      var all = users(), u = all[me.email];
      u.salt = salt(); u.hash = sha256(u.salt + password);
      saveUsers(all);
      return { ok: true };
    },
    sha256: sha256,
    // only allow redirects to local pages such as "Cart.html"
    safeNext: function (n, fallback) { return /^[A-Za-z0-9_]+\.html$/.test(n || '') ? n : fallback; }
  };
  window.Auth = Auth;

  document.addEventListener('DOMContentLoaded', function () {
    var me = Auth.current();
    var nav = document.querySelector('.topnav');
    if (nav) {
      var link = document.createElement('a');
      link.style.float = 'right';
      if (me) {
        link.textContent = 'Logout';
        link.href = 'Home.html';
        link.addEventListener('click', function () { Auth.logout(); });
      } else {
        link.textContent = 'Login';
        link.href = 'Login.html';
      }
      nav.appendChild(link);
    }
    document.querySelectorAll('[data-user-name]').forEach(function (el) {
      if (me) el.textContent = me.name;
    });
  });
})();
