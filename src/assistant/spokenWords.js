import { spokenText } from './spokenText';

// How long after its timing arrives a voice usually starts, if no sound is heard before then
const START_WAIT_MS = 350;
const CUE = /\[[a-z][a-z ]{1,30}\]|\[[a-z ]{0,31}$/gi; // a delivery cue such as "[laughs]", or one still arriving

/**
 * Follows one spoken answer. ElevenLabs sends the time of every character shortly before it is heard,
 * in pieces that each start from zero, so the pieces are laid end to end on one clock.
 */
export function createSpokenWords() {
  let raw = '';
  const times = [];
  let end = 0;
  let firstAt = null;
  let startedAt = null;
  let stopped = null;

  const position = (now) => (startedAt === null ? -1 : now - startedAt);

  return {
    add({ chars, char_start_times_ms: starts, char_durations_ms: durations }, now) {
      if (stopped !== null || !chars?.length) return;
      firstAt ??= now;
      // The voice ran out of sound and paused, so what comes next starts from here
      if (position(now) > end) end = position(now);
      chars.forEach((char, i) => {
        raw += char;
        for (let n = 0; n < char.length; n += 1) times.push(end + starts[i]);
      });
      end += starts.at(-1) + durations.at(-1);
    },

    stop(now) {
      if (stopped === null && position(now) < end) stopped = position(now);
    },

    /** The words known so far, and how many of them have been said. */
    read(now, heard) {
      if (startedAt === null && firstAt !== null && (heard || now - firstAt > START_WAIT_MS)) startedAt = now;
      const at = stopped ?? position(now);
      const text = raw.replace(CUE, (cue) => ' '.repeat(cue.length));
      const words = [...text.matchAll(/\S+/g)];
      const said = words.filter(({ index }) => times[index] <= at).length;
      return {
        words: words.slice(0, stopped === null ? undefined : said).map(([word]) => word),
        said,
        stopped: stopped !== null,
        done: stopped !== null || (startedAt !== null && at > end),
      };
    },
  };
}

/** False for the "..." that stands for silence. */
export const hasWords = (text = '') => /[\p{L}\p{N}]/u.test(spokenText(text));
