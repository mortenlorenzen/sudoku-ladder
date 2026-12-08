// Anonymous counting of the library (specs/2026-12-08-bibliotek): three events
// per book, so the owner can see which books players want. It uses
// GoatCounter's count endpoint directly (no third-party script), sets no
// cookies, sends no personal data and only the event name. Counting only
// runs on the published site (SITE_HOST), so local runs and tests send
// nothing, and it is always off when the browser asks not to be tracked
// (Do Not Track or Global Privacy Control).

/** The GoatCounter site code: sudoku-ladder.goatcounter.com. Empty: off. */
export const GOATCOUNTER = "sudoku-ladder";

/** The only host that counts: the site on GitHub Pages. */
export const SITE_HOST = "mortenlorenzen.github.io";

/** The events: a book shown in the library, fetched, and its first puzzle solved. */
export const EVENTS = ["vist", "hentet", "loest"];

export const countHost = (code) => `${code}.goatcounter.com`;

/** The event's path, e.g. "bog/hentet/expert". */
export function eventPath(event, bookId) {
  if (!EVENTS.includes(event)) throw new Error(`unknown event ${event}`);
  return `bog/${event}/${bookId}`;
}

/** The URL of GoatCounter's count endpoint for one event (e=true: an event, not a page view). */
export function countUrl(code, path, rnd = Math.random().toString(36).slice(2, 8)) {
  const q = new URLSearchParams({ p: path, t: path, e: "true", rnd });
  return `https://${countHost(code)}/count?${q}`;
}

/** True when the browser asks not to be tracked. */
export function optedOut(nav = globalThis.navigator) {
  return nav?.globalPrivacyControl === true || nav?.doNotTrack === "1" || globalThis.doNotTrack === "1";
}

/**
 * A counter. `count(event, bookId)` sends one event, at most once per event
 * and book while the page is open. `send(url)` defaults to sendBeacon or an
 * image request; failures (offline, blocked) are ignored.
 */
export function createCounter({
  code = GOATCOUNTER,
  nav = globalThis.navigator,
  host = globalThis.location?.hostname,
  send = beacon,
} = {}) {
  const on = Boolean(code) && /^[a-z0-9-]{1,63}$/.test(code) && host === SITE_HOST && !optedOut(nav);
  const sent = new Set();
  return {
    on,
    count(event, bookId) {
      const path = eventPath(event, bookId);
      if (!on || sent.has(path)) return false;
      sent.add(path);
      try {
        send(countUrl(code, path));
      } catch {
        // counting must never break the app
      }
      return true;
    },
  };
}

function beacon(url) {
  if (globalThis.navigator?.sendBeacon?.(url)) return;
  const img = new Image();
  img.src = url;
}
