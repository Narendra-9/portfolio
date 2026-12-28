import { useCallback, useEffect, useRef, useState } from "react";
import { AnamEvent, createClient } from "@anam-ai/js-sdk";
import {
  TbMessageCircle,
  TbMicrophone,
  TbMicrophoneOff,
  TbPhoneOff,
  TbVideo,
  TbX,
} from "react-icons/tb";
import SkyBody from "../SkyBody";
import Waves from "./Waves";
import { spokenText } from "./spokenText";
import styles from "./PortfolioAssistant.module.css";

const VIDEO_ELEMENT_ID = "narendra-anam-avatar-video";
const DAILY_VIDEO_LIMIT_MS = 3 * 60 * 1000;
const VIDEO_USAGE_STORAGE_KEY = "narendra-portfolio-video-usage-v1";
const SESSION_TOKEN_REFRESH_MS = 10 * 60 * 1000;

function getLocalDateKey() {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}

function readVideoUsage() {
  if (typeof window === "undefined") return 0;

  try {
    const stored = JSON.parse(window.localStorage.getItem(VIDEO_USAGE_STORAGE_KEY));
    if (stored?.date !== getLocalDateKey()) return 0;
    return Math.max(0, Math.min(DAILY_VIDEO_LIMIT_MS, Number(stored.usedMs) || 0));
  } catch {
    return 0;
  }
}

function saveVideoUsage(usedMs) {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(
      VIDEO_USAGE_STORAGE_KEY,
      JSON.stringify({
        date: getLocalDateKey(),
        usedMs: Math.max(0, Math.min(DAILY_VIDEO_LIMIT_MS, usedMs)),
      }),
    );
  } catch {
    // Video chat still works when local storage is unavailable.
  }
}

function upsertTranscript(current, event) {
  const index = current.findIndex((message) => message.id === event.id);
  const role = event.role === "user" ? "user" : "assistant";

  if (index === -1) {
    return [
      ...current,
      {
        id: event.id,
        role,
        text: event.content,
        interrupted: event.interrupted,
      },
    ];
  }

  const next = [...current];
  next[index] = {
    ...next[index],
    text: `${next[index].text}${event.content}`,
    interrupted: event.interrupted,
  };
  return next;
}

