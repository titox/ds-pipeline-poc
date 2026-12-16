import { memory } from "./memory";
import { ReviewComment } from "./types";

// Where comments are kept. The tools only know this small interface, so the storage can be
// replaced (a shared spreadsheet, another service) without touching how pins look or work.
export type CommentStore = {
  mode: "live" | "local";
  list(): Promise<ReviewComment[]>;
  add(comment: ReviewComment): Promise<void>;
  setResolved(id: string, resolved: boolean): Promise<void>;
};

export type ReviewConfig = {
  /** Shown at the start of the review toolbar and in the browser tab: the title of the PRD. */
  title: string;
  /** Identifies this prototype in the shared store. Keep it free of client names. */
  prototype: string;
  /** Supabase project address and public (anon) key. Leave both empty for "this browser only". */
  supabaseUrl: string;
  supabaseKey: string;
};

function localStore(prototype: string): CommentStore {
  const key = `rt-comments-${prototype}`;
  const read = (): ReviewComment[] => {
    try {
      return JSON.parse(memory.get(key) ?? "[]");
    } catch {
      return [];
    }
  };
  const write = (comments: ReviewComment[]) =>
    memory.set(key, JSON.stringify(comments));
  return {
    mode: "local",
    async list() {
      return read();
    },
    async add(comment) {
      write([...read(), comment]);
    },
    async setResolved(id, resolved) {
      write(read().map((c) => (c.id === id ? { ...c, resolved } : c)));
    },
  };
}

// Supabase through its plain web interface (PostgREST): no library, so the single file stays self-contained.
function supabaseStore({ prototype, supabaseUrl, supabaseKey }: ReviewConfig): CommentStore {
  const base = `${supabaseUrl.replace(/\/$/, "")}/rest/v1/prototype_comments`;
  // A publishable key (sb_publishable_…) goes on the apikey header only: it is not a JWT.
  // A legacy anon key is a JWT and also goes on Authorization.
  const headers: Record<string, string> = {
    apikey: supabaseKey,
    "Content-Type": "application/json",
  };
  if (!supabaseKey.startsWith("sb_")) headers.Authorization = `Bearer ${supabaseKey}`;
  const check = async (response: Response) => {
    if (!response.ok) {
      throw new Error(`Comment service answered ${response.status}: ${await response.text()}`);
    }
    return response;
  };
  return {
    mode: "live",
    async list() {
      const response = await check(
        await fetch(
          `${base}?prototype=eq.${encodeURIComponent(prototype)}&select=*&order=created_at.asc`,
          { headers },
        ),
      );
      return response.json();
    },
    async add(comment) {
      await check(
        await fetch(base, { method: "POST", headers, body: JSON.stringify(comment) }),
      );
    },
    async setResolved(id, resolved) {
      await check(
        await fetch(`${base}?id=eq.${encodeURIComponent(id)}`, {
          method: "PATCH",
          headers,
          body: JSON.stringify({ resolved }),
        }),
      );
    },
  };
}

export function createStore(config: ReviewConfig): CommentStore {
  return config.supabaseUrl && config.supabaseKey
    ? supabaseStore(config)
    : localStore(config.prototype);
}
