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

      let invalid = false;
      if (!name) { setFieldError('name', 'Enter your name.'); invalid = true; }
      if (phone.replace(/\D/g, '').length < 10) { setFieldError('phone', 'Enter a 10-digit phone number.'); invalid = true; }
      if (!location) { setFieldError('location', 'Enter your street address or city.'); invalid = true; }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setFieldError('email', 'Enter a valid email or leave it blank.'); invalid = true; }
      if (invalid) {
        setStatus('err', 'Please fix the highlighted fields.');
        const first = form.querySelector('[aria-invalid="true"]');
        if (first && typeof first.focus === 'function') first.focus();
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
})();
