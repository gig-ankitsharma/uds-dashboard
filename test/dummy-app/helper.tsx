import React from "react";
import { AxiosResponse } from "axios";
import {
  addColorNestedBarResData,
  BAR_COL_DATA_DYNAMIC_MAPPER,
  CHART_DATA_VALUE_TYPE,
  DONUT_COL_DATA_DYNAMIC_MAPPER,
  STAT_CARD_DATA_DYNAMIC_MAPPER,
  STAT_CARD_INPUT_DATA_TYPE,
  TABLE_COL_DATA_DYNAMIC_MAPPER,
  TRANSFORMED_DONUT_COL_DATA_TYPE,
  TRANSFORMED_TABLE_TBODY_DATA_TYPE,
} from "../../src";
import { developerplatformmanagement } from "./api-handler-helper";
import { HISTOGRAM_COL_DATA_DYNAMIC_MAPPER } from "../../src/charts/histogram";

export const requestSummaryDonutMapper: DONUT_COL_DATA_DYNAMIC_MAPPER = async (
  data,
) => {
  const mappings = {
    Success: {
      key: "Success",
      color: "#189F3F",
    },
    Error: {
      key: "Error",
      color: "#DE323B",
    },
  };

  if (data[0] && data[1]) {
    data[0] = addColorNestedBarResData(data[0], mappings);

    const nestedErrData = data[1][0];
    const succErrCountData = data[0] as TRANSFORMED_DONUT_COL_DATA_TYPE[];

    // copy the value into the count of both success and error data
    if (succErrCountData[0]) {
      succErrCountData[0].count = succErrCountData[0].value as number;
    }
    if (succErrCountData[1]) {
      succErrCountData[1].count = succErrCountData[1].value as number;
    }

    if (nestedErrData) {
      const nestedErrValues =
        nestedErrData.value as TRANSFORMED_DONUT_COL_DATA_TYPE[];

      for (let i = 0; i < nestedErrValues.length; i++) {
        const val = nestedErrValues[i].value;
        nestedErrValues[i].count =
          typeof val === "string" ? parseInt(val) : (val as number);
      }

      if (succErrCountData[0] && succErrCountData[0].label === "Error") {
        succErrCountData[0].value = nestedErrValues;
      }

      if (succErrCountData[1] && succErrCountData[1].label === "Error") {
        succErrCountData[1].value = nestedErrValues;
      }
    }

    return succErrCountData;
  } else {
    throw {
      message: "invalid nested data for donut error types",
    };
  }
};

