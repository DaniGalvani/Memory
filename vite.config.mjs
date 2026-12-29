import { defineConfig } from "vite";

export default defineConfig({
  build: {
    rolldownOptions: {
      input: ["index.html", "src/settings/settings.html", "src/playboard/playboard.html"],
    },
  },
});
