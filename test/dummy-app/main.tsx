// @ts-ignore
import React, { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "./app";

const root = createRoot(document.getElementById("root")!);

// NOTE: strict mode in dev mode re-renders extra time to find bugs
// rerenders component, effects and checks for deprecated APIs
// more info - https://react.dev/reference/react/StrictMode
root.render(
  <StrictMode>
    <App />
  </StrictMode>,
);
