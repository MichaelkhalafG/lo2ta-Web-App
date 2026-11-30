/**
 * Numbers joined by a separator inside Arabic text ("مشروع تجريبي 1-2") flip in right-to-left reading: after Arabic
 * letters the digits count as Arabic numbers, and a hyphen between two of them is neutral, so the browser shows
 * "2-1" (the compound number flipping noted on the redesign boards). Each such run is wrapped in a left-to-right
 * isolate (U+2066 ... U+2069, invisible), which works in markup, select options and page titles alike. Plain
 * numbers ("3 غرف", "1.1") never flip and are left as they are. Use it on names that come from data: compounds,
 * developers, places.
 */
const RUN = /\d+(?:\s?[-–/]\s?\d+)+/g;

export function isolateNumbers(text: string): string;
export function isolateNumbers(text: string | null | undefined): string | null | undefined;
export function isolateNumbers(text: string | null | undefined): string | null | undefined {
  if (!text) return text;

  return text.replace(RUN, (run) => `\u2066${run}\u2069`);
}
