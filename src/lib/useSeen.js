import { useEffect, useRef, useState } from 'react';

/** Turns true once, when the element comes into view. `margin` and `threshold` are IntersectionObserver's own. */
export function useSeen({ margin = '0px', threshold = 0 } = {}) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setSeen(true);
      watcher.disconnect();
    }, { rootMargin: margin, threshold });
    watcher.observe(ref.current);
    return () => watcher.disconnect();
  }, [margin, threshold]);

  return [ref, seen];
}
