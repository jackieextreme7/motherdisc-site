// Keeps the tally and roster fresh without the teacher reloading.
(function () {
  var live = document.getElementById('live');
  function paint() {
    document.querySelectorAll('[data-tally]').forEach(function (bar) {
      var total = Number((document.getElementById('total') || {}).textContent) || 0;
      var n = Number(bar.getAttribute('data-n')) || 0;
      bar.style.width = total ? Math.round((n / total) * 100) + '%' : '0%';
    });
  }
  paint();
  if (!live) return;
  var id = live.getAttribute('data-classroom');
  var known = document.querySelectorAll('#roster li').length;
  setInterval(function () {
    fetch('/teachers/classrooms/' + id + '?format=json', { credentials: 'same-origin', cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (s) {
        if (!s) return;
        if (!s.open || s.participants.length !== known) { location.reload(); return; }
        var answered = 0;
        s.participants.forEach(function (p) {
          if (p.answered) answered += 1;
          var dot = document.querySelector('[data-pid="' + p.id + '"] .dot');
          if (dot) dot.classList.toggle('on', p.answered);
        });
        var a = document.getElementById('answered');
        if (a) a.textContent = answered;
        (s.tally || []).forEach(function (n, i) {
          var bar = document.querySelector('[data-tally="' + i + '"]');
          var num = document.querySelector('[data-tally-n="' + i + '"]');
          if (bar) bar.setAttribute('data-n', n);
          if (num) num.textContent = n;
        });
        paint();
      })
      .catch(function () {});
  }, 3000);
})();
