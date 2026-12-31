/* Happy 2027 intro: fireworks over a navy curtain, then the site.
   Homepage only. Shows once per visitor, skips for reduced motion,
   and switches itself off after Jan 7 2027. Click, key or scroll skips it.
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

  var DURATION = 3000;
  var css = document.createElement('style');
  css.textContent =
    '#ny27{position:fixed;inset:0;z-index:2147483000;background:#181849;opacity:1;transition:opacity .7s ease;cursor:pointer;overflow:hidden}' +
    '#ny27.out{opacity:0;pointer-events:none}' +
    '#ny27 canvas{position:absolute;inset:0;width:100%;height:100%}' +
    '#ny27 .t{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;pointer-events:none;font-family:Fustat,-apple-system,BlinkMacSystemFont,sans-serif;color:#F5F4F0}' +
    '#ny27 .k{font-size:clamp(.8rem,2.4vw,1rem);font-weight:700;letter-spacing:.32em;text-transform:uppercase;color:#81AAFB;opacity:0;transform:translateY(10px);transition:all .7s ease .25s}' +
    '#ny27 .y{font-size:clamp(5.5rem,24vw,15rem);font-weight:800;line-height:1;letter-spacing:-.04em;margin:.08em 0 .12em;background:linear-gradient(180deg,#fff 20%,#81AAFB 100%);-webkit-background-clip:text;background-clip:text;color:transparent;opacity:0;transform:scale(.85);transition:opacity .8s ease .35s,transform 1.2s cubic-bezier(.2,.9,.2,1) .35s}' +
    '#ny27 .s{font-family:Inter,-apple-system,BlinkMacSystemFont,sans-serif;font-size:clamp(.95rem,3vw,1.15rem);color:rgba(245,244,240,.82);opacity:0;transition:opacity .7s ease .8s}' +
    '#ny27 .h{position:absolute;bottom:22px;left:0;right:0;text-align:center;font:500 .75rem Inter,sans-serif;color:rgba(245,244,240,.45);opacity:0;transition:opacity .5s ease 1.1s;pointer-events:none}' +
    '#ny27.in .k,#ny27.in .s,#ny27.in .h{opacity:1;transform:none}#ny27.in .y{opacity:1;transform:none}';
  document.head.appendChild(css);

  var wrap = document.createElement('div');
  wrap.id = 'ny27';
  wrap.setAttribute('role', 'dialog');
  wrap.setAttribute('aria-label', 'Happy New Year 2027 from MakerSquare');
  wrap.innerHTML = '<canvas></canvas><div class="t"><div class="k">Happy New Year</div>' +
    '<div class="y">2027</div><div class="s">Here’s to a year of building. — The MakerSquare team</div></div>' +
    '<div class="h">Tap anywhere to continue</div>';
  (document.body || document.documentElement).appendChild(wrap);
  var rootEl = document.documentElement, prevOverflow = rootEl.style.overflow;
  rootEl.style.overflow = 'hidden';

  var cv = wrap.querySelector('canvas'), cx = cv.getContext('2d');
  var W, H, dpr = Math.min(window.devicePixelRatio || 1, 2);
  function size() { W = innerWidth; H = innerHeight; dpr = Math.min(window.devicePixelRatio || 1, 2); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  size(); addEventListener('resize', size);

  var COLORS = ['#81AAFB', '#8F8CFF', '#F5F4F0', '#FFC857', '#6E6BFF', '#B9D0FF'];
  var small = W < 700, PER = small ? 70 : 120;
  var rockets = [], sparks = [], t0 = performance.now(), last = t0, nextLaunch = 0, done = false;

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function launch(x) {
    rockets.push({ x: x == null ? rnd(W * .12, W * .88) : x, y: H + 10, vx: rnd(-.6, .6),
      vy: -rnd(H * .0165, H * .021) - 6, ty: rnd(H * .12, H * .45), c: COLORS[(Math.random() * COLORS.length) | 0] });
  }
  function burst(r) {
    var n = PER + ((Math.random() * 30) | 0), c2 = COLORS[(Math.random() * COLORS.length) | 0];
    var ring = Math.random() < .3;
    for (var i = 0; i < n; i++) {
      var a = Math.PI * 2 * i / n + rnd(-.05, .05), sp = ring ? 5.2 : rnd(1, 6.5);
      sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1,
        decay: rnd(.009, .016), c: Math.random() < .7 ? r.c : c2, s: rnd(1.2, 2.4) });
    }
  }

  function frame(now) {
    if (done) return;
    var el = now - t0, dt = Math.min((now - last) / 16.67, 3); last = now;
    if (el < DURATION - 700 && el > nextLaunch) {
      launch(); if (Math.random() < .45) launch();
      nextLaunch = el + rnd(180, 340);
    }
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.globalCompositeOperation = 'source-over';
    cx.fillStyle = 'rgba(24,24,73,0.22)';
    cx.fillRect(0, 0, W, H);
    cx.globalCompositeOperation = 'lighter';
    for (var i = rockets.length - 1; i >= 0; i--) {
      var r = rockets[i];
      r.x += r.vx * dt; r.y += r.vy * dt; r.vy += .22 * dt;
      cx.fillStyle = r.c; cx.beginPath(); cx.arc(r.x, r.y, 2, 0, 6.283); cx.fill();
      if (r.y <= r.ty || r.vy >= -1) { burst(r); rockets.splice(i, 1); }
    }
    for (var j = sparks.length - 1; j >= 0; j--) {
      var p = sparks[j];
      p.vx *= Math.pow(.96, dt); p.vy = p.vy * Math.pow(.96, dt) + .06 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.life -= p.decay * dt;
      if (p.life <= 0) { sparks.splice(j, 1); continue; }
      cx.globalAlpha = p.life; cx.fillStyle = p.c;
      cx.beginPath(); cx.arc(p.x, p.y, p.s, 0, 6.283); cx.fill();
    }
    cx.globalAlpha = 1;
    if (el >= DURATION) { end(); return; }
    requestAnimationFrame(frame);
  }

  function end() {
    if (done) return; done = true;
    wrap.classList.add('out');
    rootEl.style.overflow = prevOverflow;
    removeEventListener('resize', size);
    ['click', 'keydown', 'wheel', 'touchmove'].forEach(function (e) { removeEventListener(e, end, true); });
    setTimeout(function () { wrap.remove(); css.remove(); }, 800);
  }
  ['click', 'keydown', 'wheel', 'touchmove'].forEach(function (e) { addEventListener(e, end, true); });

  launch(W * .3); launch(W * .7);
  requestAnimationFrame(function () { wrap.classList.add('in'); requestAnimationFrame(frame); });
})();
