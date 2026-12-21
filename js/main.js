(() => {
  'use strict';

  // Впишите контакты, и кнопки на странице заработают
  const CONTACTS = {
    telegram: '', // ник без @, например: my_studio
    whatsapp: '', // номер с кодом страны, например: +7 900 000-00-00
  };

  const telegram = CONTACTS.telegram.trim().replace(/^@/, '');
  const phone = CONTACTS.whatsapp.replace(/\D/g, '');
  const urls = {
    telegram: telegram && `https://t.me/${telegram}`,
    whatsapp: phone && `https://wa.me/${phone}`,
  };
  document.querySelectorAll('[data-contact]').forEach((button) => {
    const url = urls[button.dataset.contact];
    if (!url) return;
    button.href = url;
    button.target = '_blank';
    button.rel = 'noopener';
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

  // «Условия»: прокрутка без #terms в адресе, иначе после обновления страница открывалась бы со второго экрана
  document.querySelector('.more').addEventListener('click', (event) => {
    event.preventDefault();
    document.querySelector('.page').scrollIntoView();
  });

  // Без этого обработчика Safari на iPhone может не показывать цвет нажатой кнопки
  document.addEventListener('touchstart', () => {}, { passive: true });
})();
