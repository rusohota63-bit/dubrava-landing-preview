(() => {
  const root = document.querySelector('[data-dubrava]');
  if (!root) return;
  const nav = root.querySelector('nav');
  const toggle = root.querySelector('.dh-toggle');
  const triggers = [...nav.querySelectorAll('button')];
  const wide = matchMedia('(min-width: 1180px)');
  const open = b => b.getAttribute('aria-expanded') === 'true';
  const set = (b, v) => b.setAttribute('aria-expanded', String(v));
  const close = () => {
    triggers.forEach(t => set(t, false));
    set(toggle, false);
  };
  const update = () => {
    close();
    nav.scrollTop = 0;
  };
  toggle.addEventListener('click', () => {
    const show = !open(toggle);
    update();
    set(toggle, show);
  });
  triggers.forEach(t => t.addEventListener('click', () => {
    const show = !open(t);
    triggers.forEach(other => set(other, show && t === other));
    if (show && !wide.matches) {
      const top = t.getBoundingClientRect().top - nav.getBoundingClientRect().top;
      const end = t.parentElement.getBoundingClientRect().bottom - nav.getBoundingClientRect().bottom;
      nav.scrollTop += top < 0 ? top : Math.min(top, Math.max(0, end));
    }
  }));
  document.addEventListener('click', e => {
    if (!root.contains(e.target) || e.target.closest('a')) close();
  });
  document.addEventListener('focusin', e => {
    if (!root.contains(e.target)) close();
    if (wide.matches) triggers.forEach(t => {
      if (!t.parentElement.contains(e.target)) set(t, false);
    });
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const active = triggers.find(open);
    if (active) {
      set(active, false);
      active.focus();
    } else if (open(toggle)) {
      close();
      toggle.focus();
    }
  });
  wide.addEventListener('change', () => {
    const focused = document.activeElement;
    if (wide.matches && focused === toggle) nav.querySelector('a').focus();
    if (!wide.matches && nav.contains(focused)) toggle.focus();
    update();
  });
  window.addEventListener('pageshow', event => { if (event.persisted) update(); });
})();
