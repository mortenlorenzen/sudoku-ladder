// The service worker registration (PRD N1): the app, the language file and
// the puzzle bank are cached at the first visit, so the app opens offline.
// When a new version has been fetched, a banner says "Ny version – genindlæs";
// the new version takes over only when the player taps it, so code and data
// never mix versions within one visit.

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

export async function registerServiceWorker(banner, { t }) {
  if (!("serviceWorker" in navigator)) return null;
  const button = el("button", { type: "button", class: "sl-btn sl-update-btn", text: t("update.reload") });
  banner.classList.add("sl-banner", "sl-update");
  banner.replaceChildren(button);
  banner.hidden = true;

  let reg;
  try {
    // sw.js lies next to index.html, so its scope is the site's folder (/sudoku-ladder/).
    reg = await navigator.serviceWorker.register(new URL("sw.js", document.baseURI), { scope: "./" });
  } catch {
    return null; // e.g. a private window: the app still works online
  }

  // A waiting worker is a new version only when an older one controls this page.
  const offer = () => {
    if (reg.waiting && navigator.serviceWorker.controller) banner.hidden = false;
  };
  reg.addEventListener("updatefound", () => {
    const next = reg.installing;
    next?.addEventListener("statechange", () => {
      if (next.state === "installed") offer();
    });
  });
  offer();

  let reloading = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!navigator.serviceWorker.controller || reloading || banner.hidden) return;
    reloading = true;
    location.reload();
  });
  button.addEventListener("click", () => {
    button.disabled = true;
    reg.waiting?.postMessage({ type: "SKIP_WAITING" });
  });
  return reg;
}
