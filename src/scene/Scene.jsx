import { useEffect, useRef } from 'react';
import { createShader } from '../lib/createShader';
import { call } from './call';
import { grainTile } from './drawing/grainTile';
import { landscape } from './drawing/landscape';
import { AMOUNT_COUNT, COLOUR_COUNT, lifeAt, packSky } from './skies';
import { drawFlock, drawMeteor, drawSoaring, makeFlock } from './drawing/skyLife';
import styles from './Scene.module.css';

const CHANGE_SECONDS = 3.4;
// By now the sun or moon has all but reached its new place
const ARRIVED = .88;
const CALL_SECONDS = 1.5;
// How lively the sun or moon is before any sound
const calm = { idle: .05, thinking: .26, listening: .1, speaking: .16 };
const smooth = (value) => value * value * (3 - 2 * value);

/** onSky(name) reports that the sun or moon has arrived; onSky(null) that it has set off. */
export default function Scene({ time, birds = 0, onSky }) {
  const tell = useRef(onSky);
  useEffect(() => { tell.current = onSky; });
  const root = useRef(null);
  const land = useRef(null);
  const sky = useRef(null);
  const wanted = useRef(time);
  const changeTo = useRef(null);

  useEffect(() => {
    const box = root.current;
    box.style.setProperty('--grain', grainTile());
    const shader = createShader(land.current, landscape, ['size', 'time', 'shift', 'lean', 'tint', 'amount', 'body', 'level', 'reading']);
    const context = sky.current.getContext('2d');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const flock = makeFlock(birds);
    const pointer = { x: -999, y: -999, lean: 0 };
    let width = 0;
    let height = 0;
    let lean = 0;
    let frame = 0;
    let last = 0;
    let painted = 0;
    let visible = false;
    let depth = 0;
    let away = 0;
    let quiet = 0;
    // How far the sky has withdrawn behind words: the page's own, a project's or a text chat's
    const reading = () => Math.max(depth * (1 - smooth(away)), smooth(quiet));
    let lifted = 0;
    const page = document.documentElement;
    // Without WebGL there is only a gradient, so a plain layer keeps the text readable
    const shade = () => { if (!shader) box.style.setProperty('--depth', reading().toFixed(3)); };
    let level = 0;
    const spot = { x: 0, y: .6, size: .1 };
    let from = packSky(wanted.current);
    let to = from;
    let progress = 1;
    let heading = null;
    const now = Float32Array.from(from);

    const blend = (step) => {
      progress = Math.min(1, progress + step / CHANGE_SECONDS);
      const eased = progress * progress * progress * (progress * (progress * 6 - 15) + 10);
      for (let i = 0; i < now.length; i += 1) now[i] = from[i] + (to[i] - from[i]) * eased;
      if (heading && progress > ARRIVED) { tell.current?.(heading); heading = null; }
    };

    const paint = (seconds) => {
      if (!shader) return;
      const { gl, locations } = shader;
      gl.uniform2f(locations.size, land.current.width, land.current.height);
      gl.uniform1f(locations.time, seconds + 40);
      gl.uniform3fv(locations.tint, now.subarray(0, COLOUR_COUNT));
      gl.uniform1fv(locations.amount, now.subarray(COLOUR_COUNT, COLOUR_COUNT + AMOUNT_COUNT));
      gl.uniform1f(locations.shift, still.matches ? 0 : depth * (1 - smooth(away)));
      gl.uniform4f(locations.body, spot.x, spot.y, spot.size, smooth(lifted));
      gl.uniform1f(locations.level, level);
      gl.uniform1f(locations.reading, reading());
      gl.uniform1f(locations.lean, lean);
      shader.draw();
    };

    const fly = (seconds, step) => {
      const [flying, soaring, falling] = ['flock', 'soaring', 'meteors'].map((name) => now[lifeAt[name]]);
      context.clearRect(0, 0, width, height);
      if (soaring > .01 && birds) drawSoaring(context, seconds, width, height, soaring);
      if (falling > .01 && !still.matches) drawMeteor(context, seconds, width, height, falling);
      if (flying < .01) return;
      drawFlock(context, flock, { seconds, step, width, height, alpha: flying, pointer, still: still.matches });
    };

    // Follow a conversation: clear the page's veil, lift the sun or moon into place, feel the voice
    const follow = (stamp, step) => {
      const { talking } = page.dataset;
      const towards = (value, on, seconds) => (still.matches ? Number(Boolean(on)) : Math.min(1, Math.max(0, value + (on ? step : -step) / seconds)));
      away = towards(away, talking && talking !== 'chat', .8);
      quiet = towards(quiet, talking ? talking === 'chat' : page.dataset.project !== undefined, .8);
      shade();
      if (call.place) {
        const at = call.place.getBoundingClientRect();
        const next = {
          x: ((at.left + at.width / 2) / width - .5) * (width / height),
          y: 1 - (at.top + at.height / 2) / height,
          size: Math.min(at.width, at.height) * .36 / height,
        };
        const pull = lifted < .02 || still.matches ? 1 : Math.min(1, step * 5);
        Object.keys(next).forEach((key) => { spot[key] += (next[key] - spot[key]) * pull; });
      }
      lifted = towards(lifted, Boolean(call.place), CALL_SECONDS);
      // The opening words wait until it is clear of them, and its label until it is home
      const raised = smooth(lifted);
      const stage = raised > .12 ? 'high' : raised > .004 ? 'low' : '';
      if (stage !== (page.dataset.lifted ?? '')) {
        if (stage) page.dataset.lifted = stage;
        else delete page.dataset.lifted;
      }
      const heard = call.place && call.getLevel ? Math.min(1, Math.max(0, call.getLevel())) : 0;
      const target = still.matches ? .1 : Math.max(calm[call.mode] + Math.sin(stamp / 900) * .03, heard);
      // Rise quickly with the voice, settle slowly after it
      level += (target - level) * (1 - Math.exp(-step * (target > level ? 14 : 5)));
    };

    const loop = (stamp) => {
      frame = requestAnimationFrame(loop);
      const elapsed = (stamp - last) / 1000;
      const step = Math.min(elapsed, .1);
      last = stamp;
      lean += (pointer.lean - lean) * Math.min(1, step * 2);
      follow(stamp, step);
      const changing = progress < 1;
      if (changing) blend(elapsed);
      // Half rate is plenty for drifting mist; a change of light gets every frame
      if (changing || lifted > 0 || stamp - painted > (depth > .95 ? 60 : 32)) { painted = stamp; paint(stamp / 1000); }
      fly(stamp / 1000, step);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      if (still.matches) { paint(0); fly(0, 0); } else if (visible) frame = requestAnimationFrame(loop);
    };
    // Full brightness at the top and the end of the page, softened while there is text to read
    const ending = document.getElementById('contact');
    const measure = () => {
      const leave = Math.min(1, Math.max(0, window.scrollY / height - .08) / .62);
      const arrive = Math.min(1, Math.max(0, .9 - ending.getBoundingClientRect().top / height) / .8);
      depth = leave * (1 - arrive);
      shade();
      if (still.matches) paint(0);
    };
    // Without motion there is no loop, so draw once when a conversation opens or closes
    call.changed = () => { if (still.matches) requestAnimationFrame((stamp) => { follow(stamp, 1); paint(0); }); };
    changeTo.current = (name) => {
      from = Float32Array.from(now);
      to = packSky(name);
      progress = 0;
      heading = name;
      tell.current?.(null);
      if (still.matches || !visible) { blend(CHANGE_SECONDS); paint(0); fly(0, 0); }
    };
    const resize = new ResizeObserver(() => {
      width = box.clientWidth;
      height = box.clientHeight;
      const ratio = Math.min(2, window.devicePixelRatio);
      land.current.width = width;
      land.current.height = height;
      shader?.gl.viewport(0, 0, width, height);
      sky.current.width = width * ratio;
      sky.current.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      measure();
      paint(0);
      start();
    });
    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; start(); });
    const move = (event) => {
      if (event.pointerType !== 'mouse') return;
      const bounds = box.getBoundingClientRect();
      pointer.x = event.clientX - bounds.left;
      pointer.y = event.clientY - bounds.top;
      pointer.lean = event.clientX / window.innerWidth - .5;
    };
    resize.observe(box);
    seen.observe(box);
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('scroll', measure, { passive: true });
    still.addEventListener('change', start);
    return () => {
      cancelAnimationFrame(frame);
      call.changed = () => {};
      delete page.dataset.lifted;
      resize.disconnect();
      seen.disconnect();
      window.removeEventListener('pointermove', move);
      window.removeEventListener('scroll', measure);
      still.removeEventListener('change', start);
    };
  }, [birds]);

  useEffect(() => {
    if (wanted.current === time) return;
    wanted.current = time;
    changeTo.current(time);
  }, [time]);

  return (
    <div className={styles.scene} data-time={time} ref={root} aria-hidden="true">
      <canvas ref={land} />
      <canvas ref={sky} />
      <span className={styles.grain} />
      <span className={styles.veil} />
    </div>
  );
}
