/**
 * Where each letter of a word starts, in px, when letters are drawn one at a time.
 * Kept free of React so it can be unit-tested.
 *
 * A letter's place includes the kerning with the letter before it. Measuring only the letters in
 * front of it leaves that out: in "Your", the o lands too far right, and the u overlaps it.
 */
export const letterStarts = (parts: string[], widthOf: (text: string) => number, spacing = 0): number[] => {
  let soFar = '';
  return parts.map((part, k) => {
    soFar += part;
    return widthOf(soFar) - widthOf(part) + k * spacing;
  });
};
