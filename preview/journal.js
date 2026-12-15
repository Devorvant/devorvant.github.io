'use strict';
const one = selector => document.querySelector(selector);
const menu = one('#menu'), nav = one('#nav');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.hidden = false;
document.documentElement.classList.add('enhanced');
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
const modes = one('.modes');
if (modes) {
  const tabs = [...modes.querySelectorAll('button')];
  const images = document.querySelectorAll('.plate img');
  modes.hidden = false;
  tabs.forEach((tab, index) => tab.addEventListener('click', () => {
    tabs.forEach((item, i) => {
      item.setAttribute('aria-pressed', String(index === i));
      images[i].hidden = index !== i;
    });
  }));
}
const gallery = one('#gallery');
if (gallery && gallery.showModal) {
  const paintings = [...document.querySelectorAll('.gallery a')];
  let current = 0;
  function paint(i) {
    current = (i + paintings.length) % paintings.length;
    const source = paintings[current].querySelector('img');
    const target = gallery.querySelector('img');
    target.src = source.src;
    target.alt = source.alt;
    one('#label').textContent = source.alt + ' · ' + (current+1) + ' / ' + paintings.length;
  }
  paintings.forEach((item, i) => item.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    paint(i);
    gallery.showModal();
  }));
  one('#prev').onclick = () => paint(current-1);
  one('#next').onclick = () => paint(current+1);
  one('#close').onclick = () => gallery.close();
  gallery.onkeydown = e => {
    if (e.key === 'ArrowLeft') paint(current-1);
    if (e.key === 'ArrowRight') paint(current+1);
  };
  gallery.addEventListener('click', e => { if (e.target === gallery) gallery.close(); });
}

