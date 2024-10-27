// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: path.resolve(__dirname, "src/lib.tsx"), // Path to your main component file
      name: "LSQ_DASHBOARD_LIB",
      fileName: (format) => `LSQ_DASHBOARD_LIB.${format}.js`, // File name of the build output
    },
    // lib: {
    //   entry: path.resolve(__dirname, "src/test-lib.tsx"), // Path to your main component file
    //   name: "TEST_LIB",
    //   fileName: (format) => `TEST_LIB.${format}.js`, // File name of the build output
    // },
    rollupOptions: {
      // Ensure dependencies like React are not bundled with your component library
      external: ["react", "react-dom"],
      output: {
        globals: {
          react: "React",
          "react-dom": "ReactDOM",
        },
      },
    },
    target: "es2015", // Ensures compatibility with ES6 syntax
    minify: false,
  },
});
