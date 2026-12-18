(() => {
  const base = document.currentScript.src;
  const chapters = [[15.7,"Территория"],[24.2,"54 номера"],[37.3,"Ресторан и баня"],[52.1,"До 300 гостей"],[67.6,"2 аквазоны"],[79.2,"Экоуголок"]];
  const dialog = document.getElementById('presentation-dialog') || document.createElement('dialog');
  if (!dialog.showModal) return;
  dialog.id = 'presentation-dialog';
  dialog.setAttribute('aria-labelledby', 'presentation-title');
  dialog.innerHTML = `
    <div class="pv-head">
      <span id="presentation-title">Парк-отель «Дубрава»</span>
      <button aria-pressed="false">Субтитры</button>
      <button aria-label="Закрыть" autofocus>×</button>
    </div>
    <video controls playsinline preload="none">
      <track kind="subtitles" srclang="ru" label="Русские">
    </video>
    <div class="pv-list">${chapters.map(([t,name]) =>
      `<button>${name}<small>${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}</small></button>`).join('')}</div>`;
  document.body.append(dialog);
  const video = dialog.querySelector('video');
  video.querySelector('track').src = new URL('ru.vtt',base);
  const track = video.textTracks[0];
  const [cc, close, ...buttons] = dialog.querySelectorAll('button');
  const sync = () => buttons.forEach((button,i) => {
    const t = video.currentTime;
    button.setAttribute('aria-current', String(t >= chapters[i][0] && t < (chapters[i+1]?.[0] ?? Infinity)));
  });
  buttons.forEach((button,i) => button.onclick = () => {
    video.onloadedmetadata = null;
    video.currentTime = chapters[i][0];
    video.play().catch(() => {});
  });
  video.ontimeupdate = sync;
  cc.onclick = () => track.mode = track.mode === 'showing' ? 'disabled' : 'showing';
  video.textTracks.onchange = () => cc.setAttribute('aria-pressed',String(track.mode === 'showing'));
  let trigger, overflow;
  document.querySelectorAll('a[data-film-player]').forEach(link => {
    link.addEventListener('click',event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      trigger = link;
      overflow = document.documentElement.style.overflow;
      document.documentElement.style.overflow = 'hidden';
      dialog.showModal();
      sync();
      motion();
      const start = Number(link.hash.slice(3)) || 0;
      const mobile = matchMedia('(max-width:900px)').matches || navigator.connection?.saveData;
      video.onloadedmetadata = () => {
        if (Math.abs(video.currentTime-start) > .25) video.currentTime = start;
      };
      video.src = mobile ? new URL('film-mobile.mp4'+link.hash,base) : link.href;
      track.mode = 'disabled';
      video.play().catch(() => {});

    });
  });
  function stop() {
    if (!trigger) return;
    video.pause();
    track.mode = 'disabled';
    cc.setAttribute('aria-pressed','false');
    video.onloadedmetadata = null;
    video.removeAttribute('src');
    video.load();
    document.documentElement.style.overflow = overflow;
    trigger.focus({preventScroll:true});
    trigger = null;
    motion();
  }
  close.onclick = () => dialog.close();
  dialog.onclose = stop;
  dialog.onclick = e => {
    const r = dialog.getBoundingClientRect();
    if (e.target === dialog && (e.clientX < r.left || e.clientX > r.right ||
        e.clientY < r.top || e.clientY > r.bottom)) dialog.close();
  };
  window.addEventListener('pagehide', () => { dialog.close(); stop(); teaser?.pause(); });

  const teaser = document.querySelector('.cinema-teaser');
  const toggle = document.querySelector('.cinema-motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const net = navigator.connection;
  let visible = false, paused = false;
  function motion() {
    if (!teaser) return;
    const blocked = reduced.matches || net?.saveData || ['2g','slow-2g'].includes(net?.effectiveType);
    toggle.hidden = !!blocked;
    teaser.hidden = !!blocked;
    if (blocked || paused || !visible || dialog.open || document.hidden) teaser.pause();
    else teaser.play().catch(() => {});
  }
  if (!teaser || !window.IntersectionObserver) return;
  teaser.onplaying = () => teaser.classList.add('playing');
  for (const event of ['play','pause']) teaser.addEventListener(event, () => {
    toggle.textContent = teaser.paused ? '▶' : 'Ⅱ';
    toggle.setAttribute('aria-label',teaser.paused ? 'Запустить обложку' : 'Приостановить обложку');
  });
  toggle.onclick = () => { paused = !teaser.paused; motion(); };
  reduced.addEventListener('change',motion);
  net?.addEventListener('change',motion);
  document.addEventListener('visibilitychange',motion);
  window.addEventListener('pageshow',motion);
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .25;
    motion();
  },{threshold:[0,.25]}).observe(teaser.parentElement);
})();
