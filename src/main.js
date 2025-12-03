// src/main.js
import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import "./assets/main.css";
import { createPinia } from "pinia"; // ✅ add this

const app = createApp(App);

// ✅ install Pinia before router
app.use(createPinia());
app.use(router);

app.mount("#app");
