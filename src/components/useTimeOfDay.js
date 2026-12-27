import { useEffect, useLayoutEffect, useState } from 'react';

export const times = ['morning', 'afternoon', 'evening', 'night'];

function timeNow() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 11) return 'morning';
  if (hour >= 11 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 20) return 'evening';
  return 'night';
}

/** Follows the visitor's clock until they pick a time themselves. A reload returns to the clock. */
export function useTimeOfDay() {
  const [clock, setClock] = useState(timeNow);
  const [chosen, choose] = useState(null);

  useEffect(() => {
    const check = () => setClock(timeNow());
    const timer = setInterval(check, 30000);
    document.addEventListener('visibilitychange', check);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, []);

  const time = chosen ?? clock;
  useLayoutEffect(() => { document.documentElement.dataset.time = time; }, [time]);

  return [time, choose];
}
