var __awaiter =
  (this && this.__awaiter) ||
  function (thisArg, _arguments, P, generator) {
    function adopt(value) {
      return value instanceof P
        ? value
        : new P(function (resolve) {
            resolve(value);
          });
    }
    return new (P || (P = Promise))(function (resolve, reject) {
      function fulfilled(value) {
        try {
          step(generator.next(value));
        } catch (e) {
          reject(e);
        }
      }
      function rejected(value) {
        try {
          step(generator["throw"](value));
        } catch (e) {
          reject(e);
        }
      }
      function step(result) {
        result.done
          ? resolve(result.value)
          : adopt(result.value).then(fulfilled, rejected);
      }
      step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
  };
// @ts-ignore
import React, { useCallback, useEffect, useMemo, useState } from "react";
import "./stat-column.css";
import { NetworkError } from "../../types";
import { addAlphaToHex } from "../../common";
import { DynamicIconComponent } from "../../icons";
import {
  fetchCol,
  isTabularChartResArrayType,
  setError,
  setLoading,
} from "../../reducer";
import { globalCommunicator } from "../../inter-module-communicator";
import { LoadingTableShimmer } from "../row";
import { useDispatch, useSelector } from "react-redux";
import { getColor } from "../../charts";
function isStatCardDataDynamicMapper(obj) {
  // Check if obj is a function
  if (typeof obj !== "function") {
    return false;
  }
  // Check that the function takes exactly one parameter
  if (obj.length !== 1) {
    return false;
  }
  // Since we cannot execute the function to inspect its return type,
  // we rely on the fact that functions matching this structure are
  // considered valid for our purposes.
  return true;
}
export function StatCards({ configKey }) {
  const dispatch = useDispatch();
  const curChartDataConfig = useSelector(
    (state) => state.grid.config[configKey],
  );
  const { data, loading, fetchDataStatus, error } = curChartDataConfig;
  const [normalizedStatData, setNormalizedStatData] = useState();
  const mappings = useMemo(() => {
    const globalMapping = globalCommunicator.mappings;
    if (globalMapping && globalMapping[configKey]) {
      const curMappings = globalMapping[configKey];
      if (typeof curMappings === "function") {
        return globalMapping[configKey];
      } else {
        return globalMapping[configKey];
      }
    }
    return null;
  }, []);
  const fetchData = useCallback(
    () =>
      __awaiter(this, void 0, void 0, function* () {
        var _a, _b, _c;
        if (data) {
          dispatch(
            setLoading({
              configKey,
              loading: true,
            }),
          );
          try {
            // TODO: provide support for BAR_CHART_RESPONSE_DATA_TYPE
            if (isTabularChartResArrayType(data)) {
              if (isStatCardDataDynamicMapper(mappings)) {
                const mappedData = yield mappings(data);
                setNormalizedStatData(mappedData);
              } else {
                const curStatData = {};
                for (let i = 0; i < data.length; i++) {
                  const { data: curResData } = data[i];
                  if (curResData.length > 0) {
                    const curVal = curResData[0] && curResData[0].value;
                    const key = (i + 1).toString();
                    let value = "0";
                    if (typeof curVal === "number") {
                      value = curVal.toString();
                    }
                    if (typeof curVal === "string") {
                      value = curVal;
                    }
                    curStatData[key] = {
                      text: value,
                      iconName: "",
                      subText: key,
                      color: getColor(i),
                    };
                  } else {
                    curStatData[i] = {
                      text: "No Data to Display",
                      iconName: "",
                      subText: "Modify the date range",
                      color: getColor(i),
                    };
                  }
                }
                if (mappings && typeof mappings === "object") {
                  for (const key in mappings) {
                    // only process the data for which mapping is specifed in the mapping details
                    if (curStatData[key]) {
                      curStatData[key].iconName =
                        (_a = mappings[key].icon) !== null && _a !== void 0
                          ? _a
                          : "default";
                      curStatData[key].subText =
                        (_b = mappings[key].value) !== null && _b !== void 0
                          ? _b
                          : "<empty text>";
                      curStatData[key].color =
                        (_c = mappings[key].color) !== null && _c !== void 0
                          ? _c
                          : curStatData[key].color;
                      curStatData[key].helpText = mappings[key].helpText;
                    }
                  }
                }
                setNormalizedStatData(curStatData);
              }
            }
          } catch (e) {
            if (e instanceof NetworkError) {
              dispatch(
                setError({
                  configKey,
                  errMsg: `Network error with status: ${e.statusCode}`,
                }),
              );
            } else if (e instanceof Error) {
              dispatch(
                setError({
                  configKey,
                  errMsg: `General error: ${e.message}`,
                }),
              );
            } else {
              dispatch(
                setError({
                  configKey,
                  errMsg: "Unknown error occurred",
                }),
              );
            }
          }
          dispatch(
            setLoading({
              configKey,
              loading: false,
            }),
          );
        }
      }),
    [data],
  );
  useEffect(() => {
    fetchData();
  }, [data]);
  useEffect(() => {
    if (fetchDataStatus) {
      dispatch(
        // TODO - fix the type in the reducer
        // @ts-ignore
        fetchCol({
          configKey,
        }),
      );
    }
  }, [fetchDataStatus]);
  if (loading.show) {
    return React.createElement(
      "section",
      { className: "chart-wrapper h-full" },
      React.createElement(
        "ul",
        { className: "flex flex-col flex-grow h-full" },
        React.createElement(
          "li",
          { className: "bg-white shadow-md flex-grow" },
          React.createElement(LoadingTableShimmer, { needHeader: false }),
        ),
        React.createElement(
          "li",
          { className: "bg-white shadow-md flex-grow my-4" },
          React.createElement(LoadingTableShimmer, { needHeader: false }),
        ),
        React.createElement(
          "li",
          { className: "bg-white shadow-md flex-grow" },
          React.createElement(LoadingTableShimmer, { needHeader: false }),
        ),
      ),
    );
  }
  if (error) {
    return React.createElement(
      "section",
      { className: "chart-wrapper" },
      React.createElement(
        "section",
        { className: "stat-card bg-white shadow-md p-4 flex items-center" },
        React.createElement("p", null, error),
      ),
    );
  }
  if (normalizedStatData) {
    return React.createElement(
      React.Fragment,
      null,
      Object.keys(normalizedStatData).map((key) => {
        return React.createElement(
          StatCard,
          Object.assign({ key: key }, normalizedStatData[key]),
        );
      }),
    );
  }
}
const StatCard = ({ color, text, subText, iconName, helpText }) => {
  const style = {};
  return React.createElement(
    "section",
    {
      style: style,
      className:
        "stat-card flex-grow bg-white shadow-md first:mt-0 last:mb-0 mt-5",
    },
    React.createElement(
      "ul",
      { className: "flex items-center" },
      React.createElement("section", {
        className: "stat-color",
        style: { background: color },
      }),
      React.createElement(
        "li",
        { className: "w-full p-5" },
        React.createElement(
          "ul",
          { className: "flex justify-between" },
          React.createElement(
            "li",
            null,
            React.createElement(
              "p",
              {
                className: "text-3xl font-bold text-nowrap truncate w-40",
                title: text,
              },
              text,
            ),
            subText &&
              React.createElement(
                "p",
                {
                  className: "text-gray-400 text-nowrap truncate w-40 flex",
                  title: subText,
                },
                React.createElement("span", null, subText),
                helpText &&
                  React.createElement(
                    "span",
                    { title: helpText, className: "ml-2" },
                    React.createElement(DynamicIconComponent, {
                      iconName: "Info",
                      iconSize: "20px",
                      color: "#c6c6c6",
                    }),
                  ),
              ),
          ),
          React.createElement(
            "li",
            null,
            React.createElement(
              "section",
              {
                className:
                  "size-14 flex justify-center items-center rounded-full",
                style: { backgroundColor: addAlphaToHex(color, 20) },
              },
              React.createElement(DynamicIconComponent, {
                iconName: iconName,
                iconSize: "30px",
                color: color,
              }),
            ),
          ),
        ),
      ),
    ),
  );
};
