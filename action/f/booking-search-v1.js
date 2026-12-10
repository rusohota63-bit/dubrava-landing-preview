(() => {
  const dayMs = 86400000;
  const samaraDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Samara' });
  const addNights = (date, nights) => new Date(Date.parse(date) + nights * dayMs).toISOString().slice(0, 10);
  const isDate = date => /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    Number.isFinite(Date.parse(date)) && addNights(date, 0) === date;

  document.querySelectorAll('form.booking-search').forEach(form => {
    const requestedMin = Number(form.dataset.minNights);
    const minNights = Number.isSafeInteger(requestedMin) && requestedMin > 0 ? requestedMin : 1;
    const requestedAdvance = Number(form.dataset.minAdvance);
    const minAdvance = Number.isSafeInteger(requestedAdvance) && requestedAdvance > 0 ? requestedAdvance : 0;
    const arrivalWeekday = /^[0-6]$/.test(form.dataset.arrivalWeekday) ? Number(form.dataset.arrivalWeekday) : null;
    const skipPeriods = (form.dataset.skip || '').split(',')
      .map(period => period.trim().split(':'))
      .filter(([start, end, ...rest]) => !rest.length && isDate(start) && isDate(end) && start <= end);
    const nextArrivalWeekday = date => {
      if (arrivalWeekday === null) return date;
      const weekday = new Date(date).getUTCDay();
      return addNights(date, (arrivalWeekday - weekday + 7) % 7);
    };
    const defaultArrival = earliestArrival => {
      let date = nextArrivalWeekday(earliestArrival);
      let period;
      while ((period = skipPeriods.find(([start, end]) => start <= date && date <= end))) {
        date = nextArrivalWeekday(addNights(period[1], 1));
      }
      return date;
    };
    const arrival = form.querySelector('[data-arrival]');
    const departure = form.querySelector('[data-departure]');
    const guests = form.querySelector('[data-guests]');
    const updateDates = () => {
      const today = samaraDate.format(new Date());
      const earliestArrival = minAdvance ? addNights(today, minAdvance) : today;
      arrival.min = earliestArrival;
      if (!arrival.value) arrival.value = defaultArrival(earliestArrival);
      if (arrival.value < earliestArrival) arrival.value = earliestArrival;
      departure.min = addNights(arrival.value, minNights);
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
