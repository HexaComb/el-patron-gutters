(() => {
  /* ---------- 1. Hamburger navigation drawer ---------- */
  const toggle = document.querySelector('.nav-toggle');
  const drawer = document.getElementById('nav-drawer');
  const backdrop = document.querySelector('.drawer-backdrop');
  const closeBtn = drawer ? drawer.querySelector('.drawer-close') : null;

  if (toggle && drawer && backdrop) {
    let lastFocus = null;

    const openDrawer = () => {
      lastFocus = document.activeElement;
      drawer.hidden = false;
      requestAnimationFrame(() => {
        drawer.classList.add('open');
        backdrop.classList.add('open');
      });
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Close menu');
      document.body.classList.add('nav-open');
      if (closeBtn) closeBtn.focus();
    };

    const closeDrawer = ({ restoreFocus = true } = {}) => {
      if (drawer.hidden) return;
      drawer.classList.remove('open');
      backdrop.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
      document.body.classList.remove('nav-open');
      const finish = () => {
        if (!drawer.classList.contains('open')) drawer.hidden = true;
      };
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) finish();
      else setTimeout(finish, 240);
      if (restoreFocus && lastFocus && typeof lastFocus.focus === 'function') {
        lastFocus.focus();
      }
    };

    toggle.addEventListener('click', () => {
      toggle.getAttribute('aria-expanded') === 'true' ? closeDrawer() : openDrawer();
    });
    if (closeBtn) closeBtn.addEventListener('click', () => closeDrawer());
    backdrop.addEventListener('click', () => closeDrawer());
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => closeDrawer({ restoreFocus: false }));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !drawer.hidden) closeDrawer();
    });
  }

  /* ---------- 2. Gutter scroll meter ---------- */
  const water = document.querySelector('.gmeter-water');
  if (water && !water.dataset.bound) {
    water.dataset.bound = '1';
    let queued = false;
    const update = () => {
      queued = false;
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      water.style.width = (p * 100).toFixed(2) + '%';
      water.classList.toggle('full', p > 0.995);
    };
    addEventListener('scroll', () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    addEventListener('resize', update);
    update();
  }

  /* ---------- 3. 20-Year Workmanship Warranty modal ---------- */
  const wDialog = document.getElementById('warranty-modal');
  if (wDialog) {
    let lastTrigger = null;
    const closeW = () => {
      if (wDialog.open) wDialog.close();
      if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
    };
    document.querySelectorAll('[data-warranty-open]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        lastTrigger = btn;
        if (typeof wDialog.showModal === 'function') wDialog.showModal();
        else wDialog.setAttribute('open', '');
      });
    });
    wDialog.querySelectorAll('[data-warranty-close]').forEach((btn) => {
      btn.addEventListener('click', closeW);
    });
    wDialog.addEventListener('click', (e) => {
      if (e.target === wDialog) closeW();
    });
  }

  /* ---------- 4. Free estimate contact form ---------- */
  const form = document.getElementById('estimate-form');
  if (form) {
    const statusEl = document.getElementById('form-status');
    const submitBtn = form.querySelector('button[type="submit"]');
    const defaultLabel = submitBtn ? submitBtn.textContent : 'Request Free Estimate';

    const clearErrors = () => {
      form.querySelectorAll('[aria-invalid="true"]').forEach((el) => el.removeAttribute('aria-invalid'));
      form.querySelectorAll('.field-err').forEach((el) => { el.textContent = ''; });
    };

    const setFieldError = (name, msg) => {
      const input = form.querySelector(`[name="${name}"]`);
      const err = form.querySelector(`[data-error-for="${name}"]`);
      if (input) input.setAttribute('aria-invalid', 'true');
      if (err) err.textContent = msg;
    };

    const setStatus = (type, text) => {
      if (!statusEl) return;
      statusEl.className = 'form-status ' + type;
      statusEl.textContent = text;
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearErrors();
      if (statusEl) { statusEl.className = 'form-status'; statusEl.textContent = ''; }

      const fd = new FormData(form);
      const name = String(fd.get('name') || '').trim();
      const phone = String(fd.get('phone') || '').trim();
      const location = String(fd.get('location') || '').trim();
      const email = String(fd.get('email') || '').trim();
      const preferred = String(fd.get('preferred') || '');

      let invalid = false;
      if (!name) { setFieldError('name', 'Enter your name.'); invalid = true; }
      if (phone.replace(/\D/g, '').length < 10) { setFieldError('phone', 'Enter a 10-digit phone number.'); invalid = true; }
      if (!location) { setFieldError('location', 'Enter your street address or city.'); invalid = true; }
      if (preferred === 'Email' && !email) { setFieldError('email', 'Enter your email so Javier can reply.'); invalid = true; }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setFieldError('email', 'Enter a valid email or leave it blank.'); invalid = true; }
      if (invalid) {
        setStatus('err', 'Please fix the highlighted fields.');
        const first = form.querySelector('[aria-invalid="true"]');
        if (first && typeof first.focus === 'function') first.focus();
        return;
      }

      if (!fd.get('cf-turnstile-response')) {
        setStatus('err', 'Please complete the security verification or call (559) 840-9589.');
        return;
      }
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending...'; }
      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: fd,
        });
        const data = await res.json().catch(() => ({ ok: false, error: 'Could not reach the server. Please call (559) 840-9589.' }));
        if (res.ok && data.ok) {
          form.reset();
          setStatus('ok', 'Request sent! Javier will reach out soon to schedule your free estimate.');
        } else {
          if (data.errors && typeof data.errors === 'object') {
            Object.entries(data.errors).forEach(([k, v]) => setFieldError(k, String(v)));
          }
          setStatus('err', data.error || 'Something went wrong. Please call (559) 840-9589.');
        }
      } catch {
        setStatus('err', 'Could not send right now. Please call or text (559) 840-9589.');
      } finally {
        try { window.turnstile?.reset(); } catch { /* Widget may not be available. */ }
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = defaultLabel; }
      }
    });
  }

  /* ---------- 5. Instagram feed "Load more" ---------- */
  const igBtn = document.getElementById('ig-load-more');
  if (igBtn) {
    igBtn.addEventListener('click', () => {
      const hiddenTiles = document.querySelectorAll('.ig-tile.ig-extra[hidden]');
      hiddenTiles.forEach((tile) => { tile.hidden = false; });
      igBtn.setAttribute('aria-expanded', 'true');
      igBtn.hidden = true;
    });
  }

  /* ---------- 6. Animated logo favicon (copper sheen + raindrop) ---------- */
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const size = 64;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const logoImg = new Image();
      logoImg.decoding = 'async';
      logoImg.onload = () => {
        let iconLink = document.querySelector('link[rel="icon"][type="image/png"]');
        if (!iconLink) {
          iconLink = document.createElement('link');
          iconLink.rel = 'icon';
          iconLink.type = 'image/png';
          document.head.appendChild(iconLink);
        }

        const totalFrames = 24;
        const frames = new Array(totalFrames);

        // Pre-render all 24 frames once for minimal CPU during tab animation
        for (let f = 0; f < totalFrames; f++) {
          const t = f / totalFrames;
          ctx.clearRect(0, 0, size, size);

          // Rounded dark background tile
          ctx.save();
          ctx.beginPath();
          const r = 12;
          ctx.moveTo(r, 0);
          ctx.lineTo(size - r, 0);
          ctx.quadraticCurveTo(size, 0, size, r);
          ctx.lineTo(size, size - r);
          ctx.quadraticCurveTo(size, size, size - r, size);
          ctx.lineTo(r, size);
          ctx.quadraticCurveTo(0, size, 0, size - r);
          ctx.lineTo(0, r);
          ctx.quadraticCurveTo(0, 0, r, 0);
          ctx.closePath();
          ctx.fillStyle = '#111111';
          ctx.fill();
          ctx.clip();

          // Draw tightly-framed logo
          ctx.drawImage(logoImg, 0, 0, size, size);

          // Diagonal copper sheen sweep across logo (first half of cycle)
          if (t < 0.55) {
            const p = t / 0.55;
            const sx = -24 + p * (size + 48);
            const grad = ctx.createLinearGradient(sx - 14, 0, sx + 14, size);
            grad.addColorStop(0, 'rgba(224,138,69,0)');
            grad.addColorStop(0.5, 'rgba(224,138,69,0.52)');
            grad.addColorStop(1, 'rgba(224,138,69,0)');
            ctx.globalCompositeOperation = 'source-atop';
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, size, size);
            ctx.globalCompositeOperation = 'source-over';
          }

          // Subtle copper gutter rail + animated raindrop along the bottom edge
          ctx.fillStyle = '#C46A2B';
          ctx.fillRect(0, size - 5, size, 5);

          if (t >= 0.45) {
            const dp = (t - 0.45) / 0.55;
            const dropX = size * 0.5;
            const dropY = size - 15 + dp * 14;
            const dropR = 3.2 + Math.sin(dp * Math.PI) * 1.4;
            ctx.fillStyle = '#E08A45';
            ctx.beginPath();
            ctx.moveTo(dropX, dropY - dropR * 1.6);
            ctx.quadraticCurveTo(dropX + dropR, dropY, dropX, dropY + dropR);
            ctx.quadraticCurveTo(dropX - dropR, dropY, dropX, dropY - dropR * 1.6);
            ctx.fill();
          }

          ctx.restore();
          frames[f] = canvas.toDataURL('image/png');
        }

        let frame = 0;
        const tick = () => {
          iconLink.href = frames[frame];
          frame = (frame + 1) % totalFrames;
        };
        tick();
        setInterval(tick, 140);
      };
      logoImg.src = '/favicon-64x64.png';
    }
  }
})();