export const errorDetailsPerLappDataMapper: TABLE_COL_DATA_DYNAMIC_MAPPER =
  async (data) => {
    const headersMappings: Record<string, { key: string; value: string }> = {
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
      const curMappedValue = headersMappings[curDataPerAggr.thead[i].key].value;
      if (curMappedValue) {
        curDataPerAggr.thead[i].mappedKey = curMappedValue;
      }
    }

    const getAllLappIdsName: Promise<AxiosResponse<any, any>>[] = [];
    for (let i = 0; i < curDataPerAggr.tbody.length; ++i) {
      const curRow = curDataPerAggr.tbody[i];
      for (const colKey in curRow) {
        if (colKey === "FunctionName") {
          const apiCaller = developerplatformmanagement
            .retrieveLappById(`${curRow[colKey].originalVal}_1`)
            .then((response) => response) // If success, return the data
            .catch((error) => error); // If failed, return an error message

          getAllLappIdsName.push(apiCaller);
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

    // Wait for all API calls to resolve
    const results = await Promise.all(getAllLappIdsName);

    // Map the results back to an object where keys are the ids and values are the data
    const lappNames = results.reduce(
      (acc, result) => {
        // check if the API call was successfull
        if (result.data && result.data.Data && result.data.Data.FunctionName) {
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
          curRow[colKey].transformedVal = lappNames[curRow[colKey].originalVal];
        }
      }
    }

    return curDataPerAggr;
  };

export const statCardsDynamicMapper: STAT_CARD_DATA_DYNAMIC_MAPPER = async (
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

export const topLappsExecutionMapper: BAR_COL_DATA_DYNAMIC_MAPPER = async (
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

  data[0].sort((a, b) => {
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

  const trimmedData = data[0].slice(0, 15).map((lappData) => {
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

    const apiCaller = developerplatformmanagement
      .retrieveLappById(`${lappErrors.label}_1`)
      .then((response) => response) // If success, return the data
      .catch((error) => error); // If failed, return an error message

    getAllLappIdsName.push(apiCaller);
  }

  // Wait for all API calls to resolve
  const results = await Promise.all(getAllLappIdsName);

  // Map the results back to an object where keys are the ids and values are the data
  const lappNames = results.reduce(
    (acc, result) => {
      // check if the API call was successfull
      if (result.data && result.data.Data && result.data.Data.FunctionName) {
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

  return transData;
};

export const topFifteenLappExecTabularViewMapper: TABLE_COL_DATA_DYNAMIC_MAPPER =
  async (data) => {
    const curDataPerAggr = data[0];

    const headersMappings = {
      FunctionName: {
        key: "FunctionName",
        value: "Function Name",
      },
      RequestStatus: {
        key: "RequestStatus",
        value: "Request Status",
      },
      value: {
        key: "value",
        value: "Value",
      },
    };

    for (let i = 0; i < curDataPerAggr.thead.length; ++i) {
      const curMappedValue = headersMappings[curDataPerAggr.thead[i].key].value;
      if (curMappedValue) {
        curDataPerAggr.thead[i].mappedKey = curMappedValue;
      }
    }

    const { tbody, thead } = curDataPerAggr;

    const lappsExecutionResultMap: Record<string, number> = {};
    const lappsExecutionMapped = new Map<
      string,
      TRANSFORMED_TABLE_TBODY_DATA_TYPE[]
    >();

    for (let i = 0; i < tbody.length; ++i) {
      const curRow = tbody[i];
      const funcName = curRow["FunctionName"].originalVal;
      const curValue =
        typeof curRow["value"].originalVal === "number"
          ? curRow["value"].originalVal
          : parseInt(curRow["value"].originalVal);

      if (!lappsExecutionResultMap[funcName]) {
        lappsExecutionResultMap[funcName] = 0;

        lappsExecutionMapped.set(funcName, []);
      }

      const curFunctionRow = lappsExecutionMapped.get(funcName);
      if (curFunctionRow) {
        // if success then the index 0 of the value of the map should be success
        if (curRow["RequestStatus"].originalVal === "Success") {
          curFunctionRow.unshift(curRow);
        }
        // if error then the index 1 of the value of the map should be error
        else {
          curFunctionRow.push(curRow);
        }

        lappsExecutionMapped.set(funcName, curFunctionRow);
      }

      const existingValue = lappsExecutionResultMap[funcName] as number;
      lappsExecutionResultMap[funcName] = existingValue + curValue;
    }

    const sortedByCountLapExeResArr = Object.entries(lappsExecutionResultMap)
      .sort((a, b) => b[1] - a[1])
      .map(([key]) => key)
      .slice(0, 15);

    let sortedTbody: TRANSFORMED_TABLE_TBODY_DATA_TYPE[] = [];
    for (let i = 0; i < sortedByCountLapExeResArr.length; i++) {
      const lappId = sortedByCountLapExeResArr[i];
      const executionResult = lappsExecutionMapped.get(
        lappId,
      ) as TRANSFORMED_TABLE_TBODY_DATA_TYPE[];

      sortedTbody = [...sortedTbody, ...executionResult];
    }

    const getAllLappIdsName: Promise<AxiosResponse<any, any>>[] = [];
    for (let i = 0; i < sortedByCountLapExeResArr.length; ++i) {
      const lappId = sortedByCountLapExeResArr[i];

      const apiCaller = developerplatformmanagement
        .retrieveLappById(`${lappId}_1`)
        .then((response) => response) // If success, return the data
        .catch((error) => error); // If failed, return an error message

      getAllLappIdsName.push(apiCaller);
    }

    // Wait for all API calls to resolve
    const results = await Promise.all(getAllLappIdsName);

    // Map the results back to an object where keys are the ids and values are the data
    const lappNames = results.reduce(
      (acc, result) => {
        // check if the API call was successfull
        if (result.data && result.data.Data && result.data.Data.FunctionName) {
          acc[result.data.Data.FunctionName] = result.data.Data.Name;
        }

        return acc;
      },
      {} as Record<string, string>,
    );

    for (let i = 0; i < sortedTbody.length; ++i) {
      const curRow = sortedTbody[i];
      for (const colKey in curRow) {
        if (
          colKey === "FunctionName" &&
          lappNames[curRow[colKey].originalVal]
        ) {
          curRow[colKey].transformedVal = lappNames[curRow[colKey].originalVal];
        }
      }
    }

    curDataPerAggr.tbody = sortedTbody;

    return curDataPerAggr;
  };

export const ProcessingDurationHistogramMapper: HISTOGRAM_COL_DATA_DYNAMIC_MAPPER =
  async (data) => {
    function formatMilliSeconds(milliseconds, decimals = 2, isLogs = false) {
      if (milliseconds === 0) return "0 ms";
      const k = 1000;
      const dm = decimals < 0 ? 0 : decimals;
      const sizes = ["ms", "s", "min", "hr"];
      const i = Math.floor(Math.log(milliseconds) / Math.log(k));
      if (isLogs) {
        return parseFloat((milliseconds / k).toFixed(dm));
      } else {
        return (
          parseFloat((milliseconds / Math.pow(k, i)).toFixed(dm)) +
          " " +
          sizes[i]
        );
      }
    }
    return new Promise((res, rej) => {
      const colappings = {
        ExecutionDurationInMilliSec: {
          key: "ExecutionDurationInMilliSec",
          value: "Processing Duration",
          color: "#1F70B5",
        },
      };

      const transData: CHART_DATA_VALUE_TYPE[] = addColorNestedBarResData(
        data,
        colappings,
      );
      for (const dataRow of transData) {
        if (dataRow && dataRow.value !== null) {
          dataRow.value = formatMilliSeconds(dataRow.value, 2, true);
          dataRow.color = "#1F70B5";
          dataRow.mappedLabel = "Processing Duration";
        }
      }

      res(transData);
    });
  };
