// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [
    react({
      jsxRuntime: "classic", // Ensures JSX isn't automatically transformed to `React.createElement`
      babel: {
        plugins: [],
      },
    }),
  ],
  esbuild: {
    jsx: "preserve", // Tells esbuild to leave JSX intact
  },
  define: {
    screen: "window.screen", // Define 'screen' as a global variable otherwise there is a error of unexpected use of 'screen'
  },
  build: {
    lib: {
      entry: path.resolve(__dirname, "src/lib.tsx"),
      name: "LSQ_DASHBOARD_LIB",
      fileName: "lsq-unified-dashboard", // Output filename
    },
    rollupOptions: {
      external: ["react", "react-dom"],
      output: {
        globals: {
          react: "React",
          "react-dom": "ReactDOM",
          "react-apexcharts": "ReactApexChart",
        },
      },
    },
    target: "es2015",
    minify: false, // Turn off minification to make it more readable if desired
  },
});
