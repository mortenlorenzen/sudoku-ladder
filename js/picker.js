// The puzzle picker (PRD F5): "Mine bøger", a shelf of book covers with each
// book's progress (specs/2026-12-08-mine-boeger), and the open book dressed as
// a puzzle book. The practice bank (the 900 puzzles) filters by phase, by
// status (solved, in progress) and by one or more tags, sorted by phase and
// then phase_breaks; a profile book keeps its own order without them. Solved
// puzzles are marked with their date. A book with player profiles also
// filters and groups by profile. All UI text comes from the
// language file via t() (N10); a book's title and description come from
// data/books.json. The filter and sort logic is in bank.js.

import { bankPhases, bankTags, bankProfiles, pickerList, STATUSES } from "./bank.js";
import { bookPhases, bookProgress, bookText, phaseSpan } from "./books.js";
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

/** "Fase 1", or "Fase 2 · 1 gennembrud" when the puzzle has breakthroughs (4.1.1). */
export function phaseLabel(t, puzzle) {
  const phase = t("picker.phase", { phase: puzzle.phase });
  if (!puzzle.phase_breaks) return phase;
  const breaks =
    puzzle.phase_breaks === 1 ? t("picker.break.one") : t("picker.break.many", { n: puzzle.phase_breaks });
  return `${phase} · ${breaks}`;
}

/** "✎ I gang", "✓ Løst" or "Ikke startet": a sign and words, not colour alone (N8). */
export function statusText(t, status) {
  const word = t(`book.status.${status}`);
  return status === "new" ? word : `${t(`picker.${status}.mark`)} ${word}`;
}

/** A profile's name, e.g. "Nybegynder". */
export const profileLabel = (t, profile) => t(`profile.${profile}.name`);

/** Technique names are fixed terms (N10); they still live in the language file. */
export const tagLabel = (t, tag) => t(`technique.${tag}`);

/** "3. dec. 2026" in the page's language. */
export function shortDate(iso, lang = globalThis.document?.documentElement.lang || "da") {
  return new Date(iso).toLocaleDateString(lang, { day: "numeric", month: "short", year: "numeric" });
}

