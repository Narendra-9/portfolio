import { useEffect, useId, useRef, useState } from 'react';

const EDGE = 26; // px of curved glass around the rim
const BEND = 104; // px, twice the furthest that the rim looks inwards

// Only Chromium can run an SVG filter on what is behind an element. Others accept the rule and draw nothing.
const canBend = 'userAgentData' in navigator;

/** Draws which way each point of the glass looks: red for sideways, green for up and down, grey for straight through. */
function drawLens(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  const image = context.createImageData(width, height);
  const radius = height / 2;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      // From the nearest point on the line through the middle of the pill
      const dx = x + .5 - Math.max(radius, Math.min(width - radius, x + .5));
      const dy = y + .5 - radius;
      const far = Math.hypot(dx, dy) || 1;
      const into = Math.max(0, Math.min(1, 1 - (radius - far) / EDGE));
      const bend = 1 - Math.sqrt(1 - into * into); // the slope of a rounded edge
      const at = (y * width + x) * 4;
      image.data[at] = 128 - dx / far * bend * 127;
      image.data[at + 1] = 128 - dy / far * bend * 127;
      image.data[at + 2] = 128;
      image.data[at + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

/** A pill of liquid glass, for behind something. Its rim bends what passes under it. */
export default function Glass({ className }) {
  const ref = useRef(null);
  const id = `glass${useId().replace(/[^a-z0-9]/gi, '')}`;
  const [lens, setLens] = useState(null);

  useEffect(() => {
    if (!canBend) return undefined;
    const observer = new ResizeObserver(() => {
      const width = Math.round(ref.current.offsetWidth);
      const height = Math.round(ref.current.offsetHeight);
      if (width && height) setLens({ width, height, map: drawLens(width, height) });
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {lens && (
        <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
          <filter id={id} x="0" y="0" width={lens.width} height={lens.height} filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feImage href={lens.map} x="0" y="0" width={lens.width} height={lens.height} preserveAspectRatio="none" result="lens" />
            <feGaussianBlur in="SourceGraphic" stdDeviation="1.8" result="soft" />
            <feDisplacementMap in="soft" in2="lens" scale={BEND} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
      )}
      <span ref={ref} className={className} style={lens && { '--lens': `url(#${id})` }} data-bends={Boolean(lens)} aria-hidden="true" />
    </>
  );
}
