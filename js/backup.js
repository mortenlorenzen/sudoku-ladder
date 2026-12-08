// Export and import of all progress (PRD F21) and the reminder to export.
// DOM only; the file format and the checks are in progress.js. All text comes
// from the language file via t() (N10).

import { parseBackup, exportFileName, needsReminder } from "./progress.js";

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

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString(document.documentElement.lang || "da", { day: "numeric", month: "long", year: "numeric" });

export function createBackup({ section, reminder }, { store, t, beforeExport = () => {}, afterImport = () => {}, now = () => Date.now() }) {
  const exportBtn = el("button", { type: "button", class: "sl-btn sl-export", text: t("backup.export") });
  const importBtn = el("button", { type: "button", class: "sl-btn sl-import", text: t("backup.import") });
  const file = el("input", { type: "file", accept: "application/json,.json", class: "sl-import-file", hidden: "" });
  const last = el("p", { class: "sl-backup-last" });
  const status = el("p", { class: "sl-backup-status", role: "status", "aria-live": "polite" });
  const confirmText = el("p", { class: "sl-import-summary" });
  const replaceBtn = el("button", { type: "button", class: "sl-btn sl-import-replace", text: t("backup.import.replace") });
  const cancelBtn = el("button", { type: "button", class: "sl-btn sl-import-cancel", text: t("backup.import.cancel") });
  const confirm = el("div", { class: "sl-import-confirm", hidden: "" }, [confirmText, el("div", { class: "sl-backup-buttons" }, [replaceBtn, cancelBtn])]);

  section.replaceChildren(
    el("p", { text: t("backup.text") }),
    el("div", { class: "sl-backup-buttons" }, [exportBtn, importBtn]),
    file,
    last,
    confirm,
    status,
  );
  section.classList.add("sl-backup");

  const reminderBtn = el("button", { type: "button", class: "sl-btn sl-export", text: t("backup.reminder.export") });
  reminder.classList.add("sl-banner", "sl-reminder");
  reminder.replaceChildren(el("p", { text: t("backup.reminder") }), reminderBtn);

  let pending = null;

  function render() {
    const lastExport = store.lastExport();
    last.textContent = lastExport ? t("backup.last", { date: formatDate(lastExport) }) : t("backup.never");
    reminder.hidden = !needsReminder(store.results(), lastExport, now());
    confirm.hidden = !pending;
    // The section sits in a folded help part: open it so the question is seen.
    const fold = section.closest("details");
    if (pending && fold) fold.open = true;
  }

  function doExport() {
    beforeExport();
    const at = now();
    const data = store.exportData(at);
    const blob = new Blob([JSON.stringify(data, null, 1)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = el("a", { href: url, download: exportFileName(at), hidden: "" });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    store.setLastExport(new Date(at).toISOString());
    status.textContent = t("backup.exported");
    render();
  }

  async function readFile() {
    const f = file.files?.[0];
    file.value = "";
    if (!f) return;
    const parsed = parseBackup(await f.text());
    if (!parsed.ok) {
      pending = null;
      status.textContent = t("backup.import.invalid");
      return render();
    }
    pending = parsed.data;
    const s = parsed.summary;
    confirmText.textContent = t("backup.import.summary", {
      date: formatDate(s.exportedAt),
      games: s.games,
      solved: s.solved,
    });
    status.textContent = "";
    render();
    replaceBtn.focus();
  }

  exportBtn.addEventListener("click", doExport);
  reminderBtn.addEventListener("click", doExport);
  importBtn.addEventListener("click", () => file.click());
  file.addEventListener("change", readFile);
  cancelBtn.addEventListener("click", () => {
    pending = null;
    status.textContent = t("backup.import.cancelled");
    render();
  });
  replaceBtn.addEventListener("click", () => {
    if (!pending) return;
    store.replaceWith(pending);
    pending = null;
    status.textContent = t("backup.import.done");
    render();
    afterImport();
  });

  render();
  return { render };
}
