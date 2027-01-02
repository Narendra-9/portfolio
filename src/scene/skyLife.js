export function makeFlock(count) {
  return Array.from({ length: count }, (_, i) => {
    // A loose V: birds trail the leader on alternating sides.
    const row = Math.ceil(i / 2);
    const side = i % 2 ? 1 : -1;
    return {
      x: -row * (20 + Math.random() * 9),
      y: side * row * (8 + Math.random() * 6) + Math.random() * 5,
      size: 5.2 + Math.random() * 2.4,
      beat: Math.random() * 6,
      pace: 6.2 + Math.random() * 1.6,
      dx: 0,
      dy: 0,
    };
  });
}

function drawBird(context, x, y, size, lift) {
  const tip = -lift * size * .85;
  const elbow = -size * .34 - lift * size * .35;
  context.beginPath();
  context.moveTo(x - size * 1.45, y + tip);
  context.quadraticCurveTo(x - size * .7, y + elbow, x, y);
  context.quadraticCurveTo(x + size * .7, y + elbow, x + size * 1.45, y + tip);
  context.quadraticCurveTo(x + size * .62, y + elbow + size * .32, x, y + size * .3);
  context.quadraticCurveTo(x - size * .62, y + elbow + size * .32, x - size * 1.45, y + tip);
  context.fill();
}

/** Black kites on a thermal: wide circles, wings held flat. */
export function drawSoaring(context, seconds, width, height, alpha) {
  context.fillStyle = `rgb(28 38 42 / ${alpha * .8})`;
  [[.56, .27, 74, .15, 9.5], [.63, .2, 52, -.12, 7], [.73, .31, 40, .18, 5.6]].forEach(([x, y, radius, speed, size], i) => {
    const angle = seconds * speed + i * 2.2;
    const small = width < 800;
    const cx = width * (small ? x - .12 : x) + Math.cos(angle) * radius * (small ? .6 : 1);
    const cy = height * (small ? y + .18 : y) + Math.sin(angle) * radius * .26;
    // Turning away from us narrows the wings
    const span = size * (.62 + .38 * Math.abs(Math.sin(angle)));
    drawBird(context, cx, cy, span * (small ? .8 : 1), .22 + Math.sin(seconds * .8 + i) * .1);
  });
}

export function drawMeteor(context, seconds, width, height, alpha) {
  const every = 11;
  const turn = Math.floor(seconds / every);
  const along = (seconds % every) / .9;
  if (along > 1) return;
  const x = width * (.42 + ((turn * .37) % 1) * .4) + along * 190;
  const y = height * (.07 + ((turn * .53) % 1) * .12) + along * 66;
  const fade = Math.sin(along * Math.PI) * alpha;
  const trail = context.createLinearGradient(x, y, x - 90, y - 31);
  trail.addColorStop(0, `rgb(235 242 255 / ${fade * .9})`);
  trail.addColorStop(1, 'rgb(235 242 255 / 0)');
  context.strokeStyle = trail;
  context.lineWidth = 1.3;
  context.beginPath();
  context.moveTo(x, y);
  context.lineTo(x - 90, y - 31);
  context.stroke();
}

/** The flock crossing the sky. Each bird remembers in `dx` and `dy` how far it has been pushed aside. */
export function drawFlock(context, flock, { seconds, step, width, height, alpha, pointer, still }) {
  context.fillStyle = `rgb(20 27 31 / ${alpha * .78})`;
  const span = width + 500;
  const lead = ((seconds * 21 + width * .62) % span) - 120;
  const scale = Math.max(.72, Math.min(1, width / 1200));
  flock.forEach((bird) => {
    const wander = Math.sin(seconds * .35 + bird.beat) * 7;
    const x = lead + bird.x * scale;
    const y = height * (width < 800 ? .45 : .23) + bird.y * scale + wander + Math.sin(seconds * .16) * 16 - (lead / span) * height * .05;
    // Birds edge away from the cursor, then drift back into formation.
    const ax = x + bird.dx - pointer.x;
    const ay = y + bird.dy - pointer.y;
    const distance = Math.hypot(ax, ay);
    const push = Math.max(0, 1 - distance / 130);
    bird.dx += ((ax / (distance || 1)) * push * 90 - bird.dx) * Math.min(1, step * 1.8);
    bird.dy += ((ay / (distance || 1)) * push * 70 - bird.dy) * Math.min(1, step * 1.8);
    // Flap for a while, then glide.
    const effort = Math.max(push, .5 + .5 * Math.sin(seconds * .5 + bird.beat));
    const lift = still ? .5 : .25 + Math.sin(seconds * bird.pace * (1 + push * .6) + bird.beat) * (.2 + effort * .75);
    drawBird(context, x + bird.dx, y + bird.dy, bird.size * scale, lift);
  });
}
