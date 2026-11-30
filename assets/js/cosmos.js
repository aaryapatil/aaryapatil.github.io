/* Cosmos homepage: Figure 1 (same simulated stars, three views) and the small
   figures on the research cards. Used by _layouts/home.html only.
   All stars are simulated with a seeded generator, so the figure is identical
   on every visit. It is an illustration, not survey data. */
(function () {
  'use strict';

  var W = 640, H = 520, CX = 320, CY = 260;
  var COL = { thin: '#5CE1E6', thick: '#FFB454', halo: '#C792FF' };

  // ---------- seeded random numbers ----------
  var seed = 90210;
  function rnd() {
    seed = (seed + 0x6D2B79F5) | 0;
    var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function gauss() {
    var u = rnd();
    if (u < 1e-9) u = 1e-9;
    var v = rnd();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function r2(v) { return Math.round(v * 100) / 100; }

  // data -> pixel mapping for the abundance plane ([Fe/H] x, [alpha/Fe] y)
  function fx(feh) { return 70 + (feh + 1.8) / 2.4 * 530; }
  function fy(al) { return 440 - (al + 0.1) / 0.55 * 380; }

  // ---------- build the simulated stars ----------
  var stars = [];
  function add(pop, sky, feat, lat, d) {
    stars.push({
      pos: [
        [r2(sky[0] / W * 100), r2(sky[1] / H * 100)],
        [r2(feat[0] / W * 100), r2(feat[1] / H * 100)],
        [r2(clamp(lat[0], 20, 620) / W * 100), r2(clamp(lat[1], 20, 500) / H * 100)]
      ],
      d: r2(d), op: r2(0.55 + rnd() * 0.4), fill: COL[pop], dl: Math.round(rnd() * 380)
    });
  }
  var i, r, th, arm, feh, al;

  // thin disc: spiral arms, metallicity falls with radius
  for (i = 0; i < 330; i++) {
    r = Math.min(14 + (-Math.log(1 - rnd() * 0.96)) * 80, 232);
    arm = rnd() < 0.5 ? 0 : Math.PI;
    th = 2.1 * Math.log(r / 14) + arm + gauss() * 0.26;
    feh = clamp(0.2 - (r / 232) * 0.5 + gauss() * 0.13, -0.85, 0.55);
    al = clamp(0.03 - 0.05 * feh + gauss() * 0.022, -0.05, 0.2);
    add('thin', [CX + r * Math.cos(th), CY + r * Math.sin(th)], [fx(feh), fy(al)],
      [190 + ((r / 232) - 0.4) * 110 + gauss() * 24, 300 - feh * 80 + gauss() * 24], 2 + rnd() * 2.4);
  }
  // thick disc: puffier, older, alpha-enhanced
  for (i = 0; i < 170; i++) {
    r = Math.min(10 + Math.abs(gauss()) * 80, 232);
    th = rnd() * 2 * Math.PI;
    feh = clamp(-0.55 + gauss() * 0.2, -1.1, 0.0);
    al = clamp(0.27 - 0.06 * (feh + 0.55) + gauss() * 0.03, 0.15, 0.42);
    add('thick', [CX + r * Math.cos(th), CY + r * Math.sin(th)], [fx(feh), fy(al)],
      [440 + gauss() * 30, 170 + gauss() * 32], 2.4 + rnd() * 2.6);
  }
  // halo: sparse, metal-poor
  for (i = 0; i < 60; i++) {
    r = 232 * Math.sqrt(rnd());
    th = rnd() * 2 * Math.PI;
    feh = clamp(-1.35 + gauss() * 0.28, -1.75, -0.7);
    al = clamp(0.3 + gauss() * 0.05, 0.18, 0.43);
    add('halo', [CX + r * Math.cos(th), CY + r * Math.sin(th)], [fx(feh), fy(al)],
      [470 + gauss() * 34, 410 + gauss() * 28], 3 + rnd() * 2);
  }

  // ---------- small helpers ----------
  function el(tag, cls, css, parent) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (css) n.style.cssText = css;
    if (parent) parent.appendChild(n);
    return n;
  }
  function $(id) { return document.getElementById(id); }

  // ---------- Figure 1 ----------
  var plot = $('cx-plot');
  if (plot) {
    var starsHost = $('cx-stars');
    var nodes = stars.map(function (s) {
      return el('div', 'cx-pt',
        'left:' + s.pos[0][0] + '%;top:' + s.pos[0][1] + '%;width:' + s.d + 'px;height:' + s.d +
        'px;background:' + s.fill + ';opacity:' + s.op + ';transition-delay:' + s.dl + 'ms', starsHost);
    });

    // statistics view: Gaussian-mixture 2-sigma contours
    var sx = 530 / 2.4, sy = 380 / 0.55;
    function statEll(f, a, sf, sa, rot, color, bg) {
      el('div', 'cx-ring',
        'left:' + r2(fx(f) / W * 100) + '%;top:' + r2(fy(a) / H * 100) + '%;width:' + r2(4 * sf * sx / W * 100) +
        '%;height:' + r2(4 * sa * sy / H * 100) + '%;transform:translate(-50%,-50%) rotate(' + rot +
        'deg);border:1.5px solid ' + color + ';background:' + bg, $('cx-stat-ell'));
    }
    statEll(0.0, 0.03, 0.21, 0.025, 9, COL.thin, 'rgba(92,225,230,0.10)');
    statEll(-0.55, 0.27, 0.2, 0.03, 10, COL.thick, 'rgba(255,180,84,0.10)');
    statEll(-1.35, 0.3, 0.28, 0.05, 0, COL.halo, 'rgba(199,146,255,0.10)');

    // AI view: dashed outlines around the learned clusters
    function latEll(cx, cy, rx, ry, color) {
      el('div', 'cx-ring',
        'left:' + r2(cx / W * 100) + '%;top:' + r2(cy / H * 100) + '%;width:' + r2(2 * rx / W * 100) +
        '%;height:' + r2(2 * ry / H * 100) + '%;border:1.5px dashed ' + color, $('cx-lat-ell'));
    }
    latEll(190, 300, 108, 86, COL.thin);
    latEll(440, 170, 68, 72, COL.thick);
    latEll(470, 410, 82, 64, COL.halo);

    var overlays = Array.prototype.slice.call(plot.querySelectorAll('.cx-ov'));
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.cx-tab'));
    var capK = $('cx-cap-k'), capT = $('cx-cap-t'), capB = $('cx-cap-b');
    var caps = [
      { k: 'Astronomy', t: 'Where the stars are', b: 'Seen face-on, thin-disc stars trace the spiral arms, older thick-disc stars puff up around the centre, and halo stars scatter wide. Colour marks the population.' },
      { k: 'Statistics', t: 'What the stars are made of', b: 'The same stars in the abundance plane fall into two disc sequences plus a halo. A mixture model separates them and attaches uncertainty to each population.' },
      { k: 'AI', t: 'What a model learns', b: 'An unsupervised embedding places similar stars together and recovers the same populations without being told which star belongs to which.' }
    ];

    var view = 0;
    function setView(v) {
      view = v;
      stars.forEach(function (s, k) {
        nodes[k].style.left = s.pos[v][0] + '%';
        nodes[k].style.top = s.pos[v][1] + '%';
      });
      overlays.forEach(function (o) {
        o.classList.toggle('is-on', Number(o.getAttribute('data-view')) === v);
      });
      tabs.forEach(function (t) {
        t.setAttribute('aria-pressed', Number(t.getAttribute('data-view')) === v ? 'true' : 'false');
      });
      capK.textContent = caps[v].k;
      capT.textContent = caps[v].t;
      capB.textContent = caps[v].b;
      plot.setAttribute('aria-label', 'Figure 1, ' + caps[v].k + ' view. ' + caps[v].t + '. ' + caps[v].b);
    }

    var timer = null;
    function stopAuto() { if (timer) { clearInterval(timer); timer = null; } }
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        stopAuto();
        setView(Number(t.getAttribute('data-view')));
      });
    });

    setView(0);
    var reduce = false;
    try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* ignore */ }
    if (!reduce) {
      timer = setInterval(function () {
        if (document.hidden) return;
        setView((view + 1) % 3);
      }, 7000);
    }
  }

  // ---------- research card figures ----------
  var gal = $('cx-mini-gal');
  if (gal) {
    var holder = gal.parentNode;
    for (i = 0; i < 110; i++) {
      r = 8 + rnd() * 84;
      arm = rnd() < 0.5 ? 0 : Math.PI;
      th = 2.0 * Math.log(r / 8) + arm + gauss() * 0.25;
      var d = r2(2 + rnd() * 1.8);
      el('div', 'cx-dot',
        'left:' + r2((160 + r * Math.cos(th)) / 320 * 100) + '%;top:' + r2((100 + r * Math.sin(th)) / 200 * 100) +
        '%;width:' + d + 'px;height:' + d + 'px;background:' + (r < 40 ? COL.thick : COL.thin) +
        ';opacity:' + r2(0.55 + rnd() * 0.4), holder);
    }
  }

  var hist = $('cx-hist');
  if (hist) {
    var bars = [], hmax = 0, x, h;
    for (i = 0; i < 30; i++) {
      x = -3.2 + (i + 0.5) * (6.4 / 30);
      h = Math.exp(-x * x / 2) + 0.35 * Math.exp(-Math.pow(x - 1.4, 2) / 0.5);
      hmax = Math.max(hmax, h);
      bars.push({ x: x, h: h });
    }
    bars.forEach(function (b) {
      var inside = b.x > -1.0 && b.x < 1.7;
      el('span', '', 'height:' + r2(b.h / hmax * 100) + '%;background:' + (inside ? COL.thin : 'rgba(92,225,230,0.28)'), hist);
    });
  }

  var loss = $('cx-loss');
  if (loss) {
    var holder2 = loss.parentNode;
    var nz = function (n) { var v = Math.sin(n * 12.9898 + 4.1) * 43758.5453; return (v - Math.floor(v)) - 0.5; };
    for (i = 0; i < 44; i++) {
      var v = 0.12 + 0.88 * Math.exp(-i / 8) + nz(i) * 0.09 * Math.exp(-i / 22);
      el('div', 'cx-dot',
        'left:' + r2(6 + i / 43 * 88) + '%;top:' + r2(86 - v * 74) + '%;width:5px;height:5px;background:' + COL.halo, holder2);
    }
  }
}());
