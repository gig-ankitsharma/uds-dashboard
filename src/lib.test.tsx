import React, { render, screen } from "@testing-library/react";

import { LSQ_DASHBOARD_LIB } from ".";

test("renders lsq unified dashboard library entry component", () => {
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
