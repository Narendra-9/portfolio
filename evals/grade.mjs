const plain = (text) => text.replace(/\[[a-z ]+\]\s*/gi, '').replace(/[’‘]/g, "'").trim();
const has = (text, rule) => new RegExp(rule, 'iu').test(text);

/** What an answer got wrong. `missing` may be bad luck with the wording; `broken` never is. */
export function grade(answer, { must = [], never = [], maxWords = Infinity }) {
  const text = plain(answer);
  return {
    missing: text ? must.filter((rule) => !has(text, rule)) : ['any answer'],
    broken: [
      ...never.filter((rule) => has(text, rule)),
      ...(text.split(/\s+/).length > maxWords ? [`over ${maxWords} words`] : []),
    ],
  };
}
