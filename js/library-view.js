// The library section (specs/2026-12-08-bibliotek, made compact in
// specs/2026-12-08-kompakt-bibliotek): one row per book in the catalog with
// title, a one-line description and a "Hent" button (or "Åbn" once fetched).
// Books sharing a profile stand together, in the profiles' order.
// DOM only; fetching and storing is in library.js. All UI text comes from the
// language file via t() (N10); titles and descriptions from data/library.json.

import { bookText, phaseSpan } from "./books.js";
import { statusText } from "./picker.js";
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

// Books of the same profile stand together, in the order each profile first
// appears in the catalog; a book without a profile keeps its place.
export function libraryOrder(catalog) {
  const key = (e) => e.profiles?.[0] ?? `#${e.id}`;
  const first = new Map();
  catalog.forEach((e, i) => first.has(key(e)) || first.set(key(e), i));
  return catalog
    .map((e, i) => ({ e, i }))
    .sort((a, b) => first.get(key(a.e)) - first.get(key(b.e)) || a.i - b.i)
    .map(({ e }) => e);
}

/**
 * `fetchBook(entry)` fetches and stores a book and resolves when it is in the
 * picker; `openBook(id)` opens a fetched book; `isFetched(id)` says which
 * books the player has; `progress(id)` gives a book's `{ solved, n, status }`;
 * `onSeen(id)` is called once when a card is on screen.
 */
export function createLibrary(
  section,
  { catalog, lang = "da", t, fetchBook, openBook, isFetched, progress = () => ({ solved: 0, n: 0, status: "new" }), onSeen = () => {} },
) {
  const cards = new Map();

  function card(entry) {
    const title = bookText(entry, "title", lang);
    const action = el("button", { type: "button", class: "sl-btn sl-library-action", "data-library": entry.id });
    const status = el("p", { class: "sl-library-status", role: "status", "aria-live": "polite" });
    const node = el("li", { class: "sl-library-book", "data-book": entry.id }, [
      el("div", { class: "sl-library-text" }, [
        // Phases and status on every book, beside the title so the row stays
        // one line taller at most (specs/2026-12-11-bogstatus).
        el("div", { class: "sl-library-head" }, [el("h3", { class: "sl-library-title", text: title }), " ", el("span", { class: "sl-library-meta" })]),
        // The short line keeps the row compact; the full description is on the book once opened.
        el("p", { class: "sl-library-desc", text: translate({}, bookText(entry, entry.short ? "short" : "description", lang), { n: entry.count }) }),
      ]),
      action,
      status,
    ]);
    cards.set(entry.id, { node, action, status, title, entry });
    return node;
  }

  function render(id) {
    const c = cards.get(id);
    const fetched = isFetched(id);
    c.action.textContent = t(fetched ? "library.open" : "library.fetch");
    c.action.setAttribute("aria-label", t(fetched ? "library.open.label" : "library.fetch.label", { title: c.title }));
    c.node.classList.toggle("sl-is-fetched", fetched);
    const p = progress(id);
    const parts = [];
    if (c.entry.phases?.length) parts.push(t("picker.phase", { phase: phaseSpan(c.entry.phases) }));
    parts.push(statusText(t, p.status));
    if (p.status === "playing") parts.push(t("picker.shelf.count", { solved: p.solved, n: p.n }));
    c.node.querySelector(".sl-library-meta").textContent = parts.join(" · ");
    c.node.dataset.status = p.status;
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

  const list = el("ul", { class: "sl-library-list" }, libraryOrder(catalog).map(card));
  section.classList.add("sl-library");
  section.replaceChildren(
    el("h2", { id: "sl-library-title", class: "sl-section-title", text: t("library.title") }),
    el("p", { class: "sl-library-intro", text: t("library.intro") }),
    // Which book to take: the profiles on the about page.
    el("p", { class: "sl-library-profile" }, [el("a", { href: t("library.profile.href"), text: t("library.profile") })]),
    list,
  );
  for (const e of catalog) render(e.id);

  section.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn || !section.contains(btn)) return;
    if (btn.dataset.library) act(btn.dataset.library);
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
