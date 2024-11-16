// @ts-ignore
import React, { useState } from "react";
import axios, { AxiosResponse } from "axios";

import "./app.css";

// import/use/create default data of the dasboard
import { inputConfig } from "../../src/data/default-input";

// import the unified dashboard library and type in your applicaiton
import {
  ENV,
  LSQ_DASHBOARD_LIB,
  MASTER_INPUT_BASIC_ROW_TYPE,
  STAT_CARD_INPUT_DATA_TYPE,
} from "../../src";
import { useInit } from "../../src/hooks/useInit";
import {
  STAT_CARD_DATA_DYNAMIC_MAPPER,
  TABLE_COL_DATA_DYNAMIC_MAPPER,
} from "../../src/types";

enum InputDateType {
  START = "start",
  END = "end",
}

// a dummy application which shows some dashboard with
// a date range
export function App() {
  const mapRowErrDetailsPerLapp = () => {
    const errorDetailsPerLappDataMapper: TABLE_COL_DATA_DYNAMIC_MAPPER = async (
      data,
    ) => {
      try {
        const headersMappings: Record<string, { key: string; value: string }> =
          {
            ErrorReason: {
              key: "ErrorReason",
              value: "Error Reason",
            },
            FunctionName: {
              key: "FunctionName",
              value: "Function Name",
            },
            value: {
              key: "value",
              value: "Error Count",
            },
          };

        const curDataPerAggr = data[0];

        for (let i = 0; i < curDataPerAggr.thead.length; ++i) {
          const curMappedValue =
            headersMappings[curDataPerAggr.thead[i].key].value;
          if (curMappedValue) {
            curDataPerAggr.thead[i].mappedKey = curMappedValue;
          }
        }

        const getAllLappIdsName: Promise<AxiosResponse<any, any>>[] = [];
        for (let i = 0; i < curDataPerAggr.tbody.length; ++i) {
          const curRow = curDataPerAggr.tbody[i];
          for (const colKey in curRow) {
            if (colKey === "FunctionName") {
              const rowData = {
                method: "get",
                url: `https://localhost:5002/api/DeveloperApp/RetrieveById?id=${curRow[colKey].originalVal}_1`,
                headers: {
                  // @ts-ignore
                  Authorization: import.meta.env.VITE_LAPP_API_KEY,
                },
              };

              getAllLappIdsName.push(
                axios
                  .request(rowData)
                  .then((response) => response) // If success, return the data
                  .catch((error) => error), // If failed, return an error message
              );
            }

            if (colKey === "ErrorReason") {
              const col = curRow[colKey];

              if (col.originalVal === "InvalidInvocation") {
                col.transformedVal = () => (
                  <td className="error-reason-col">
                    <span className="minor">Invalid Invocation</span>
                  </td>
                );
              } else if (col.originalVal === "CodeError") {
                col.transformedVal = () => (
                  <td className="error-reason-col">
                    <span className="major">Code Error</span>
                  </td>
                );
              } else if (col.originalVal === "InternalLambdaError") {
                col.transformedVal = () => (
                  <td className="error-reason-col">
                    <span className="severe">Internal Lambda Error</span>
                  </td>
                );
              } else {
                col.transformedVal = () => (
                  <td className="error-reason-col">
                    <span className="minor">{col.originalVal}</span>
                  </td>
                );
              }
            }
          }
        }

        try {
          // Wait for all API calls to resolve
          const results = await Promise.all(getAllLappIdsName);

          // Map the results back to an object where keys are the ids and values are the data
          const lappNames = results.reduce(
            (acc, result) => {
              // check if the API call was successfull
              if (
                result.data &&
                result.data.Data &&
                result.data.Data.FunctionName
              ) {
                acc[result.data.Data.FunctionName] = result.data.Data.Name;
              }

              return acc;
            },
            {} as Record<string, string>,
          );

          for (let i = 0; i < curDataPerAggr.tbody.length; ++i) {
            const curRow = curDataPerAggr.tbody[i];
            for (const colKey in curRow) {
              if (
                colKey === "FunctionName" &&
                lappNames[curRow[colKey].originalVal]
              ) {
                curRow[colKey].transformedVal =
                  lappNames[curRow[colKey].originalVal];
              }
            }
          }
        } catch (error) {
          console.error("Error fetching data:", error);
        }

        return curDataPerAggr;
      } catch (e) {
        throw {
          err: true,
          message: e.message || "Something went wrong",
        };
      }
    };

    const statCardsDynamicMapper: STAT_CARD_DATA_DYNAMIC_MAPPER = async (
      res,
    ) => {
      const normalizedStatData: STAT_CARD_INPUT_DATA_TYPE = {};

      const totalLapps = res[0].data.length;
      normalizedStatData["total_lapps"] = {
        text: totalLapps.toString(),
        iconName: "list",
        subText: "Total Lapps",
        color: "#379FE7",
      };

      const pubLappLiveCount = res[1].data[0]?.value ?? 0;
      normalizedStatData["published_to_live"] = {
        text: pubLappLiveCount.toString(),
        iconName: "listChecked",
        subText: "Published to Live",
        color: "#DC7A6E",
      };

      const activeLappsCount = res[0].data.reduce((acc, cur) => {
        const numVal =
          typeof cur.value === "string" ? parseInt(cur.value) : cur.value;
        if (numVal > 1) ++acc;

        return acc;
      }, 0);
      normalizedStatData["active_lapps"] = {
        text: activeLappsCount.toString(),
        iconName: "active",
        subText: "Active Lapps",
        color: "#DC7A6E",
      };

      return normalizedStatData;
    };

    // @ts-ignore
    inputConfig[0].cols[0].mappings = statCardsDynamicMapper;
    // @ts-ignore
    inputConfig[2].cols[1].mappings = errorDetailsPerLappDataMapper;

    // ignore few rowData inputs
    // inputConfig.splice(1, 3);
    inputConfig.splice(1, 3);

    // inputConfig.splice(0, 1);
    // inputConfig.splice(1, 2);

    inputConfig[0].cols.splice(0, 1);
    // ignore all above ^ rowData inputs if required

    // TODO: see why this icon missing ts is throwing
    // @ts-ignore
    setRowData(inputConfig as MASTER_INPUT_BASIC_ROW_TYPE[]);
  };

  const getToken = async () => {
    if (localStorage.getItem("use-dummy-uds-apis") === "true") {
      const dummyToken = "dummy token";
      setToken(dummyToken);
      return dummyToken;
    }

    try {
      let rowData = {
        method: "get",
        maxBodyLength: Infinity,
        url: "https://localhost:5002/api/DeveloperApp/GetDashboardAuthToken",
        headers: {
          // @ts-ignore
          Authorization: import.meta.env.VITE_LAPP_API_KEY,
        },
      };

      const res = await axios.request(rowData);
      setToken(res.data.Data.Token);

      return res.data.Data.Token;
    } catch (error) {
      console.log(error);
    }
  };

  useInit(() => {
    mapRowErrDetailsPerLapp();
    getToken();
  });

  const [rowData, setRowData] = useState<MASTER_INPUT_BASIC_ROW_TYPE[]>([]);
  const [token, setToken] = useState("");
  const [filters, setFilters] = useState({
    dateRange: {
      key: "@timestamp",
      startDate: "2023-10-16T00:00:00.000Z",
      endDate: "2024-11-17T00:00:00.000Z",
    },
  });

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
        dateRange: {
          ...filters.dateRange,
          startDate: datePayload.start,
          endDate: datePayload.end,
        },
      };
    });
  };

  return (
    <section className="dummy-app">
      <header className="app-header p-6">LSQ Unified Dasboard - Demo</header>
      <main className="app-content">
        {!token && <section className="loading">fetching token...</section>}
        {rowData.length && token && (
          <>
            <section className="filters px-6">
              <span>Range</span>
              &nbsp; &nbsp;
              <input
                type="date"
                onChange={(e) => onDateChange(e, InputDateType.START)}
                value={filters.dateRange.startDate.split("T")[0]}
              ></input>
              &nbsp; &nbsp;
              <input
                type="date"
                onChange={(e) => onDateChange(e, InputDateType.END)}
                value={filters.dateRange.endDate.split("T")[0]}
              ></input>
            </section>
            <section className="outlet">
              {
                <LSQ_DASHBOARD_LIB
                  rowData={rowData}
                  token={token}
                  env={ENV.dev}
                  filters={filters}
                  // region={"ap-southeast-1"}
                  // host={"some-third-party-url"}
                  notifyTokenExpired={async () => {
                    // call the api to fetch the token again
                    return await getToken();
                  }}
                ></LSQ_DASHBOARD_LIB>
              }
            </section>
          </>
        )}
      </main>
      <footer className="app-footer p-6">Some footer content</footer>
    </section>
  );
}
