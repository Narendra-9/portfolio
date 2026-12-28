import { useEffect, useState } from "react";
import styles from "./PortfolioAssistant.module.css";

// Said to the visitor, before the answer. A line such as "Clearing the clouds" reads as the
// answer itself, so each one has to make sense after "What do you do at Endava?"
const lines = [
  "Let me think",
  "Give me a second",
  "Hmm, where do I start",
  "Let me find the right words",
  "Let me put this simply",
  "Let me keep this short",
  "Let me skip the boring parts",
  "Let me check my facts first",
  "Okay, let me get this right",
  "One moment, I’m on it",
];
const EACH = 2200;

// Dealt like cards: none comes back until all have been seen, nor twice in a row
let deck = [];
let latest = "";
function deal() {
  if (!deck.length) {
    deck = lines.filter((line) => line !== latest);
    for (let i = deck.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
  }
  latest = deck.pop();
  return latest;
}

/** What the AI is up to while its answer is on the way. */
export default function Musing() {
  const [line, setLine] = useState("");
  useEffect(() => {
    const next = () => setLine(deal());
    const first = window.setTimeout(next, 0);
    const timer = window.setInterval(next, EACH);
    return () => { window.clearTimeout(first); window.clearInterval(timer); };
  }, []);

  return (
    <p className={styles.waiting} role="status">
      <span className={styles.srOnly}>Thinking</span>
      <span className={styles.musing} key={line} aria-hidden="true">{line && `${line}…`}</span>
    </p>
  );
}
