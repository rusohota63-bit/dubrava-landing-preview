(() => {
  const media = document.querySelector(".hero-media");
  if (!media) return;

  const photo = media.querySelector(".hero-photo");
  const video = media.querySelector("video");
  const snow = media.querySelector(".hero-snow");
  const button = media.querySelector(".hero-motion");
  let paused = false;
  let fallbackTimer;

  function showSnow() {
    if (paused || video.classList.contains("is-ready")) return;
    if (!snow.hasAttribute("src")) snow.src = snow.dataset.src;
    if (snow.complete && snow.naturalWidth) {
      snow.hidden = false;
      button.hidden = false;
    }
  }

  function useSnow() {
    video.classList.remove("is-ready");
    showSnow();
  }

  function showVideo() {
    if (paused) return;
    clearTimeout(fallbackTimer);
    video.classList.add("is-ready");
    snow.hidden = true;
    button.hidden = false;
  }

  function playVideo() {
    video.play().catch(useSnow);
  }

  snow.addEventListener("load", showSnow);
  video.addEventListener("error", useSnow);
  video.addEventListener("playing", () => {
    if ("requestVideoFrameCallback" in video) {
      video.requestVideoFrameCallback(showVideo);
    } else {
      requestAnimationFrame(showVideo);
    }
  });

  button.addEventListener("click", () => {
    paused = !paused;
    button.toggleAttribute("data-paused", paused);
    const label = paused ? "Продолжить анимацию" : "Приостановить анимацию";
    button.setAttribute("aria-label", label);
    button.title = label;
    if (paused) {
      video.pause();
      snow.hidden = true;
    } else if (video.getAttribute("src") && !video.error) {
      playVideo();
      showSnow();
    } else {
      showSnow();
    }
  });

  function start() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData) {
      showSnow();
      return;
    }
    video.src = matchMedia("(max-width: 600px)").matches ? video.dataset.phone : video.dataset.desktop;
    fallbackTimer = setTimeout(showSnow, 1600);
    playVideo();
  }

  // Показываем фотографию до первого запроса видео.
  photo.decode().catch(() => {}).then(() => {
    requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(start, 350)));
  });
})();
