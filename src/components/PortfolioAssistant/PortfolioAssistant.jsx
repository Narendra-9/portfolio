import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ConversationProvider, useConversation } from "@elevenlabs/react";
import {
  TbArrowUp,
  TbMessageCircle,
  TbMicrophone,
  TbMicrophoneOff,
  TbPhoneOff,
  TbVideo,
  TbX,
} from "react-icons/tb";
import { call } from "../call";
import SkyBody from "../SkyBody";
import LiveCaption from "./LiveCaption";
import Musing from "./Musing";
import Waves from "./Waves";
import { createSpokenWords, hasWords } from "./spokenWords";
import { spokenText } from "./spokenText";
import styles from "./PortfolioAssistant.module.css";

const loadVideoAvatar = () => import("./VideoAvatar");
const VideoAvatar = lazy(loadVideoAvatar);

const AGENT_ID =
  import.meta.env.VITE_ELEVENLABS_AGENT_ID ||
  "agent_3501m2k3raesf7k978fkgxmkvsfz";

const DAILY_VOICE_LIMIT_MS = 5 * 60 * 1000;
const VOICE_USAGE_STORAGE_KEY = "narendra-portfolio-voice-usage-v1";

function getLocalDateKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function readVoiceUsage() {
  if (typeof window === "undefined") return 0;

  try {
    const stored = JSON.parse(window.localStorage.getItem(VOICE_USAGE_STORAGE_KEY));
    if (stored?.date !== getLocalDateKey()) return 0;
    return Math.max(0, Math.min(DAILY_VOICE_LIMIT_MS, Number(stored.usedMs) || 0));
  } catch {
    return 0;
  }
}

function saveVoiceUsage(usedMs) {
  try {
    window.localStorage.setItem(
      VOICE_USAGE_STORAGE_KEY,
      JSON.stringify({
        date: getLocalDateKey(),
        usedMs: Math.max(0, Math.min(DAILY_VOICE_LIMIT_MS, usedMs)),
      }),
    );
  } catch {
    // The conversation still works when storage is unavailable.
  }
}

