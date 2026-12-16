// Browser storage that never stops the page. Some viewers (the Teams and SharePoint file preview,
// mail previews) open the file in a locked-down frame where reading localStorage throws an error.
// There the values are kept in memory for the visit instead.

const fallback = new Map<string, string>();

export const memory = {
  get(key: string): string | null {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return fallback.get(key) ?? null;
    }
  },
  set(key: string, value: string) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      fallback.set(key, value);
    }
  },
};
