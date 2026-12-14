import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import i18n, { initLocale } from "./i18n";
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
  initLocale();

  createApp(App).use(router).use(i18n).mount("#app");
}

void bootstrap();
