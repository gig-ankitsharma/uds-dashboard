// @ts-ignore
import React, { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { Lib } from "./lib";

const root = createRoot(document.getElementById("root")!);

root.render(<Lib id={1} name="great-dev" />);

// TODO: restore the strict mode
// disabled due to 2 times rendering issue
// createRoot(document.getElementById("root")!).render(
//   <StrictMode>
//     <App />
//   </StrictMode>,
// );
