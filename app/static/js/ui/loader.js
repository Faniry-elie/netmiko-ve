// ui/loader.js — Système de chargement transversal

let pending = 0;
let el = null;

function ensureEl() {
  if (el) return el;
  el = document.createElement("div");
  el.id = "global-progress";
  document.body.appendChild(el);
  return el;
}

// Contrôle de la barre globale en haut de page
export const globalProgress = {
  start() {
    pending++;
    const bar = ensureEl();
    bar.classList.remove("done");
    bar.style.width = "30%";
    setTimeout(() => { if (pending > 0) bar.style.width = "70%"; }, 400);
  },
  done() {
    pending = Math.max(0, pending - 1);
    if (pending > 0) return;
    const bar = ensureEl();
    bar.style.width = "100%";
    setTimeout(() => {
      bar.classList.add("done");
      bar.style.width = "0";
    }, 250);
  },
};

// Fonction pour mettre un bouton en état "chargement"
export async function withLoading(button, label, fn, opts = {}) {
  const { global = true } = opts;
  const originalHtml = button ? button.innerHTML : null;
  const originalDisabled = button ? button.disabled : null;

  if (button) {
    button.classList.add("is-loading");
    button.disabled = true;
    button.innerHTML = label;
  }
  if (global) globalProgress.start();

  try {
    return await fn();
  } finally {
    if (button) {
      button.classList.remove("is-loading");
      button.disabled = originalDisabled ?? false;
      button.innerHTML = originalHtml;
    }
    if (global) globalProgress.done();
  }
}

// Générateur de lignes grises pour les tableaux (skeleton)
export function skeletonRows(rows = 3, cols = 4) {
  let html = "";
  for (let r = 0; r < rows; r++) {
    html += "<tr>";
    for (let c = 0; c < cols; c++) {
      html += `<td><div class="skeleton"></div></td>`;
    }
    html += "</tr>";
  }
  return html;
}

/* ─── Barre de progression dans un conteneur ──────────────── */
/**
 * @param {HTMLElement} container - où injecter la barre
 * @param {Function} fn - async function
 * @param {Object} [opts] - { message: string, global: bool }
 */
export async function withProgress(container, fn, opts = {}) {
  const { message = "Chargement…", global = true } = opts;
  if (!container) return withLoading(null, "", fn, opts);

  const bar = document.createElement("div");
  bar.className = "loader-bar";
  bar.innerHTML = `<i></i>`;
  
  let msgEl = null;
  if (message) {
    msgEl = document.createElement("div");
    msgEl.textContent = message;
    msgEl.style.fontSize = "12px";
    msgEl.style.color = "#666";
    msgEl.style.margin = "4px 0";
    container.prepend(msgEl);
  }
  container.prepend(bar);

  if (global) globalProgress.start();

  try {
    return await fn();
  } finally {
    if (global) globalProgress.done();
    if (msgEl) msgEl.remove();
    bar.remove();
  }
}