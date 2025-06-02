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
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useRef,
} from "react";
import ReactApexChart from "react-apexcharts";
import { createPortal } from "react-dom";
import { useDispatch, useSelector } from "react-redux";
import "./donut.css";
import { LSQ_DASHBOARD_ROOT_ELEM_ID } from "../common";
import { useStateMemo } from "../hooks/useStateMemo";
import { NetworkError } from "../types";
import { fetchCol, setError, setLoading } from "../reducer";
import { globalCommunicator } from "../inter-module-communicator";
import { addColorNestedBarResData, convertToMutableData } from ".";
import { LoadingTableShimmer } from "../row/row";
import { useInit } from "../hooks";
const defaultTooltipState = {
  show: false,
  seriesIndex: null,
};
const convertToDonutData = (root) => {
  const normalizedData = [...root];
  for (let i = 0; i < root.length; i++) {
    const val = normalizedData[i].value;
    if (Array.isArray(val)) {
      normalizedData[i].value = convertToDonutData(val);
      let count = 0;
      for (let j = 0; j < val.length; j++) {
        const v = val[j];
        count += v.count;
      }
      normalizedData[i].count = count;
    } else {
      normalizedData[i].count = typeof val === "string" ? parseInt(val) : val;
    }
  }
  return normalizedData;
};
export function DonutChart({ configKey }) {
  var _a, _b;
  const dispatch = useDispatch();
  const curChartDataConfig = useSelector(
    (state) => state.grid.config[configKey],
  );
  const { options, data, loading, fetchDataStatus, error } = curChartDataConfig;
  const chartSectionElemRef = useRef(null);
  const [normalizedData, setNormalizedData] = useState([]);
  const [tooltipConfig, setTooltipConfig] = useStateMemo(
    defaultTooltipState,
    (prevState, curState) => {
      return prevState.seriesIndex !== curState.seriesIndex;
    },
  );
  const config = useSelector((state) => state.config);
  const withinPopupTooltipWrapper = useMemo(() => {
    const container = document.createElement("section");
    container.classList.add("within-popup-tooltip-portal-wrapper");
    const tooltipTail = document.createElement("section");
    tooltipTail.classList.add("tooltip-tail");
    container.append(tooltipTail);
    return container;
  }, []);
  const setCoordinateForTooltip = useCallback((x, y) => {
    const tooltip = withinPopupTooltipWrapper.querySelector(".custom-tooltip");
    let tooltipHeight = 0;
    if (tooltip) {
      const tooltipRect = tooltip.getBoundingClientRect();
      tooltipHeight = tooltipRect.height / 3;
    }
    withinPopupTooltipWrapper.style.top = `${y - 40 - tooltipHeight}px`;
    withinPopupTooltipWrapper.style.left = `${x + 30}px`;
  }, []);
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
        if (data) {
          dispatch(
            setLoading({
              configKey,
              loading: true,
            }),
          );
          try {
            const mutableData = [];
            for (let i = 0; i < data.length; i++) {
              const rawData = data[i];
              const curMutableData = convertToMutableData(rawData.data);
              mutableData.push(curMutableData);
            }
            // for static mapping only one aggregation data (i.e. first aggregation) will be processed
            // for processing multiple aggregations use dynamic mapping function
            if (typeof mappings === "function") {
              const correctedTypeMapFunc = mappings;
              const transData = yield correctedTypeMapFunc(mutableData);
              setNormalizedData(transData);
            } else {
              if (mappings) {
                const transData = addColorNestedBarResData(
                  mutableData[0],
                  mappings,
                );
                const normalizedDonutData = convertToDonutData(transData);
                setNormalizedData(normalizedDonutData);
              } else {
                const firstLvlMapping = mutableData[0].reduce((acc, cur) => {
                  acc[cur.label] = {
                    key:
                      typeof cur.label === "number"
                        ? cur.label.toString()
                        : cur.label,
                  };
                  return acc;
                }, {});
                const transData = addColorNestedBarResData(
                  mutableData[0],
                  firstLvlMapping,
                );
                const normalizedDonutData = convertToDonutData(transData);
                setNormalizedData(normalizedDonutData);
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
  useInit(() => {
    const onScroll = (event) => {
      setTooltipConfig(Object.assign({}, defaultTooltipState));
    };
    window.addEventListener("scroll", onScroll);
  });
  if (loading.show) {
    return React.createElement(
      "section",
      { className: "chart-wrapper" },
      React.createElement(LoadingTableShimmer, null),
    );
  }
  if (error) {
    return React.createElement(
      "section",
      { className: "chart-wrapper" },
      React.createElement("p", null, error),
    );
  }
  if (normalizedData.length) {
    const chartConfigs = {
      chart: {
        type: "donut",
        events: {
          /**
           *
           * @param event
           * @param chartContext
           * @param opts
           */
          mouseLeave: function () {
            setTooltipConfig(Object.assign({}, defaultTooltipState));
          },
          /**
           *
           * @param event
           * @param chartContext
           * @param config
           */
          // eslint-disable-next-line
          dataPointMouseEnter: function (event, context, config) {
            const hoveredIndex = config.dataPointIndex;
            setTooltipConfig((curState) =>
              Object.assign(Object.assign({}, curState), {
                show: true,
                seriesIndex: hoveredIndex,
              }),
            );
            const x = event.clientX;
            const y = event.clientY;
            setTimeout(() => {
              setCoordinateForTooltip(x, y);
            }, 0);
          },
          mouseMove: function (event, chartContext, config) {
            // IMPORTANT: using the mouse move and mouse coordinates to
            // directly set the coordinates on the tooltip
            // coz using a state causes flicker as there are so many events
            // gettting fired
            // and only 1 instance of withinPopupTooltipWrapper is used
            // i.e. only once and 1 dom element is attached in the root element
            const x = event.clientX;
            const y = event.clientY;
            setCoordinateForTooltip(x, y);
          },
          mounted: (chart) => {
            const donutChartElement =
              document.querySelector(".apexcharts-canvas");
            if (donutChartElement && chartSectionElemRef.current) {
              const donutElemRect = donutChartElement.getBoundingClientRect();
              // TODO: remove if centering the donut works with just CSS fix
              // chartSectionElemRef.current.style.height = `${donutElemRect.height}px`;
            }
          },
        },
        height: 300,
        width: 300,
      },
      stroke: {
        show: false,
        width: 0,
      },
      legend: {
        show: false,
      },
      responsive: [
        {
          breakpoint: 480,
          options: {
            chart: {
              width: 300,
            },
            legend: {
              position: "bottom",
            },
          },
        },
      ],
      tooltip: {
        /**
         * @param { series, seriesIndex, dataPointIndex, w }
         * @returns string
         */
        custom: function () {
          // apexCharts custom tooltip expects HTML element in string format
          // but here we have used react portals to create and control the tooltip
          return "";
        },
      },
      colors: [
        // @ts-ignore
        function ({ value, seriesIndex, w }) {
          if (normalizedData[seriesIndex])
            return normalizedData[seriesIndex].color;
          return "#000000";
        },
      ],
    };
    const label =
      (_a = options === null || options === void 0 ? void 0 : options.label) !==
        null && _a !== void 0
        ? _a
        : "";
    let chartLabelText = "";
    if (label) {
      let sum = normalizedData.reduce((acc, cur) => {
        return acc + cur.count;
      }, 0);
      chartLabelText = sum.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    }
    return React.createElement(
      "section",
      { className: "basic-donut chart-wrapper py-2 flex items-center" },
      React.createElement(
        "ul",
        { className: "flex items-center flex-grow h-full" },
        React.createElement(
          "li",
          null,
          React.createElement(
            "section",
            { className: "chart relative flex", ref: chartSectionElemRef },
            React.createElement(ReactApexChart, {
              options: chartConfigs,
              // BUG - the slice is not visible if the ratio between the series values is large
              // explaination - When a slice is too small (e.g., 1 compared to 3000),
              // the chart rendering mechanism may visually neglect it because its calculated percentage is close to 0
              // solution - https://stackoverflow.com/questions/54670302/small-value-in-doughnut-chart-is-not-visible-chartjs/54692344#54692344
              series: normalizedData.map((d) => d.count),
              type: "donut",
              height: "300px",
              width: "300px",
            }),
            label &&
              React.createElement(
                "section",
                {
                  className:
                    "chart-label absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2",
                },
                React.createElement(
                  "ul",
                  { className: "text-center" },
                  React.createElement(
                    "li",
                    { className: "text-2xl font-bold" },
                    chartLabelText,
                  ),
                  React.createElement(
                    "li",
                    { className: "text-sm text-gray-600" },
                    label,
                  ),
                ),
              ),
          ),
        ),
        React.createElement(
          "li",
          { className: "chart-details-section ml-10 flex-grow" },
          React.createElement(
            "ul",
            null,
            React.createElement(
              "li",
              {
                className: `grid ${(_b = options === null || options === void 0 ? void 0 : options.legendSize) !== null && _b !== void 0 ? _b : "gap-4"}`,
              },
              normalizedData.map((s) => {
                let legendPaddingClass = "p-4";
                if (
                  options === null || options === void 0
                    ? void 0
                    : options.legendSize
                ) {
                  legendPaddingClass = "p-2";
                }
                return React.createElement(
                  "ul",
                  { className: `legend ${legendPaddingClass}`, key: s.label },
                  React.createElement(
                    "li",
                    null,
                    React.createElement("section", {
                      className: "color-box",
                      style: { background: s.color },
                    }),
                  ),
                  React.createElement(
                    "li",
                    {
                      className:
                        "whitespace-nowrap text-base text-gray-400 truncate",
                      title: s.mappedLabel || s.label,
                    },
                    s.mappedLabel || s.label,
                  ),
                  React.createElement(
                    "li",
                    { className: "text-xl font-bold" },
                    s.count.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","),
                  ),
                );
              }),
            ),
          ),
        ),
      ),
      tooltipConfig.show &&
        React.createElement(Portal, {
          normalizedData: normalizedData,
          tooltipConfig: tooltipConfig,
          container: withinPopupTooltipWrapper,
        }),
    );
  } else {
    return React.createElement(
      "section",
      {
        className:
          "basic-table chart-wrapper py-8 flex items-center justify-center",
      },
      React.createElement(
        "ul",
        null,
        React.createElement(
          "li",
          { className: "text-center" },
          React.createElement(
            "b",
            { className: "font-medium" },
            "No Data to Display",
          ),
        ),
      ),
    );
  }
}
const Portal = ({ normalizedData, tooltipConfig, container }) => {
  const rootContainer = document.querySelector(
    `#${LSQ_DASHBOARD_ROOT_ELEM_ID}`,
  );
  useEffect(() => {
    rootContainer === null || rootContainer === void 0
      ? void 0
      : rootContainer.appendChild(container);
    return () => {
      rootContainer === null || rootContainer === void 0
        ? void 0
        : rootContainer.removeChild(container);
    };
  });
  const ToolTip = ({ data, index }) => {
    function MapNestedValueFieldComponent({ root }) {
      return React.createElement(
        "ul",
        null,
        React.createElement(
          "li",
          null,
          React.createElement(
            "ul",
            { className: "flex" },
            React.createElement(
              "li",
              { className: "whitespace-nowrap" },
              root.mappedLabel || root.label,
              " :\u00A0",
            ),
            React.createElement(
              "li",
              { className: "flex-grow text-right" },
              root.count,
            ),
          ),
        ),
        React.createElement(
          "li",
          null,
          Array.isArray(root.value) &&
            React.createElement(
              React.Fragment,
              null,
              root.value.map((v) =>
                React.createElement(MapNestedValueFieldComponent, {
                  key: v.label,
                  root: v,
                }),
              ),
            ),
        ),
      );
    }
    if (typeof index === "number") {
      return React.createElement(
        "section",
        { className: "custom-tooltip donut bg-white" },
        React.createElement(
          "ul",
          null,
          React.createElement(
            "li",
            null,
            React.createElement(
              "ul",
              { className: "flex" },
              React.createElement(
                "li",
                null,
                React.createElement(
                  "b",
                  {
                    className: "whitespace-nowrap",
                    style: { color: data[index].color },
                  },
                  data[index].mappedLabel || data[index].label,
                  " :\u00A0",
                ),
              ),
              React.createElement(
                "li",
                { className: "flex-grow text-right" },
                React.createElement("b", null, data[index].count),
              ),
            ),
          ),
          Array.isArray(data[index].value) &&
            React.createElement(
              "li",
              { className: "mt-2" },
              data[index].value.map((v) =>
                React.createElement(MapNestedValueFieldComponent, {
                  key: v.label,
                  root: v,
                }),
              ),
            ),
        ),
      );
    }
  };
  return createPortal(
    React.createElement(ToolTip, {
      data: normalizedData,
      index: tooltipConfig.seriesIndex,
    }),
    container,
  );
};
