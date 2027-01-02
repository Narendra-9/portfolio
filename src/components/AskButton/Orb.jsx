import { useEffect, useRef } from 'react';
import { createShader } from '../../lib/createShader';

// A small sphere of slowly flowing colour, mixed from the hour's own `--panel` and `--accent`
const fragment = `#version 300 es
precision highp float;
uniform vec2 size; uniform float phase; uniform vec3 panel; uniform vec3 accent;
out vec4 color;

vec2 flow(vec2 p, float amount) {
  for (float i = 1.; i < 5.; i++) {
    p.x += amount / i * sin(i * 1.7 * p.y + phase * .9 + i * 2.1);
    p.y += amount / i * cos(i * 1.5 * p.x - phase * .7 + i * 1.3);
  }
  return p;
}

void main() {
  vec2 p = (gl_FragCoord.xy / size - .5) * 3.;
  float angle = atan(p.y, p.x);
  float ripple = sin(angle * 3. + phase * 1.6) * .5 + sin(angle * 5. - phase * 2.1) * .3 + sin(angle * 2. - phase) * .4;
  float radius = .92 + ripple * .012;
  float d = length(p) / radius;

  float z = sqrt(max(1. - d * d, 0.));
  vec3 n = vec3(p / radius, z);
  vec2 q = flow(n.xy * (1.25 - z * .35), .57);

  vec3 light = mix(accent, vec3(1.), .72);
  vec3 deep = mix(panel, accent, .16);
  vec3 dusk = mix(panel, accent, .55);
  float a = .5 + .5 * sin(q.x * 1.9 + phase * .3);
  float b = .5 + .5 * sin(q.y * 2.2 - phase * .25 + 1.4);
  float c = .5 + .5 * sin((q.x + q.y) * 1.6 + phase * .4 + 3.);
  vec3 body = mix(deep, dusk, a);
  body = mix(body, accent, smoothstep(.35, .95, b) * .55);
  body = mix(body, mix(accent, light, .45), smoothstep(.5, 1., c * b));
  body = mix(body, light, smoothstep(.72, 1., a * c) * .85);

  float rim = pow(1. - z, 2.6);
  body += rim * mix(accent, light, .4) * .5;
  body += pow(max(dot(n, normalize(vec3(-.45, .65, .62))), 0.), 9.) * .14;

  float inside = 1. - smoothstep(.985, 1.005, d);
  float halo = exp(-max(d - 1., 0.) * 6.4) * .3 * smoothstep(1.62, 1.1, d);
  color = vec4(body * inside + accent * halo * (1. - inside), inside + halo * (1. - inside));
}`;

export default function Orb({ className }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const shader = createShader(canvas, fragment, ['size', 'phase', 'panel', 'accent']);
    if (!shader) { canvas.dataset.plain = ''; return undefined; }
    const { gl, locations } = shader;
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let last = performance.now();
    let phase = 4;
    let seen = true;
    let changing = 0; // until when the hour's colours are still moving
    const style = getComputedStyle(document.documentElement);
    const colour = (name) => style.getPropertyValue(name).match(/[\d.]+/g).slice(0, 3).map((part) => part / 255);

    const draw = (now) => {
      if (!still.matches) phase += Math.min((now - last) / 1000, .1) * .7;
      last = now;
      gl.uniform2f(locations.size, canvas.width, canvas.height);
      gl.uniform1f(locations.phase, phase);
      gl.uniform3fv(locations.panel, colour('--panel'));
      gl.uniform3fv(locations.accent, colour('--accent'));
      shader.draw();
    };
    const loop = (now) => {
      draw(now);
      frame = !seen || (still.matches && now > changing) ? 0 : requestAnimationFrame(loop);
    };
    const resize = new ResizeObserver(() => {
      const ratio = Math.min(devicePixelRatio, 2);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * ratio));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * ratio));
      gl.viewport(0, 0, canvas.width, canvas.height);
      draw(performance.now());
    });
    resize.observe(canvas);
    frame = requestAnimationFrame(loop);
    const view = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      cancelAnimationFrame(frame);
      if (seen) frame = requestAnimationFrame(loop);
    });
    view.observe(canvas);
    const hour = new MutationObserver(() => {
      changing = performance.now() + 4000;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(loop);
    });
    hour.observe(document.documentElement, { attributes: true, attributeFilter: ['data-time'] });
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      view.disconnect();
      hour.disconnect();
      // Browsers keep only so many of these alive and drop the oldest, which would be the sky
      setTimeout(() => { if (!canvas.isConnected) gl.getExtension('WEBGL_lose_context')?.loseContext(); });
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
