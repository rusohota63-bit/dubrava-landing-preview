(() => {
  'use strict';

  // Самара живёт в UTC+4 круглый год.
  const today = new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const eventList = document.querySelector('[data-action-list="events"]');
  if (eventList) {
    const closest = document.querySelector('[data-action-list="closest"]');
    const offers = document.querySelector('[data-action-list="offers"]');

    function isActive(card) {
      const { start, end } = card.dataset;
      card.hidden = Boolean((start && today < start) || (end && today > end));
      return !card.hidden;
    }

    const announcements = eventList.querySelector('[data-announcements]');
    const closestEmpty = closest.querySelector('[data-empty]');
    const events = [...closest.querySelectorAll('[data-event-rank]'), ...eventList.querySelectorAll('[data-event-rank]')]
      .sort((a, b) => Number(a.dataset.eventRank) - Number(b.dataset.eventRank));
    const activeEvents = events.filter(isActive);
    const featured = activeEvents[0];
    // Переносим одну карточку между группами, не создавая её копию.
    for (const card of events) {
      (card === featured ? closestEmpty : announcements).before(card);
    }
    const activeAnnouncements = [...announcements.querySelectorAll('[data-slug]')].filter(isActive);
    announcements.hidden = !activeAnnouncements.length;
    closestEmpty.hidden = Boolean(featured);
    eventList.querySelector('[data-empty]').hidden = activeEvents.length > 1 || activeAnnouncements.length > 0;
    offers.querySelector('[data-empty]').hidden = [...offers.querySelectorAll('[data-slug]')].filter(isActive).length > 0;
  }

  const offerPage = document.querySelector('main[data-offer-end]');
  if (offerPage?.dataset.offerEnd && today > offerPage.dataset.offerEnd) {
    document.querySelectorAll('[data-offer-active]').forEach(element => {
      element.hidden = true;
    });
    document.querySelectorAll('[data-offer-ended]').forEach(element => {
      element.hidden = false;
    });
  }

  const eventPage = document.querySelector('main[data-event-end]');
  if (eventPage?.dataset.eventEnd && today > eventPage.dataset.eventEnd) {
    document.querySelectorAll('a[href="#request"], [data-request-offer="quiz"]').forEach(link => {
      link.hidden = true;
    });
    const booking = eventPage.querySelector('#request');
    if (booking) {
      const wrap = document.createElement('div');
      wrap.className = 'wrap';
      const title = document.createElement('h2');
      title.id = 'event-ended-title';
      title.textContent = 'Событие прошло';
      const link = document.createElement('a');
      link.className = 'action-primary кнопка--главная';
      link.href = '/action/#afisha';
      link.textContent = 'Смотреть ближайшие события';
      wrap.append(title, link);
      booking.setAttribute('aria-labelledby', title.id);
      booking.replaceChildren(wrap);
      return;
    }
  }

  // request.js отвечает за проверку телефона, UUID, отправку и повтор заявки.
  // Даты для этой страницы сервер получает в том же поле, что и пожелания.
  const form = document.getElementById('request-form');
  if (!form) return;
  const sharedStatus = document.getElementById('request-status');
  const status = document.getElementById('action-request-status');
  const initialFailure = status.textContent;
  status.textContent = '';
  let submittedOffer;
  form.addEventListener('formdata', event => {
    submittedOffer = event.formData.get('offer');
  });
  if (form.elements.check_in) {
    const { check_in: arrival, check_out: departure } = form.elements;
    function checkDates() {
      const reversed = arrival.value && departure.value && departure.value <= arrival.value;
      departure.setCustomValidity(reversed ? 'Выберите дату выезда позже даты заезда.' : '');
    }
    arrival.addEventListener('input', checkDates);
    departure.addEventListener('input', checkDates);
    form.addEventListener('formdata', event => {
      const data = event.formData;
      const dates = 'Заезд: ' + data.get('check_in') + '\nВыезд: ' + data.get('check_out');
      const comment = data.get('comment');
      data.set('comment', comment ? dates + '\n' + comment : dates);
      data.delete('check_in');
      data.delete('check_out');
    });
  }

  new MutationObserver(() => {
    const message = sharedStatus.textContent;
    if (message.startsWith('Заявка отправлена.')) {
      status.textContent = 'Заявка отправлена. Мы свяжемся с вами по указанному телефону';
      // Общий скрипт уже учитывает цель для новогодней темы.
      if (['birthday', 'quiz'].includes(submittedOffer) &&
          window.disableYaCounter99314887 === false && typeof window.ym === 'function') {
        try {
          window.ym(99314887, 'reachGoal', 'lead_form');
        } catch {
          // Сбой счётчика не влияет на уже отправленную заявку.
        }
      }
    } else if (message.startsWith('Не удалось отправить заявку.')) {
      status.replaceChildren('Заявка не отправилась. Позвоните нам: ');
      const phone = document.createElement('a');
      phone.href = 'tel:+78469799595';
      phone.textContent = '8 (846) 979-95-95';
      status.append(phone);
    } else {
      status.textContent = message;
    }
  }).observe(sharedStatus, { childList: true, characterData: true, subtree: true });

  // До загрузки общего обработчика оставить возможность позвонить.
  window.addEventListener('DOMContentLoaded', () => {
    const submit = form.querySelector('[type="submit"]');
    if (!submit.disabled) return;
    status.textContent = initialFailure;
  });
  window.actionRequestReady = () => {
    form.querySelector('[type="submit"]').disabled = false;
  };
})();
