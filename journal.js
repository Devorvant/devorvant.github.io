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
  const images = document.querySelectorAll('.hero:first-child .plate img');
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
  document.querySelectorAll("[data-art]").forEach(link => link.addEventListener("click", e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    paint(Number(link.dataset.art));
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
    drawing.classList.toggle('in-flight', active);
    drawing.src = active ? 'index_files/devorvant-flight.webp' : still;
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

const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
function playbackControl(button, change) {
  let on;
  function set(value) {
    on = value;
    button.title = on ? button.dataset.pause : button.dataset.play;
    button.setAttribute('aria-label', button.title);
    button.querySelector('path').setAttribute('d', on ? 'M4 3h4v14H4zM12 3h4v14h-4z' : 'M5 3l12 7-12 7z');
    change(on);
  }
  button.hidden = false;
  button.addEventListener('click', () => set(!on));
  motionPreference.addEventListener('change', () => set(!motionPreference.matches));
  set(!motionPreference.matches);
  return set;
}

const deck = one('.issues');
if (deck) {
  const slides = [...deck.querySelectorAll('.hero')];
  const choices = [...deck.querySelectorAll('[data-issue]')];
  const stack = one('.stack');
  const status = deck.querySelector('[role=status]');
  let index = 0, timer, autoplay, visible = true, touching = false;
  function schedule() {
    clearTimeout(timer);
    if (!autoplay || document.hidden || !visible || touching || gallery.open ||
        stack.contains(document.activeElement)) return;
    timer = setTimeout(() => show(index + 1, false), 4000);
  }
  function show(next, manual = true) {
    if (manual && stack.contains(document.activeElement)) one('.auto').focus({preventScroll:true});
    const previous = index;
    index = (next + slides.length) % slides.length;
    if (previous === index) { schedule(); return; }
    slides.forEach((slide, i) => {
      const current = i === index;
      slide.classList.toggle('leaving', previous === i);
      slide.classList.toggle('arriving', current);
      slide.classList.toggle('current', current);
      slide.inert = !current;
      slide.setAttribute('aria-hidden', String(!current));
      choices[i].setAttribute('aria-current', String(current));
    });
    if (manual) status.textContent = choices[index].getAttribute('aria-label');
    schedule();
  }
  one('.pager').hidden = false;
  choices.forEach((choice, i) => choice.addEventListener('click', () => show(i)));
  one('.forward').addEventListener('click', () => show(index + 1));
  one('.back').addEventListener('click', () => show(index - 1));
  playbackControl(one('.auto'), on => { autoplay = on; schedule(); });
  deck.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    show(index + (e.key === 'ArrowLeft' ? -1 : 1));
    choices[index].focus({preventScroll:true});
  });
  let origin = null;
  stack.addEventListener('touchstart', e => {
    touching = true;
    origin = e.touches.length === 1 ? e.touches[0] : null;
    schedule();
  }, {passive:true});
  function release() { origin = null; touching = false; schedule(); }
  stack.addEventListener('touchcancel', release, {passive:true});
  stack.addEventListener('touchend', e => {
    if (origin && !e.touches.length) {
      const dx = e.changedTouches[0].clientX - origin.clientX;
      const dy = e.changedTouches[0].clientY - origin.clientY;
      if (Math.abs(dx) > 42 && Math.abs(dx) > 1.6 * Math.abs(dy)) {
        if (e.cancelable) e.preventDefault();
        show(index + (dx < 0 ? 1 : -1));
      }
    }
    release();
  }, {passive:false});
  stack.addEventListener('focusin', schedule);
  stack.addEventListener('focusout', () => queueMicrotask(schedule));
  gallery.addEventListener('close', schedule);
  document.addEventListener('visibilitychange', schedule);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    }).observe(deck);
  }
  const banner = one('.motto');
  function drift(){
    const y = motionPreference.matches ? 0 : Math.min(12, window.scrollY * .055);
    banner.style.setProperty('--drift', y + 'px');
  }
  window.addEventListener('scroll', drift, {passive:true});
  motionPreference.addEventListener('change', drift);
  drift();
}

const ticker = one('.ticker');
if (ticker) {
  const line = ticker.querySelector('.line');
  for (let i=0; i<3; i++) {
    const copy = line.firstElementChild.cloneNode(true);
    copy.setAttribute('aria-hidden','true');
    line.append(copy);
  }
  playbackControl(ticker.querySelector('button'), active => ticker.classList.toggle('scrolling', active));
}
