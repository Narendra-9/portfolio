const steps = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };

/** The tab an arrow key leads to, going round at the ends. Null for any other key. */
export function tabAfter(event, current, count) {
  const step = steps[event.key];
  if (!step) return null;
  event.preventDefault();
  return (current + step + count) % count;
}
