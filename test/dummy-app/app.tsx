// @ts-ignore
import React, { useRef, useState } from "react";
import axios from "axios";

import "./app.css";

// import/use/create default data of the dasboard
import { inputConfig } from "../../src/data/default-input";

// import the unified dashboard library and type in your applicaiton
import LSQ_DASHBOARD_LIB, { ENV, MASTER_INPUT_BASIC_ROW_TYPE } from "../../src";
import { useInit } from "../../src/hooks/useInit";
import {
  errorDetailsPerLappDataMapper,
  execDurationHistogramMapper,
  requestSummaryDonutMapper,
  statCardsDynamicMapper,
  topFifteenLappExecTabularViewMapper,
  topFifteenSourcesExecutions,
  topFifteenUdsSourcesExecTabularViewMapper,
  topLappsExecutionMapper,
} from "./helper";

enum InputDateType {
  START = "start",
  END = "end",
}

// a dummy application which shows some dashboard with
// a date range
export function App() {
  const mapRowErrDetailsPerLapp = () => {
    /* Lapps Dynamic mapper callbacks <START> */
    // @ts-ignore
    inputConfig[0].cols[0].mappings = statCardsDynamicMapper;
    // @ts-ignore
    // inputConfig[0].cols[1].mappings = requestSummaryDonutMapper;
    // @ts-ignore
    inputConfig[1].cols[0].tabs[0].mappings = topLappsExecutionMapper;
    // @ts-ignore
    inputConfig[1].cols[0].tabs[1].mappings =
      topFifteenLappExecTabularViewMapper;
    // @ts-ignore
    inputConfig[3].cols[1].mappings = errorDetailsPerLappDataMapper;
    // @ts-ignore
    inputConfig[5].cols[0].mappings = execDurationHistogramMapper;
    // @ts-ignore
    inputConfig[6].cols[0].mappings = topLappsExecutionMapper;
    /* Lapps Dynamic mapper callbacks <END> */

    /* UDS Dynamic mapper callbacks <Start> */
    // @ts-ignore
    inputConfig[1].cols[0].tabs[0].mappings = topFifteenSourcesExecutions;
    // @ts-ignore
    inputConfig[1].cols[0].tabs[1].mappings =
      topFifteenUdsSourcesExecTabularViewMapper;

    /* UDS Dynamic mapper callbacks <Start> */

    if (localStorage.getItem("show-rows-only")) {
      const getRows = localStorage.getItem("show-rows-only") as string;
      const rowsIndexArray = getRows
        .split(",")
        .map(Number)
        .filter((n) => n > 0)
        .map((n) => n - 1);
      const rowsIndSet = new Set(rowsIndexArray);

      const selectedDefaultConfigs: any[] = [];
      for (let i = 0; i < inputConfig.length; i++) {
        if (rowsIndSet.has(i)) {
          selectedDefaultConfigs.push(inputConfig[i]);
        }
      }

      // in case a col needs to be removed from a row
      // selectedDefaultConfigs[0].cols.splice(1, 1);

      setRowData(selectedDefaultConfigs);
    } else {
      // @ts-ignore
      setRowData(inputConfig as MASTER_INPUT_BASIC_ROW_TYPE[]);
    }
  };

  const tokenInitValue = useRef<null | string>(null);
  const fetchTokenAndTzOffset = async () => {
    if (localStorage.getItem("use-dummy-uds-apis-token")) {
      // setTimeZoneOffset("-14:00");
      setTimeZoneOffset("+05:30");

      tokenInitValue.current = localStorage.getItem("use-dummy-uds-apis-token");

      return;
    }

    let rowData = {
      method: "get",
      maxBodyLength: Infinity,
      url: "https://localhost:5002/api/Reports/DashboardAuthToken",
      headers: {
        // @ts-ignore
        Authorization: import.meta.env.VITE_LAPP_API_KEY,
      },
    };

    const res = await axios.request(rowData);

    const offset = res.data.UserTimezoneOffset;
    const correctedTzOffset =
      offset && offset[0] !== "-" ? `+${offset}` : offset;

    setTimeZoneOffset(correctedTzOffset);

    // cache the token for getToken call from the unified dashboard library
    tokenInitValue.current = res.data.Data.Token;
  };

  const getToken = async () => {
    if (localStorage.getItem("use-dummy-uds-apis-token")) {
      return localStorage.getItem("use-dummy-uds-apis-token");
    }

    if (tokenInitValue.current) {
      const tokenTmpCopy = tokenInitValue.current;
      tokenInitValue.current = null;
      return tokenTmpCopy;
    } else {
      let rowData = {
        method: "get",
        maxBodyLength: Infinity,
        url: "https://localhost:5002/api/Reports/DashboardAuthToken",
        headers: {
          // @ts-ignore
          Authorization: import.meta.env.VITE_LAPP_API_KEY,
        },
      };

      const res = await axios.request(rowData);
      return res.data.Data.Token;
    }
  };

  useInit(() => {
    fetchTokenAndTzOffset();

    mapRowErrDetailsPerLapp();
  });

  const [timeZoneOffset, setTimeZoneOffset] = useState("");
  const [rowData, setRowData] = useState<MASTER_INPUT_BASIC_ROW_TYPE[]>([]);

  const [filters, setFilters] = useState({
    dateRange: {
      key: "@timestamp",
      startDate: "2025-04-29T00:00:00.000Z",
      endDate: "2025-06-29T23:59:59.999Z",
    },
    filters: [
      // {
      //   key: "FunctionName",
      //   values: ["da_35361_db59a4cc", "da_35361_f88a52c8", "da_35361_156b3570"],
      //   operator: "IN",
      // },
    ],
  });
  const [dashboardLoading, setDashboardLoading] = useState(false);

  const onDateChange = (
    e: React.FormEvent<HTMLInputElement>,
    dateType: InputDateType,
  ) => {
    setFilters((filters) => {
      let val = "";
      if (e.target) {
        // @ts-ignore
        val = e.target.value;
      }

      if (e.currentTarget) {
        val = e.currentTarget.value;
      }

      const datePayload: { start: string; end: string } = {
        start: filters.dateRange.startDate,
        end: filters.dateRange.endDate,
      };

      if (dateType === InputDateType.START)
        datePayload.start = val + "T00:00:00.000Z";

      if (dateType === InputDateType.END)
        datePayload.end = val + "T00:00:00.000Z";

      return {
        ...filters,
        dateRange: {
          ...filters.dateRange,
          startDate: datePayload.start,
          endDate: datePayload.end,
        },
      };
    });
  };

  const [navigateAway, setNavigateAway] = useState(false);
  const simOnNav = (e: React.MouseEvent<HTMLButtonElement>) => {
    setNavigateAway(true);

    setTimeout(() => {
      setNavigateAway(false);
    }, 500);
  };

  return (
    <section className="dummy-app">
      <header className="app-header p-6">LSQ Unified Dasboard - Demo</header>
      <main className="app-content">
        {rowData.length && (
          <>
            <section className="filters px-6">
              <ul>
                <li>
                  <span>Range</span>
                  &nbsp; &nbsp;
                  <input
                    type="date"
                    onChange={(e) => onDateChange(e, InputDateType.START)}
                    value={filters.dateRange.startDate.split("T")[0]}
                    disabled={dashboardLoading}
                  ></input>
                  &nbsp; &nbsp;
                  <input
                    type="date"
                    onChange={(e) => onDateChange(e, InputDateType.END)}
                    value={filters.dateRange.endDate.split("T")[0]}
                    disabled={dashboardLoading}
                  ></input>
                </li>
                <li>
                  <button onClick={simOnNav}>Simulate navigation</button>
                </li>
              </ul>
            </section>
            <section className="outlet">
              {/* navigateAway is false meaning the user is on the dashboard page */}
              {!navigateAway && (
                <>
                  {!timeZoneOffset && "loading TZ..."}
                  {timeZoneOffset && (
                    <LSQ_DASHBOARD_LIB
                      rowData={rowData}
                      host="https://lsq-dashboard-us11.dev.lsqmarketplaceqa.com"
                      query={filters}
                      getToken={getToken}
                      notifyAppLoaderStatus={(loadingStatus) => {
                        setDashboardLoading(loadingStatus);
                      }}
                      options={{
                        noDataIcon: "VapingRooms",
                        dateSettings: {
                          dateFormat: "DD:MM:YYYY HH:mm A",
                        },
                      }}
                      dateOffset={timeZoneOffset}
                      // region={"ap-southeast-1"}
                      // host={"some-third-party-url"}
                    ></LSQ_DASHBOARD_LIB>
                  )}
                </>
              )}
              {navigateAway && (
                <section>simulating other page navigation...</section>
              )}
            </section>
          </>
        )}
      </main>
      <footer className="app-footer p-6">Some footer content</footer>
    </section>
  );
}
