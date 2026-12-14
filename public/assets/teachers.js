(function () {
  'use strict';
  var API = '/api/edu/v1';
  var $ = function (s) { return document.querySelector(s); };
  var views = document.querySelectorAll('.tp-view');
  var current = null, timer = null;

  function show(name) {
    views.forEach(function (v) { v.hidden = v.getAttribute('data-view') !== name; });
    var h = document.querySelector('.tp-view:not([hidden]) h1'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }
  function api(method, path, body) {
    var opt = { method: method, credentials: 'same-origin', headers: { 'x-requested-with': 'fetch' } };
    if (body !== undefined) { opt.body = JSON.stringify(body); opt.headers['content-type'] = 'application/json'; }
    return fetch(API + path, opt).then(function (r) { return r.json().catch(function () { return { ok: false, reason: 'server_error' }; }).then(function (j) { j.status = r.status; return j; }); });
  }
  var say = function (el, t) { el.textContent = t || ''; };
  var WHY = { bad_login: 'That email or password did not work.', rate_limited: 'Too many tries. Please wait a few minutes.', signed_out: 'Please sign in again.', session_ended: 'This class has ended.', server_error: 'Something went wrong. Please try again.', not_available: 'Teacher tools are not switched on yet.' };
  var why = function (j) { return WHY[j.reason] || 'Something went wrong. Please try again.'; };

  function home() {
    stop(); current = null;
    api('GET', '/catalogue').then(function (c) {
      if (c.status === 401) return show('login');
      if (!c.ok) { show('login'); say($('#login-msg'), why(c)); return; }
      var ul = $('#lessons'); ul.textContent = '';
      c.lessons.forEach(function (l) {
        var li = document.createElement('li'), b = document.createElement('button'), s = document.createElement('small');
        b.type = 'button'; b.textContent = l.title; s.textContent = 'Lesson ' + l.lessonId; b.appendChild(s);
        b.addEventListener('click', function () { b.disabled = true; api('POST', '/sessions', { lessonId: l.lessonId }).then(function (r) { b.disabled = false; if (r.ok) openRoom(r.id); else alert(why(r)); }); });
        li.appendChild(b); ul.appendChild(li);
      });
      show('home');
      api('GET', '/sessions').then(function (r) {
        var m = $('#mine'); m.textContent = '';
        var open = (r.sessions || []).filter(function (s) { return s.state === 'open'; });
        if (!open.length) { var li = document.createElement('li'); li.className = 'tp-muted'; li.textContent = 'None open.'; m.appendChild(li); return; }
        open.forEach(function (s) {
          var li = document.createElement('li'), b = document.createElement('button');
          b.type = 'button'; var a = document.createElement('span'), c2 = document.createElement('span');
          a.textContent = s.title; c2.textContent = s.join_code; b.appendChild(a); b.appendChild(c2);
          b.addEventListener('click', function () { openRoom(s.id); }); li.appendChild(b); m.appendChild(li);
        });
      });
    });
  }

  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function openRoom(id) { current = id; say($('#room-msg'), ''); show('room'); refresh(); stop(); timer = setInterval(refresh, 3000); }

  function refresh() {
    if (!current) return;
    api('GET', '/sessions/' + current).then(function (s) {
      if (s.status === 401) { stop(); return show('login'); }
      if (!s.ok) { stop(); return home(); }
      $('#room-title').textContent = s.title;
      $('#room-code').textContent = s.code.slice(0, 3) + ' ' + s.code.slice(3);
      $('#room-code').setAttribute('aria-label', 'Class code ' + s.code.split('').join(' '));
      var st = $('#room-status');
      if (s.state === 'ended') { st.textContent = 'This class has ended.'; st.className = 'tp-status'; stop(); }
      else if (s.connected) { st.textContent = 'The game is connected.' + (s.locked ? ' Joining is locked.' : ''); st.className = 'tp-status live'; }
      else { st.textContent = 'Waiting for the game to connect. Students can join once it does.' + (s.locked ? ' Joining is locked.' : ''); st.className = 'tp-status'; }
      document.querySelectorAll('#ctrl button').forEach(function (b) { b.disabled = s.state === 'ended'; });
      var ul = $('#players'); ul.textContent = '';
      if (!s.players.length) { var e = document.createElement('li'); e.className = 'tp-muted'; e.textContent = 'No one yet.'; ul.appendChild(e); }
      s.players.forEach(function (name) {
        var li = document.createElement('li'), sp = document.createElement('span'), b = document.createElement('button');
        sp.textContent = name; b.type = 'button'; b.textContent = 'Remove'; b.setAttribute('aria-label', 'Remove ' + name);
        b.addEventListener('click', function () { command('remove', { alias: name }); });
        li.appendChild(sp); li.appendChild(b); ul.appendChild(li);
      });
      $('#count').textContent = s.players.length ? '(' + s.players.length + ')' : '';
      var p = s.progress && s.progress.activity, box = $('#progress');
      if (p && s.state === 'open') {
        box.hidden = false; box.textContent = '';
        var h = document.createElement('p'); h.textContent = 'Started ' + p.started + ', finished ' + p.finished + (p.attempts ? ', ' + Math.round(100 * p.correctFirstTry / Math.max(1, p.started)) + '% right first time' : ''); box.appendChild(h);
        var pr = document.createElement('progress'); pr.max = Math.max(1, p.started); pr.value = p.finished; pr.setAttribute('aria-label', 'Finished'); box.appendChild(pr);
      } else box.hidden = true;
    });
  }

  function command(type, extra) {
    if (type === 'end' && !confirm('End this class for everyone?')) return;
    var body = { type: type }; if (extra) for (var k in extra) body[k] = extra[k];
    api('POST', '/sessions/' + current + '/command', body).then(function (r) { say($('#room-msg'), r.ok ? '' : why(r)); refresh(); });
  }
  document.querySelectorAll('#ctrl button').forEach(function (b) { b.addEventListener('click', function () { command(b.getAttribute('data-cmd')); }); });
  $('#back').addEventListener('click', home);
  $('#logout').addEventListener('click', function () { api('POST', '/logout', {}).then(function () { show('login'); }); });
  $('#login-form').addEventListener('submit', function (e) {
    e.preventDefault(); var f = e.target, btn = f.querySelector('button'); btn.disabled = true; say($('#login-msg'), '');
    api('POST', '/login', { email: f.email.value, password: f.password.value }).then(function (r) {
      btn.disabled = false; f.password.value = '';
      if (r.ok) home(); else say($('#login-msg'), why(r));
    });
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && current) refresh(); });
  home();
})();
