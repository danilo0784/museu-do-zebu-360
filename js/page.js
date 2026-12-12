// Comportamentos da página fora do visualizador: menu mobile e botão "voltar ao topo".
document.addEventListener('DOMContentLoaded', () => {
  const burger = document.querySelector('.header__burger');
  const sidebar = document.getElementById('sidebar-menu');
  burger?.addEventListener('click', () => {
    const open = burger.getAttribute('aria-expanded') !== 'true';
    burger.setAttribute('aria-expanded', String(open));
    sidebar.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });
  sidebar?.addEventListener('click', (e) => {
    if (e.target.closest('a') && sidebar.classList.contains('is-open')) burger.click();
  });

  const toTop = document.querySelector('.to-top');
  const onScroll = () => toTop.classList.toggle('is-visible', window.scrollY > 600);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
});
