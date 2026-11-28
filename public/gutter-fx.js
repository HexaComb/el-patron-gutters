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

  /* ---------- 3. Rain test ---------- */
  const canvas = document.getElementById('rain');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const buttons = [...document.querySelectorAll('.rt-toggle button')];
  const status = document.querySelector('.rt-status');
  const STATUS = {
    gutters: 'With gutters: the roof drains into the downspouts and out onto splash blocks, away from the foundation.',
    none: 'No gutters: rain sheets off the roof edge and pools against the foundation.'
  };

  let W = 0, H = 0, dpr = 1, g = null;
  let mode = 'gutters', gt = 1, puddle = 0;
  let drops = [], runs = [], falls = [], pipe = [], outs = [], splashes = [];
  let spawnAcc = 0;

  // Everything is sized from one unit, u = one foot on a 28 ft wide house.
  const geom = () => {
    const o = {};
    o.u = Math.min(W * 0.023, H * 0.038);
    const u = o.u;
    o.ground = H * 0.8;
    o.houseW = 28 * u; o.wallH = 10 * u; o.over = 1.5 * u;
    o.wallL = W / 2 - o.houseW / 2; o.wallR = W / 2 + o.houseW / 2;
    o.eave = o.ground - o.wallH;
    o.eL = o.wallL - o.over; o.eR = o.wallR + o.over;
    o.peakX = W / 2; o.peakY = o.eave - (o.houseW / 2 + o.over) * 0.5; // 6/12 pitch
    o.rake = 0.55 * u;                 // roof edge thickness
    o.gw = 0.75 * u; o.gh = 0.62 * u;  // 5" K-style, lightly exaggerated to read on screen
    o.dsw = Math.max(3, 0.36 * u);     // 2x3 downspout
    o.kick = 3.2 * u;                  // extension out onto the splash block
    return o;
  };
  const roofY = (x) => x <= g.peakX
    ? g.eave + (g.peakY - g.eave) * (x - g.eL) / (g.peakX - g.eL)
    : g.eave + (g.peakY - g.eave) * (g.eR - x) / (g.eR - g.peakX);

  // Gutter + downspout layout for one side (s = -1 left, +1 right)
  const sideGeom = (s) => {
    const u = g.u, f = s < 0 ? g.eL : g.eR;
    const x1 = f + s * g.gw, y0 = g.eave + 0.05 * u, y1 = y0 + g.gh;
    const xo = f + s * g.gw * 0.5;
    const wallX = s < 0 ? g.wallL : g.wallR;
    const xw = wallX + s * (g.dsw / 2 + 0.12 * u);
    const yOff = y1 + 0.45 * u;
    const yWall = yOff + Math.abs(xo - xw) * 0.9;
    const yB = g.ground - 0.8 * u;
    const xEnd = xw + s * g.kick, yEnd = g.ground - 0.32 * u;
    return { f, x1, y0, y1, xo, wallX, xw, yOff, yWall, yB, xEnd, yEnd };
  };

  const resize = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    g = geom();
    drops = []; runs = []; falls = []; pipe = []; outs = []; splashes = [];
  };

  const splash = (x, y, n = 2, power = 1) => {
    const k = g.u / 17;
    for (let i = 0; i < n; i++) splashes.push({ x, y, vx: (Math.random() - 0.5) * 110 * power * k, vy: -(50 + Math.random() * 100) * power * k, life: 0.35 });
  };

  const step = (dt) => {
    const k = g.u / 17;
    gt += ((mode === 'gutters' ? 1 : 0) - gt) * Math.min(1, dt * 5);
    const caught = gt > 0.5;

    spawnAcc += dt * W * 0.5;
    while (spawnAcc > 1) {
      spawnAcc -= 1;
      drops.push({ x: Math.random() * (W + 60) - 20, y: -20 - Math.random() * 40, vy: (720 + Math.random() * 260) * Math.max(0.6, k), len: (10 + Math.random() * 10) * Math.max(0.6, k) });
    }

    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i];
      d.y += d.vy * dt; d.x -= 40 * dt;
      if (d.x > g.eL && d.x < g.eR && d.y >= roofY(d.x)) {
        runs.push({ x: d.x, side: d.x < g.peakX ? -1 : 1, v: (70 + Math.random() * 40) * k });
        drops.splice(i, 1);
      } else if (d.y >= g.ground) {
        if (Math.random() < 0.25) splash(d.x, g.ground, 1, 0.5);
        drops.splice(i, 1);
      }
    }

    for (let i = runs.length - 1; i >= 0; i--) {
      const r = runs[i];
      r.v += 240 * k * dt;
      r.x += r.side * r.v * dt;
      const edge = r.side < 0 ? g.eL : g.eR;
      if ((r.side < 0 && r.x <= edge) || (r.side > 0 && r.x >= edge)) {
        if (caught) pipe.push({ side: r.side, t: 0.35 + Math.random() * 0.15 });
        else falls.push({ x: edge + r.side * 0.1 * g.u, y: g.eave + 0.2 * g.u, vx: r.side * (25 + Math.random() * 25) * k, vy: 20 });
        runs.splice(i, 1);
      }
    }

    for (let i = falls.length - 1; i >= 0; i--) {
      const f = falls[i];
      f.vy += 1400 * k * dt; f.x += f.vx * dt; f.y += f.vy * dt;
      if (f.y >= g.ground) {
        splash(f.x, g.ground, 2, 0.9);
        puddle = Math.min(1, puddle + 0.0025);
        falls.splice(i, 1);
      }
    }

    for (let i = pipe.length - 1; i >= 0; i--) {
      const p = pipe[i];
      p.t -= dt;
      if (p.t <= 0) {
        const sg = sideGeom(p.side);
        outs.push({ x: sg.xEnd, y: sg.yEnd, vx: p.side * (70 + Math.random() * 50) * k, vy: -5 - Math.random() * 20 });
        pipe.splice(i, 1);
      }
    }
    for (let i = outs.length - 1; i >= 0; i--) {
      const o = outs[i];
      o.vy += 1400 * k * dt; o.x += o.vx * dt; o.y += o.vy * dt;
      if (o.y >= g.ground) { if (Math.random() < 0.5) splash(o.x, g.ground, 1, 0.6); outs.splice(i, 1); }
    }

    if (caught) puddle = Math.max(0, puddle - dt * 0.12);

    for (let i = splashes.length - 1; i >= 0; i--) {
      const s = splashes[i];
      s.life -= dt; s.vy += 900 * k * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.life <= 0) splashes.splice(i, 1);
    }
  };

  const COPPER = '#C46A2B', COPPER_HI = '#F0B07C', COPPER_DK = '#8A4416', WATER = 'rgba(160,196,218,';
  const SIDING = '#3a3631', TRIM = '#5a544c';

  const drawGutterSystem = (s, a) => {
    const u = g.u, p = sideGeom(s);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(0, (1 - a) * 1.4 * u);

    // downspout: short drop, offset elbows back under the eave, down the wall, kick out
    const path = () => {
      ctx.beginPath();
      ctx.moveTo(p.xo, p.y1 - 0.05 * u);
      ctx.lineTo(p.xo, p.yOff);
      ctx.lineTo(p.xw, p.yWall);
      ctx.lineTo(p.xw, p.yB);
      ctx.quadraticCurveTo(p.xw, p.yEnd, p.xw + s * 0.7 * u, p.yEnd);
      ctx.lineTo(p.xEnd, p.yEnd + 0.08 * u);
    };
    ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
    path(); ctx.strokeStyle = COPPER_DK; ctx.lineWidth = g.dsw + 1.2; ctx.stroke();
    path(); ctx.strokeStyle = COPPER; ctx.lineWidth = g.dsw; ctx.stroke();
    // highlight down the wall run
    ctx.strokeStyle = 'rgba(255,225,195,.38)'; ctx.lineWidth = Math.max(1, g.dsw * 0.22);
    ctx.beginPath(); ctx.moveTo(p.xw - s * g.dsw * 0.22, p.yWall + 0.3 * u); ctx.lineTo(p.xw - s * g.dsw * 0.22, p.yB - 0.2 * u); ctx.stroke();
    // straps
    ctx.fillStyle = COPPER_DK;
    for (let y = p.yWall + 1.2 * u; y < p.yB - 0.6 * u; y += 3 * u) ctx.fillRect(p.xw - g.dsw / 2 - 0.08 * u, y, g.dsw + 0.16 * u, Math.max(1.5, 0.16 * u));
    // splash block
    ctx.fillStyle = '#6d6962';
    const bx0 = p.xEnd - s * 0.2 * u, bx1 = p.xEnd + s * 1.7 * u;
    ctx.beginPath();
    ctx.moveTo(bx0, g.ground); ctx.lineTo(bx0, g.ground - 0.12 * u); ctx.lineTo(bx1, g.ground - 0.04 * u); ctx.lineTo(bx1, g.ground);
    ctx.closePath(); ctx.fill();

    // K-style gutter profile hung on the roof edge
    const x0 = p.f, dx = s * g.gw, gh = g.gh;
    const grad = ctx.createLinearGradient(0, p.y0, 0, p.y1);
    grad.addColorStop(0, '#E08A45'); grad.addColorStop(0.5, COPPER); grad.addColorStop(1, COPPER_DK);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x0, p.y0);
    ctx.lineTo(x0, p.y1);
    ctx.lineTo(x0 + dx * 0.72, p.y1);
    ctx.quadraticCurveTo(p.x1, p.y1, p.x1, p.y1 - gh * 0.3);
    ctx.lineTo(x0 + dx * 0.86, p.y1 - gh * 0.52);
    ctx.lineTo(p.x1, p.y1 - gh * 0.74);
    ctx.lineTo(p.x1, p.y0);
    ctx.closePath(); ctx.fill();
    // rolled front lip + face highlight
    ctx.fillStyle = COPPER_HI;
    ctx.beginPath(); ctx.arc(p.x1, p.y0, Math.max(1.2, 0.1 * u), 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,225,195,.45)'; ctx.lineWidth = Math.max(1, 0.07 * u);
    ctx.beginPath(); ctx.moveTo(p.x1, p.y0); ctx.lineTo(p.x1, p.y1 - gh * 0.74); ctx.stroke();
    ctx.restore();
  };

  const draw = () => {
    const u = g.u;
    ctx.clearRect(0, 0, W, H);
    const sky = ctx.createLinearGradient(0, 0, 0, g.ground);
    sky.addColorStop(0, '#0f1013'); sky.addColorStop(1, '#1c1d21');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

    // far hills
    ctx.fillStyle = '#16171a';
    ctx.beginPath(); ctx.moveTo(0, g.ground);
    ctx.bezierCurveTo(W * 0.18, g.ground - 5 * u, W * 0.36, g.ground - 1.5 * u, W * 0.55, g.ground - 3.5 * u);
    ctx.bezierCurveTo(W * 0.75, g.ground - 6 * u, W * 0.9, g.ground - 2 * u, W, g.ground - 3 * u);
    ctx.lineTo(W, g.ground); ctx.closePath(); ctx.fill();

    // ground
    const soil = ctx.createLinearGradient(0, g.ground, 0, H);
    soil.addColorStop(0, '#22201b'); soil.addColorStop(1, '#171512');
    ctx.fillStyle = soil; ctx.fillRect(0, g.ground, W, H - g.ground);
    ctx.fillStyle = '#26321f'; ctx.fillRect(0, g.ground - 0.15 * u, W, 0.35 * u);

    // house body (walls + gable) with lap siding
    const apexY = g.peakY + g.rake * 1.15;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(g.wallL, g.ground); ctx.lineTo(g.wallL, g.eave + g.rake); ctx.lineTo(g.peakX, apexY);
    ctx.lineTo(g.wallR, g.eave + g.rake); ctx.lineTo(g.wallR, g.ground); ctx.closePath();
    ctx.fillStyle = SIDING; ctx.fill();
    ctx.clip();
    const lap = 0.5 * u;
    for (let y = g.ground; y > g.peakY; y -= lap) {
      ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(g.wallL, y - 1, g.houseW, 1);
      ctx.fillStyle = 'rgba(255,255,255,.035)'; ctx.fillRect(g.wallL, y - lap + 1, g.houseW, 1);
    }
    // soft light from the window
    const glow = ctx.createRadialGradient(g.wallL + 7.25 * u, g.eave + 4.6 * u, 0, g.wallL + 7.25 * u, g.eave + 4.6 * u, 9 * u);
    glow.addColorStop(0, 'rgba(224,138,69,.16)'); glow.addColorStop(1, 'rgba(224,138,69,0)');
    ctx.fillStyle = glow; ctx.fillRect(g.wallL, g.peakY, g.houseW, g.ground - g.peakY);
    ctx.restore();

    // corner boards + foundation
    ctx.fillStyle = TRIM;
    ctx.fillRect(g.wallL, g.eave, 0.35 * u, g.wallH); ctx.fillRect(g.wallR - 0.35 * u, g.eave, 0.35 * u, g.wallH);
    ctx.fillStyle = '#4a4741'; ctx.fillRect(g.wallL - 0.1 * u, g.ground - 0.65 * u, g.houseW + 0.2 * u, 0.65 * u);
    if (puddle > 0.01) {
      ctx.fillStyle = `rgba(15,25,35,${0.55 * puddle})`;
      ctx.fillRect(g.wallL - 0.1 * u, g.ground - (0.65 + 1.6 * puddle) * u, g.houseW + 0.2 * u, (0.65 + 1.6 * puddle) * u);
    }

    // gable vent
    const vw = 1.7 * u, vh = 1.1 * u, vx = g.peakX - vw / 2, vy = g.peakY + 2.4 * u;
    ctx.fillStyle = TRIM; ctx.fillRect(vx - 0.15 * u, vy - 0.15 * u, vw + 0.3 * u, vh + 0.3 * u);
    ctx.fillStyle = '#211f1c'; ctx.fillRect(vx, vy, vw, vh);
    ctx.fillStyle = '#3b3833';
    for (let i = 1; i < 4; i++) ctx.fillRect(vx, vy + i * vh / 4 - 0.06 * u, vw, 0.12 * u);

    // window with trim, mullions, sill
    const wx = g.wallL + 5 * u, wy = g.eave + 2.6 * u, ww = 4.5 * u, wh = 4 * u;
    ctx.fillStyle = '#6a645b'; ctx.fillRect(wx - 0.3 * u, wy - 0.3 * u, ww + 0.6 * u, wh + 0.6 * u);
    const glass = ctx.createLinearGradient(0, wy, 0, wy + wh);
    glass.addColorStop(0, '#d9874a'); glass.addColorStop(1, '#8c4b1f');
    ctx.fillStyle = glass; ctx.fillRect(wx, wy, ww, wh);
    ctx.fillStyle = '#4a4036';
    ctx.fillRect(wx + ww / 2 - 0.09 * u, wy, 0.18 * u, wh); ctx.fillRect(wx, wy + wh / 2 - 0.09 * u, ww, 0.18 * u);
    ctx.fillStyle = '#7a736a'; ctx.fillRect(wx - 0.5 * u, wy + wh + 0.2 * u, ww + 1 * u, 0.3 * u);

    // door with trim and knob
    const dw = 3.1 * u, dh = 6.8 * u, dx = g.wallR - 8.5 * u, dy = g.ground - 0.65 * u - dh;
    ctx.fillStyle = '#6a645b'; ctx.fillRect(dx - 0.3 * u, dy - 0.3 * u, dw + 0.6 * u, dh + 0.3 * u);
    ctx.fillStyle = '#211d19'; ctx.fillRect(dx, dy, dw, dh);
    ctx.strokeStyle = 'rgba(255,255,255,.06)'; ctx.lineWidth = 1;
    ctx.strokeRect(dx + 0.45 * u, dy + 0.5 * u, dw - 0.9 * u, dh * 0.38); ctx.strokeRect(dx + 0.45 * u, dy + dh * 0.5, dw - 0.9 * u, dh * 0.42);
    ctx.fillStyle = COPPER_HI; ctx.beginPath(); ctx.arc(dx + dw - 0.5 * u, dy + dh * 0.52, Math.max(1.2, 0.14 * u), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#56524b'; ctx.fillRect(dx - 0.8 * u, g.ground - 0.3 * u, dw + 1.6 * u, 0.3 * u);

    // roof edge (rake) with drip-edge highlight and trim
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.moveTo(g.eL, g.eave); ctx.lineTo(g.peakX, g.peakY); ctx.lineTo(g.eR, g.eave);
    ctx.lineTo(g.eR, g.eave + g.rake); ctx.lineTo(g.peakX, g.peakY + g.rake * 1.15); ctx.lineTo(g.eL, g.eave + g.rake);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#6a665f'; ctx.lineWidth = Math.max(1, 0.1 * u);
    ctx.beginPath(); ctx.moveTo(g.eL, g.eave); ctx.lineTo(g.peakX, g.peakY); ctx.lineTo(g.eR, g.eave); ctx.stroke();
    ctx.strokeStyle = TRIM; ctx.lineWidth = Math.max(1, 0.16 * u);
    ctx.beginPath(); ctx.moveTo(g.eL, g.eave + g.rake); ctx.lineTo(g.peakX, g.peakY + g.rake * 1.15); ctx.lineTo(g.eR, g.eave + g.rake); ctx.stroke();
    // soffit returns under the overhang
    ctx.fillStyle = '#2a2724';
    ctx.fillRect(g.eL, g.eave + g.rake, g.over, 0.22 * u); ctx.fillRect(g.wallR, g.eave + g.rake, g.over, 0.22 * u);

    // shrubs under the window
    [[g.wallL + 4.2 * u, 1.5], [g.wallL + 6.6 * u, 1.9], [g.wallL + 9.2 * u, 1.4]].forEach(([x, r], i) => {
      ctx.fillStyle = i % 2 ? '#23301f' : '#1d281a';
      ctx.beginPath(); ctx.ellipse(x, g.ground - 0.55 * r * u, r * u, 0.75 * r * u, 0, Math.PI, 0); ctx.fill();
    });

    // puddles at the drip line
    if (puddle > 0.01) {
      ctx.fillStyle = WATER + (0.45 * puddle + 0.1) + ')';
      const pw = (0.8 + puddle * 4) * u;
      [[g.eL, -1], [g.eR, 1]].forEach(([x, s]) => {
        ctx.beginPath(); ctx.ellipse(x - s * pw * 0.1, g.ground + 0.15 * u, pw, (0.12 + puddle * 0.18) * u, 0, 0, Math.PI * 2); ctx.fill();
      });
    }

    if (gt > 0.01) { drawGutterSystem(-1, gt); drawGutterSystem(1, gt); }

    // rain
    ctx.strokeStyle = WATER + '.5)'; ctx.lineWidth = 1;
    ctx.beginPath();
    for (const d of drops) { ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.len * 0.06, d.y - d.len); }
    ctx.stroke();
    // water sheeting down the roof edge
    ctx.fillStyle = WATER + '.85)';
    const rs = Math.max(1.5, 0.12 * u);
    for (const r of runs) ctx.fillRect(r.x - rs / 2, roofY(r.x) - rs, rs, rs);
    // pouring off the eave / out of the downspout
    ctx.strokeStyle = WATER + '.8)'; ctx.lineWidth = Math.max(1.2, 0.1 * u);
    ctx.beginPath();
    for (const f of falls.concat(outs)) { ctx.moveTo(f.x, f.y); ctx.lineTo(f.x - f.vx * 0.02, f.y - Math.min(0.9 * u, f.vy * 0.02)); }
    ctx.stroke();
    ctx.fillStyle = WATER + '.7)';
    for (const s of splashes) ctx.fillRect(s.x, s.y, 1.6, 1.6);
  };

  const prewarm = (secs) => { for (let t = 0; t < secs; t += 1 / 60) step(1 / 60); };

  let running = false, last = 0, visible = false;
  const frame = (t) => {
    if (!running) return;
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
    last = t;
    step(dt); draw();
    requestAnimationFrame(frame);
  };
  const play = () => { if (reduce || running || !visible) return; running = true; last = performance.now(); requestAnimationFrame(frame); };
  const stop = () => { running = false; };

  const setMode = (m) => {
    mode = m;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === m)));
    if (status) status.textContent = STATUS[m];
    if (reduce) { gt = m === 'gutters' ? 1 : 0; puddle = m === 'gutters' ? 0 : 0.8; prewarm(2); draw(); }
  };
  buttons.forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));

  resize();
  prewarm(1.5);
  draw();
  new ResizeObserver(() => { resize(); prewarm(1.5); draw(); }).observe(canvas);
  new IntersectionObserver((es) => es.forEach((e) => { visible = e.isIntersecting; visible ? play() : stop(); }), { threshold: 0.05 }).observe(canvas);
  setMode('gutters');
})();
