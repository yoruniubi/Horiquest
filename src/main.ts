import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import i18n, { initLocale } from "./i18n";
import { syncTheme } from "./lib/appearance";
import { startClock } from "./lib/clock";
import { initLedger, recordToday } from "./lib/ledger";
import { initPrefs } from "./lib/prefs";
import { hydrate } from "./lib/storage";
import { initTasks } from "./lib/tasks";
import { applyTheme } from "./theme";
import "./style.css";

async function bootstrap() {
  applyTheme();
  await hydrate();
  initTasks();
  initPrefs();
  // prefs 就绪后才知道该用哪套色，先铺的深色只是防白闪
  syncTheme();
  initLocale();
  initLedger();
  recordToday();
  startClock();

  createApp(App).use(router).use(i18n).mount("#app");
}

void bootstrap();
