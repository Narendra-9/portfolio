const MINUTE = 60 * 1000;

function today() {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-');
}

/** How long a visitor may talk each day, kept in their own browser and starting again at midnight. */
function createAllowance(key, limit) {
  const within = (milliseconds) => Math.max(0, Math.min(limit, Number(milliseconds) || 0));
  return {
    key,
    limit,
    read() {
      try {
        const stored = JSON.parse(localStorage.getItem(key));
        return stored?.date === today() ? within(stored.usedMs) : 0;
      } catch {
        return 0;
      }
    },
    save(usedMs) {
      try {
        localStorage.setItem(key, JSON.stringify({ date: today(), usedMs: within(usedMs) }));
      } catch {
        // The conversation still works when storage is unavailable.
      }
    },
  };
}

export const voiceAllowance = createAllowance('narendra-portfolio-voice-usage-v1', 5 * MINUTE);
export const videoAllowance = createAllowance('narendra-portfolio-video-usage-v1', 3 * MINUTE);

/** 75000 as "1:15" */
export function clock(milliseconds) {
  const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
