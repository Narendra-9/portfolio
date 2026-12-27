import { useEffect, useRef } from 'react';
import { call } from './call';

/** An empty space that the scene fills with its own sun or moon. */
export default function SkyBody({ mode = 'idle', getLevel, className }) {
  const ref = useRef(null);
  useEffect(() => {
    call.mode = mode;
    call.getLevel = getLevel;
  });
  useEffect(() => {
    const place = ref.current;
    call.place = place;
    call.changed();
    return () => {
      if (call.place === place) call.place = null;
      call.changed();
    };
  }, []);
  return <div ref={ref} className={className} aria-hidden="true" />;
}
