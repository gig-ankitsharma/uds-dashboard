import React from "react";
import { render, screen } from "@testing-library/react";

import { LSQ_DASHBOARD_LIB } from "./lib";

test("renders learn react link", () => {
  render(
    <LSQ_DASHBOARD_LIB
      config={[]}
      env=""
      notifyTokenExpired={() => {}}
      region=""
      token=""
      url=""
    />,
  );
  const headerElem = screen.getByText(/Lapps Dasboard/i);
  expect(headerElem).toBeInTheDocument();
});
