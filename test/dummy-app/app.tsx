// @ts-ignore
import React, { useState } from "react";
import axios, { AxiosResponse } from "axios";

import "./app.css";

// import/use/create default data of the dasboard
import { inputConfig } from "../../src/data/default-input";

// import the unified dashboard library and type in your applicaiton
import {
  BAR_COL_DATA_DYNAMIC_MAPPER,
  ENV,
  MASTER_INPUT_BASIC_ROW_TYPE,
  STAT_CARD_DATA_DYNAMIC_MAPPER,
  STAT_CARD_INPUT_DATA_TYPE,
} from "../../src";
import { useInit } from "../../src/hooks/useInit";
import { TABLE_COL_DATA_DYNAMIC_MAPPER } from "../../src/";

import LSQ_DASHBOARD_LIB, { addColorNestedBarResData } from "../../src";
import { CHART_DATA_VALUE_TYPE } from "../../src/charts";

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
              value: "Error Type",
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

              // TODO: enable the actual api call to fetch the lapps example
              // getAllLappIdsName.push(
              //   axios
              //     .request(rowData)
              //     .then((response) => response) // If success, return the data
              //     .catch((error) => error), // If failed, return an error message
              // );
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

      let pubLappLiveCount = 0;
      for (let i = 0; i < res[1].data.length; i++) {
        const envAggrData = res[1].data[i];
        if (envAggrData["Environment"] === "Live") {
          ++pubLappLiveCount;
        }
      }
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

    const topLappsExecutionMapper: BAR_COL_DATA_DYNAMIC_MAPPER = async (
      data,
    ) => {
      function getErrSuccCount(errSuccData: { label: string; value: number }) {
        let err: null | number = null,
          succ: null | number = null;
        if (errSuccData.label === "Error") {
          err = errSuccData.value ?? 0;
        }

        if (errSuccData.label === "Success") {
          succ = errSuccData.value ?? 0;
        }

        return {
          err,
          succ,
        };
      }

      data.sort((a, b) => {
        if (a.value && b.value) {
          const aVal = a.value;
          const bVal = b.value;

          let aErrCount = 0,
            aSuccCount = 0;
          if (aVal[0]) {
            const { err, succ } = getErrSuccCount(aVal[0]);
            if (typeof err === "number") aErrCount = err;

            if (typeof succ === "number") aSuccCount = succ;
          }

          if (aVal[1]) {
            const { err, succ } = getErrSuccCount(aVal[1]);
            if (typeof err === "number") aErrCount = err;

            if (typeof succ === "number") aSuccCount = succ;
          }

          let bErrCount = 0,
            bSuccCount = 0;
          if (bVal[0]) {
            const { err, succ } = getErrSuccCount(bVal[0]);
            if (typeof err === "number") bErrCount = err;

            if (typeof succ === "number") bSuccCount = succ;
          }

          if (bVal[1]) {
            const { err, succ } = getErrSuccCount(bVal[1]);
            if (typeof err === "number") bErrCount = err;

            if (typeof succ === "number") bSuccCount = succ;
          }

          return bErrCount + bSuccCount - (aErrCount + aSuccCount);
        } else {
          return 0;
        }
      });

      const trimmedData = data.slice(0, 15).map((lappData) => {
        if (Array.isArray(lappData.value)) {
          if (lappData.value) {
            let addSuccessCount = true,
              addErrorCount = true;
            for (let i = 0; i < lappData.value.length; i++) {
              const executionCountData = lappData.value[i];
              if (executionCountData.label === "Success") {
                addSuccessCount = false;
              }

              if (executionCountData.label === "Error") {
                addErrorCount = false;
              }
            }

            if (addSuccessCount) {
              lappData.value.unshift({ label: "Success", value: 0 });
            }

            if (addErrorCount) {
              lappData.value.push({ label: "Error", value: 0 });
            }
          }
        }

        return lappData;
      });

      const colappings = {
        Success: {
          key: "Success",
          color: "#189F3F",
        },
        Error: {
          key: "Error",
          color: "#DE323B",
        },
      };

      const transData: CHART_DATA_VALUE_TYPE[] = addColorNestedBarResData(
        trimmedData,
        colappings,
      );

      const getAllLappIdsName: Promise<AxiosResponse<any, any>>[] = [];
      for (let i = 0; i < transData.length; ++i) {
        const lappErrors = transData[i];

        const rowData = {
          method: "get",
          url: `https://localhost:5002/api/DeveloperApp/RetrieveById?id=${lappErrors.label}_1`,
          headers: {
            // @ts-ignore
            Authorization: import.meta.env.VITE_LAPP_API_KEY,
          },
        };

        // TODO: enable the actual api call to fetch the lapps example
        getAllLappIdsName.push(
          axios
            .request(rowData)
            .then((response) => response) // If success, return the data
            .catch((error) => error), // If failed, return an error message
        );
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

        for (let i = 0; i < transData.length; ++i) {
          const lappError = transData[i];
          if (lappNames[lappError.label]) {
            lappError.label = lappNames[lappError.label];
          }
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      }

      return transData;
    };

    // @ts-ignore
    inputConfig[0].cols[0].mappings = statCardsDynamicMapper;
    // @ts-ignore
    inputConfig[1].cols[0].tabs[0].mappings = topLappsExecutionMapper;
    // @ts-ignore
    inputConfig[2].cols[1].mappings = errorDetailsPerLappDataMapper;

    // ignore few rowData inputs
    // inputConfig.splice(0, 1);
    // inputConfig.splice(1, 2);
    // inputConfig.splice(1, 2);

    // inputConfig.splice(2, 1);
    inputConfig.splice(3, 1);
    // inputConfig[0].cols.splice(1, 1);
    // ignore all above ^ rowData inputs if required

    // @ts-ignore
    setRowData(inputConfig as MASTER_INPUT_BASIC_ROW_TYPE[]);
  };

  const getToken = async () => {
    if (localStorage.getItem("use-dummy-uds-apis-token") === "true") {
      const dummyToken = "dummy token";
      return dummyToken;
    }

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
    return res.data.Data.Token;
  };

  useInit(() => {
    mapRowErrDetailsPerLapp();
  });

  const [rowData, setRowData] = useState<MASTER_INPUT_BASIC_ROW_TYPE[]>([]);
  const [filters, setFilters] = useState({
    dateRange: {
      key: "@timestamp",
      startDate: "2023-12-16T00:00:00.000Z",
      endDate: "2024-11-17T00:00:00.000Z",
    },
    filters: [
      {
        key: "FunctionName",
        values: ["da_35361_db59a4cc", "da_35361_f88a52c8", "da_35361_156b3570"],
        operator: "IN",
      },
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

  return (
    <section className="dummy-app">
      <header className="app-header p-6">LSQ Unified Dasboard - Demo</header>
      <main className="app-content">
        {rowData.length && (
          <>
            <section className="filters px-6">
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
            </section>
            <section className="outlet">
              {
                <LSQ_DASHBOARD_LIB
                  rowData={rowData}
                  env={ENV.test}
                  query={filters}
                  getToken={getToken}
                  notifyAppLoaderStatus={(loadingStatus) => {
                    setDashboardLoading(loadingStatus);
                  }}
                  // region={"ap-southeast-1"}
                  // host={"some-third-party-url"}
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
