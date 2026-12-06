(() => {
  'use strict';

  const section = document.querySelector('#foto');
  const links = Array.from(section.querySelectorAll('.ny-gallery-grid a'));
  const dialog = section.querySelector('#ny-photo-view');
  if (typeof dialog.showModal !== 'function') return;

  const photo = new Image(1600, 900);
  photo.draggable = false;
  const frame = dialog.querySelector('.ny-photo-frame');
  const status = dialog.querySelector('.ny-photo-status');
  const counter = dialog.querySelector('.ny-photo-count');
  let current = 0;
  let trigger;
  let touchStart;

  function show(index) {
    current = (index + links.length) % links.length;
    const link = links[current];
    status.hidden = true;
    counter.textContent = `${current + 1} / ${links.length}`;
    photo.alt = link.querySelector('img').alt;
    photo.src = link.href;
  }

  photo.addEventListener('error', () => {
    photo.removeAttribute('src');
    status.hidden = false;
  });

  links.forEach((link, index) => {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      trigger = link;
      frame.prepend(photo);
      dialog.showModal();
      document.documentElement.classList.add('dialog-open');
      show(index);
    });
  });

  dialog.querySelector('.ny-photo-close').addEventListener('click', () => dialog.close());
  dialog.querySelectorAll('[data-photo-step]').forEach(button => {
    button.addEventListener('click', () => show(current + Number(button.dataset.photoStep)));
  });
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(current + (event.key === 'ArrowLeft' ? -1 : 1));
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    document.documentElement.classList.remove('dialog-open');
    photo.removeAttribute('src');
    photo.remove();
    touchStart = undefined;
    trigger.focus({preventScroll: true});
  });

  frame.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch' || !event.isPrimary) return;
    touchStart = {x: event.clientX, y: event.clientY};
    frame.setPointerCapture(event.pointerId);
  });
  frame.addEventListener('pointerup', event => {
    if (event.pointerType !== 'touch' || !event.isPrimary || !touchStart) return;
    const dx = event.clientX - touchStart.x;
    const dy = event.clientY - touchStart.y;
    touchStart = undefined;
    if (dy > 55 && dy > Math.abs(dx)) dialog.close();
    else if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) show(current + (dx < 0 ? 1 : -1));
  });
  frame.addEventListener('pointercancel', () => { touchStart = undefined; });
})();
