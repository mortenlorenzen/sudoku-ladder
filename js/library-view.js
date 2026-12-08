// The library section (specs/2026-12-08-bibliotek): one card per book in the
// catalog with title, profile, number of puzzles and description, a "Hent"
// button (or "Åbn" once fetched) and a button that copies the book's link.
// DOM only; fetching and storing is in library.js. All UI text comes from the
// language file via t() (N10); titles and descriptions from data/library.json.

import { bookText } from "./books.js";
import { shareLink } from "./library.js";
import { translate } from "./i18n.js";

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") node.className = v;
    else if (k === "text") node.textContent = v;
    else node.setAttribute(k, v);
  }
  for (const c of children) node.append(c);
  return node;
}

/**
 * `fetchBook(entry)` fetches and stores a book and resolves when it is in the
 * picker; `openBook(id)` opens a fetched book; `isFetched(id)` says which
 * books the player has; `onSeen(id)` is called once when a card is on screen.
 */
export function createLibrary(section, { catalog, lang = "da", t, base, fetchBook, openBook, isFetched, onSeen = () => {} }) {
  const cards = new Map();

  function card(entry) {
    const action = el("button", { type: "button", class: "sl-btn sl-library-action", "data-library": entry.id });
    const copy = el("button", { type: "button", class: "sl-btn sl-library-copy", "data-copy": entry.id, text: t("library.copy") });
    const status = el("p", { class: "sl-library-status", role: "status", "aria-live": "polite" });
    const title = bookText(entry, "title", lang);
    // A book named after its profile does not repeat the name.
    const profiles = (entry.profiles ?? []).map((p) => t(`profile.${p}.name`)).filter((name) => name !== title);
    const node = el("li", { class: "sl-library-book", "data-book": entry.id }, [
      el("h3", { class: "sl-library-title", text: title }),
      el("p", { class: "sl-library-meta", text: [...profiles, t("picker.count", { n: entry.count })].join(" · ") }),
      el("p", { class: "sl-library-desc", text: translate({}, bookText(entry, "description", lang), { n: entry.count }) }),
      el("div", { class: "sl-library-buttons" }, [action, copy]),
      status,
    ]);
    cards.set(entry.id, { node, action, copy, status, title });
    return node;
  }

  function render(id) {
    const c = cards.get(id);
    const fetched = isFetched(id);
    c.action.textContent = t(fetched ? "library.open" : "library.fetch");
    c.action.setAttribute("aria-label", t(fetched ? "library.open.label" : "library.fetch.label", { title: c.title }));
    c.node.classList.toggle("sl-is-fetched", fetched);
  }

  async function act(id) {
    const c = cards.get(id);
    if (isFetched(id)) {
      openBook(id);
      return;
    }
    c.action.disabled = true;
    c.status.textContent = t("library.fetching");
    try {
      await fetchBook(catalog.find((e) => e.id === id));
      c.status.textContent = t("library.fetched");
      render(id);
      openBook(id);
    } catch {
      c.status.textContent = t(navigator.onLine === false ? "library.offline" : "library.failed");
    } finally {
      c.action.disabled = false;
    }
  }

  async function copyLink(id) {
    const c = cards.get(id);
    const link = shareLink(id, base);
    try {
      await navigator.clipboard.writeText(link);
      c.status.textContent = t("library.copied");
    } catch {
      // No clipboard (e.g. an insecure page): show the link so it can be copied by hand.
      c.status.replaceChildren(t("library.link"), " ", el("a", { href: link, text: link }));
    }
  }

  const list = el("ul", { class: "sl-library-list" }, catalog.map(card));
  section.classList.add("sl-library");
  section.replaceChildren(
    el("h2", { id: "sl-library-title", class: "sl-section-title", text: t("library.title") }),
    el("p", { class: "sl-library-intro", text: t("library.intro") }),
    list,
  );
  for (const e of catalog) render(e.id);

  section.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn || !section.contains(btn)) return;
    if (btn.dataset.library) act(btn.dataset.library);
    else if (btn.dataset.copy) copyLink(btn.dataset.copy);
  });

  // A card counts as seen once it is half on screen, once per visit.
  if ("IntersectionObserver" in globalThis) {
    const seen = new IntersectionObserver(
      (entries) => {
        for (const x of entries) {
          if (!x.isIntersecting) continue;
          seen.unobserve(x.target);
          onSeen(x.target.dataset.book);
        }
      },
      { threshold: 0.5 },
    );
    for (const { node } of cards.values()) seen.observe(node);
  }

  return {
    render: () => catalog.forEach((e) => render(e.id)),
    /** Fetches a book as if its button was tapped (a ?bog= link). */
    fetch: (id) => act(id),
    status: (id, text) => {
      const c = cards.get(id);
      if (c) c.status.textContent = text;
    },
    scrollTo: (id) => cards.get(id)?.node.scrollIntoView?.({ block: "center" }),
  };
}
