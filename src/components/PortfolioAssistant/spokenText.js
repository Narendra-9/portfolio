/** Removes delivery cues such as "[laughs]" that the voice acts on but nobody should read. */
export const spokenText = (text = "") => text.replace(/\[[a-z][a-z ]{1,30}\]\s*/gi, "").trim();
