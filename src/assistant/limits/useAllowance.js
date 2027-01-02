import { useCallback, useEffect, useEffectEvent, useState } from 'react';

/**
 * Counts an allowance down while `running`, and calls `onUsedUp` once it is gone.
 * `refresh` reads it again, since another tab may have used some, and returns what is left.
 */
export function useAllowance({ key, limit, read, save }, running, onUsedUp) {
  const [left, setLeft] = useState(() => limit - read());
  const usedUp = useEffectEvent(onUsedUp);

  const refresh = useCallback(() => {
    const now = limit - read();
    setLeft(now);
    return now;
  }, [limit, read]);

  useEffect(() => {
    if (!running) return undefined;
    let last = Date.now();
    let over = false;
    const count = () => {
      const now = Date.now();
      const used = Math.min(limit, read() + Math.max(0, now - last));
      last = now;
      save(used);
      setLeft(limit - used);
      if (used >= limit && !over) {
        over = true;
        usedUp();
      }
    };
    const timer = setInterval(count, 1000);
    return () => {
      clearInterval(timer);
      if (!over) count(); // the last part of a second
    };
  }, [running, limit, read, save]);

  useEffect(() => {
    const sync = (event) => { if (event.key === key) refresh(); };
    addEventListener('storage', sync);
    return () => removeEventListener('storage', sync);
  }, [key, refresh]);

  return [left, refresh];
}
