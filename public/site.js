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
})();
