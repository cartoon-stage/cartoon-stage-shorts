// THE CLOCK OF THE SHORT. When the real voice arrives, replace WORDS and nothing else: the subtitles and every gesture tied to a word move with it.
// Seconds from the start of the short. Any tool that gives word times works; until then, write estimates.
export type Word = { word: string; from: number; to: number };

export const WORDS: Word[] = [
  // { word: "alarm", from: 1.62, to: 2.05 },
];

const clean = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}']/gu, "");

/** Frame (30 fps) where a word starts. `nth` = 2 for the second time it is said. Stops with an error if the word is not in the voice. */
export function cue(word: string, nth = 1, words = WORDS) {
  const hit = words.filter((w) => clean(w.word) === clean(word))[nth - 1];
  if (!hit) throw new Error(`"${word}" (number ${nth}) is not in the voice. Fix words.ts or the direction.`);
  return Math.round(hit.from * 30);
}
