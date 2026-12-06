(() => {
  const dayMs = 86400000;
  const samaraDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Samara' });
  const nextDay = date => new Date(Date.parse(date) + dayMs).toISOString().slice(0, 10);

  document.querySelectorAll('form.booking-search').forEach(form => {
    const arrival = form.querySelector('[data-arrival]');
    const departure = form.querySelector('[data-departure]');
    const guests = form.querySelector('[data-guests]');
    const updateDates = () => {
      const today = samaraDate.format(new Date());
      arrival.min = today;
      if (!arrival.value || arrival.value < today) arrival.value = today;
      departure.min = nextDay(arrival.value);
      if (!departure.value || departure.value < departure.min) departure.value = departure.min;
    };

    updateDates();
    [arrival, departure, guests].forEach(field => { field.closest('div').hidden = false; });
    form.classList.add('booking-search--ready');
    for (const field of [arrival, departure]) {
      field.addEventListener('change', updateDates);
    }
    window.addEventListener('pageshow', updateDates);
    form.addEventListener('submit', () => {
      updateDates();
      const query = {
        date: arrival.value,
        nights: (departure.valueAsNumber - arrival.valueAsNumber) / dayMs,
        adults: guests.value,
      };
      for (const [name, value] of Object.entries(query)) {
        const input = form.elements.namedItem(name);
        input.value = value;
        input.disabled = false;
      }
    });
  });
})();
