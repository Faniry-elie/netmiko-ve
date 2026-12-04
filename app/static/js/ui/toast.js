// ui/toast.js — Système de notifications élégantes

// ui/toast.js — Système de notifications (Style Proxmox)

export function showToast(message, type = "success") {
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  
  // IMPORTANT : On utilise textContent (pas innerHTML) et on ne met AUCUNE icône ici.
  // L'icône est gérée exclusivement par le CSS (::before).
  toast.textContent = message; 

  container.appendChild(toast);

  setTimeout(() => toast.classList.add("show"), 10);

  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}