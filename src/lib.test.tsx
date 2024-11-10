import React, { render, screen } from "@testing-library/react";

import { ENV, LSQ_DASHBOARD_LIB } from ".";

test("renders lsq unified dashboard library entry component", () => {
  render(
    <LSQ_DASHBOARD_LIB
      config={[]}
      env={ENV.dev}
      notifyTokenExpired={() => {
        return new Promise((res) => res(""));
      }}
      // region=""
      token=""
      host=""
    />,
  );
  const headerElem = screen.getByText(/Lapps Dasboard/i);
  expect(headerElem).toBeInTheDocument();
});
