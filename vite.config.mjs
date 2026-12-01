import { defineConfig } from "vite";

export default defineConfig({
  build: {
    rolldownOptions: {
      input: ["index.html", "settings.html", "playboard.html"],
    },
  },
});
