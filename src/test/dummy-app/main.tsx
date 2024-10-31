// @ts-ignore
import React, { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "./app";

const root = createRoot(document.getElementById("root")!);

root.render(<App />);

// TODO: restore the strict mode
// disabled due to 2 times rendering issue
// createRoot(document.getElementById("root")!).render(
//   <StrictMode>
//     <App />
//   </StrictMode>,
// );
