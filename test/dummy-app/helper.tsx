import React from "react";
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
  HISTOGRAM_COL_DATA_DYNAMIC_MAPPER,
  isChartDataValueArrayType,
} from "../../src";
import { developerplatformmanagement } from "./api-handler-helper";

export const statCardsDynamicMapper: STAT_CARD_DATA_DYNAMIC_MAPPER = async (
  res,
) => {
  const normalizedStatData: STAT_CARD_INPUT_DATA_TYPE = {};

  const retreiveLappsCountRes =
    await developerplatformmanagement.retrieveCount();
  normalizedStatData["total_lapps"] = {
    text: retreiveLappsCountRes.Count.toString(),
    iconName: "FormatListBulleted",
    subText: "Total Lapps",
    color: "#212B36",
    helpText: "Total number of Lapps currently",
  };

  let publishedToLiveCount = 0;
  if (typeof retreiveLappsCountRes.PublishedLappsCount === "number") {
    publishedToLiveCount = retreiveLappsCountRes.PublishedLappsCount;
  }

  normalizedStatData["published_to_live"] = {
    text: publishedToLiveCount.toString(),
    iconName: "ChecklistRtl",
    subText: "Published to Live",
    color: "#016FD6",
    helpText:
      "Total number of Lapps that are currently published to live and test environment",
  };

  const activeLappsCount = res[0]?.data[0]?.value ?? 0;

  normalizedStatData["active_lapps"] = {
    text: activeLappsCount.toString(),
    iconName: "Dvr",
    subText: "Active Lapps",
    color: "#189F3F",
    helpText:
      "Number of Lapps which are executed atleast once in the time period",
  };

  return normalizedStatData;
};

export const requestSummaryDonutMapper: DONUT_COL_DATA_DYNAMIC_MAPPER = async (
  data,
) => {
  const l1Mappings = {
    Success: {
      key: "Success",
      color: "#189F3F",
    },
    Error: {
      key: "Error",
      color: "#DE323B",
    },
  };

  const l2Mappings = {
    SystemError: {
      key: "SystemError",
      value: "System Error",
      color: "#FEA4AD",
    },
    CodeError: {
      key: "CodeError",
      value: "Code Error",
      color: "#F5D351",
    },
    MemoryError: {
      key: "MemoryError",
      value: "Memory Error",
      color: "#EA915F",
    },
    InvalidInvocation: {
      key: "InvalidInvocation",
      value: "Invalid Invocation",
      color: "#F87171",
    },
    TimedOut: {
      key: "TimedOut",
      value: "Timed Out",
      color: "#FFAD66",
    },
    InternalLambdaError: {
      key: "InternalLambdaError",
      value: "Internal Lapp Error",
      color: "#A8A29F",
    },
  };

  if (data[0] && data[1]) {
    data[0] = addColorNestedBarResData(data[0], l1Mappings);
    data[1] = addColorNestedBarResData(data[1], l2Mappings);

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
      message: "invalid nested data for donut",
    };
  }
};

