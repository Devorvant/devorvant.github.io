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


// The original GIF repeats indefinitely. Keep a still for reduced motion and pause.
const sketch = one('.sketch');
if (sketch) {
  const drawing = sketch.querySelector('img');
  const toggle = sketch.querySelector('button');
  const icon = toggle.querySelector('path');
  const still = drawing.getAttribute('src');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let playing = false;
  function setPlayback(active) {
    playing = active;
    drawing.src = active ? '../index_files/devv.gif' : still;
    toggle.title = active ? toggle.dataset.pause : toggle.dataset.play;
    toggle.setAttribute('aria-label', toggle.title);
    icon.setAttribute('d', active ? 'M4 3h4v14H4zM12 3h4v14h-4z' : 'M5 3l12 7-12 7z');
  }
  drawing.addEventListener('error', () => {
    if (playing) setPlayback(false);
    toggle.hidden = true;
  });
  setPlayback(!motion.matches);
  toggle.hidden = false;
  toggle.addEventListener('click', () => setPlayback(!playing));
  motion.addEventListener('change', () => setPlayback(!motion.matches));
}
