/**
 * Texts sent to the browser (PLAN 5.3 point 1, phase 8.3): every page used to carry the whole catalogue (about 44 KB in
 * Arabic) for the few client components that need texts. Now the root layout sends only what its own client parts
 * use (the error, not-found and loading states), and each section's layout adds its groups (ClientMessages). A test
 * (tests/clientMessages.test.ts) checks that every client component's group is covered where it is rendered.
 */

export type Messages = { [key: string]: string | Messages };

/** Always sent: the error and not-found pages and the loading state, rendered by the root layout's boundaries. */
export const BASE_GROUPS = ["states", "listing.unit.code"] as const;

/**
 * The parts of the catalogue named by dotted paths, in the catalogue's shape. An unknown path throws, so a typo fails
 * the build instead of leaving a text missing in the browser.
 */
export function pickMessages(messages: Messages, paths: readonly string[]): Messages {
  const out: Messages = {};
  for (const path of paths) {
    const keys = path.split(".");
    let from: string | Messages = messages;
    for (const key of keys) {
      if (typeof from !== "object" || !(key in from)) {
        throw new Error(`Unknown message path: ${path}`);
      }
      from = from[key]!;
    }
    let to = out;
    keys.forEach((key, i) => {
      if (i === keys.length - 1) {
        to[key] = from;
        return;
      }
      const next = to[key];
      to[key] = typeof next === "object" ? next : {};
      to = to[key] as Messages;
    });
  }

  return out;
}
