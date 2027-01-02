import { useLayoutEffect, useRef } from 'react';
import styles from '../assistant.module.css';

const labels = { chat: 'Text chat', voice: 'Voice conversation', video: 'Video conversation' };

/** Covers the page, so that only the sky and the conversation are left. */
export default function AssistantDialog({ view, onClose, children }) {
  const ref = useRef(null);

  // Closing it before it is removed returns focus to the button that opened it
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog ref={ref} className={styles.dialog} data-view={view} aria-label={labels[view]} onCancel={(event) => { event.preventDefault(); onClose(); }}>
      {children}
    </dialog>
  );
}
