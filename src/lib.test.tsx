import React, { render, screen } from "@testing-library/react";

import { ENV, LSQ_DASHBOARD_LIB, MASTER_INPUT_BASIC_ROW_TYPE } from ".";

test("renders lsq unified dashboard library entry component", () => {
  render(
    <LSQ_DASHBOARD_LIB
      rowData={[] as MASTER_INPUT_BASIC_ROW_TYPE[]}
      env={ENV.dev}
      notifyTokenExpired={() => {
        return new Promise((res) => res(""));
      }}
      filters={{
        dateRange: {
          key: "@timestamp",
          startDate: "2023-10-16T00:00:00.000Z",
          endDate: "2024-11-17T00:00:00.000Z",
        },
      }}
      // region=""
      token=""
      host=""
    />,
  );
  const headerElem = screen.getByText(/Lapps Dasboard/i);
  expect(headerElem).toBeInTheDocument();
});
