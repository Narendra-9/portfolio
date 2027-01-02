// The hill, in thousandths of the climb's width and height, so one drawing fits every screen.
// Each role stands on a point of it, oldest first.
export const points = [[100, 735], [360, 575], [630, 415], [885, 235]];
const before = [[-1600, 1040], [-170, 985]];
const after = [[1140, 600], [1700, 840], [2600, 960]]; // on wide screens it runs on past the page

const ease = (t) => t * t * (3 - 2 * t);
const rough = (x) => Math.sin(x * .046) * .5 + Math.sin(x * .105 + 2) * .32 + Math.sin(x * .225 + 1) * .2 + Math.sin(x * .47) * .07;

/** The ground from one point to the next: a small dip, then the climb. Its rough edge is flat at the points, where the roles stand. */
function stretch([x0, y0], [x1, y1]) {
  const count = Math.ceil((x1 - x0) / 5);
  return Array.from({ length: count }, (_, i) => {
    const t = i / count;
    const x = x0 + (x1 - x0) * t;
    const dip = y1 < y0 ? Math.sin(Math.PI * Math.min(1, t * 2.1)) * 26 : 0;
    return [x, y0 + (y1 - y0) * ease(t) + dip + rough(x) * 24 * Math.sin(Math.PI * t)];
  });
}
const line = (stops) => [...stops.slice(1).flatMap((stop, i) => stretch(stops[i], stop)), stops.at(-1)];
const path = (dots) => `M${dots.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`;

const whole = [...before, ...points, ...after];
export const hill = `${path(line(whole))}V1100H${before[0][0]}Z`;
export const trail = path(line(points));
