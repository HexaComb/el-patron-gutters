(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Gutter scroll meter ---------- */
  const water = document.querySelector('.gmeter-water');
  if (water) {
    let queued = false;
    const update = () => {
      queued = false;
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      water.style.width = (p * 100).toFixed(2) + '%';
      water.classList.toggle('full', p > 0.995);
    };
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener('resize', update);
    update();
  }

  /* ---------- 2. Hidden hangers scene ---------- */
  const hang = document.querySelector('.hang');
  if (hang) {
    // On narrow screens, show the first stretch of gutter at a readable size.
    const narrow = matchMedia('(max-width: 700px)');
    const fit = () => hang.setAttribute('viewBox', narrow.matches ? '40 0 560 140' : '0 0 1200 140');
    fit(); narrow.addEventListener('change', fit);
    if (reduce || !('IntersectionObserver' in window)) hang.classList.add('play');
    else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) { hang.classList.add('play'); io.disconnect(); } });
      }, { threshold: 0.45 });
      io.observe(hang);
    }
  }

  /* ---------- 3. Rain test ----------
     A real El Patron job, regraded to a storm. Three aligned plates (gutters, no
     gutters, standing water) are composited on canvas and the water is simulated
     on top. All scene coordinates are in plate pixels (2000 x 1250). */
  const canvas = document.getElementById('rain');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const buttons = [...document.querySelectorAll('.rt-toggle button')];
  const status = document.querySelector('.rt-status');
  const STATUS = {
    gutters: 'With gutters: the roof drains into the downspouts and runs out away from the foundation.',
    none: 'No gutters: rain sheets off the roof edge and pools against the foundation.'
  };

  const PW = 2000, PH = 1250;
  const EAVE = [[98, 280], [370, 312], [600, 341], [800, 367], [1000, 389], [1200, 409], [1450, 434], [1700, 460], [1800, 469]];
  const LIP = [[98, 234], [370, 275], [600, 311], [800, 341], [1000, 366], [1200, 388], [1450, 413], [1700, 440], [1800, 460]];
  const RIDGE = [[20, 24], [700, 155], [1085, 287], [1235, 290], [1430, 314], [1730, 440]];
  const SLAB = [[0, 885], [185, 866], [365, 1110], [1670, 818], [2000, 780], [2000, 850], [1935, 850], [840, 1250], [0, 1250]];
  // Where the two real downspouts let go of the water, and the area each end covers in the plate
  const OUTLETS = [
    { x: 207, y: 1124, dx: -1, dy: 0.17, reach: 185, k: 0.68, end: [[300, 1040], [348, 1040], [348, 1108], [224, 1141], [197, 1136], [198, 1106]] },
    { x: 1684, y: 817, dx: 1, dy: 0.3, reach: 58, k: 0.29, end: [[1668, 780], [1688, 780], [1688, 822], [1668, 822]] }
  ].map((o) => ({ ...o, on: 1 }));
  // The pour drops off the lip, then slows and widens across the slab.
  // d = distance from the mouth, u = position across the stream (-1..1).
  const pour = (o, d, u) => {
    const t = Math.max(0, d) / o.reach;
    return [o.x + o.dx * d, o.y + d * o.dy + 9 * o.k * Math.min(1, d / (16 * o.k)) + u * (8 + 36 * Math.pow(t, 0.75)) * o.k];
  };

  const rnd = (a, b) => a + Math.random() * (b - a);
  const at = (line, x) => {
    if (x <= line[0][0]) return line[0][1];
    for (let i = 1; i < line.length; i++) if (x <= line[i][0]) {
      const [a, b] = line[i - 1], [c, d] = line[i];
      return b + (d - b) * (x - a) / (c - a);
    }
    return line[line.length - 1][1];
  };
  const dripY = (x) => 1157 - (x - 374) * 0.2335;                 // where the eave drips onto the slab
  const depth = (x) => (dripY(x) - at(EAVE, x)) / 845;            // perspective: 1 near, ~0.45 far
  const inside = (P, x, y) => {
    let c = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      const [a, b] = P[i], [d, e] = P[j];
      if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c;
    }
    return c;
  };

  const source = {}, plates = {};      // decoded images, and copies pre-scaled to the canvas
  let ready = false, view = { s: 1, x: 0, y: 0, w: PW, h: PH };
  let mode = 'gutters', wipe = 1, puddle = 0, clock = 0;
  let rain = [], falls = [], flecks = [], rings = [], mist = [], flow = [], glints = [];
  const owed = {};

  // Water leaves a roof edge at the same low spots, so drip sites are fixed.
  const sites = [];
  for (let x = 104; x < 1796;) {
    const k = depth(x);
    sites.push({ x, k, rate: rnd(5, 17), heavy: Math.random() < 0.3, ph: rnd(0, 9), next: 0 });
    x += rnd(5, 21) * k;
  }

  const every = (key, rate, dt, fn) => {
    owed[key] = (owed[key] || 0) + rate * dt;
    while (owed[key] >= 1) { owed[key] -= 1; fn(); }
  };
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 64;
  {
    const c = sprite.getContext('2d'), r = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(205,218,228,1)'); r.addColorStop(1, 'rgba(205,218,228,0)');
    c.fillStyle = r; c.fillRect(0, 0, 64, 64);
  }

  const resize = () => {
    const dpr = Math.min(1.5, devicePixelRatio || 1);
    const W = canvas.clientWidth, H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    // Cover-fit. Narrow screens keep the near corner, where the downspout is.
    const s = Math.max(W / PW, H / PH), w = W / s, h = H / s;
    view = { s: s * dpr, x: 0, y: (PH - h) * 0.62, w, h };
    if (!ready) return;
    for (const n in source) {
      const c = plates[n] || (plates[n] = document.createElement('canvas'));
      c.width = canvas.width; c.height = canvas.height;
      const p = c.getContext('2d');
      p.imageSmoothingQuality = 'high';
      p.drawImage(source[n], 0, view.y, w, h, 0, 0, c.width, c.height);
    }
  };

  const crown = (x, y, k, n) => {
    for (let i = 0; i < n; i++) flecks.push({ x, y, vx: rnd(-120, 120) * k, vy: rnd(-260, -70) * k, g: 1500 * k, r: rnd(0.8, 2) * Math.max(0.6, k), life: rnd(0.12, 0.34) });
  };

  const step = (dt) => {
    clock += dt;
    const target = mode === 'gutters' ? 1 : 0;
    wipe += Math.sign(target - wipe) * Math.min(Math.abs(target - wipe), dt / 1.1);
    const edge = wipe * 1850;                                      // gutter exists left of this x

    // Three depths of rain: far drizzle, mid, and a few blurred streaks near the lens
    const area = view.w / PW;
    const drop = (z) => rain.push({ z, x: rnd(-20, view.w + 160), y: view.y - 120, end: z === 2 ? view.y + view.h + 140 : rnd(view.y + view.h * 0.35, view.y + view.h + 60), v: [1150, 1750, 2900][z] * rnd(0.88, 1.12) });
    every('far', 520 * area, dt, () => drop(0));
    every('mid', 230 * area, dt, () => drop(1));
    every('near', 26 * area, dt, () => drop(2));
    rain = rain.filter((d) => { d.y += d.v * dt; d.x -= d.v * dt * 0.07; return d.y < d.end; });

    // Drops bursting on shingles and slab
    every('roof', 420 * area, dt, () => {
      const x = rnd(110, 1690), t = Math.random(), top = at(RIDGE, x), low = at(LIP, x);
      const y = top + (low - top) * t;
      if (x > 815 && x < 1240 && y < 190 + (x - 815) * 0.3) return;
      const k = 0.35 + 0.45 * t * depth(x);
      crown(x, y, k * 0.5, 1);
      if (Math.random() < 0.35) glints.push({ x, y, t: 0, len: rnd(8, 20) * k, v: rnd(70, 150) * k });
    });
    every('slab', 150 * area, dt, () => {
      const x = rnd(0, 1900), y = rnd(780, PH);
      if (!inside(SLAB, x, y)) return;
      const k = Math.max(0.35, (y - 600) / 600);
      crown(x, y, k * 0.45, 2);
      rings.push({ x, y, k: k * 0.55, life: 0, max: 0.45 });
    });
    glints = glints.filter((q) => { q.t += dt; q.y += q.v * dt; q.x += q.v * 0.12 * dt; return q.t < 0.7 && q.y < at(LIP, q.x); });

    // Bare eave: water lets go of the roof edge and free-falls to the drip line
    for (const s of sites) {
      if (s.x < edge) { s.next = clock + Math.random() * 0.15; continue; }
      if (s.x > view.w + 40 || clock < s.next) continue;
      s.next = clock + rnd(0.5, 1.5) / s.rate;
      falls.push({ x: s.x + rnd(-1.5, 1.5), y: at(EAVE, s.x), vy: rnd(20, 90) * s.k, vx: rnd(-7, 7) * s.k, k: s.k, r: (s.heavy ? rnd(1.5, 3.2) : rnd(0.9, 1.9)) * Math.max(0.55, s.k), end: dripY(s.x) + rnd(-7, 9) * s.k, blur: rnd(0.008, 0.034), tone: `rgba(222,233,241,${rnd(0.14, 0.44).toFixed(2)})` });
    }
    falls = falls.filter((f) => {
      f.vy += 2700 * f.k * dt; f.y += f.vy * dt; f.x += f.vx * dt;
      if (f.y < f.end) return true;
      crown(f.x, f.end, f.k, 3);
      if (Math.random() < 0.3) rings.push({ x: f.x, y: f.end, k: f.k, life: 0, max: 0.6 });
      if (Math.random() < 0.10) mist.push({ x: f.x, y: f.end - 8 * f.k, k: f.k, life: 0, max: rnd(0.6, 1.2) });
      return false;
    });
    const bare = 1 - wipe;
    puddle += ((bare > 0.5 ? 1 : 0) - puddle) * Math.min(1, dt * (bare > 0.5 ? 0.45 : 0.8));

    // Gutters on: the same water leaves at the downspout outlets
    OUTLETS.forEach((o, i) => {
      o.on += ((edge > o.x + 80 ? 1 : 0) - o.on) * Math.min(1, dt * 3.5);
      if (o.on < 0.25 || o.x > view.w) return;
      every('out' + i, 44, dt, () => flow.push({ o, d: rnd(-3, 4) * o.k, u: rnd(-0.95, 0.95), v: rnd(75, 125) * o.k, life: 0, max: rnd(1.3, 2.4), r: rnd(1.2, 2.8) * o.k, a: rnd(0.22, 0.52) }));
      every('spit' + i, 7, dt, () => { const [x, y] = pour(o, rnd(10, 26) * o.k, rnd(-0.8, 0.8)); crown(x, y, o.k * 0.28, 2); });
      every('lap' + i, 3, dt, () => { const [x, y] = pour(o, rnd(0.15, 0.8) * o.reach, rnd(-0.7, 0.7)); rings.push({ x, y, k: o.k * 0.8, life: 0, max: 0.9 }); });
    });
    flow = flow.filter((q) => { q.life += dt; q.d += q.v * dt; q.v *= 1 - 0.35 * dt; return q.life < q.max; });

    flecks = flecks.filter((q) => { q.life -= dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; return q.life > 0; });
    rings = rings.filter((q) => (q.life += dt) < q.max);
    mist = mist.filter((q) => { q.life += dt; q.y -= 14 * q.k * dt; q.x -= 10 * dt; return q.life < q.max; });
  };

  const trace = (P) => { ctx.beginPath(); P.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); };

  const draw = () => {
    if (!ready) return;
    const { s, x: vx, y: vy, w, h } = view;
    ctx.setTransform(s, 0, 0, s, -vx * s, -vy * s);
    ctx.globalAlpha = 1;

    // Plates: the gutter run is revealed left to right along the eave
    const edge = wipe * 1850;
    ctx.drawImage(wipe >= 1 ? plates.gutters : plates.none, vx, vy, w, h);
    if (wipe > 0 && wipe < 1) {
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, edge, PH); ctx.clip();
      ctx.drawImage(plates.gutters, vx, vy, w, h); ctx.restore();
    }
    if (puddle > 0.01) {
      ctx.save(); trace(SLAB); ctx.clip(); ctx.globalAlpha = puddle;
      ctx.drawImage(plates.puddles, vx, vy, w, h); ctx.restore();
    }

    // Keep the downspout ends on top while the standing water drains away
    if (wipe > 0 && puddle > 0.01) for (const { end } of OUTLETS) {
      if (edge < end[2][0] + 20) continue;
      ctx.save(); trace(end); ctx.clip();
      ctx.drawImage(plates.gutters, vx, vy, w, h); ctx.restore();
    }

    ctx.lineCap = 'round';
    // Water sliding down the shingles
    ctx.strokeStyle = 'rgba(205,220,232,.22)'; ctx.lineWidth = 1.3;
    ctx.beginPath();
    for (const q of glints) { ctx.moveTo(q.x, q.y); ctx.lineTo(q.x + q.len * 0.12, q.y + q.len); }
    ctx.stroke();

    // Ripples
    ctx.lineWidth = 1.1;
    for (const q of rings) {
      const t = q.life / q.max;
      ctx.strokeStyle = `rgba(215,228,238,${0.34 * (1 - t)})`;
      ctx.beginPath(); ctx.ellipse(q.x, q.y, (3 + 26 * t) * q.k, (1 + 7.5 * t) * q.k, -0.12, 0, Math.PI * 2); ctx.stroke();
    }

    // Outflow from the downspouts: a glossy sheet, with slow ripples drifting along it
    for (const o of OUTLETS) {
      if (o.on < 0.02) continue;
      const g = ctx.createLinearGradient(o.x, 0, o.x + o.dx * o.reach, 0);
      g.addColorStop(0, `rgba(222,234,243,${0.48 * o.on})`); g.addColorStop(0.12, `rgba(208,222,233,${0.36 * o.on})`);
      g.addColorStop(0.6, `rgba(196,212,225,${0.2 * o.on})`); g.addColorStop(1, 'rgba(190,208,222,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(...pour(o, -3 * o.k, -1));
      const N = 14, sway = (i, n) => 1 + 0.09 * Math.sin(clock * 1.7 - i * 0.9 + n) + 0.05 * Math.sin(clock * 3.1 - i * 1.7 + n * 2);
      for (let i = 0; i <= N; i++) ctx.lineTo(...pour(o, o.reach * i / N, -sway(i, 0)));
      for (let i = N; i >= 0; i--) ctx.lineTo(...pour(o, o.reach * i / N, sway(i, 4)));
      ctx.closePath(); ctx.fill();
    }
    for (const q of flow) {
      const t = q.life / q.max, len = 13 * q.o.k * (0.6 + t), fade = Math.min(1, t * 6) * (1 - t);
      ctx.strokeStyle = `rgba(238,245,250,${q.a * fade * q.o.on})`; ctx.lineWidth = q.r;
      ctx.beginPath(); ctx.moveTo(...pour(q.o, q.d, q.u));
      ctx.quadraticCurveTo(...pour(q.o, q.d + len / 2, q.u + 0.05 * Math.sin(clock * 3 + q.u * 9)), ...pour(q.o, q.d + len, q.u)); ctx.stroke();
    }

    // Unbroken threads just below the roof edge, then separate drops
    for (const q of sites) {
      if (q.x < edge || q.x > w + 20) continue;
      const pulse = 0.5 + 0.5 * Math.sin(clock * (5 + q.rate * 0.4) + q.ph) * Math.sin(clock * 2.3 + q.ph * 3);
      const y = at(EAVE, q.x), len = (q.heavy ? 330 : 120) * q.k * (0.45 + 0.55 * pulse);
      const a = (q.heavy ? 0.5 : 0.28) * (0.35 + 0.65 * pulse);
      const gr = ctx.createLinearGradient(0, y, 0, y + len);
      gr.addColorStop(0, `rgba(222,233,241,${a})`); gr.addColorStop(1, 'rgba(222,233,241,0)');
      ctx.strokeStyle = gr; ctx.lineWidth = (q.heavy ? 2.8 : 1.5) * Math.max(0.55, q.k);
      ctx.beginPath(); ctx.moveTo(q.x, y); ctx.lineTo(q.x + Math.sin(clock * 3 + q.ph) * 2 * q.k, y + len); ctx.stroke();
    }
    for (const f of falls) {
      ctx.strokeStyle = f.tone; ctx.lineWidth = f.r;
      ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x, f.y - Math.min(80 * f.k, f.vy * f.blur)); ctx.stroke();
    }
    for (const q of mist) {
      const t = q.life / q.max, r = (26 + 70 * t) * q.k;
      ctx.globalAlpha = 0.085 * Math.sin(Math.PI * t);
      ctx.drawImage(sprite, q.x - r, q.y - r * 0.6, r * 2, r * 1.2);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(224,235,243,.6)';
    for (const q of flecks) ctx.fillRect(q.x, q.y, q.r, q.r);

    // Rain, back to front
    [[0, 0.13, 1, 0.017], [1, 0.2, 1.5, 0.022], [2, 0.1, 3.4, 0.045]].forEach(([z, a, lw, exp]) => {
      ctx.strokeStyle = `rgba(214,226,236,${a})`; ctx.lineWidth = lw;
      ctx.beginPath();
      for (const d of rain) if (d.z === z) { const l = d.v * exp; ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + l * 0.07, d.y - l); }
      ctx.stroke();
    });
  };

  const prewarm = (secs) => { for (let t = 0; t < secs; t += 1 / 60) step(1 / 60); };

  let running = false, last = 0, visible = false;
  const frame = (t) => {
    if (!running) return;
    const dt = Math.min(0.05, Math.max(0, (t - last) / 1000));
    last = t;
    step(dt); draw();
    requestAnimationFrame(frame);
  };
  const play = () => { if (reduce || running || !visible || !ready) return; running = true; last = performance.now(); requestAnimationFrame(frame); };
  const stop = () => { running = false; };

  const settle = () => { wipe = mode === 'gutters' ? 1 : 0; puddle = 1 - wipe; prewarm(1.2); draw(); };
  const setMode = (m) => {
    mode = m;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === m)));
    if (status) status.textContent = STATUS[m];
    if (reduce && ready) settle();
  };
  buttons.forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));

  // Plates load only as the section approaches.
  const load = () => Promise.all(['gutters', 'none', 'puddles'].map((n) => {
    const im = new Image();
    im.src = `img/rain-${n}.webp`;
    source[n] = im;
    return im.decode();
  })).then(() => { ready = true; resize(); settle(); play(); }).catch(() => {});
  const near = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { near.disconnect(); load(); } }, { rootMargin: '900px 0px' });
  near.observe(canvas);

  resize();
  new ResizeObserver(() => { resize(); draw(); }).observe(canvas);
  new IntersectionObserver((es) => es.forEach((e) => { visible = e.isIntersecting; visible ? play() : stop(); }), { threshold: 0.05 }).observe(canvas);
  setMode('gutters');
})();
