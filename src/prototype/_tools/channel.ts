import { FromFrame, ToFrame } from "./types";

// The tools and the prototype screen talk through messages only. On a wide window the screen
// runs in an iframe (so it behaves like a phone); on a phone both live in the same page.
// A page opened from a file cannot reach into its iframe, which is why nothing is shared directly.

const LOCAL_EVENT = "rt-message";
type AnyMessage = ToFrame | FromFrame;

const isMessage = (data: unknown): data is AnyMessage =>
  typeof data === "object" && data !== null && (data as { rt?: unknown }).rt === true;

/** Used by the tools. `getFrame` returns the iframe window, or null when the screen is in the same page. */
export function shellChannel(getFrame: () => Window | null) {
  return {
    send(message: ToFrame) {
      const frame = getFrame();
      if (frame) frame.postMessage(message, "*");
      else window.dispatchEvent(new CustomEvent(LOCAL_EVENT, { detail: message }));
    },
    listen(handler: (message: FromFrame) => void) {
      const onMessage = (event: MessageEvent) => {
        if (event.source !== getFrame() || !isMessage(event.data)) return;
        if (event.data.type !== "state") handler(event.data);
      };
      const onLocal = (event: Event) => {
        const data = (event as CustomEvent).detail;
        if (isMessage(data) && data.type !== "state") handler(data);
      };
      window.addEventListener("message", onMessage);
      window.addEventListener(LOCAL_EVENT, onLocal);
      return () => {
        window.removeEventListener("message", onMessage);
        window.removeEventListener(LOCAL_EVENT, onLocal);
      };
    },
  };
}

/** Used by the prototype screen. `framed` is true when it runs inside the tools' iframe. */
export function frameChannel(framed: boolean) {
  return {
    send(message: FromFrame) {
      if (framed) window.parent.postMessage(message, "*");
      else window.dispatchEvent(new CustomEvent(LOCAL_EVENT, { detail: message }));
    },
    listen(handler: (message: ToFrame) => void) {
      const onMessage = (event: MessageEvent) => {
        if (event.source !== window.parent || !isMessage(event.data)) return;
        if (event.data.type === "state") handler(event.data);
      };
      const onLocal = (event: Event) => {
        const data = (event as CustomEvent).detail;
        if (isMessage(data) && data.type === "state") handler(data);
      };
      if (framed) window.addEventListener("message", onMessage);
      else window.addEventListener(LOCAL_EVENT, onLocal);
      return () => {
        window.removeEventListener("message", onMessage);
        window.removeEventListener(LOCAL_EVENT, onLocal);
      };
    },
  };
}
