(() => {
  const link = document.querySelector('#territory .film-link');
  const dialog = document.querySelector('#film-dialog');
  if (!link || !dialog || typeof dialog.showModal !== 'function') return;
  const video = dialog.querySelector('video');
  const error = dialog.querySelector('.film-error');
  const close = dialog.querySelector('button');
  let overflow;
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (dialog.open) return;
    overflow = document.documentElement.style.overflow;
    dialog.showModal();
    document.documentElement.style.overflow = 'hidden';
    error.hidden = true;
    video.hidden = false;
    video.src = (matchMedia('(max-width: 900px)').matches || navigator.connection?.saveData)
      ? link.dataset.mobile : link.href;
    video.muted = false;
    video.play().catch(() => {
      // Native controls remain available if the browser requires another gesture.
    });
  });
  video.addEventListener('error', () => {
    if (!dialog.open || !video.hasAttribute('src')) return;
    video.hidden = true;
    error.hidden = false;
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
    document.documentElement.style.overflow = overflow;
    link.focus({preventScroll:true});
  });
  window.addEventListener('pagehide', () => {
    video.pause();
    if (dialog.open) dialog.close();
  });
})();
