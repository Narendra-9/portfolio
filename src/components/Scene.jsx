import { useEffect, useRef } from 'react';
import { call } from './call';
import { createShader } from './shader';
import { AMOUNT_COUNT, COLOUR_COUNT, INSET, LOWER, lifeAt, packSky } from './skies';
import styles from './Scene.module.css';

const CHANGE_SECONDS = 3.4;
// By now the sun or moon has all but reached its new place
const ARRIVED = .88;
const CALL_SECONDS = 1.5;
// How lively the sun or moon is before any sound
const calm = { idle: .05, thinking: .26, listening: .1, speaking: .16 };
const smooth = (value) => value * value * (3 - 2 * value);

// Layered hills in mist. The palette and amounts come from skies.js.
const fragment = `#version 300 es
precision highp float;
uniform vec2 size; uniform float time; uniform float shift; uniform float lean;
uniform vec3 tint[6]; uniform float reading; uniform float amount[11];
// During a call: centre, radius, and how far the sun or moon has moved there
uniform vec4 body; uniform float level;
out vec4 color;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
// Integer hash: the cheap one above repeats visibly when only a few points are kept
float scatter(uvec2 v) {
  v = v * 1664525u + 1013904223u;
  v.x += v.y * 1664525u; v.y += v.x * 1664525u;
  v ^= v >> 16u;
  v.x += v.y * 1664525u; v.y += v.x * 1664525u;
  v ^= v >> 16u;
  return float(v.x) / 4294967295.;
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float sum = 0., amp = .5;
  for (int i = 0; i < 5; i++) { sum += amp * noise(p); p = p * 2.03 + 17.3; amp *= .5; }
  return sum;
}

void main() {
  vec2 uv = gl_FragCoord.xy / size;
  float aspect = size.x / size.y;
  vec2 p = vec2((uv.x - .5) * aspect, uv.y);
  float line = .40;

  vec3 high = tint[0], middle = tint[1], warm = tint[2], ember = tint[3], cloudTint = tint[4], forest = tint[5];
  float glow = amount[2], disc = amount[3] * (1. - shift * .9), stars = amount[6], veil = amount[7], cumulus = amount[8], lamps = amount[10];
  vec3 ground = vec3(.051, .063, .059);

  float t = (uv.y - line) / (1. - line);
  vec3 sky = mix(warm, middle, smoothstep(-.05, .42, t));
  sky = mix(sky, high, smoothstep(.30, 1., t));
  vec3 air = sky; // before the sun and the clouds

  float called = body.w, lower = aspect < 1. ? ${LOWER} : 0., inset = aspect < 1. ? ${INSET} : 1.;
  // The midday sun, its clouds and the moon dim behind text, unless they are up for a conversation
  float hush = 1. - .9 * reading * (1. - called);
  vec2 sun = mix(vec2(aspect * min(amount[0], inset), amount[1] - lower * cumulus), body.xy, called);
  float sunSize = mix(amount[4], body.z, called);
  float reach = length((p - sun) * vec2(.62, 1.35));
  sky += ember * exp(-reach * 5.2) * glow * mix(1., hush, cumulus);

  // Stars sit behind the clouds and the moon
  if (stars > .01) {
    float dark = stars * smoothstep(.12, .7, t);
    uvec2 cell = uvec2(gl_FragCoord.xy);
    float seed = scatter(cell + 7919u);
    sky += step(.9991, scatter(cell)) * dark * (.14 + .5 * seed) * (.72 + .28 * sin(time * (.7 + seed * 2.) + seed * 40.));
    // A few brighter ones, drawn as soft points
    vec2 grid = gl_FragCoord.xy / 74.;
    uvec2 box = uvec2(grid);
    float chance = scatter(box + 311u);
    vec2 spot = .2 + .6 * vec2(scatter(box + 57u), scatter(box + 913u));
    float far = length(fract(grid) - spot) * 74.;
    sky += vec3(.82, .89, 1.) * step(.66, chance) * exp(-far * far * .75) * dark * (.55 + .4 * sin(time * (.5 + chance) + chance * 90.));
    // The Milky Way, barely there
    float across = (p.x * .55 + (uv.y - .78)) * 3.4;
    sky += vec3(.055, .065, .1) * exp(-across * across) * (.35 + fbm(p * 5. + 9.)) * dark;
  }

  // By day the moon stays below the horizon
  float risen = called * smoothstep(.4, .9, stars);
  vec2 moon = mix(vec2(aspect * min(.27, inset), amount[5] - lower * stars), body.xy, risen);
  float moonSize = mix(.0345, body.z, risen);
  vec2 face = (p - moon) / moonSize;
  float moonFar = max(0., length(p - moon) - (moonSize - .0345));
  float moonDisc = smoothstep(1., mix(.94, .985, called), length(face));
  float marks = smoothstep(.38, .72, fbm(face * 1.6 + 13.) + (fbm(face * 7. + 4.) - .5) * .22 * called);
  float limb = smoothstep(1.91, .52, length(face - vec2(-.35, .23)));
  sky += vec3(.32, .39, .5) * (exp(-moonFar * 9.) * .42 + exp(-moonFar * 38.) * .35) * stars;
  sky = mix(sky, vec3(.93, .92, .87) * (.42 + .56 * limb) * (1. - .2 * marks), moonDisc * smoothstep(.15, .6, stars) * hush);

  float sunFar = length(p - sun);
  vec3 blaze = mix(ember, vec3(1., .97, .88), .55);
  sky = mix(sky, blaze, smoothstep(sunSize + .0035, sunSize - .0035, sunFar) * disc);
  sky += ember * exp(-max(0., sunFar - sunSize) * 16.) * .3 * disc;

  // Long, low cloud bands that catch light near the sun
  vec2 q = vec2(p.x * 1.15 + time * .006, p.y * 4.6);
  float cloud = fbm(q + fbm(q * 1.4 + 4.) * .9);
  float bands = smoothstep(.46, .78, cloud) * smoothstep(-.02, .2, t) * smoothstep(1.15, .35, t);
  vec3 lit = mix(middle * 1.12, ember, exp(-reach * 2.3) * .85);
  sky = mix(sky, lit, bands * veil);

  // Midday sun: a soft glare with no edge
  sky = mix(sky, vec3(1., .97, .89), min(1., exp(-max(0., sunFar - sunSize * called) * 27.) * mix(1.9, .5, called) + exp(-sunFar * 5.) * .1) * cumulus * hush);

  // Fair-weather clouds, larger overhead and smaller towards the horizon
  if (cumulus > .01 && t > 0.) {
    float scale = mix(4.6, 2.3, smoothstep(0., .9, t));
    vec2 s = vec2(p.x - .3, (uv.y - line) * 2.1) * scale + vec2(time * .014 + 11., 5.);
    vec2 curl = vec2(fbm(s * 1.7), fbm(s * 1.7 + 8.)) * .42;
    float puff = fbm(s + curl);
    float above = fbm(s + curl + vec2(.10, .20));
    float cover = smoothstep(.515, .65, puff) * smoothstep(.04, .2, t) * smoothstep(.95, .62, t);
    vec3 puffy = mix(vec3(.62, .73, .82), cloudTint, smoothstep(-.10, .10, puff - above));
    // Thinner over the words
    float open = aspect < 1. ? .3 : mix(.16, 1., smoothstep(.02, .24, p.x / aspect));
    sky = mix(sky, puffy, cover * cumulus * open * .94 * mix(.2, 1., hush));
  }

  float shown = 0.;
  if (called > .001) {
    float day = 1. - smoothstep(.4, .9, stars);
    // Measured from where it is now, so light and rings travel with it
    float radius = mix(moonSize, sunSize, day);
    vec2 at = (p - mix(moon, sun, day)) / radius;
    float far = length(at);
    float round = sqrt(max(0., 1. - far * far));
    shown = smoothstep(1.012, .988, far) * smoothstep(0., .35, called);
    // Slow heat moving across the sun, quicker with the voice
    vec2 heat = at * (1.9 - round * .5);
    float fire = fbm(heat + vec2(fbm(heat * 1.3 + time * .07), fbm(heat * 1.3 - time * .06 + 7.)) * (1.1 + level * .8));
    vec3 core = mix(blaze, vec3(1., .98, .92), .3);
    vec3 surface = mix(mix(ember, blaze, .42), core, smoothstep(.0, .8, round));
    // Cooler patches turn amber, never grey
    surface = mix(surface, mix(ember, blaze, .5) * 1.02, smoothstep(.62, .3, fire) * .75) + .05;
    sky = mix(sky, surface, shown * day);
    // Light and rings that spread as it speaks
    vec3 tone = mix(vec3(.72, .8, .95), mix(ember, blaze, .4), day);
    float out_ = max(0., far - 1.);
    sky += tone * exp(-out_ * (4.2 - level * 2.)) * (.1 + level * .42) * called * (1. - shown);
    float thin = 1.4 / (radius * size.y);
    for (float k = 0.; k < 3.; k++) {
      float ring = 1.15 + k * .19 + level * (.07 + k * .1);
      sky += tone * smoothstep(thin, 0., abs(far - ring)) * (.42 - k * .12) * called;
    }
  }

  vec3 c = sky;
  vec3 mist = mix(warm, middle, .38) * mix(1.02, 1.3, stars);
  for (float i = 0.; i < 6.; i++) {
    float near = i / 5.;
    float x = p.x + shift * near * .05 + lean * near * near * .035;
    float base = mix(line + .035, .095, pow(near, .82));
    float shape = fbm(vec2(x * mix(1.5, 1.05, near) + i * 7.7, i * 3.1)) - .5;
    float fine = fbm(vec2(x * mix(9., 6., near) + i * 13., 2.)) - .5;
    float trees = (noise(vec2(x * 150., i)) + noise(vec2(x * 330., i + 4.)) * .6) * .0075 * smoothstep(.5, 1., near);
    float ridge = base + shape * mix(.20, .27, near) + fine * .028 + trees - shift * near * .10 - called * .05;
    float edge = mix(.0045, .0012, near);
    float land = smoothstep(ridge + edge, ridge - edge, uv.y);

    vec3 hill = mix(mix(mist, middle, .35), forest, pow(near, .72));
    float drift = fbm(vec2(x * 1.7 - time * .012 * (1. + near), uv.y * 7. + i * 5.));
    float depth = smoothstep(ridge + .01, ridge - .17, uv.y);
    hill = mix(hill, mist, depth * smoothstep(.22, .72, drift) * (1. - near) * .92);

    // Moonlight catches the top of each ridge, strongest below the moon
    float below = ridge - uv.y;
    float crest = exp(-max(below, 0.) * mix(34., 60., near));
    hill += vec3(.30, .39, .54) * crest * (.05 + .17 * exp(-abs(p.x - moon.x) * 2.2)) * (1. - near * .62) * smoothstep(.3, 1., stars);

    // A town on one slope and a hamlet on the next. Nearer hills and trees hide their lower edges.
    if ((i == 3. || i == 4.) && lamps > .01) {
      float along = i == 3. ? (x - aspect * .225) / min(.15, aspect * .17) : (x + aspect * .24) / min(.09, aspect * .1);
      float town = exp(-along * along) * smoothstep(.012, .05, below) * smoothstep(.12, .06, below);
      vec2 street = vec2(x, uv.y) / vec2(.0098, .0068);
      uvec2 plot = uvec2(ivec2(floor(street)) + 4000 + int(i));
      float home = scatter(plot + 131u);
      vec2 door = .14 + .72 * vec2(scatter(plot + 17u), scatter(plot + 71u));
      float away = length((fract(street) - door) * vec2(.0098, .0068)) * size.y;
      float window = exp(-away * away * .62) + exp(-away * .6) * .16;
      // Homes light up one after another as evening falls
      float on = step(home, town * .42) * smoothstep(0., .25, lamps - scatter(plot + 503u) * .7);
      vec3 bulb = mix(vec3(1., .62, .30), vec3(1., .86, .64), scatter(plot + 907u));
      hill += bulb * window * on * (.25 + .75 * pow(scatter(plot + 29u), 1.6)) + vec3(.20, .115, .05) * town * lamps * .42;
    }
    c = mix(c, hill, land);
    shown *= 1. - land;
  }

  // Bright skies are held back a little behind the opening words
  c *= 1. - .34 * called * (1. - shown);
  c *= 1. - amount[9] * (1. - called) * (aspect < 1. ? smoothstep(.06, .22, sunFar) : 1.) * smoothstep(.62, .1, abs(uv.y - (aspect < 1. ? .74 : .58))) * (aspect < 1. ? 1. : smoothstep(.78, .3, uv.x));
  c = mix(ground, c, smoothstep(0., .17, uv.y));
  c *= 1. - .26 * smoothstep(.45, 1.2, length((uv - vec2(.5, .55)) * vec2(1., .9)));
  // Behind text every part of the scene keeps its own colour. Only what is too bright
  // for the words to stand on is turned down. White clouds and the sun would go brown, so
  // they take the colour of the sky around them
  float light = dot(c, vec3(.3, .59, .11));
  float over = max(0., light - .2);
  float peak = max(c.r, max(c.g, c.b));
  float white = smoothstep(.05, .3, over) * (1. - smoothstep(.16, .42, (peak - min(c.r, min(c.g, c.b))) / max(peak, .001)));
  air = mix(air, middle, .65); // a pale horizon looks brown once it is turned down
  vec3 own = mix(c / max(light, .001), air / dot(air, vec3(.3, .59, .11)), white);
  own = max(mix(vec3(1.), own, 1.3), 0.);
  vec3 calmed = own * (light - over + .125 * (1. - exp(-over / .125)));
  // In a text chat the sun or moon stays lit in its corner
  float fromBody = length(p - body.xy);
  float kept = called * max(smoothstep(body.z * 1.04, body.z * .97, fromBody), .45 * exp(-max(0., fromBody - body.z) / body.z * 2.2));
  c = mix(c, calmed, reading * (1. - kept));
  c += (hash(gl_FragCoord.xy + 9.) - .5) / 160.;
  color = vec4(c, 1.);
}`;

