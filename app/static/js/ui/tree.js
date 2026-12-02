import { state, setCurrent, toggleGroup, subscribe } from "../../state.js";

const $nodes = () => document.getElementById("nodes");
const $search = () => document.getElementById("search");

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
        const sel = current && d.id === current.id ? "sel" : "";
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
  $nodes().addEventListener("click", (e) => {
    const g = e.target.closest("[data-group]");
    if (g) return toggleGroup(g.dataset.group);
    const d = e.target.closest("[data-device]");
    if (d) {
      const dev = state.devices.find((x) => x.id === +d.dataset.device);
      if (dev) setCurrent(dev);
    }
  });

  $search().addEventListener("input", renderTree);
  subscribe(renderTree);
  renderTree();
}