// MOTHERDISC ident controller. Skippable at any time; honours reduced motion;
// sound is opt-in (browsers block autoplay and the sting should never surprise).
(function () {
  var stage = document.getElementById('stage');
  var aud = document.getElementById('aud');
  var skip = document.getElementById('skip');
  var replay = document.getElementById('replay');
  var sound = document.getElementById('sound');
  var timer;
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function finish() {
    clearTimeout(timer);
    stage.className = 'stage done';
    aud.pause();
    skip.hidden = true;
    replay.hidden = false;
    document.dispatchEvent(new Event('ident:end'));
  }
  function play() {
    clearTimeout(timer);
    stage.className = 'stage';
    void stage.offsetWidth;
    stage.className = 'stage play';
    skip.hidden = false;
    replay.hidden = true;
    aud.currentTime = 0;
    if (sound.checked) aud.play().catch(function () {});
    timer = setTimeout(finish, 5200);
  }
  skip.addEventListener('click', finish);
  replay.addEventListener('click', play);
  sound.addEventListener('change', function () { if (!sound.checked) aud.pause(); else if (stage.classList.contains('play')) aud.play().catch(function () {}); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') finish(); });
  if (reduced) { stage.className = 'stage reduce'; skip.hidden = true; replay.hidden = false; } else play();
})();
