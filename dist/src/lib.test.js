import React, { render, screen } from "@testing-library/react";
import LSQ_DASHBOARD_LIB, { ENV } from ".";
// Mock Rows component
vi.mock("./row/row", () => ({
  Rows: () => React.createElement("div", null, "Mock Rows Component"),
}));
test("renders lsq unified dashboard library entry component", () => {
  const rowData = [];
  const mockGetToken = vi.fn();
  const mockNotifyAppLoaderStatus = vi.fn();
  render(
    React.createElement(LSQ_DASHBOARD_LIB, {
      rowData: rowData,
      env: ENV.dev,
      getToken: mockGetToken,
      query: {
        dateRange: {
          key: "@timestamp",
          startDate: "2023-10-16T00:00:00.000Z",
          endDate: "2024-11-17T00:00:00.000Z",
        },
        filters: [],
      },
      host: "",
      notifyAppLoaderStatus: mockNotifyAppLoaderStatus,
    }),
  );
  const headerElem = screen.getByText(/Mock Rows Component/i);
  expect(headerElem).toBeInTheDocument();
});
