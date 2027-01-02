import { useEffect, useRef } from 'react';
import { TbMessageCircle, TbMicrophone, TbMicrophoneOff, TbPhoneOff, TbVideo } from 'react-icons/tb';
import SkyBody from '../../scene/SkyBody';
import { clock } from '../limits/allowance';
import LiveCaption from '../parts/LiveCaption';
import Speaker from '../parts/Speaker';
import TopBar from '../parts/TopBar';
import Waves from '../parts/Waves';
import styles from '../assistant.module.css';

// Average loudness of an analyser frame, scaled so normal speech fills most of the range.
function loudness(data) {
  if (!data?.length) return 0;
  const voiced = Math.max(1, Math.floor(data.length * .5));
  let sum = 0;
  for (let i = 0; i < voiced; i += 1) sum += data[i];
  return Math.min(1, (sum / voiced / 255) * 2.2);
}

/** What the sun or moon acts out. */
function modeOf({ conversation, messages, isAwaiting, isStartingCall, isOnCall }) {
  if (isStartingCall || isAwaiting) return 'thinking';
  if (!isOnCall) return 'idle';
  if (conversation.isSpeaking) return 'speaking';
  return messages.at(-1)?.role === 'user' ? 'thinking' : 'listening';
}

function statusOf({ conversation, isAskingMic, isStartingCall, isOnCall }, mode) {
  if (isAskingMic) return 'Waiting for your microphone';
  if (isStartingCall) return 'Connecting';
  if (!isOnCall) return 'Ask me anything';
  if (conversation.isMuted && !conversation.isSpeaking) return 'Microphone muted';
  return { speaking: 'Speaking', thinking: 'Thinking' }[mode] ?? 'Listening';
}

export default function VoiceView({ assistant }) {
  const { conversation, messages, problem, voiceLeft, isAwaiting, isAskingMic, isStartingCall, isOnCall, startVoice, hangUp, close, toChat, toVideo } = assistant;
  const captions = useRef(null);
  const mode = modeOf(assistant);
  const isUsedUp = voiceLeft <= 0;

  useEffect(() => {
    // A spoken answer scrolls by itself, word by word
    if (!messages.at(-1)?.spoken) captions.current.scrollTo({ top: captions.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isAwaiting]);

  const getLevel = () => {
    if (!isOnCall) return 0;
    try {
      return loudness(conversation.isSpeaking ? conversation.getOutputByteFrequencyData() : conversation.getInputByteFrequencyData());
    } catch {
      return 0;
    }
  };

  return (
    <div className={styles.voice} data-voice={mode}>
      <TopBar note="AI voice. Answers may occasionally be wrong." onClose={close} />

      <SkyBody className={styles.orb} mode={mode} getLevel={getLevel} />
      <h2 className={styles.status} aria-live="polite">{statusOf(assistant, mode)}</h2>

      <div className={styles.captions} ref={captions} role="log" aria-label="Transcript" tabIndex={messages.length ? 0 : undefined}>
        {messages.length === 0 && (
          <p className={styles.hint}>
            {isOnCall ? 'Try “Walk me through your AI projects”.' : 'Talk with an AI version of me about my work.'}
          </p>
        )}
        {messages.map(({ role, text, eventId, spoken }, index) => (
          <p key={`${role}-${eventId ?? index}-${index}`} data-role={role} data-spoken={Boolean(spoken)}>
            <Speaker role={role} />
            {spoken ? <LiveCaption spoken={spoken} getLevel={getLevel} /> : text}
          </p>
        ))}
      </div>

      {problem && <p className={styles.error} role="alert">{problem}</p>}

      <div className={styles.controls}>
        {isOnCall ? (
          <>
            <button className={styles.secondary} type="button" aria-pressed={conversation.isMuted} onClick={() => conversation.setMuted(!conversation.isMuted)}>
              {conversation.isMuted ? <TbMicrophoneOff aria-hidden="true" /> : <TbMicrophone aria-hidden="true" />}
              {conversation.isMuted ? 'Unmute' : 'Mute'}
            </button>
            <button className={styles.end} type="button" onClick={hangUp}><TbPhoneOff aria-hidden="true" /> End</button>
          </>
        ) : (
          <button className={styles.start} type="button" onClick={startVoice} disabled={isAskingMic || isStartingCall || isUsedUp}>
            <Waves />
            {isUsedUp ? 'Limit reached' : isStartingCall ? 'Connecting' : 'Start talking'}
          </button>
        )}
        <button className={styles.secondary} type="button" onClick={toChat}><TbMessageCircle aria-hidden="true" /> Text</button>
        <button className={styles.secondary} type="button" onClick={toVideo}><TbVideo aria-hidden="true" /> Video</button>
      </div>
      <p className={styles.allowance}>{clock(voiceLeft)} left today</p>
    </div>
  );
}
