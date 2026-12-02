import { api } from "../api.js";

const $ = (id) => document.getElementById(id);

export function bindTasks() {
  const refresh = async () => {
    try {
      const tasks = await api.listTasks();
      $("tb").innerHTML = tasks.map((t) => `
        <tr>
          <td>${t.time}</td>
          <td>${t.device}</td>
          <td>${t.description}</td>
          <td class="${t.ok ? "st-ok" : "st-er"}">${t.status}</td>
        </tr>`).join("");
    } catch { /* silencieux */ }
  };

  $("tg").addEventListener("click", () => {
    const m = $("tasks").classList.toggle("min");
    $("tg").textContent = m ? "▲" : "▼";
  });

  refresh();
  setInterval(refresh, 3000);   // polling simple
}