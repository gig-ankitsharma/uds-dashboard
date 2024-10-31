// @ts-ignore
import React from "react";
// import { Search } from "@mui/icons-material";
import { ON_CHNAGE_HTML_INPUT_TYPE } from "../../types/events";

interface INPUT_TYPE {
  callback: ON_CHNAGE_HTML_INPUT_TYPE;
}

export function Input({ callback }: INPUT_TYPE) {
  return (
    <section className="relative w-full">
      <input
        type="text"
        className="w-full pl-2 pr-10 py-2 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        placeholder="Search"
        onChange={callback}
      />
      <section className="absolute right-2 top-1/2 transform -translate-y-1/2">
        icon
        {/* <Search /> */}
      </section>
    </section>
  );
}
