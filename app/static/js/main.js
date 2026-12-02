import { api } from "./api.js";
import { setDevices } from "../state.js";
import { bindTree } from "./ui/tree.js";
import { bindMenu } from "./ui/menu.js";
import { bindSummary } from "./ui/summary.js";
import { bindConsole } from "./ui/console.js";
import { bindConfigTab } from "./ui/config-tab.js";
import { bindInterfaces } from "./ui/interfaces.js";
import { bindTasks } from "./ui/tasks.js";
import { bindDialog } from "./ui/dialog.js";
import { bindActions } from "./ui/actions.js";
import { bindBulk } from "./ui/bulk.js";

async function bootstrap() {
  // 1. Charger l'inventaire depuis Flask
  try {
    const list = await api.listDevices();
    setDevices(list);
  } catch (e) {
    console.error("Chargement des équipements échoué:", e);
  }

  // 2. Câbler l'UI
  bindMenu();
  bindTree();
  bindSummary();
  bindConsole();
  bindConfigTab();
  bindInterfaces();
  bindTasks();
  bindDialog();
  bindActions();
  bindBulk();
}

bootstrap();