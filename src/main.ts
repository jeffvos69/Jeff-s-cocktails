import "./style.css";
import { start } from "./app";

start().catch(() => {
  const app = document.querySelector("#app");
  if (app) app.textContent = "Cocktails couldn't open. Reload this page.";
});
