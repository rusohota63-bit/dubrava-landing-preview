(() => {
  const root = document.documentElement;
  const header = document.querySelector(".site-header");
  const button = header?.querySelector(".site-header-toggle");
  const navigation = header?.querySelector("#site-navigation");
  if (!button || !navigation) {
    root.classList.remove("menu-js");
    return;
  }

  const wide = window.matchMedia("(min-width: 1180px)");
  const isOpen = () => button.getAttribute("aria-expanded") === "true";
  const close = () => button.setAttribute("aria-expanded", "false");

  button.addEventListener("click", (event) => {
    const opening = !isOpen();
    button.setAttribute("aria-expanded", String(opening));
    if (opening && event.detail === 0) navigation.querySelector("a")?.focus();
  });

  navigation.addEventListener("click", (event) => {
    if (!wide.matches && event.target.closest("a")) close();
  });

  for (const type of ["click", "focusin"]) {
    document.addEventListener(type, (event) => {
      if (!button.contains(event.target) && !navigation.contains(event.target)) close();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !wide.matches && isOpen()) {
      button.focus();
      close();
    }
  });

  wide.addEventListener("change", () => {
    if (!wide.matches && navigation.contains(document.activeElement)) button.focus();
    close();
  });
  button.hidden = false;
  root.classList.add("menu-js", "menu-ready");
})();
