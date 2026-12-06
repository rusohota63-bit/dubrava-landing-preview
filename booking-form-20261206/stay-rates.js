(() => {
  "use strict";

  const labels = document.querySelectorAll("[data-stay-rate]");
  if (!labels.length) return;

  const source = new URL("stay-rates.json", document.currentScript.src);
  const samaraDate = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Samara",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  const money = new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 0,
  });

  function isIsoDay(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(value + "T00:00:00Z");
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }

  function publishedRate(seasons) {
    if (!Array.isArray(seasons)) return;
    const active = seasons.filter((season) => season
      && Number.isSafeInteger(season.amount)
      && season.amount > 0
      && isIsoDay(season.from)
      && isIsoDay(season.through)
      && season.from <= samaraDate
      && samaraDate <= season.through);
    if (active.length === 1) return active[0];
  }

  async function showRates() {
    const response = await fetch(source, { cache: "no-cache" });
    if (!response.ok) return;
    const rates = await response.json();
    for (const label of labels) {
      const season = publishedRate(rates?.[label.dataset.stayRate]);
      if (!season) continue;
      const condition = typeof season.condition === "string" ? season.condition.trim() : "";
      label.textContent = `От ${money.format(season.amount)} за ночь${condition ? " " + condition : ""}`;
      label.hidden = false;
    }
  }

  showRates().catch(() => {});
})();
