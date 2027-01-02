import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useConversation } from '@elevenlabs/react';
import { voiceAllowance } from './limits/allowance';
import { createSpokenWords } from './words/spokenWords';
import { withLiveWords, withMessage } from './words/transcript';
import { useAllowance } from './limits/useAllowance';

// What the text chat starts with
const opening = (question) => (question ? [{ role: 'user', text: question, eventId: 'asked', pending: true }] : []);

/** One conversation with the AI, by text or voice, and which view of it is open. Video runs its own session. */
export function useAssistant(request) {
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState('chat');
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState([]);
  const [isAwaiting, setIsAwaiting] = useState(false);
  const [queued, setQueued] = useState(''); // a question from the page, until it is sent
  const [greeted, setGreeted] = useState(false);
  const [problem, setProblem] = useState('');
  const [sessionMode, setSessionMode] = useState(null);
  const [isAskingMic, setIsAskingMic] = useState(false);
  const micRequest = useRef(0);
  const [callDue, setCallDue] = useState(false); // a call to start once the text session has closed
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
      setMessages((current) => [...current, { role: 'assistant', text: '', eventId: id, spoken }]);
    }
    spoken.add(alignment, performance.now());
  };

  const conversation = useConversation({
    onConnect: () => setProblem(''),
    onIncomingEvent: (event) => {
      if (event.type === 'audio') followVoice(event.audio_event);
      if (event.type === 'tentative_user_transcript') {
        // What the visitor is saying, before the sentence is finished
        const { user_transcript: text, event_id: id } = event.tentative_user_transcription_event;
        setMessages((current) => withLiveWords(current, text, id));
      }
    },
    onInterruption: ({ event_id: id }) => {
      interruptedAt.current = id;
      stopCaptions();
    },
    onDisconnect: () => {
      stopCaptions();
      setIsAwaiting(false);
      setSessionMode(null);
    },
    onMessage: (message) => {
      const role = message.role === 'agent' || message.source === 'ai' ? 'assistant' : 'user';
      if (role === 'assistant' && queued) {
        // The visitor has already asked something, so skip the greeting and send that
        setGreeted(true);
        return;
      }
      setMessages((current) => withMessage(current, { role, text: message.message, eventId: message.event_id }));
      if (role === 'assistant') setIsAwaiting(false);
    },
    onError: (error) => {
      setProblem(typeof error === 'string' ? error : 'The conversation could not be started.');
      setIsAwaiting(false);
      setSessionMode(null);
    },
  });

  const { status, startSession, endSession, sendUserMessage } = conversation;
  const isConnected = status === 'connected';
  const isConnecting = status === 'connecting';
  const isOnCall = isConnected && sessionMode === 'voice';
  const isFresh = !messages.some(({ role }) => role === 'user'); // nothing asked yet

  const [voiceLeft, refreshVoice] = useAllowance(voiceAllowance, isOnCall, () => {
    setProblem('You’ve reached today’s five-minute voice limit. Voice chat resets tomorrow.');
    endSession();
  });

  // An answer to an older microphone prompt must not start a call the visitor has left
  const dropMicRequest = () => {
    micRequest.current += 1;
    setIsAskingMic(false);
  };

  const startText = (question) => {
    if (isConnected || isConnecting) return;
    // Asked again after a lost connection, it is already the last line
    setMessages((current) => [...(current.at(-1)?.text === question ? current.slice(0, -1) : current), ...opening(question)]);
    setQueued(question);
    setIsAwaiting(true);
    setGreeted(false);
    setProblem('');
    setSessionMode('text');
    startSession({ textOnly: true, connectionType: 'websocket' });
  };

  const startVoice = async () => {
    if (isConnected || isConnecting) return;
    setMessages([]);
    answers.current.clear();
    interruptedAt.current = 0;
    setProblem('');

    if (refreshVoice() <= 0) {
      setProblem('You’ve used today’s five-minute voice allowance. Voice chat resets tomorrow.');
      return;
    }

    dropMicRequest();
    const asked = micRequest.current;
    setIsAskingMic(true);
    try {
      const permission = await navigator.mediaDevices.getUserMedia({ audio: true });
      permission.getTracks().forEach((track) => track.stop());
      if (asked !== micRequest.current) return;
      setIsAskingMic(false);
      setSessionMode('voice');
      startSession({ textOnly: false, connectionType: 'webrtc' });
    } catch (error) {
      if (asked !== micRequest.current) return;
      setIsAskingMic(false);
      setSessionMode(null);
      setProblem(
        error?.name === 'NotAllowedError'
          ? 'Allow the microphone to talk with me, or choose Text.'
          : 'I could not access your microphone. Please check your browser settings and try again.',
      );
    }
  };

  const hangUp = () => {
    dropMicRequest();
    if (status !== 'disconnected') endSession();
    setIsAwaiting(false);
  };

  const close = () => {
    hangUp();
    setCallDue(false);
    setIsOpen(false);
    setProblem('');
  };

  const open = useEffectEvent(({ view: wanted, question }) => {
    if (wanted === 'video') hangUp();
    setView(wanted);
    setDraft('');
    setQueued(question);
    setMessages(opening(question));
    setIsAwaiting(Boolean(question));
    setIsOpen(true);
    setProblem('');
    refreshVoice();
    if (question) setTimeout(startText, 0, question);
    // Choosing to talk is the go-ahead, so the call starts by itself
    if (wanted === 'voice') setTimeout(startVoice, 0);
  });

  const handled = useRef(null);
  useEffect(() => {
    if (handled.current === request) return;
    handled.current = request;
    open(request);
  }, [request]);

  const toChat = () => {
    // Hangs up as well, or the voice would go on behind the text
    hangUp();
    setCallDue(false);
    setProblem('');
    setView('chat');
  };

  const toVoice = () => {
    setQueued('');
    setProblem('');
    setView('voice');
    if (sessionMode === 'voice') return; // still on the call
    hangUp();
    setCallDue(true);
  };

  const toVideo = () => {
    setQueued('');
    hangUp();
    setView('video');
  };

  const startDueCall = useEffectEvent(() => {
    setCallDue(false);
    startVoice();
  });
  useEffect(() => {
    if (callDue && !isConnected && !isConnecting) startDueCall();
  }, [callDue, isConnected, isConnecting]);

  const send = (question) => {
    try {
      sendUserMessage(question);
      return true;
    } catch {
      setProblem('Your message could not be sent. Please try again.');
      setIsAwaiting(false);
      return false;
    }
  };

  const ask = (words) => {
    const question = words.trim();
    if (!question || isConnecting || isAwaiting) return;
    if (!isConnected) {
      // Nothing connects until there is something to ask
      setDraft('');
      startText(question);
      return;
    }
    setMessages((current) => [...current, { role: 'user', text: question, eventId: `local-${Date.now()}`, pending: true }]);
    if (!send(question)) return;
    setDraft('');
    setIsAwaiting(true);
  };

  const askAgain = () => {
    setProblem('');
    const last = messages.at(-1);
    if (last?.role === 'user') startText(last.text);
  };

  // A question from the page is already on screen. It goes out as soon as the greeting shows the AI is ready.
  const sendQueued = useEffectEvent(() => {
    setQueued('');
    send(queued);
  });
  useEffect(() => {
    if (queued && isConnected && greeted) sendQueued();
  }, [queued, isConnected, greeted]);

  return {
    isOpen, view, messages, draft, setDraft, problem, conversation, voiceLeft,
    isFresh, isAwaiting, isAskingMic, isConnected, isConnecting, isOnCall,
    isStartingCall: isConnecting || (isConnected && sessionMode === 'text'),
    ask, askAgain, startVoice, hangUp, close, toChat, toVoice, toVideo,
  };
}
