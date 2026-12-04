import { state, setCurrent, toggleGroup, subscribe } from "../../state.js";

const $nodes = () => document.getElementById("nodes");
const $search = () => document.getElementById("search");
const $tree = () => document.getElementById("tree");
const $scrim = () => document.getElementById("scrim");
const $burger = () => document.getElementById("burger");

// Variable locale pour le spinner de sélection
let switchingId = null;

function toggleDrawer(forceState) {
  const tree = $tree();
  const scrim = $scrim();
  if (!tree || !scrim) return;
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
        
        // Si c'est l'équipement en cours de chargement, on affiche le spinner
        const spinner = (d.id === switchingId) ? '<span class="spin-mini"></span>' : '';

        html += `<div class="ti ${sel}" data-device="${d.id}" style="padding-left:46px">
                   <span class="dot ${d.status === "ok" ? "" : d.status}"></span>
                   <span class="nm">${d.name}</span>
                   <small>${d.ip}</small>
                   ${spinner}
                 </div>`;
      });
    }
  });
  $nodes().innerHTML = html;
}

export function bindTree() {
  $nodes().addEventListener("click", (e) => {
    const g = e.target.closest("[data-group]");
    if (g) return toggleGroup(g.dataset.group);

    const d = e.target.closest("[data-device]");
    if (d) {
      const dev = state.devices.find((x) => x.id === +d.dataset.device);
      if (dev) {
        switchingId = dev.id;
        renderTree(); // Affiche le spinner immédiatement
        
        // Petit délai visuel pour voir le spinner (optionnel)
        setTimeout(() => {
          setCurrent(dev); 
          switchingId = null;
          renderTree();
          toggleDrawer(false);
        }, 300);
      }
    }
  });

  $search().addEventListener("input", renderTree);
  if ($burger()) $burger().addEventListener("click", () => toggleDrawer());
  if ($scrim()) $scrim().addEventListener("click", () => toggleDrawer(false));
  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) toggleDrawer(false);
  });

  subscribe(renderTree);
  renderTree();
}