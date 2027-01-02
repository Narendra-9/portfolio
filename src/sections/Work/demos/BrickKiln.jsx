import { useState } from 'react';
import Frame from './Frame';
import demo from './demo.module.css';
import styles from './BrickKiln.module.css';

// Bihar numbers from the project's `results/metrics.json`, and four of its own example pictures
const kilns = [
  ['82%', 'of kilns found'],
  ['92%', 'of alerts were right'],
  ['2', 'false alarms on 734 km² of empty land'],
];
const photos = [
  { name: 'Two kilns', at: '100% 0', saw: 'Both found, on two sides of a village.' },
  { name: 'One kiln', at: '0 0', saw: 'Found, among hundreds of small fields.' },
  { name: 'A lookalike', at: '0 100%', saw: 'The kiln is found. A bright patch nearby fooled it, so a person would rule that one out.' },
  { name: 'A crowded spot', at: '100% 100%', saw: 'The hardest kind: kilns side by side. It found two, missed one and raised one false alarm.' },
];

export default function BrickKiln() {
  const [photo, setPhoto] = useState(0);
  const { at, saw } = photos[photo];
  return (
    <Frame title="Bihar from space, a region it never saw in training" note="Real results">
      <div className={styles.kilns}>
        <div className={styles.photo} role="img" aria-label={`Satellite photo of farmland with the AI’s marks. ${saw}`} style={{ backgroundPosition: at }} />
        <div>
          <div className={demo.choices}>
            {photos.map(({ name }, i) => <button key={name} type="button" aria-pressed={i === photo} onClick={() => setPhoto(i)}>{name}</button>)}
          </div>
          <p className={styles.saw} aria-live="polite">{saw}</p>
          <ul className={styles.key}><li>Kiln found</li><li>Kiln missed</li><li>False alarm</li></ul>
          <p className={styles.method}>Photos: <a href="https://huggingface.co/datasets/SustainabilityLabIITGN/SentinelKilnDB" target="_blank" rel="noreferrer">SentinelKilnDB</a>, IIT Gandhinagar, CC BY-NC 4.0, cropped and marked.</p>
        </div>
      </div>
      <dl className={styles.finals}>
        {kilns.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
    </Frame>
  );
}
