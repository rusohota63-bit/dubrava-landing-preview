(() => {
  if (!("IntersectionObserver" in window)) return;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  for (const media of document.querySelectorAll("[data-action-video]")) {
    const poster = media.querySelector("img");
    const video = media.querySelector("video");
    const button = media.querySelector("button");
    const label = button.dataset.videoLabel;
    let visible = false;
    let posterReady = false;
    let userPaused = false;

    const canPlay = () => visible && posterReady && !userPaused && !reducedMotion.matches &&
      !navigator.connection?.saveData && !video.error;

    function showPoster() {
      video.classList.remove("is-playing");
      button.hidden = true;
    }

    function sync() {
      if (!canPlay()) {
        video.pause();
        if (reducedMotion.matches || video.error) showPoster();
        else if (userPaused) button.hidden = false;
        return;
      }

      if (!video.hasAttribute("src")) video.src = video.dataset.src;
      video.play().catch(() => {
        if (canPlay()) showPoster();
      });
    }

    function showVideo() {
      if (!canPlay() || video.paused) return;
      video.classList.add("is-playing");
      button.hidden = false;
    }

    video.addEventListener("playing", () => {
      if ("requestVideoFrameCallback" in video) video.requestVideoFrameCallback(showVideo);
      else requestAnimationFrame(showVideo);
    });
    video.addEventListener("error", showPoster);
    reducedMotion.addEventListener("change", sync);

    button.addEventListener("click", () => {
      userPaused = !userPaused;
      button.toggleAttribute("data-paused", userPaused);
      button.setAttribute("aria-label", (userPaused ? "Продолжить видео " : "Приостановить видео ") + label);
      sync();
    });

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.15;
      if (visible && !posterReady) {
        poster.decode().catch(() => {}).finally(() => {
          requestAnimationFrame(() => requestAnimationFrame(() => {
            posterReady = true;
            sync();
          }));
        });
      } else {
        sync();
      }
    }, { threshold: 0.15 });
    observer.observe(media);
  }
})();