/** Film grain, drawn once at device resolution and tiled. */
function grainTile() {
  const canvas = document.createElement('canvas');
  canvas.width = 220;
  canvas.height = 220;
  const context = canvas.getContext('2d');
  const image = context.createImageData(220, 220);
  for (let i = 0; i < image.data.length; i += 4) {
    const value = Math.random() * 255;
    image.data.set([value, value, value, 255], i);
  }
  context.putImageData(image, 0, 0);
  return `url(${canvas.toDataURL()})`;
}

function makeFlock(count) {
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
function drawSoaring(context, seconds, width, height, alpha) {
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

function drawMeteor(context, seconds, width, height, alpha) {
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
    const shader = createShader(land.current, fragment, ['size', 'time', 'shift', 'lean', 'tint', 'amount', 'body', 'level', 'reading']);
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
    // How far the sky has withdrawn behind words: the page's own, or a text chat's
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
      context.fillStyle = `rgb(20 27 31 / ${flying * .78})`;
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
        const lift = still.matches ? .5 : .25 + Math.sin(seconds * bird.pace * (1 + push * .6) + bird.beat) * (.2 + effort * .75);
        drawBird(context, x + bird.dx, y + bird.dy, bird.size * scale, lift);
      });
    };

    // Follow a conversation: clear the page's veil, lift the sun or moon into place, feel the voice
    const follow = (stamp, step) => {
      const { talking } = page.dataset;
      const towards = (value, on, seconds) => (still.matches ? Number(Boolean(on)) : Math.min(1, Math.max(0, value + (on ? step : -step) / seconds)));
      away = towards(away, talking && talking !== 'chat', .8);
      quiet = towards(quiet, talking === 'chat', .8);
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
      depth = leave * (1 - arrive * .72);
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
