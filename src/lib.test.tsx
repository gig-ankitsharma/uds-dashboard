import React, { render, screen } from "@testing-library/react";

import LSQ_DASHBOARD_LIB, { ENV, MASTER_INPUT_BASIC_ROW_TYPE } from ".";

test("renders lsq unified dashboard library entry component", () => {
  render(
    <LSQ_DASHBOARD_LIB
      rowData={[] as MASTER_INPUT_BASIC_ROW_TYPE[]}
      env={ENV.dev}
      getToken={() => {
        return new Promise((res) => res(""));
      }}
      query={{
        dateRange: {
          key: "@timestamp",
          startDate: "2023-10-16T00:00:00.000Z",
          endDate: "2024-11-17T00:00:00.000Z",
        },
        filters: [],
      }}
      // region=""
      host=""
      notifyAppLoaderStatus={() => {}}
    />,
  );
  const headerElem = screen.getByText(/Lapps Dasboard/i);
  expect(headerElem).toBeInTheDocument();
});
