/* Happy 2027: fireworks burst over the homepage on load, plus a small
   "Happy 2027" tag. Nothing is blocked: clicks pass straight through and
   the page scrolls normally. Homepage only. Shows once per visitor, skips
   for reduced motion, and switches itself off after Jan 7 2027.
   Add ?ny=1 to replay, ?ny=0 to suppress.
   Remove the <script> tag in index.html after the window closes. */
(function () {
  try {
    if (Date.now() >= Date.parse('2027-01-08T00:00:00-06:00')) return;
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (/[?&]ny=0/.test(location.search)) return;
    var force = /[?&]ny=1/.test(location.search);
    if (!force && localStorage.getItem('ms_ny2027')) return;
    localStorage.setItem('ms_ny2027', '1');
  } catch (e) { return; }

  function start() {
    var SHOW = 3800, TAG = 6000;
    var css = document.createElement('style');
    css.textContent =
      '#ny27c{position:fixed;inset:0;width:100%;height:100%;z-index:2147483000;pointer-events:none;transition:opacity .8s ease}' +
      '#ny27c.out{opacity:0}' +
      '#ny27t{position:fixed;left:50%;bottom:24px;z-index:2147483001;pointer-events:none;transform:translate(-50%,16px);opacity:0;' +
      'transition:opacity .5s ease,transform .6s cubic-bezier(.2,.9,.2,1);background:#181849;color:#F5F4F0;border-radius:999px;' +
      'padding:10px 18px;font:600 .92rem Inter,-apple-system,BlinkMacSystemFont,sans-serif;white-space:nowrap;' +
      'box-shadow:0 10px 30px rgba(24,24,73,.25)}' +
      '#ny27t b{font-family:Fustat,-apple-system,BlinkMacSystemFont,sans-serif;font-weight:800;color:#81AAFB}' +
      '#ny27t.in{opacity:1;transform:translate(-50%,0)}' +
      '@media (max-width:768px){#ny27t{bottom:82px;font-size:.85rem;padding:9px 15px}}';
    document.head.appendChild(css);

    var cv = document.createElement('canvas');
    cv.id = 'ny27c'; cv.setAttribute('aria-hidden', 'true');
    var tag = document.createElement('div');
    tag.id = 'ny27t'; tag.setAttribute('role', 'status');
    tag.innerHTML = '<b>Happy 2027</b> from all of us at MakerSquare 🎉';
    document.body.appendChild(cv); document.body.appendChild(tag);

    var cx = cv.getContext('2d'), W, H, dpr;
    function size() {
      W = innerWidth; H = innerHeight; dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    }
    size(); addEventListener('resize', size);

    // Strong colors so the bursts read on a white page
    var COLORS = ['#403DD8', '#5B8DEF', '#F5A623', '#7B61FF', '#2F80ED', '#FFC23D'];
    var PER = W < 700 ? 55 : 90;
    var rockets = [], sparks = [], t0 = performance.now(), last = t0, nextLaunch = 0, done = false;
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function pick() { return COLORS[(Math.random() * COLORS.length) | 0]; }

    function launch(x) {
      rockets.push({ x: x == null ? rnd(W * .1, W * .9) : x, y: H + 10, vx: rnd(-.5, .5),
        vy: -rnd(H * .016, H * .02) - 6, ty: rnd(H * .12, H * .5), c: pick() });
    }
    function burst(r) {
      var n = PER + ((Math.random() * 25) | 0), c2 = pick(), ring = Math.random() < .3;
      for (var i = 0; i < n; i++) {
        var a = Math.PI * 2 * i / n + rnd(-.05, .05), sp = ring ? 5 : rnd(1, 6.2);
        sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
          life: 1, decay: rnd(.012, .02), c: Math.random() < .7 ? r.c : c2, s: rnd(1.6, 2.8) });
      }
    }

    function frame(now) {
      if (done) return;
      var el = now - t0, dt = Math.min((now - last) / 16.67, 3); last = now;
      if (el < SHOW - 1100 && el > nextLaunch) {
        launch(); if (Math.random() < .4) launch();
        nextLaunch = el + rnd(200, 380);
      }
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx.clearRect(0, 0, W, H);
      cx.lineCap = 'round';
      for (var i = rockets.length - 1; i >= 0; i--) {
        var r = rockets[i];
        r.x += r.vx * dt; r.y += r.vy * dt; r.vy += .22 * dt;
        cx.globalAlpha = .9; cx.strokeStyle = r.c; cx.lineWidth = 2.5;
        cx.beginPath(); cx.moveTo(r.x - r.vx * 2, r.y - r.vy * 2); cx.lineTo(r.x, r.y); cx.stroke();
        if (r.y <= r.ty || r.vy >= -1) { burst(r); rockets.splice(i, 1); }
      }
      for (var j = sparks.length - 1; j >= 0; j--) {
        var p = sparks[j];
        p.vx *= Math.pow(.955, dt); p.vy = p.vy * Math.pow(.955, dt) + .07 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.life -= p.decay * dt;
        if (p.life <= 0) { sparks.splice(j, 1); continue; }
        cx.globalAlpha = Math.min(1, p.life * 1.3); cx.strokeStyle = p.c; cx.lineWidth = p.s;
        cx.beginPath(); cx.moveTo(p.x - p.vx * 2.5, p.y - p.vy * 2.5); cx.lineTo(p.x, p.y); cx.stroke();
      }
      cx.globalAlpha = 1;
      if ((el >= SHOW && !rockets.length && !sparks.length) || el >= SHOW + 1500) { end(); return; }
      requestAnimationFrame(frame);
    }

    function end() {
      if (done) return; done = true;
      cv.classList.add('out');
      removeEventListener('resize', size);
      setTimeout(function () { cv.remove(); }, 900);
    }

    launch(W * .25); launch(W * .75);
    requestAnimationFrame(frame);
    setTimeout(function () { tag.classList.add('in'); }, 400);
    setTimeout(function () { tag.classList.remove('in'); }, TAG);
    setTimeout(function () { tag.remove(); css.remove(); }, TAG + 800);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
