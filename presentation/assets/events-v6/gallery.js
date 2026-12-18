(() => {
  const dialog = document.querySelector('dialog');
  if (!dialog.showModal) return;
  const el = id => document.getElementById(id);
  let slides = [], active = 0, start = null;
  function show(i) {
    active = (i + slides.length) % slides.length;
    const node = slides[active], img = node.querySelector('img');
    el('big').src = node.href;
    el('big').alt = img.alt;
    el('caption').textContent = img.alt;
    el('counter').textContent = (active+1) + ' из ' + slides.length;
  }
  for (const link of document.querySelectorAll('.pictures a')) {
    link.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      slides = [...link.parentElement.querySelectorAll('a')];
      show(slides.indexOf(link));
      dialog.showModal();
    });
  }
  el('prev').onclick=()=>show(active-1);
  el('next').onclick=()=>show(active+1);
  el('close').onclick=()=>dialog.close();
  dialog.addEventListener('keydown', e => {
    if(e.key==='ArrowLeft') show(active-1);
    if(e.key==='ArrowRight') show(active+1);
  });
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return; const r = dialog.getBoundingClientRect();
    if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dialog.close();
  });
  dialog.addEventListener('touchstart', e => {start=e.touches.length===1 ? e.touches[0] : null;},{passive:true});
  dialog.addEventListener('touchend', e => {
    if (!start) return;
    const end=e.changedTouches[0], dx=end.clientX-start.clientX;
    if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(end.clientY-start.clientY)) show(active+(dx<0?1:-1));
    start=null;
  },{passive:true});
})();
