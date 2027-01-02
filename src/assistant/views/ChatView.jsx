import { useEffect, useLayoutEffect, useRef } from 'react';
import { TbArrowUp, TbVideo } from 'react-icons/tb';
import SkyBody from '../../scene/SkyBody';
import Musing from '../parts/Musing';
import Speaker from '../parts/Speaker';
import TopBar from '../parts/TopBar';
import { toTurns } from '../words/transcript';
import Waves from '../parts/Waves';
import styles from '../assistant.module.css';

const suggestions = [
  'Walk me through your AI projects',
  'What have you owned end to end?',
  'Show me measurable impact',
];

/** An answer that comes into view word by word. */
function Unfolding({ text }) {
  return text.split(/(\s+)/).map((part, index) => (part.trim()
    ? <span className={styles.unfold} style={{ '--i': Math.min(index / 2, 60) }} key={index}>{part}</span>
    : part));
}

function Welcome({ onVoice, onVideo }) {
  return (
    <div className={styles.welcome}>
      <h2>Talk to AI me</h2>
      <p>It’s my real voice, cloned. <span>Ask me anything.</span></p>
      <div className={styles.calls}>
        <button className={styles.start} type="button" onClick={onVoice}><Waves /> Start talking</button>
        <button className={styles.secondary} type="button" onClick={onVideo}><TbVideo aria-hidden="true" /> Video call</button>
      </div>
    </div>
  );
}

function Messages({ messages, isWaiting }) {
  const log = useRef(null);
  const turns = toTurns(messages);
  const count = turns.length;

  // A new question goes straight to the top with room for its answer below, so nothing moves when that arrives
  useEffect(() => {
    if (count > 1) log.current.scrollTo({ top: log.current.scrollHeight, behavior: 'smooth' });
  }, [count]);

  return (
    <div className={styles.messages} ref={log} role="log" aria-label="Conversation" tabIndex={0}>
      {turns.map((turn, index) => (
        <div className={styles.turn} key={index}>
          {turn.map(({ role, text }, part) => (
            <p key={part} data-role={role}>
              <Speaker role={role} />
              {role === 'user' ? text : <Unfolding text={text} />}
            </p>
          ))}
          {index === count - 1 && isWaiting && <Musing />}
        </div>
      ))}
    </div>
  );
}

export default function ChatView({ assistant }) {
  const { messages, draft, setDraft, problem, isFresh, isAwaiting, isConnected, isConnecting, ask, askAgain, close, toVoice, toVideo } = assistant;
  const box = useRef(null);
  const input = useRef(null);
  const boxWas = useRef(null); // where the question box stood before the first question

  const submit = (question) => {
    boxWas.current = box.current.getBoundingClientRect().top;
    ask(question);
  };

  // With the first question the box glides down from the middle to its place under the answers
  useLayoutEffect(() => {
    const from = boxWas.current;
    boxWas.current = null;
    if (isFresh || from === null || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const moved = from - box.current.getBoundingClientRect().top;
    box.current.animate([{ transform: `translateY(${moved}px)` }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.22, 1, .36, 1)' });
  }, [isFresh]);

  useEffect(() => {
    // On a phone this would bring the keyboard up over the answer
    if (isConnected && matchMedia('(pointer: fine)').matches) input.current.focus();
  }, [isConnected]);

  return (
    <div className={styles.chat} data-fresh={isFresh}>
      <TopBar note="AI chat. It can make mistakes." onClose={close}>
        {!isFresh && <button className={`${styles.round} ${styles.tip}`} type="button" onClick={toVideo} aria-label="Video call"><TbVideo aria-hidden="true" /></button>}
      </TopBar>

      {/* The sun or moon also starts the call, as the button under it does */}
      <div className={styles.guide} onClick={isFresh ? toVoice : undefined}>
        <SkyBody mode={isAwaiting ? 'thinking' : 'idle'} />
      </div>

      {isFresh ? <Welcome onVoice={toVoice} onVideo={toVideo} /> : <Messages messages={messages} isWaiting={isAwaiting && !problem} />}

      {problem && (
        <div className={styles.problem} role="alert">
          <span>{problem}</span>
          <button className={styles.secondary} type="button" onClick={askAgain}>Try again</button>
        </div>
      )}

      <form className={styles.form} ref={box} onSubmit={(event) => { event.preventDefault(); submit(draft); }}>
        <label className={styles.srOnly} htmlFor="portfolio-question">Ask a question</label>
        <input
          id="portfolio-question"
          ref={input}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={isFresh ? 'Or type a question' : 'Ask me more'}
          autoComplete="off"
        />
        {!isFresh && <button className={`${styles.talk} ${styles.tip}`} type="button" onClick={toVoice} aria-label="Talk instead"><Waves /></button>}
        <button className={styles.send} type="submit" disabled={!draft.trim() || isConnecting || isAwaiting} aria-label="Send message">
          <TbArrowUp aria-hidden="true" />
        </button>
      </form>

      {isFresh && (
        <div className={styles.prompts}>
          {suggestions.map((question) => <button type="button" onClick={() => submit(question)} key={question}>{question}</button>)}
        </div>
      )}
    </div>
  );
}
