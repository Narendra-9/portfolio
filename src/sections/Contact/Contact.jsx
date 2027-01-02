import { useEffect, useRef } from 'react';
import { TbBrandGithub, TbBrandInstagram, TbBrandLinkedin, TbFileText, TbHeartFilled } from 'react-icons/tb';
import { email, links } from '../../data/links';
import SkyButton from '../../scene/controls/SkyButton';
import TimeSwitch from '../../scene/controls/TimeSwitch';
import shared from '../../styles/shared.module.css';
import Signature from './Signature';
import styles from './Contact.module.css';

const icons = { LinkedIn: TbBrandLinkedin, GitHub: TbBrandGithub, Instagram: TbBrandInstagram, Resume: TbFileText };

/** The page ends as it began, with the sun or moon to talk to. `onArrive` says whether the sky is clear for it. */
export default function Contact({ onAsk, time, onTime, at, away, onArrive }) {
  const section = useRef(null);
  const copy = useRef(null);
  const words = useRef(null);

  // The sky stays put while the page moves, so wait until the page has all but landed and its text is out of the way
  useEffect(() => {
    const look = () => {
      const landed = section.current.getBoundingClientRect().top < innerHeight * .22;
      const text = copy.current.getBoundingClientRect();
      const label = words.current.getBoundingClientRect();
      const body = words.current.parentElement.getBoundingClientRect();
      onArrive(landed && (text.right < label.left || text.bottom < body.top));
    };
    look();
    addEventListener('scroll', look, { passive: true });
    addEventListener('resize', look);
    return () => {
      removeEventListener('scroll', look);
      removeEventListener('resize', look);
    };
  }, [at, onArrive]);

  return (
    <section ref={section} className={styles.contact} id="contact" aria-labelledby="contact-title">
      <div>
        <div ref={copy} className={styles.copy}>
          <h2 id="contact-title">Get in touch</h2>
          <p><a className={shared.link} href={`mailto:${email}`}>{email}</a></p>
          <nav aria-label="Profiles">
            {links.map(({ label, href }) => {
              const Icon = icons[label];
              return <a key={label} href={href} target="_blank" rel="noreferrer"><Icon aria-hidden="true" />{label}</a>;
            })}
          </nav>
        </div>
      </div>
      <SkyButton at={at} away={away} words={words} aside="Replies faster than my email." onClick={() => onAsk('chat')} />
      <footer>
        <div>
          <p>Made with <TbHeartFilled className={styles.heart} role="img" aria-label="love" /> by</p>
          <Signature />
        </div>
        <TimeSwitch time={time} onChange={onTime} />
      </footer>
    </section>
  );
}
