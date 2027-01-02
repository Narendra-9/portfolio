import { lazy, Suspense, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ConversationProvider } from '@elevenlabs/react';
import { call } from '../scene/call';
import { AGENT_ID } from './agent';
import AssistantDialog from './parts/AssistantDialog';
import ChatView from './views/ChatView';
import { useAssistant } from './useAssistant';
import VoiceView from './views/VoiceView';
import styles from './assistant.module.css';

const loadVideo = () => import('./views/VideoView');
const VideoView = lazy(loadVideo);

/** While it is open the page holds still behind it, and the sky clears for a call or stays quiet behind text. */
function usePageBehind(isOpen, talking) {
  useEffect(() => {
    if (!isOpen) return undefined;
    // The page itself scrolls on the root
    const { style } = document.documentElement;
    const before = style.overflow;
    style.overflow = 'hidden';
    return () => { style.overflow = before; };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    document.documentElement.dataset.talking = talking;
    call.changed();
    return () => {
      delete document.documentElement.dataset.talking;
      call.changed();
    };
  }, [isOpen, talking]);
}

// The video SDK is heavy, so it comes once the browser has nothing better to do
function usePreloadedVideo() {
  useEffect(() => {
    const preload = () => loadVideo().catch(() => {});
    if ('requestIdleCallback' in window) {
      const idle = requestIdleCallback(preload, { timeout: 1500 });
      return () => cancelIdleCallback(idle);
    }
    const timer = setTimeout(preload, 800);
    return () => clearTimeout(timer);
  }, []);
}

function Assistant({ request }) {
  const assistant = useAssistant(request);
  const { isOpen, view, isFresh, close, toChat, toVoice } = assistant;
  usePageBehind(isOpen, view === 'chat' && isFresh ? 'welcome' : view);
  usePreloadedVideo();

  if (!isOpen) return null;

  return createPortal(
    <AssistantDialog view={view} onClose={close}>
      {view === 'chat' && <ChatView assistant={assistant} />}
      {view === 'voice' && <VoiceView assistant={assistant} />}
      {view === 'video' && (
        <Suspense fallback={<p className={styles.loading}>Preparing video</p>}>
          <VideoView onClose={close} onTalk={toVoice} onText={toChat} />
        </Suspense>
      )}
    </AssistantDialog>,
    document.body,
  );
}

/** The AI version of me. `request` is { view, question }, and a new one opens it. */
export default function PortfolioAssistant({ request }) {
  return (
    <ConversationProvider agentId={import.meta.env.VITE_ELEVENLABS_AGENT_ID || AGENT_ID}>
      <Assistant request={request} />
    </ConversationProvider>
  );
}