function formatVoiceTime(milliseconds) {
  const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

const quickPrompts = [
  "Walk me through your AI projects",
  "What have you owned end to end?",
  "Show me measurable impact",
];

// What the text chat starts with
const opening = (question) => (question ? [{ role: "user", text: question, eventId: "asked", pending: true }] : []);

// Average loudness of an analyser frame, scaled so normal speech fills most of the range.
function loudness(data) {
  if (!data?.length) return 0;
  const voiced = Math.max(1, Math.floor(data.length * .5));
  let sum = 0;
  for (let i = 0; i < voiced; i += 1) sum += data[i];
  return Math.min(1, (sum / voiced / 255) * 2.2);
}

function PortfolioAssistantExperience({ request }) {
  const [isOpen, setIsOpen] = useState(false);
  const [assistantView, setAssistantView] = useState("chat");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [isAwaitingResponse, setIsAwaitingResponse] = useState(false);
  const [queued, setQueued] = useState(""); // a question from the page, until it is sent
  const [greeted, setGreeted] = useState(false);
  const [localError, setLocalError] = useState("");
  const [sessionMode, setSessionMode] = useState(null);
  const [isAskingMic, setIsAskingMic] = useState(false);
  const micRequest = useRef(0);
  const [callDue, setCallDue] = useState(false); // a call to start once the text session has closed
  const [voiceUsedMs, setVoiceUsedMs] = useState(readVoiceUsage);
  const inputRef = useRef(null);
  const formRef = useRef(null);
  const formWas = useRef(null); // where the question box stood before the first question
  const conversationRef = useRef(null);
  const voiceTranscriptRef = useRef(null);
  const answers = useRef(new Map()); // the spoken answers of this call, by event id
  const interruptedAt = useRef(0);

  const stopCaptions = () => answers.current.forEach((spoken) => spoken.stop(performance.now()));

  // The finished text of an answer only arrives once it is nearly over, but the timing of its words comes ahead of the voice
  const followVoice = ({ event_id: id, alignment }) => {
    if (!alignment?.chars?.length || id < interruptedAt.current) return;
    let spoken = answers.current.get(id);
    if (!spoken) {
      spoken = createSpokenWords();
      answers.current.set(id, spoken);
      setMessages((current) => [...current, { role: "assistant", text: "", eventId: id, spoken }]);
    }
    spoken.add(alignment, performance.now());
  };

  // What the visitor is saying, before the sentence is finished
  const followVisitor = ({ user_transcript: text, event_id: id }) => {
    if (!hasWords(text)) return;
    setMessages((current) => [...current.filter((item) => !item.live), { role: "user", text, eventId: id, live: true }]);
  };

  const conversation = useConversation({
    onConnect: () => setLocalError(""),
    onIncomingEvent: (event) => {
      if (event.type === "audio") followVoice(event.audio_event);
      if (event.type === "tentative_user_transcript") followVisitor(event.tentative_user_transcription_event);
    },
    onInterruption: ({ event_id: id }) => {
      interruptedAt.current = id;
      stopCaptions();
    },
    onDisconnect: () => {
      stopCaptions();
      setIsAwaitingResponse(false);
      setSessionMode(null);
    },
    onMessage: (message) => {
      const role = message.role === "agent" || message.source === "ai" ? "assistant" : "user";
      if (role === "assistant" && queued) {
        // The visitor has already asked something, so skip the greeting and send that
        setGreeted(true);
        return;
      }
      setMessages((all) => {
        const current = role === "user" ? all.filter((item) => !item.live) : all;
        if (role === "user") {
          if (!hasWords(message.message)) return current;
          const pendingIndex = current.findIndex(
            (item) => item.role === "user" && item.pending && item.text === message.message,
          );

          if (pendingIndex !== -1) {
            return current.map((item, index) =>
              index === pendingIndex
                ? { ...item, pending: false, eventId: message.event_id }
                : item,
            );
          }
        }

        if (role === "assistant" && current.some((item) => item.spoken && item.eventId === message.event_id)) {
          return current.map((item) => (item.spoken && item.eventId === message.event_id
            ? { ...item, text: `${item.text} ${spokenText(message.message)}`.trim() }
            : item));
        }

        return [
          ...current,
          { role, text: role === "assistant" ? spokenText(message.message) : message.message, eventId: message.event_id, pending: false },
        ];
      });
      if (role === "assistant") setIsAwaitingResponse(false);
    },
    onError: (error) => {
      setLocalError(typeof error === "string" ? error : "The conversation could not be started.");
      setIsAwaitingResponse(false);
      setSessionMode(null);
    },
  });

  const isConnected = conversation.status === "connected";
  const isConnecting = conversation.status === "connecting";
  const endSession = conversation.endSession;
  const isFresh = !messages.some(({ role }) => role === "user"); // nothing asked yet

  // An answer to an older microphone prompt must not start a call the visitor has left
  const dropMicRequest = useCallback(() => {
    micRequest.current += 1;
    setIsAskingMic(false);
  }, []);

  const startTextSession = useCallback((question = "") => {
    if (isConnected || isConnecting) return;
    // Asked again after a lost connection, it is already the last line
    setMessages((current) => [...(current.at(-1)?.text === question ? current.slice(0, -1) : current), ...opening(question)]);
    setQueued(question);
    setIsAwaitingResponse(Boolean(question));
    setGreeted(false);
    setLocalError("");
    setSessionMode("text");
    conversation.startSession({ textOnly: true, connectionType: "websocket" });
  }, [conversation, isConnected, isConnecting]);

  const startVoiceSession = async () => {
    if (isConnected || isConnecting) return;
    setMessages([]);
    answers.current.clear();
    interruptedAt.current = 0;
    setLocalError("");

    const latestUsage = readVoiceUsage();
    setVoiceUsedMs(latestUsage);
    if (latestUsage >= DAILY_VOICE_LIMIT_MS) {
      setLocalError("You’ve used today’s five-minute voice allowance. Voice chat resets tomorrow.");
      return;
    }

    dropMicRequest();
    const asked = micRequest.current;
    setIsAskingMic(true);
    try {
      const permissionStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      permissionStream.getTracks().forEach((track) => track.stop());
      if (asked !== micRequest.current) return;
      setIsAskingMic(false);
      setSessionMode("voice");
      conversation.startSession({ textOnly: false, connectionType: "webrtc" });
    } catch (error) {
      if (asked !== micRequest.current) return;
      setIsAskingMic(false);
      setSessionMode(null);
      setLocalError(
        error?.name === "NotAllowedError"
          ? "Allow the microphone to talk with me, or choose Text."
          : "I could not access your microphone. Please check your browser settings and try again.",
      );
    }
  };

  const endConversation = useCallback(() => {
    dropMicRequest();
    if (conversation.status !== "disconnected") endSession();
    setIsAwaitingResponse(false);
  }, [conversation.status, dropMicRequest, endSession]);

  const closeAssistant = useCallback(() => {
    endConversation();
    setCallDue(false);
    setIsOpen(false);
    setLocalError("");
  }, [endConversation]);

  const openAssistant = ({ view, question = "", send = false }) => {
    if (view === "video") endConversation();
    setAssistantView(view);
    setInput(send ? "" : question);
    setQueued(send ? question : "");
    setMessages(opening(send ? question : ""));
    setIsAwaitingResponse(send);
    setIsOpen(true);
    setLocalError("");
    setVoiceUsedMs(readVoiceUsage());
    if (view === "chat" && send) window.setTimeout(startTextSession, 0, question);
    // Choosing to talk is the go-ahead, so the call starts by itself
    if (view === "voice") window.setTimeout(startVoiceSession, 0);
  };

  const handledRequest = useRef(null);
  useEffect(() => {
    if (handledRequest.current === request) return;
    handledRequest.current = request;
    openAssistant(request);
  });

  const switchToChat = () => {
    // Hangs up as well, or the voice would go on behind the text
    endConversation();
    setCallDue(false);
    setLocalError("");
    setAssistantView("chat");
  };

  const switchToVoice = () => {
    setQueued("");
    setLocalError("");
    setAssistantView("voice");
    if (sessionMode === "voice") return; // still on the call
    endConversation();
    setCallDue(true);
  };

  useEffect(() => {
    if (!callDue || isConnected || isConnecting) return;
    setCallDue(false);
    startVoiceSession();
  });

  const switchToVideo = () => {
    setQueued("");
    endConversation();
    setAssistantView("video");
  };

  const askQuestion = (question) => {
    const trimmedQuestion = question.trim();
    if (!trimmedQuestion || isConnecting || isAwaitingResponse) return;

    formWas.current = formRef.current?.getBoundingClientRect().top ?? null;
    if (!isConnected) {
      // Nothing connects until there is something to ask
      setInput("");
      startTextSession(trimmedQuestion);
      return;
    }

    const localMessage = {
      role: "user",
      text: trimmedQuestion,
      eventId: `local-${Date.now()}`,
      pending: true,
    };
    setMessages((current) => [...current, localMessage]);

    try {
      conversation.sendUserMessage(trimmedQuestion);
      setInput("");
      setIsAwaitingResponse(true);
    } catch {
      setLocalError("Your message could not be sent. Please try again.");
      setIsAwaitingResponse(false);
    }
  };

  // A question from the page is already on screen. It goes out as soon as the greeting shows the AI is ready.
  useEffect(() => {
    if (!queued || !isConnected || !greeted) return;
    setQueued("");
    try {
      conversation.sendUserMessage(queued);
    } catch {
      setLocalError("Your message could not be sent. Please try again.");
      setIsAwaitingResponse(false);
    }
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    askQuestion(input);
  };

  useEffect(() => {
    if (!isOpen) return undefined;

    // The page itself scrolls on the root, so that is what has to hold still behind the conversation
    const { style } = document.documentElement;
    const previousOverflow = style.overflow;
    style.overflow = "hidden";
    return () => { style.overflow = previousOverflow; };
  }, [isOpen]);

  // The sky clears for a call and stays quiet behind text
  useEffect(() => {
    if (!isOpen) return undefined;
    document.documentElement.dataset.talking = assistantView === "chat" && isFresh ? "welcome" : assistantView;
    call.changed();
    return () => {
      delete document.documentElement.dataset.talking;
      call.changed();
    };
  }, [isOpen, assistantView, isFresh]);

  // With the first question the box glides down from the middle to its place under the answers
  useLayoutEffect(() => {
    const from = formWas.current;
    formWas.current = null;
    if (isFresh || from === null || !formRef.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const moved = from - formRef.current.getBoundingClientRect().top;
    formRef.current.animate([{ transform: `translateY(${moved}px)` }, { transform: "none" }], { duration: 700, easing: "cubic-bezier(.22, 1, .36, 1)" });
  }, [isFresh]);

  useEffect(() => {
    // On a phone this would bring the keyboard up over the answer
    if (assistantView === "chat" && isOpen && isConnected && matchMedia("(pointer: fine)").matches) inputRef.current?.focus();
  }, [assistantView, isConnected, isOpen]);

  useEffect(() => {
    // A spoken answer scrolls by itself, word by word
    const captions = voiceTranscriptRef.current;
    if (!messages.at(-1)?.spoken) captions?.scrollTo({ top: captions.scrollHeight, behavior: "smooth" });
  }, [messages, isAwaitingResponse]);

  // In text, a new question goes straight to the top with room for its answer below, so nothing moves when that arrives
  const turns = [];
  messages.forEach((message) => {
    if (message.role === "user") turns.push([message]);
    else if (message.text) turns.at(-1)?.push(message);
  });
  const turnCount = turns.length;
  useEffect(() => {
    const chat = conversationRef.current;
    if (turnCount > 1) chat?.scrollTo({ top: chat.scrollHeight, behavior: "smooth" });
  }, [turnCount]);

  const isVoiceConnected = isConnected && sessionMode === "voice";
  const remainingVoiceMs = Math.max(0, DAILY_VOICE_LIMIT_MS - voiceUsedMs);
  const isVoiceLimitReached = remainingVoiceMs === 0;

  useEffect(() => {
    if (!isVoiceConnected) return undefined;

    let lastTick = Date.now();
    let limitHandled = false;
    const updateUsage = () => {
      const now = Date.now();
      const elapsed = Math.max(0, now - lastTick);
      lastTick = now;
      const nextUsage = Math.min(DAILY_VOICE_LIMIT_MS, readVoiceUsage() + elapsed);

      saveVoiceUsage(nextUsage);
      setVoiceUsedMs(nextUsage);

      if (nextUsage >= DAILY_VOICE_LIMIT_MS && !limitHandled) {
        limitHandled = true;
        setLocalError("You’ve reached today’s five-minute voice limit. Voice chat resets tomorrow.");
        endSession();
      }
    };

    const intervalId = window.setInterval(updateUsage, 1000);
    return () => {
      window.clearInterval(intervalId);
      if (!limitHandled) updateUsage();
    };
  }, [endSession, isVoiceConnected]);

  useEffect(() => {
    const syncUsage = (event) => {
      if (event.key === VOICE_USAGE_STORAGE_KEY) setVoiceUsedMs(readVoiceUsage());
    };
    window.addEventListener("storage", syncUsage);
    return () => window.removeEventListener("storage", syncUsage);
  }, []);

  useEffect(() => {
    const preload = () => loadVideoAvatar().catch(() => {});
    if ("requestIdleCallback" in window) {
      const idleId = window.requestIdleCallback(preload, { timeout: 1500 });
      return () => window.cancelIdleCallback(idleId);
    }

    const timeoutId = window.setTimeout(preload, 800);
    return () => window.clearTimeout(timeoutId);
  }, []);

  const connectingVoice = isConnecting || (isConnected && sessionMode === "text");
  const lastMessage = messages.at(-1);
  const orbMode = connectingVoice || isAwaitingResponse
    ? "thinking"
    : !isConnected
      ? "idle"
      : conversation.isSpeaking
        ? "speaking"
        : isVoiceConnected && lastMessage?.role === "user"
          ? "thinking"
          : isVoiceConnected ? "listening" : "idle";
  const voiceStatus = isAskingMic
    ? "Waiting for your microphone"
    : connectingVoice
    ? "Connecting"
    : !isVoiceConnected
      ? "Ask me anything"
      : conversation.isMuted && !conversation.isSpeaking
        ? "Microphone muted"
        : { speaking: "Speaking", thinking: "Thinking", listening: "Listening" }[orbMode] ?? "Listening";

  const getLevel = () => {
    if (!isVoiceConnected) return 0;
    try {
      return loudness(conversation.isSpeaking
        ? conversation.getOutputByteFrequencyData()
        : conversation.getInputByteFrequencyData());
    } catch {
      return 0;
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <AssistantDialog
      label={{ video: "Video conversation", voice: "Voice conversation", chat: "Text chat" }[assistantView]}
      view={assistantView}
      onClose={closeAssistant}
    >
      {assistantView === "video" ? (
        <Suspense fallback={<p className={styles.loading}>Preparing video</p>}>
          <VideoAvatar onClose={closeAssistant} onTalk={switchToVoice} onText={switchToChat} />
        </Suspense>
      ) : assistantView === "voice" ? (
        <div className={styles.voice} data-voice={orbMode}>
          <header className={styles.top}>
            <p>AI voice. Answers may occasionally be wrong.</p>
            <button className={styles.round} type="button" onClick={closeAssistant} aria-label="Close"><TbX aria-hidden="true" /></button>
          </header>

          <SkyBody className={styles.orb} mode={orbMode} getLevel={getLevel} />
          <h2 className={styles.status} aria-live="polite">{voiceStatus}</h2>

          <div className={styles.captions} ref={voiceTranscriptRef} role="log" aria-label="Transcript" tabIndex={messages.length ? 0 : undefined}>
            {messages.length === 0 ? (
              <p className={styles.hint}>
                {isVoiceConnected ? "Try “Walk me through your AI projects”." : "Talk with an AI version of me about my work."}
              </p>
            ) : messages.map((message, index) => (
              <p key={`${message.role}-${message.eventId ?? index}-${index}`} data-role={message.role} data-spoken={Boolean(message.spoken)}>
                <span className={styles.srOnly}>{message.role === "user" ? "You: " : "Narendra: "}</span>
                {message.spoken ? <LiveCaption spoken={message.spoken} getLevel={getLevel} /> : message.text}
              </p>
            ))}
          </div>

          {localError && <p className={styles.error} role="alert">{localError}</p>}

          <div className={styles.controls}>
            {isVoiceConnected ? (
              <>
                <button className={styles.secondary} type="button" aria-pressed={conversation.isMuted} onClick={() => conversation.setMuted(!conversation.isMuted)}>
                  {conversation.isMuted ? <TbMicrophoneOff aria-hidden="true" /> : <TbMicrophone aria-hidden="true" />}
                  {conversation.isMuted ? "Unmute" : "Mute"}
                </button>
                <button className={styles.end} type="button" onClick={endConversation}>
                  <TbPhoneOff aria-hidden="true" /> End
                </button>
              </>
            ) : (
              <button className={styles.start} type="button" onClick={startVoiceSession} disabled={isAskingMic || connectingVoice || isVoiceLimitReached}>
                <Waves />
                {isVoiceLimitReached ? "Limit reached" : connectingVoice ? "Connecting" : "Start talking"}
              </button>
            )}
            <button className={styles.secondary} type="button" onClick={switchToChat}>
              <TbMessageCircle aria-hidden="true" /> Text
            </button>
            <button className={styles.secondary} type="button" onClick={switchToVideo}>
              <TbVideo aria-hidden="true" /> Video
            </button>
          </div>
          <p className={styles.allowance}>{formatVoiceTime(remainingVoiceMs)} left today</p>
        </div>
      ) : (
        <div className={styles.chat} data-fresh={isFresh}>
          <header className={styles.top}>
            <p>AI chat. It can make mistakes.</p>
            {!isFresh && <button className={styles.round} type="button" onClick={switchToVideo} aria-label="Video call" title="Video call"><TbVideo aria-hidden="true" /></button>}
            <button className={styles.round} type="button" onClick={closeAssistant} aria-label="Close"><TbX aria-hidden="true" /></button>
          </header>

          {/* The sun or moon also starts the call, as the button under it does */}
          <div className={styles.guide} onClick={isFresh ? switchToVoice : undefined}>
            <SkyBody mode={isAwaitingResponse ? "thinking" : "idle"} />
          </div>

          {isFresh ? (
            <div className={styles.welcome}>
              <h2>Talk to AI me</h2>
              <p>It’s my real voice, cloned. <span>Ask me anything.</span></p>
              <div className={styles.calls}>
                <button className={styles.start} type="button" onClick={switchToVoice}><Waves /> Start talking</button>
                <button className={styles.secondary} type="button" onClick={switchToVideo}><TbVideo aria-hidden="true" /> Video call</button>
              </div>
            </div>
          ) : (
            <div className={styles.messages} ref={conversationRef} role="log" aria-label="Conversation" tabIndex={0}>
              {turns.map((turn, index) => (
                <div className={styles.turn} key={index}>
                  {turn.map((message, part) => (
                    <p key={part} data-role={message.role}>
                      <span className={styles.srOnly}>{message.role === "user" ? "You: " : "Narendra: "}</span>
                      {message.role === "user" ? message.text : <Unfolding text={message.text} />}
                    </p>
                  ))}
                  {index === turnCount - 1 && isAwaitingResponse && !localError && <Musing />}
                </div>
              ))}
            </div>
          )}

          {localError && (
            <div className={styles.problem} role="alert">
              <span>{localError}</span>
              <button className={styles.secondary} type="button" onClick={() => { setLocalError(""); if (messages.at(-1)?.role === "user") startTextSession(messages.at(-1).text); }}>Try again</button>
            </div>
          )}

          <form className={styles.form} ref={formRef} onSubmit={handleSubmit}>
            <label className={styles.srOnly} htmlFor="portfolio-question">Ask a question</label>
            <input
              id="portfolio-question"
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder={isFresh ? "Or type a question" : "Ask me more"}
              autoComplete="off"
            />
            {!isFresh && <button className={styles.talk} type="button" onClick={switchToVoice} aria-label="Talk instead"><Waves /><span>Talk</span></button>}
            <button className={styles.send} type="submit" disabled={!input.trim() || isConnecting || isAwaitingResponse} aria-label="Send message">
              <TbArrowUp aria-hidden="true" />
            </button>
          </form>

          {isFresh && (
            <div className={styles.prompts}>
              {quickPrompts.map((prompt) => (
                <button type="button" onClick={() => askQuestion(prompt)} key={prompt}>{prompt}</button>
              ))}
            </div>
          )}
        </div>
      )}
    </AssistantDialog>,
    document.body,
  );
}

/** An answer that comes into view word by word. */
function Unfolding({ text }) {
  return text.split(/(\s+)/).map((part, index) => (part.trim()
    ? <span className={styles.unfold} style={{ "--i": Math.min(index / 2, 60) }} key={index}>{part}</span>
    : part));
}

function AssistantDialog({ label, view, onClose, children }) {
  const ref = useRef(null);
  // Closing it before it is removed returns focus to the button that opened it
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={ref} className={styles.dialog} data-view={view} aria-label={label} onCancel={(event) => { event.preventDefault(); onClose(); }}>
      {children}
    </dialog>
  );
}

export default function PortfolioAssistant({ request }) {
  return (
    <ConversationProvider agentId={AGENT_ID}>
      <PortfolioAssistantExperience request={request} />
    </ConversationProvider>
  );
}
