import { useEffect } from 'react';

// Needs a mouse, some room and no objection to movement. Life.module.css asks the same question.
const FITS = '(hover: hover) and (pointer: fine) and (min-width: 801px) and (prefers-reduced-motion: no-preference)';
const STEP = 150; // how far the mouse travels between photos
const KEEP = 3; // photos out at once
const LINGER = 900; // how long the older ones wait once the mouse is still
const INTRO = [[.13, .42], [.31, .6], [.5, .4], [.69, .58], [.87, .44]]; // where they show themselves the first time, as shares of the space

/** Photos appear along the mouse's path and fade behind it. The latest stays while the mouse is in the space. */
export function useTrail(field) {
  useEffect(() => {
    const box = field.current;
    const photos = [...box.children];
    const fits = matchMedia(FITS);
    let out = []; // photos showing, oldest first
    let next = 0;
    let layer = 0;
    let last = null; // where the last photo appeared
    let timers = [];
    let introduced = false;

    const later = (task, wait) => timers.push(setTimeout(task, wait));
    const settle = () => { timers.forEach(clearTimeout); timers = []; };

    const count = () => { box.dataset.out = out.length; }; // the words step aside while any are out

    const hide = (photo) => {
      out = out.filter((other) => other !== photo);
      count();
      const { opacity } = getComputedStyle(photo);
      photo.getAnimations().forEach((animation) => animation.cancel());
      photo.animate([{ opacity, scale: 1 }, { opacity: 0, scale: .92 }], { duration: 500, easing: 'ease-in', fill: 'forwards' });
    };

    const show = (x, y, keep = KEEP) => {
      const photo = photos[next];
      next = (next + 1) % photos.length;
      out = out.filter((other) => other !== photo);
      while (out.length >= keep) hide(out[0]);
      out.push(photo);
      count();

      // Centred on the mouse, but never past the edges of the space
      const { offsetWidth: w, offsetHeight: h } = photo;
      const left = Math.min(Math.max(x - w / 2, 0), box.clientWidth - w);
      const top = Math.min(Math.max(y - h / 2, 0), Math.max(box.clientHeight - h, 0));
      photo.style.zIndex = ++layer;
      photo.getAnimations().forEach((animation) => animation.cancel());
      // It slides in from where the last one was
      const drift = last ? [(last.x - x) * .35, (last.y - y) * .35] : [0, 16];
      photo.animate([
        { opacity: 0, scale: .7, translate: `${left + drift[0]}px ${top + drift[1]}px` },
        { opacity: 1, offset: .5 },
        { opacity: 1, scale: 1, translate: `${left}px ${top}px` },
      ], { duration: 550, easing: 'cubic-bezier(.2, .8, .2, 1)', fill: 'forwards' });
      photo.style.translate = `${left}px ${top}px`;
      last = { x, y };
    };

    const clear = () => { settle(); [...out].forEach(hide); last = null; };

    const move = (event) => {
      if (!fits.matches || event.pointerType !== 'mouse') return;
      introduced = true;
      const { left, top } = box.getBoundingClientRect();
      const x = event.clientX - left;
      const y = event.clientY - top;
      if (last && Math.hypot(x - last.x, y - last.y) < STEP) return;
      settle();
      show(x, y);
      later(() => out.slice(0, -1).forEach(hide), LINGER);
    };
    const leave = () => { settle(); later(clear, 350); };

    // They pass by once unasked, so nobody takes the space for an empty one
    const introduce = () => {
      if (introduced || !fits.matches) return;
      introduced = true;
      INTRO.forEach(([x, y], i) => later(() => show(x * box.clientWidth, y * box.clientHeight, INTRO.length), i * 240));
      later(clear, 3600);
    };
    const watcher = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) introduce(); }, { threshold: .7 });

    // On a change of screen, photos go back to the layout the stylesheet gives them
    const reset = () => {
      settle();
      out = [];
      count();
      last = null;
      photos.forEach((photo) => {
        photo.getAnimations().forEach((animation) => animation.cancel());
        photo.style.translate = '';
        photo.style.zIndex = '';
      });
    };

    watcher.observe(box);
    box.addEventListener('pointermove', move);
    box.addEventListener('pointerleave', leave);
    fits.addEventListener('change', reset);
    return () => {
      reset();
      watcher.disconnect();
      box.removeEventListener('pointermove', move);
      box.removeEventListener('pointerleave', leave);
      fits.removeEventListener('change', reset);
    };
  }, [field]);
}
