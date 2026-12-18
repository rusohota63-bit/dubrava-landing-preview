(() => {
  'use strict';
  // 00:00 21 декабря по Самаре: показ обычных тарифов.
  const expires = Date.parse('2026-12-21T00:00:00+04:00');
  function update() {
    const ended = Date.now() >= expires;
    document.querySelectorAll('[data-banquet-active]').forEach(node => { node.hidden = ended; });
    document.querySelectorAll('[data-banquet-regular]').forEach(node => { node.hidden = !ended; });
    if (ended) document.querySelectorAll('[data-banquet-promoted]').forEach(node => node.removeAttribute('data-banquet-promoted'));
  }
  update();
  if (Date.now() < expires) setTimeout(update, expires - Date.now() + 50);
  window.addEventListener('pageshow', update);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) update(); });
})();
