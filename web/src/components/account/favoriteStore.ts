/*
 * The saved state of each unit's heart in this browser tab, shared by every heart for the same unit (the unit page
 * has one in its header and one in the phone bar), so a click on one shows on both.
 */

const saved = new Map<string, boolean>();
const listeners = new Set<() => void>();
const asked = new Set<string>();

/** True the first time a unit's state is asked for in this tab: two hearts on one page make one request. */
export function firstAsk(code: string): boolean {
  if (asked.has(code)) {
    return false;
  }
  asked.add(code);

  return true;
}

export function subscribeFavorites(listener: () => void): () => void {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function favoriteSaved(code: string): boolean | undefined {
  return saved.get(code);
}

export function setFavoriteSaved(code: string, value: boolean): void {
  if (saved.get(code) === value) {
    return;
  }
  saved.set(code, value);
  for (const listener of listeners) {
    listener();
  }
}
