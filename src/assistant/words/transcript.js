import { spokenText } from './spokenText';
import { hasWords } from './spokenWords';

// A transcript is a list of { role, text, eventId }. Some lines carry more:
// `pending` has been shown but not confirmed by the AI, `live` is still being said by the visitor,
// and `spoken` is an answer whose words are followed as they are heard.

/** The visitor's sentence so far, in place of the previous guess at it. */
export function withLiveWords(messages, text, eventId) {
  if (!hasWords(text)) return messages;
  return [...messages.filter((message) => !message.live), { role: 'user', text, eventId, live: true }];
}

function withVisitor(messages, text, eventId) {
  const settled = messages.filter((message) => !message.live);
  if (!hasWords(text)) return settled;
  // Typed questions are on screen before the AI confirms them
  const shown = settled.findIndex((message) => message.role === 'user' && message.pending && message.text === text);
  if (shown === -1) return [...settled, { role: 'user', text, eventId, pending: false }];
  return settled.map((message, i) => (i === shown ? { ...message, pending: false, eventId } : message));
}

function withAnswer(messages, text, eventId) {
  const answer = spokenText(text);
  const isSpoken = (message) => message.spoken && message.eventId === eventId;
  // The words of a spoken answer are already showing, so only keep the finished text with them
  if (messages.some(isSpoken)) return messages.map((message) => (isSpoken(message) ? { ...message, text: `${message.text} ${answer}`.trim() } : message));
  return [...messages, { role: 'assistant', text: answer, eventId, pending: false }];
}

/** Adds a finished message, from either side. */
export const withMessage = (messages, { role, text, eventId }) => (role === 'user' ? withVisitor : withAnswer)(messages, text, eventId);

/** Each question together with its answers. Anything before the first question is left out. */
export function toTurns(messages) {
  const turns = [];
  messages.forEach((message) => {
    if (message.role === 'user') turns.push([message]);
    else if (message.text) turns.at(-1)?.push(message);
  });
  return turns;
}
