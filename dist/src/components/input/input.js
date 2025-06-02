// @ts-ignore
import React from "react";
import { Search } from "@mui/icons-material";
export function Input({ callback }) {
  return React.createElement(
    "section",
    { className: "input-box relative w-full h-full" },
    React.createElement("input", {
      type: "text",
      className:
        "h-full w-full pl-2 pr-10 py-2 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:border-gray-400",
      placeholder: "Search",
      onChange: callback,
    }),
    React.createElement(
      "section",
      { className: "absolute right-2 top-1/2 transform -translate-y-1/2" },
      React.createElement(Search, null),
    ),
  );
}
