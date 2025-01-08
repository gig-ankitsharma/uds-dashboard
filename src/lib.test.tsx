import React, { render, screen } from "@testing-library/react";

import LSQ_DASHBOARD_LIB, { ENV, MASTER_INPUT_BASIC_ROW_TYPE } from ".";

// Mock Rows component
vi.mock("./row/row", () => ({
  Rows: () => <div>Mock Rows Component</div>,
}));

test("renders lsq unified dashboard library entry component", () => {
  const rowData: MASTER_INPUT_BASIC_ROW_TYPE[] = [];
  const mockGetToken = vi.fn();
  const mockNotifyAppLoaderStatus = vi.fn();

  render(
    <LSQ_DASHBOARD_LIB
      rowData={rowData}
      env={ENV.dev}
      getToken={mockGetToken}
      query={{
        dateRange: {
          key: "@timestamp",
          startDate: "2023-10-16T00:00:00.000Z",
          endDate: "2024-11-17T00:00:00.000Z",
        },
        filters: [],
      }}
      host=""
      notifyAppLoaderStatus={mockNotifyAppLoaderStatus}
    />,
  );
  const headerElem = screen.getByText(/Mock Rows Component/i);
  expect(headerElem).toBeInTheDocument();
});
