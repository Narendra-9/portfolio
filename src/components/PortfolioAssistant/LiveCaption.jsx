import { useEffect, useRef, useState } from "react";
import styles from "./PortfolioAssistant.module.css";

const same = (a, b) => a.said === b.said && a.words.length === b.words.length && a.stopped === b.stopped;

/** An answer whose words light up as they are heard. */
export default function LiveCaption({ spoken, getLevel }) {
  const [view, setView] = useState({ words: [], said: 0, stopped: false });
  const current = useRef(null);
  const level = useRef(getLevel);
  useEffect(() => { level.current = getLevel; });

  // Keeps running after the last known word, because more may still arrive
  useEffect(() => {
    const timer = setInterval(() => {
      const next = spoken.read(performance.now(), level.current() > .05);
      setView((now) => (same(now, next) ? now : next));
      if (next.stopped) clearInterval(timer);
    }, 40);
    return () => clearInterval(timer);
  }, [spoken]);

  // Keep the word being said in view, on the middle line
  useEffect(() => {
    const word = current.current;
    const log = word?.closest('[role="log"]');
    if (!log) return;
    const middle = word.getBoundingClientRect().top - log.getBoundingClientRect().top + log.scrollTop - log.clientHeight * .45;
    if (Math.abs(middle - log.scrollTop) > 8) log.scrollTo({ top: middle, behavior: "smooth" });
  }, [view.said]);

  return view.words.map((word, i) => (
    <span key={i} ref={i === view.said - 1 ? current : undefined} className={styles.word} data-said={i < view.said}>
      {word}{view.stopped && i === view.words.length - 1 ? "…" : ""}{" "}
    </span>
  ));
}
