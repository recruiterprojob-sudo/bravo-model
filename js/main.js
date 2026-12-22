(() => {
  'use strict';

  // Контакты для всех кнопок на странице
  const CONTACTS = {
    telegram: 'bravo_lomova', // ник без @
    whatsapp: '+17865690892', // номер с кодом страны
  };
  // Этот текст уже будет набран в чате, человеку останется нажать «Отправить»
  const MESSAGE = 'Здравствуйте! Хочу узнать условия работы';

  // Номер пикселя Meta. На компьютере при разработке пиксель выключен, чтобы не портить статистику
  const PIXEL_ID = '3655895361259257';
  const pixelOn = !['localhost', '127.0.0.1'].includes(location.hostname);
  if (pixelOn && !window.fbq) {
    const fbq = window.fbq = function () {
      if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments);
      else fbq.queue.push(arguments);
    };
    window._fbq = fbq;
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = '2.0';
    fbq.queue = [];
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.append(script);
  }
  const track = (...args) => { if (pixelOn) window.fbq(...args); };
  track('init', PIXEL_ID);
  track('track', 'PageView'); // открытие страницы

  const telegram = CONTACTS.telegram.trim().replace(/^@/, '');
  const phone = CONTACTS.whatsapp.replace(/\D/g, '');
  const text = encodeURIComponent(MESSAGE);
  const urls = {
    telegram: telegram && `https://t.me/${telegram}?text=${text}`,
    whatsapp: phone && `https://wa.me/${phone}?text=${text}`,
  };
  document.querySelectorAll('[data-contact]').forEach((button) => {
    const url = urls[button.dataset.contact];
    if (!url) return;
    button.href = url;
    button.target = '_blank';
    button.rel = 'noopener';
    // Contact — общее событие для настройки рекламы, второе показывает, какой мессенджер выбрали
    button.addEventListener('click', () => {
      const name = button.dataset.contact === 'telegram' ? 'Telegram' : 'WhatsApp';
      track('track', 'Contact', { content_name: name });
      track('trackCustom', `${name}Click`);
    });
  });

  // Параллакс: при прокрутке фото отстаёт от страницы. Тень остаётся на месте.
  // 0 — без эффекта, 1 — фото стоит неподвижно
  const PARALLAX = 0.4;
  const hero = document.querySelector('.hero');
  const photo = document.querySelector('.photo img');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  let queued = false;
  const movePhoto = () => {
    queued = false;
    const scrolled = Math.min(Math.max(window.scrollY, 0), hero.offsetHeight);
    photo.style.transform = calm.matches ? '' : `translate3d(0, ${scrolled * PARALLAX}px, 0)`;
  };
  const queueMove = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(movePhoto);
  };
  window.addEventListener('scroll', queueMove, { passive: true });
  window.addEventListener('resize', queueMove);
  calm.addEventListener('change', queueMove);
  movePhoto();

  // «Условия»: мягкая прокрутка ко второму экрану. Без #terms в адресе,
  // иначе после обновления страница открывалась бы со второго экрана
  const SCROLL_TIME = 1400; // длительность в миллисекундах, больше — медленнее
  let run = 0;
  const stopScroll = () => { run += 1; };
  ['wheel', 'touchstart', 'keydown'].forEach((type) => window.addEventListener(type, stopScroll, { passive: true }));
  document.querySelector('.more').addEventListener('click', (event) => {
    event.preventDefault();
    const from = window.scrollY;
    const distance = document.querySelector('.page').getBoundingClientRect().top;
    if (calm.matches) {
      window.scrollTo(0, from + distance);
      return;
    }
    run += 1;
    const current = run;
    let start;
    const step = (now) => {
      if (current !== run) return; // человек начал листать сам
      start ??= now;
      const progress = Math.min((now - start) / SCROLL_TIME, 1);
      window.scrollTo(0, from + distance * (1 - Math.cos(Math.PI * progress)) / 2);
      movePhoto();
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });

  // Без этого обработчика Safari на iPhone может не показывать цвет нажатой кнопки
  document.addEventListener('touchstart', () => {}, { passive: true });
})();
