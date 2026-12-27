import { useEffect, useRef } from 'react';

const SIZE = 2; // px, one grain
const CLEARING = 2200; // ms, from all grain to a clear photo
const SETTLING = 420; // ms, how slowly stirred grain fades
const STIRRED = .8; // never quite everything, so the face stays visible

/**
 * Grain over its parent, the way an image model starts. Once `clear` is true each grain goes at its own moment.
 * After that, moving the mouse over the parent, or tapping it, stirs some grain up again.
 */
export default function Grain({ clear }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const area = canvas.parentElement;
    const context = canvas.getContext('2d');
    let image;
    let leaves; // when each grain goes, 0 to 1
    let stirred; // how much grain has been stirred up at each point, 0 to 1
    let cleared = 0; // how far the photo has cleared, 0 to 1
    let start;
    let last;
    let frame = 0;
    let from = null;

    // Draws one frame and says whether any stirred grain is left
    const draw = () => {
      let left = false;
      for (let i = 0; i < leaves.length; i += 1) {
        const shade = 25 + Math.random() * 130;
        image.data[i * 4] = shade;
        image.data[i * 4 + 1] = shade;
        image.data[i * 4 + 2] = shade;
        image.data[i * 4 + 3] = leaves[i] >= cleared || leaves[i] < stirred[i] ? 255 : 0;
        if (stirred[i] > 0) left = true;
      }
      context.putImageData(image, 0, 0);
      return left;
    };

    const step = (now) => {
      const passed = Math.min(50, now - (last ?? now));
      last = now;
      if (clear && cleared < 1) {
        start ??= now;
        const time = Math.min(1, (now - start) / CLEARING);
        cleared = time === 1 ? 1.01 : time * time * (3 - 2 * time);
      }
      const fade = Math.exp(-passed / SETTLING);
      for (let i = 0; i < stirred.length; i += 1) stirred[i] = Math.max(0, stirred[i] * fade - passed / 5000);
      const left = draw();
      if (left || (clear && cleared < 1)) frame = requestAnimationFrame(step);
      else { frame = 0; last = undefined; }
    };
    const run = () => { if (!frame) frame = requestAnimationFrame(step); };

    const puff = (x, y, radius, strength) => {
      for (let row = Math.max(0, Math.floor(y - radius)); row < Math.min(canvas.height, y + radius); row += 1) {
        for (let column = Math.max(0, Math.floor(x - radius)); column < Math.min(canvas.width, x + radius); column += 1) {
          const away = Math.hypot(column - x, row - y) / radius;
          const i = row * canvas.width + column;
          if (away < 1) stirred[i] = Math.max(stirred[i], strength * (1 - away * away));
        }
      }
    };
    const point = (event) => {
      const box = canvas.getBoundingClientRect();
      return [(event.clientX - box.left) / SIZE, (event.clientY - box.top) / SIZE];
    };

    const move = (event) => {
      if (event.pointerType !== 'mouse' || cleared < 1) return;
      const to = point(event);
      const [x, y] = from ?? to;
      const radius = canvas.width * .17;
      // Fill in the way between two events, so a fast mouse leaves no gaps
      const puffs = Math.min(12, Math.ceil(Math.hypot(to[0] - x, to[1] - y) / (radius * .4))) || 1;
      for (let i = 1; i <= puffs; i += 1) puff(x + (to[0] - x) * (i / puffs), y + (to[1] - y) * (i / puffs), radius, STIRRED);
      from = to;
      run();
    };
    const leave = () => { from = null; };
    const tap = (event) => {
      if (cleared < 1) return;
      puff(...point(event), canvas.width * .4, 1);
      run();
    };

    const fit = () => {
      const [width, height] = [Math.ceil(area.clientWidth / SIZE), Math.ceil(area.clientHeight / SIZE)];
      if (image && image.width === width && image.height === height) return;
      canvas.width = width;
      canvas.height = height;
      image = context.createImageData(width, height);
      leaves = Float32Array.from({ length: width * height }, Math.random);
      stirred = new Float32Array(width * height);
      draw();
    };

    fit();
    if (clear) run();
    const watcher = new ResizeObserver(fit);
    watcher.observe(area);
    area.addEventListener('pointermove', move);
    area.addEventListener('pointerleave', leave);
    area.addEventListener('click', tap);
    return () => {
      cancelAnimationFrame(frame);
      watcher.disconnect();
      area.removeEventListener('pointermove', move);
      area.removeEventListener('pointerleave', leave);
      area.removeEventListener('click', tap);
    };
  }, [clear]);

  return <canvas ref={ref} aria-hidden="true" />;
}
