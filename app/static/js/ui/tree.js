import { state, setCurrent, toggleGroup, subscribe } from "../../state.js";

const $nodes = () => document.getElementById("nodes");
const $search = () => document.getElementById("search");
const $tree = () => document.getElementById("tree");
const $scrim = () => document.getElementById("scrim");
const $burger = () => document.getElementById("burger");

// Fonction pour ouvrir/fermer le menu sur mobile
function toggleDrawer(forceState) {
  const tree = $tree();
  const scrim = $scrim();
  if (!tree || !scrim) return;

  // Si forceState est passé (true/false), on l'applique, sinon on inverse l'état actuel
  const isOpen = forceState !== undefined ? forceState : !tree.classList.contains("on");
  
  tree.classList.toggle("on", isOpen);
  scrim.classList.toggle("on", isOpen);
}

export function renderTree() {
  const q = $search().value.toLowerCase();
  const { devices, current, groupExpanded } = state;

  const groups = [...new Set(devices.map((d) => d.group))];
  let html = `<div class="ti"><span class="ar"></span>🌐<b>Réseau (${devices.length})</b></div>`;

  groups.forEach((g) => {
    const list = devices.filter((d) => d.group === g && d.name.toLowerCase().includes(q));
    if (!list.length) return;
    const open = groupExpanded[g] ? "▼" : "▶";
    html += `<div class="ti" data-group="${g}" style="padding-left:20px">
               <span class="ar">${open}</span>📁<span class="nm">${g}</span>
             </div>`;
    if (groupExpanded[g]) {
      list.forEach((d) => {
        const isSel = current && d.id === current.id;
        const sel = isSel ? "sel" : "";
        html += `<div class="ti ${sel}" data-device="${d.id}" style="padding-left:46px">
                   <span class="dot ${d.status === "ok" ? "" : d.status}"></span>
                   <span class="nm">${d.name}</span>
                   <small>${d.ip}</small>
                 </div>`;
      });
    }
  });
  $nodes().innerHTML = html;
}

export function bindTree() {
  // 1. Écouteur sur les clics dans la liste
  $nodes().addEventListener("click", (e) => {
    const g = e.target.closest("[data-group]");
    if (g) return toggleGroup(g.dataset.group);

    const d = e.target.closest("[data-device]");
    if (d) {
      const dev = state.devices.find((x) => x.id === +d.dataset.device);
      if (dev) {
        setCurrent(dev); 
        toggleDrawer(false); // Ferme le menu sur mobile après sélection
      }
    }
  });

  // 2. Écouteur sur la barre de recherche
  $search().addEventListener("input", renderTree);
  
  // 3. Écouteur sur le bouton burger
  if ($burger()) {
    $burger().addEventListener("click", () => toggleDrawer());
  }

  // 4. Écouteur sur le scrim (fond sombre) pour fermer au clic
  if ($scrim()) {
    $scrim().addEventListener("click", () => toggleDrawer(false));
  }

  // 5. Fermer le menu si on redimensionne vers un écran large
  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) toggleDrawer(false);
  });

  subscribe(renderTree);
  renderTree();
}