export const topLappsExecutionMapper: BAR_COL_DATA_DYNAMIC_MAPPER = async (
  data,
) => {
  function getErrSuccCount(errSuccData: CHART_DATA_VALUE_TYPE) {
    let err: null | number = null,
      succ: null | number = null;

    const { label, value } = errSuccData;

    if (typeof value === "number") {
      if (label === "Error") {
        err = value ?? 0;
      }

      if (label === "Success") {
        succ = value ?? 0;
      }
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

      if (isChartDataValueArrayType(aVal)) {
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
      }

      let bErrCount = 0,
        bSuccCount = 0;
      if (isChartDataValueArrayType(bVal)) {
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
      }

      return bErrCount + bSuccCount - (aErrCount + aSuccCount);
    } else {
      return 0;
    }
  });

  const trimmedData = data[0].slice(0, 15).map((lappData) => {
    if (lappData.value && Array.isArray(lappData.value)) {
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

      const reorderedSuccErrData = [] as CHART_DATA_VALUE_TYPE[];

      // check if at index 0 its a success, this is important
      // because the bar chart expects the data for all the bars in
      // a same order
      if (lappData.value[0].label === "Success") {
        reorderedSuccErrData.push(lappData.value[0]);
        reorderedSuccErrData.push(lappData.value[1]);
      } else {
        reorderedSuccErrData.push(lappData.value[1]);
        reorderedSuccErrData.push(lappData.value[0]);
      }

      lappData.value = reorderedSuccErrData;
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

  const allLappIds: string[] = [];
  for (let i = 0; i < transData.length; ++i) {
    const lappErrors = transData[i];
    allLappIds.push(`${lappErrors.label}`);
  }

  const lappNames = await retrieveLappByIds(allLappIds);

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
      const funcName = curRow["FunctionName"].originalVal as string;
      const curValue =
        typeof curRow["value"].originalVal === "number"
          ? curRow["value"].originalVal
          : parseInt(curRow["value"].originalVal as string);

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

    const allLappIds: string[] = [];
    for (let i = 0; i < sortedByCountLapExeResArr.length; ++i) {
      const lappId = sortedByCountLapExeResArr[i];
      allLappIds.push(`${lappId}`);
    }

    const lappNames = await retrieveLappByIds(allLappIds);

    for (let i = 0; i < sortedTbody.length; ++i) {
      const curRow = sortedTbody[i];
      for (const colKey in curRow) {
        if (
          colKey === "FunctionName" &&
          lappNames[curRow[colKey].originalVal as string]
        ) {
          curRow[colKey].transformedVal =
            lappNames[curRow[colKey].originalVal as string];
        }
      }
    }

    curDataPerAggr.tbody = sortedTbody;

    return curDataPerAggr;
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

    const ErrorReasonMapper = {
      SystemError: { text: "System Error", color: "#FEA4AD" },
      CodeError: { text: "Code Error", color: "#F5D351" },
      MemoryError: { text: "Memory Error", color: "#EA915F" },
      InvalidInvocation: { text: "Invalid Invocation", color: "#F87171" },
      TimedOut: { text: "Timed Out", color: "#FFAD66" },
      InternalLambdaError: { text: "Internal Lapp Error", color: "#A8A29F" },
    };

    const curDataPerAggr = data[0];

    for (let i = 0; i < curDataPerAggr.thead.length; ++i) {
      const curMappedValue = headersMappings[curDataPerAggr.thead[i].key].value;
      if (curMappedValue) {
        curDataPerAggr.thead[i].mappedKey = curMappedValue;
      }
    }

    const allLappIds: string[] = [];
    for (let i = 0; i < curDataPerAggr.tbody.length; ++i) {
      const curRow = curDataPerAggr.tbody[i];
      for (const colKey in curRow) {
        if (colKey === "FunctionName") {
          allLappIds.push(`${curRow[colKey].originalVal}`);
        }

        if (colKey === "ErrorReason") {
          const col = curRow[colKey];

          if (ErrorReasonMapper[col.originalVal as string]) {
            const { text, color } =
              ErrorReasonMapper[col.originalVal as string];
            col.transformedVal = () => (
              <td className="error-reason-col">
                <span style={{ background: color + "1A", color: color }}>
                  {text}
                </span>
              </td>
            );
          } else {
            col.transformedVal = () => (
              <td className="error-reason-col">
                <span style={{ background: "#379FE733", color: "#379FE7" }}>
                  {col.originalVal as string}
                </span>
              </td>
            );
          }
        }
      }
    }

    const lappNames = await retrieveLappByIds(allLappIds);

    for (let i = 0; i < curDataPerAggr.tbody.length; ++i) {
      const curRow = curDataPerAggr.tbody[i];
      for (const colKey in curRow) {
        if (
          colKey === "FunctionName" &&
          lappNames[curRow[colKey].originalVal as string]
        ) {
          curRow[colKey].transformedVal =
            lappNames[curRow[colKey].originalVal as string];
        }
      }
    }

    return curDataPerAggr;
  };

export const execDurationHistogramMapper: HISTOGRAM_COL_DATA_DYNAMIC_MAPPER =
  async (data) => {
    function formatMilliSeconds(milliseconds: number): number {
      if (milliseconds === 0 || typeof milliseconds !== "number") return 0;

      return parseFloat((milliseconds / 1000).toFixed(2));
    }

    const colappings = {
      ExecutionDurationInMilliSec: {
        key: "ExecutionDurationInMilliSec",
        value: "Average Processing Duration (in sec.)",
        color: "#1F70B5",
      },
    };

    const transData = addColorNestedBarResData(data[0], colappings);
    for (let i = 0; i < transData.length; ++i) {
      const dataRow = transData[i];

      if (dataRow && dataRow.value) {
        dataRow.value = formatMilliSeconds(dataRow.value as number);
        dataRow.color = colappings.ExecutionDurationInMilliSec.color;
        dataRow.mappedLabel = colappings.ExecutionDurationInMilliSec.value;
      }
    }

    return transData;
  };

async function retrieveLappByIds(lappIds: string[]) {
  const getAllLappIdsName: Promise<any>[] = [];
  const maxLappIdsCount = 1000;
  let curLappIdCounter = maxLappIdsCount;
  let curLappIds: string[] = [];
  for (let i = 0; i < lappIds.length; ++i) {
    const curString = lappIds[i];

    if (curLappIdCounter === 0) {
      const apiCaller = developerplatformmanagement
        .retrieveLappNamesForIds([...curLappIds])
        .then((response) => response) // If success, return the data
        .catch((error) => error); // If failed, return an error message

      getAllLappIdsName.push(apiCaller);

      curLappIds = [];
      curLappIdCounter = maxLappIdsCount + 1;
    }

    curLappIds.push(curString);
    --curLappIdCounter;
  }

  if (curLappIds.length > 0) {
    const apiCaller = developerplatformmanagement
      .retrieveLappNamesForIds([...curLappIds])
      .then((response) => response) // If success, return the data
      .catch((error) => error); // If failed, return an error message

    getAllLappIdsName.push(apiCaller);
  }

  // Wait for all API calls to resolve
  const results = await Promise.all(getAllLappIdsName);

  // Map the results back to an object where keys are the ids and values are the data
  const lappNamesMap = results.reduce(
    (acc, result) => {
      // check if the API call was successfull
      if (result.Data) {
        acc = { ...acc, ...result.Data };
      }

      return acc;
    },
    {} as Record<string, string>,
  );

  return lappNamesMap as Record<string, string>;
}

enum colMapKeys {
  SUCCESS = "SUCCESS",
  ERROR = "ERROR",
  FAILED = "FAILED",
  SKIPPED = "SKIPPED",
  PARTIAL_ERROR = "PARTIAL_ERROR",
  IN_PROGRESS = "IN_PROGRESS",
  INVALID = "INVALID",
}
const colappings = {
  [colMapKeys.SUCCESS]: {
    key: "SUCCESS",
    value: "Success",
    color: "#189F3F",
  },
  [colMapKeys.ERROR]: {
    key: "ERROR",
    value: "Error",
    color: "#DE323B",
  },
  [colMapKeys.FAILED]: {
    key: "FAILED",
    value: "Failed",
    color: "#F5D351",
  },
  [colMapKeys.SKIPPED]: {
    key: "SKIPPED",
    value: "Skipped",
    color: "#EA915F",
  },
  [colMapKeys.PARTIAL_ERROR]: {
    key: "PARTIAL_ERROR",
    value: "Partial Error",
    color: "#F87171",
  },
  [colMapKeys.IN_PROGRESS]: {
    key: "IN_PROGRESS",
    value: "In Progress",
    color: "#FFAD66",
  },
  [colMapKeys.INVALID]: {
    key: "INVALID",
    value: "Invalid",
    color: "#A8A29F",
  },
};

export const statCardsUdsDynamicMapper: STAT_CARD_DATA_DYNAMIC_MAPPER = async (
  res,
) => {
  const normalizedStatData: STAT_CARD_INPUT_DATA_TYPE = {};

  normalizedStatData.totalDataSources = {
    text: res[0]?.data[0]?.value?.toString() || "0",
    iconName: "FormatListBulleted",
    subText: "Total Data Sources",
    color: "#212B36",
    helpText:
      "The total number of Data sources currently in the account, regardless of their status.",
  };

  return normalizedStatData;
};

export const topFifteenSourcesExecutions: BAR_COL_DATA_DYNAMIC_MAPPER = async (
  data,
) => {
  const normalizedSourcesData = data[0].map((statusData) => {
    const details = statusData.value;

    if (Array.isArray(details)) {
      for (let i = 0; i < details.length; ++i) {
        const curDetailedHit = details[i].hits;
        if (
          curDetailedHit &&
          Array.isArray(curDetailedHit) &&
          curDetailedHit[0].aName
        ) {
          statusData.mappedLabel = curDetailedHit[0].aName;
        }
      }
    }

    return statusData;
  });

  Object.keys(colappings).forEach((key) => {
    const labelDetails = colappings[key as colMapKeys];

    for (let i = 0; i < normalizedSourcesData.length; ++i) {
      const curSeries = normalizedSourcesData[i];

      let foundStatusDetails = false;
      if (Array.isArray(curSeries.value)) {
        for (let j = 0; j < curSeries.value.length; j++) {
          const curLabelData = curSeries.value[j];
          if (curLabelData.label === key) {
            foundStatusDetails = true;
            break;
          }
        }

        if (!foundStatusDetails) {
          curSeries.value.push({
            label: key,
            mappedLabel: labelDetails.value,
            value: 0,
            color: labelDetails.color,
          });
        }
      }
    }
  });

  for (let i = 0; i < normalizedSourcesData.length; ++i) {
    const curSeries = normalizedSourcesData[i];

    if (Array.isArray(curSeries.value)) {
      curSeries.value = curSeries.value.sort((a, b) => {
        if (typeof a.label === "string" && typeof b.label === "string") {
          return a.label.localeCompare(b.label);
        }

        return 0;
      });
    }
  }

  const transData: CHART_DATA_VALUE_TYPE[] = addColorNestedBarResData(
    normalizedSourcesData,
    colappings,
  );

  return transData;
};

export const topFifteenUdsSourcesExecTabularViewMapper: TABLE_COL_DATA_DYNAMIC_MAPPER =
  async (data) => {
    const curDataPerAggr = data[0];

    enum headerMapKeysType {
      A_ID = "aId",
      STATUS = "status",
      VALUE = "value",
    }
    const headersMappings = {
      [headerMapKeysType.A_ID]: {
        key: "aId",
        value: "App Name",
      },
      [headerMapKeysType.STATUS]: {
        key: "status",
        value: "Status",
      },
      [headerMapKeysType.VALUE]: {
        key: "value",
        value: "Value",
      },
    };

    for (let i = 0; i < curDataPerAggr.thead.length; ++i) {
      const curMappedValue =
        headersMappings[curDataPerAggr.thead[i].key as headerMapKeysType]
          ?.value;
      if (curMappedValue) {
        curDataPerAggr.thead[i].mappedKey = curMappedValue;
      }
    }

    const { tbody, thead } = curDataPerAggr;

    let hasValueHeader = false;
    for (let i = 0; i < thead.length; i++) {
      if (thead[i].key === "value") {
        hasValueHeader = true;
      }
    }

    if (!hasValueHeader) {
      thead.push({
        key: "value",
        mappedKey: "Value",
      });
    }

    curDataPerAggr.thead = thead.filter((head) => head.key !== "hits");

    for (let i = 0; i < tbody.length; ++i) {
      const curTBodyData = tbody[i];
      const curEssHitsData = curTBodyData.hits;
      if (
        curEssHitsData &&
        curEssHitsData.originalVal &&
        Array.isArray(curEssHitsData.originalVal)
      ) {
        const [{ aName }] = curEssHitsData.originalVal;
        if (aName) {
          curTBodyData.aId.transformedVal = aName;
        }
      }

      if (!Object.prototype.hasOwnProperty.call(curTBodyData, "value")) {
        curTBodyData.value = { originalVal: "0", transformedVal: "" };
      }
    }

    const sortedTbody: TRANSFORMED_TABLE_TBODY_DATA_TYPE[] = tbody.sort(
      (a, b) => {
        if (
          Object.prototype.hasOwnProperty.call(a, "value") &&
          Object.prototype.hasOwnProperty.call(b, "value")
        ) {
          const aVal = parseInt(a.value.originalVal as string, 10);
          const bVal = parseInt(b.value.originalVal as string, 10);
          return bVal - aVal;
        }

        return 0;
      },
    );

    curDataPerAggr.tbody = sortedTbody;

    return curDataPerAggr;
  };
