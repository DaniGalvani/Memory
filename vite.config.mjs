import { defineConfig } from "vite";

export default defineConfig({
  build: {
    rolldownOptions: {
      input: ["index.html", "src/settings.html", "src/playboard.html"],
    },
  },
});