export default function VideoAvatar({ onClose, onTalk, onText }) {
  const clientRef = useRef(null);
  const preparedAtRef = useRef(0);
  const transcriptRef = useRef(null);
  const endingRef = useRef(false);
  const [status, setStatus] = useState("preparing");
  const [conversationState, setConversationState] = useState("Preparing secure session");
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState("");
  const [isMuted, setIsMuted] = useState(false);
  const [usedMs, setUsedMs] = useState(readVideoUsage);
  const [ratio, setRatio] = useState(1.5); // width over height of the avatar's picture

  const stopSession = useCallback(async ({ preserveError = false } = {}) => {
    endingRef.current = true;
    const activeClient = clientRef.current;
    clientRef.current = null;
    preparedAtRef.current = 0;

    if (activeClient?.isStreaming()) {
      try {
        await activeClient.stopStreaming();
      } catch {
        // The remote side may already have closed the WebRTC session.
      }
    }

    setStatus("ended");
    setConversationState("Conversation ended");
    setIsMuted(false);
    if (!preserveError) setError("");
  }, []);

  const prepareSession = useCallback(async () => {
    setStatus("preparing");
    setConversationState("Preparing secure session");
    setError("");
    endingRef.current = false;

    const response = await fetch("/api/avatar-session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data.sessionToken) {
      throw new Error(data.error || "Video chat could not be prepared.");
    }

    const anamClient = createClient(data.sessionToken);

    anamClient.addListener(AnamEvent.MESSAGE_STREAM_EVENT_RECEIVED, (event) => {
      setMessages((current) => upsertTranscript(current, event));
      setConversationState(event.role === "user" ? "Listening to you" : "Narendra is speaking");
      if (event.endOfSpeech) setConversationState("Ready for your question");
    });
    anamClient.addListener(AnamEvent.USER_SPEECH_STARTED, () => {
      setConversationState("Listening to you");
    });
    anamClient.addListener(AnamEvent.USER_SPEECH_ENDED, () => {
      setConversationState("Thinking");
    });
    anamClient.addListener(AnamEvent.VIDEO_PLAY_STARTED, () => {
      setStatus("connected");
      setConversationState("Ready for your question");
    });
    anamClient.addListener(AnamEvent.MIC_PERMISSION_DENIED, () => {
      setError("Microphone permission is required for the video conversation.");
    });
    anamClient.addListener(AnamEvent.CONNECTION_CLOSED, () => {
      if (!endingRef.current) {
        setStatus("ended");
        setConversationState("Connection closed");
      }
    });

    clientRef.current = anamClient;
    preparedAtRef.current = Date.now();
    setStatus("ready");
    setConversationState("Ready to start");
    return anamClient;
  }, []);

  const showPreparationError = useCallback((prepareError) => {
    setStatus("error");
    setConversationState("Video unavailable");
    setError(prepareError instanceof Error ? prepareError.message : "Video chat could not be prepared.");
  }, []);
  const retryPreparation = () => prepareSession().catch(showPreparationError);

  useEffect(() => {
    let cancelled = false;

    prepareSession().catch((prepareError) => {
      if (!cancelled) showPreparationError(prepareError);
    });

    return () => {
      cancelled = true;
      endingRef.current = true;
      const activeClient = clientRef.current;
      clientRef.current = null;
      if (activeClient?.isStreaming()) activeClient.stopStreaming().catch(() => {});
    };
  }, [prepareSession, showPreparationError]);

  useEffect(() => {
    transcriptRef.current?.scrollTo({
      top: transcriptRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  useEffect(() => {
    if (status !== "connected") return undefined;

    let lastTick = Date.now();
    const intervalId = window.setInterval(() => {
      const now = Date.now();
      const nextUsage = Math.min(DAILY_VIDEO_LIMIT_MS, readVideoUsage() + Math.max(0, now - lastTick));
      lastTick = now;
      saveVideoUsage(nextUsage);
      setUsedMs(nextUsage);

      if (nextUsage >= DAILY_VIDEO_LIMIT_MS) {
        setError("You’ve reached today’s three-minute video allowance. Video chat resets tomorrow.");
        stopSession({ preserveError: true });
      }
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [status, stopSession]);

  const startSession = async () => {
    const latestUsage = readVideoUsage();
    setUsedMs(latestUsage);
    if (latestUsage >= DAILY_VIDEO_LIMIT_MS) {
      setError("You’ve used today’s three-minute video allowance. Video chat resets tomorrow.");
      return;
    }

    try {
      setStatus("connecting");
      setConversationState("Connecting microphone and video");
      setMessages([]);
      setError("");

      let anamClient = clientRef.current;
      if (!anamClient || Date.now() - preparedAtRef.current > SESSION_TOKEN_REFRESH_MS) {
        anamClient = await prepareSession();
        setStatus("connecting");
        setConversationState("Connecting microphone and video");
      }

      // Render the video element before handing it to the streaming SDK.
      await new Promise((resolve) => window.requestAnimationFrame(resolve));
      await anamClient.streamToVideoElement(VIDEO_ELEMENT_ID);
    } catch (startError) {
      setStatus("error");
      setConversationState("Could not connect");
      setError(
        startError?.name === "NotAllowedError"
          ? "Microphone permission is required for the video conversation."
          : startError instanceof Error
            ? startError.message
            : "The video conversation could not be started.",
      );
    }
  };

  // The frame takes the shape of the picture, so the head is never cut off
  const fitPicture = ({ currentTarget: { videoWidth, videoHeight } }) => {
    if (videoWidth && videoHeight) setRatio(videoWidth / videoHeight);
  };

  const toggleMute = () => {
    const anamClient = clientRef.current;
    if (!anamClient?.isStreaming()) return;
    const audioState = isMuted ? anamClient.unmuteInputAudio() : anamClient.muteInputAudio();
    setIsMuted(audioState.isMuted);
  };

  const leaveVideo = async (nextAction) => {
    await stopSession();
    nextAction();
  };

  const remainingMs = Math.max(0, DAILY_VIDEO_LIMIT_MS - usedMs);
  const isConnected = status === "connected";
  const isConnecting = status === "connecting";
  const needsPreparing = status === "error" || status === "ended";
  const mode = conversationState === "Narendra is speaking"
    ? "speaking"
    : isConnecting || status === "preparing" || conversationState === "Thinking" ? "thinking" : isConnected ? "listening" : "idle";

  return (
    <div className={`${styles.video} ${isConnected ? styles.videoLive : ""}`} data-voice={mode}>
      <header className={styles.top}>
        <p>AI video. Answers may occasionally be wrong.</p>
        <button className={styles.round} type="button" onClick={() => leaveVideo(onClose)} aria-label="Close"><TbX aria-hidden="true" /></button>
      </header>

      {isConnected || isConnecting ? (
        <div className={styles.screen} data-waiting={isConnecting} style={{ "--ratio": ratio }}>
          <SkyBody className={styles.screenOrb} mode={mode} />
          <video id={VIDEO_ELEMENT_ID} autoPlay playsInline onLoadedMetadata={fitPicture} onResize={fitPicture} />
        </div>
      ) : (
        <SkyBody className={styles.orb} mode={mode} />
      )}

      <h2 className={styles.status} aria-live="polite">
        {isConnected || isConnecting ? conversationState : "Talk face to face"}
      </h2>

      <div className={styles.captions} ref={transcriptRef} role="log" aria-label="Transcript" tabIndex={messages.length ? 0 : undefined}>
        {messages.length === 0
          ? !isConnected && !isConnecting && <p className={styles.hint}>A live video call with my AI avatar.</p>
          : messages.map((message) => (
            <p key={message.id} data-role={message.role}>
              <span className={styles.srOnly}>{message.role === "user" ? "You: " : "Narendra: "}</span>
              {message.role === "user" ? message.text : spokenText(message.text)}{message.interrupted ? "…" : ""}
            </p>
          ))}
      </div>

      {error && <p className={styles.error} role="alert">{error}</p>}

      <div className={styles.controls}>
        {isConnected ? (
          <>
            <button className={styles.secondary} type="button" aria-pressed={isMuted} onClick={toggleMute}>
              {isMuted ? <TbMicrophoneOff aria-hidden="true" /> : <TbMicrophone aria-hidden="true" />}
              {isMuted ? "Unmute" : "Mute"}
            </button>
            <button className={styles.end} type="button" onClick={() => stopSession()}>
              <TbPhoneOff aria-hidden="true" /> End
            </button>
          </>
        ) : (
          <button
            className={styles.start}
            type="button"
            onClick={needsPreparing ? retryPreparation : startSession}
            disabled={status === "preparing" || isConnecting || remainingMs === 0}
          >
            <TbVideo aria-hidden="true" />
            {remainingMs === 0 ? "Limit reached" : isConnecting ? "Connecting" : status === "preparing" ? "Preparing" : needsPreparing ? "Try again" : "Start video"}
          </button>
        )}
        <button className={styles.secondary} type="button" onClick={() => leaveVideo(onText)}><TbMessageCircle aria-hidden="true" /> Text</button>
        <button className={styles.secondary} type="button" onClick={() => leaveVideo(onTalk)}><Waves /> Voice</button>
      </div>
      <p className={styles.allowance}>
        {Math.floor(remainingMs / 60000)}:{String(Math.floor(remainingMs / 1000) % 60).padStart(2, "0")} left today
      </p>
    </div>
  );
}