export function createPicker(
  root,
  {
    books,
    book = books[0].id,
    lang = "da",
    t,
    onPick,
    solvedAt = () => null,
    isPlaying = () => false,
    current = null,
    // A book put back in the library is not on the shelf (specs/2026-12-08-laeg-tilbage).
    onShelf = () => true,
    canShelve = () => false,
    onShelve = () => {},
  },
) {
  const state = { book, profiles: new Set(), phases: new Set(), tags: new Set(), status: new Set(), current };
  const statusOf = (id) => [solvedAt(id) && "solved", isPlaying(id) && "playing"].filter(Boolean);
  const chip = (kind, value, label) =>
    el("button", { type: "button", class: "sl-chip", [`data-${kind}`]: String(value), "aria-pressed": "false", text: label });
  const group = (name, legend, chips) =>
    el("fieldset", { class: `sl-filter sl-filter-${name}` }, [el("legend", { text: legend }), el("div", { class: "sl-chips" }, chips)]);

  let covers, shelved, shelf, bank, profileOrder, phaseChips, statusChips, tagChips, profileChips, profileNote, count, list;

  // Builds the book's title, filters and list; filters start empty.
  function open(id) {
    const b = books.find((x) => x.id === id) ?? books[0];
    state.book = b.id;
    bank = b.puzzles;
    // The shelf: one cover per book the player has; books fetched from the
    // library join it. The last place points to the library.
    shelved = books.filter((x) => onShelf(x.id) || x.id === b.id);
    covers = shelved.map((x) => {
      const bar = el("span", { class: "sl-cover-bar" }, [el("i")]);
      return el("button", { type: "button", class: "sl-cover", "data-book": x.id, "aria-pressed": "false" }, [
        el("span", { class: "sl-cover-title", text: bookText(x, "title", lang) }),
        " ",
        // Every book shows its phases and its status (specs/2026-12-11-bogstatus).
        el("span", { class: "sl-cover-meta" }, [
          el("span", { class: "sl-cover-phase", text: t("picker.phase", { phase: phaseSpan(bookPhases(x.puzzles)) }) }),
          " ",
          el("span", { class: "sl-cover-status" }),
          " ",
          el("span", { class: "sl-cover-count" }, [el("span", { class: "sl-cover-n" }), el("span", { class: "sl-sr", text: ` ${t("picker.shelf.solved")}` })]),
        ]),
        bar,
      ]);
    });
    shelf = el("div", { class: "sl-shelf", role: "group", "aria-label": t("picker.shelf") }, [
      ...covers,
      el("a", { class: "sl-cover sl-cover-add", href: "#library", text: t("picker.shelf.add") }),
    ]);
    profileOrder = bankProfiles(bank, b.profiles ?? []);
    for (const set of [state.profiles, state.phases, state.tags, state.status]) set.clear();

    // Under the legend "Fase" a phase chip only needs its number; the full
    // name is its accessible name.
    phaseChips = bankPhases(bank).map((p) => {
      const c = chip("phase", p, String(p));
      c.setAttribute("aria-label", t("picker.phase", { phase: p }));
      return c;
    });
    statusChips = STATUSES.map((s) => chip("status", s, `${t(`picker.${s}.mark`)} ${t(`picker.status.${s}`)}`));
    tagChips = bankTags(bank).map((tag) => chip("tag", tag, tagLabel(t, tag)));
    // A book for one profile (a library book) needs no profile filter.
    profileChips = profileOrder.length > 1 ? profileOrder.map((p) => chip("profile", p, profileLabel(t, p))) : [];
    profileNote = el("p", { class: "sl-profile-note", hidden: "" });
    count = el("p", { class: "sl-picker-count", role: "status", "aria-live": "polite" });
    list = el("ol", { class: "sl-puzzle-list", "aria-label": t(profileOrder.length > 1 ? "picker.list.profile" : profileOrder.length ? "picker.list.book" : "picker.list") });

    const description = translate({}, bookText(b, "description", lang), { n: bank.length });
    // Every book can be filtered by phase and status (owner, 2026-12-11); a
    // book with one phase needs no phase filter. Technique filters are for the
    // practice bank (no profiles) only: a profile book is read in its own order.
    if (phaseChips.length < 2) phaseChips = [];
    if (b.profiles?.length) tagChips = [];
    const page = el("div", { class: "sl-book" }, [
      el("h3", { class: "sl-picker-title", text: bookText(b, "title", lang) }),
      el("p", { class: "sl-book-sub", text: description }),
      ...(profileChips.length ? [group("profiles", t("picker.filter.profile"), profileChips), profileNote] : []),
      el("div", { class: "sl-filter-row" }, [
        ...(phaseChips.length ? [group("phase", t("picker.filter.phase"), phaseChips)] : []),
        group("status", t("picker.filter.status"), statusChips),
      ]),
      ...(tagChips.length ? [group("tags", t("picker.filter.tags"), tagChips)] : []),
      count,
      list,
      ...(canShelve(b.id)
        ? [el("button", { type: "button", class: "sl-btn sl-shelve", "data-shelve": b.id, text: t("picker.shelve") })]
        : []),
    ]);
    root.replaceChildren(el("h2", { class: "sl-section-title", text: t("picker.shelf") }), shelf, page);
    // The open book's cover is in view on the shelf (it scrolls sideways).
    const cover = covers.find((c) => c.dataset.book === b.id);
    if (cover && cover.offsetLeft + cover.offsetWidth > shelf.scrollLeft + shelf.clientWidth) {
      shelf.scrollLeft = cover.offsetLeft - shelf.offsetLeft;
    }
  }

  function render() {
    covers.forEach((c, k) => {
      const b = shelved[k];
      const { solved, status } = bookProgress(b.puzzles, { isSolved: (id) => Boolean(solvedAt(id)), isPlaying });
      c.setAttribute("aria-pressed", String(b.id === state.book));
      c.dataset.status = status;
      c.querySelector(".sl-cover-status").textContent = statusText(t, status);
      c.querySelector(".sl-cover-n").textContent = t("picker.shelf.count", { solved, n: b.puzzles.length });
      c.querySelector(".sl-cover-bar i").style.width = `${(100 * solved) / b.puzzles.length}%`;
    });
    for (const c of profileChips) c.setAttribute("aria-pressed", String(state.profiles.has(c.dataset.profile)));
    for (const c of phaseChips) c.setAttribute("aria-pressed", String(state.phases.has(Number(c.dataset.phase))));
    for (const c of statusChips) c.setAttribute("aria-pressed", String(state.status.has(c.dataset.status)));
    for (const c of tagChips) c.setAttribute("aria-pressed", String(state.tags.has(c.dataset.tag)));

    // One chosen profile shows what kind of player it is for.
    const one = state.profiles.size === 1 ? [...state.profiles][0] : null;
    profileNote.hidden = !one;
    profileNote.textContent = one ? t(`profile.${one}.short`) : "";

    const filter = { profiles: [...state.profiles], phases: [...state.phases], tags: [...state.tags], status: [...state.status], statusOf };
    const shown = pickerList(bank, filter, profileOrder);
    count.textContent = shown.length === 0 ? t("picker.empty") : t("picker.count", { n: shown.length });

    list.replaceChildren(
      ...shown.map((p) => {
        const solved = solvedAt(p.id);
        const playing = isPlaying(p.id);
        const parts = [el("span", { class: "sl-puzzle-id", text: p.id })];
        if (p.profile && profileOrder.length > 1) parts.push(el("span", { class: "sl-puzzle-profile", text: profileLabel(t, p.profile) }));
        parts.push(el("span", { class: "sl-puzzle-phase", text: phaseLabel(t, p) }));
        // Status is marked by a sign and words, not by colour alone (N8).
        if (playing) parts.push(el("span", { class: "sl-puzzle-playing", text: `${t("picker.playing.mark")} ${t("picker.playing")}` }));
        if (solved) {
          parts.push(
            el("span", { class: "sl-puzzle-solved", text: `${t("picker.solved.mark")} ${t("picker.solved.on", { date: shortDate(solved) })}` }),
          );
        }
        parts.push(el("span", { class: "sl-puzzle-tags", text: p.techniques.map((tag) => tagLabel(t, tag)).join(", ") }));
        const btn = el("button", { type: "button", class: "sl-puzzle", "data-id": p.id }, parts);
        if (solved) btn.classList.add("sl-is-solved");
        if (playing) btn.classList.add("sl-is-playing");
        if (p.id === state.current) btn.setAttribute("aria-current", "true");
        return el("li", {}, [btn]);
      }),
    );
  }

  const toggle = (set, value) => (set.has(value) ? set.delete(value) : set.add(value));

  root.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn || !root.contains(btn)) return;
    if (btn.dataset.shelve) {
      onShelve(btn.dataset.shelve);
      return;
    }
    if (btn.dataset.book) {
      if (btn.dataset.book !== state.book) open(btn.dataset.book);
    } else if (btn.dataset.profile) toggle(state.profiles, btn.dataset.profile);
    else if (btn.dataset.phase) toggle(state.phases, Number(btn.dataset.phase));
    else if (btn.dataset.status) toggle(state.status, btn.dataset.status);
    else if (btn.dataset.tag) toggle(state.tags, btn.dataset.tag);
    else if (btn.dataset.id) {
      state.current = btn.dataset.id;
      onPick(bank.find((p) => p.id === btn.dataset.id));
    } else return;
    render();
  });

  root.classList.add("sl-picker");
  open(state.book);
  render();
  return {
    state,
    render,
    /** Opens a book, e.g. from the library or a ?bog= link. */
    openBook(id) {
      if (!books.some((b) => b.id === id)) return false;
      open(id);
      render();
      return true;
    },
    /** Adds a book fetched from the library (once) and opens it. */
    addBook(book) {
      if (!books.some((b) => b.id === book.id)) books.push(book);
      open(book.id);
      render();
    },
  };
}
