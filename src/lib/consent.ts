import { useSyncExternalStore } from "react";

export type Choice = "granted" | "denied";

const KEY = "skyline-consent";
const CHANGED = "skyline:consent";
/** The footer's "Cookie settings" fires this to bring the notice back. */
export const OPEN_COOKIE_SETTINGS = "skyline:cookie-settings";
/** Ask again after about six months. */
const MAX_AGE = 1000 * 60 * 60 * 24 * 182;

let memory: Choice | null = null; // the answer for this page view when storage is blocked

/** Stored as `<choice>:<timestamp>`. Null when there is no answer, or it is too old. */
export function parseChoice(stored: string | null, now: number): Choice | null {
  const [value, at] = (stored ?? "").split(":");
  return (value === "granted" || value === "denied") && now - Number(at) < MAX_AGE ? value : null;
}

function read(): Choice | null {
  let stored: Choice | null = null;
  try {
    stored = parseChoice(localStorage.getItem(KEY), Date.now());
  } catch {}
  // A Global Privacy Control signal counts as a no until the visitor says yes through Cookie settings.
  const optedOut = (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
  return stored ?? memory ?? (optedOut ? "denied" : null);
}

export function saveChoice(choice: Choice) {
  memory = choice;
  try {
    localStorage.setItem(KEY, `${choice}:${Date.now()}`);
  } catch {}
  window.dispatchEvent(new Event(CHANGED));
}

function subscribe(changed: () => void) {
  window.addEventListener(CHANGED, changed);
  window.addEventListener("storage", changed); // answered in another tab
  return () => {
    window.removeEventListener(CHANGED, changed);
    window.removeEventListener("storage", changed);
  };
}

/** The visitor's answer: null before they give one, undefined on the server. Load analytics only on "granted". */
export const useConsent = () => useSyncExternalStore<Choice | null | undefined>(subscribe, read, () => undefined);
