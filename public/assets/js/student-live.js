// Follows the teacher: when the class moves to another step, reload.
(function () {
  var el = document.getElementById('student');
  if (!el) return;
  var step = el.getAttribute('data-step');
  setInterval(function () {
    fetch('/class/state', { credentials: 'same-origin', cache: 'no-store' })
      .then(function (r) { if (r.status === 401) { location.href = '/join'; return null; } return r.json(); })
      .then(function (s) { if (s && s.stepId !== step) location.reload(); })
      .catch(function () {});
  }, 4000);
})();
