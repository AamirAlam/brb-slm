const menu = document.querySelector('.menu-button');
menu?.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') === 'true';
  menu.setAttribute('aria-expanded', String(!open));
  menu.textContent = open ? '☰' : '×';
  document.querySelector('.site-header').classList.toggle('menu-open', !open);
});
