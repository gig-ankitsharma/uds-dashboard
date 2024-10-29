module.exports = {
  presets: [
    [
      "@babel/preset-env",
      {
        targets: "> 0.25%, not dead", // Transpile to be compatible with >0.25% of browsers in use
        modules: false, // Keep ES6 modules (for tree-shaking in bundlers)
      },
    ],
    "@babel/preset-react", // Transpile JSX
    "@babel/preset-typescript", // Transpile TypeScript (if you're using TypeScript)
  ],
  plugins: [
    "@babel/plugin-transform-runtime", // Optimize helper code reuse
  ],
};
