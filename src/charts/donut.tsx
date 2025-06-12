// @ts-ignore
import React, {
  CSSProperties,
  FC,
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
import {
  BAR_CHART_RESPONSE_DATA_TYPE,
  fetchCol,
  ROOT_STORE_DISPATCH_TYPE,
  ROOT_STORE_TYPE,
  setError,
  setLoading,
} from "../reducer";
import {
  GENERAL_MAPPING_DATA_TYPE,
  globalCommunicator,
  MAPPING_ROW_DATA_TYPE,
} from "../inter-module-communicator";
import {
  addColorNestedBarResData,
  CHART_DATA_VALUE_TYPE,
  convertToMutableData,
} from ".";
import { DynamicIconComponent } from "../icons";
import { LoadingTableShimmer } from "../row/row";
import { useInit } from "../hooks";

export interface TRANSFORMED_DONUT_COL_DATA_TYPE extends CHART_DATA_VALUE_TYPE {
  count: number;
  value: number | string | TRANSFORMED_DONUT_COL_DATA_TYPE[];
}

// generic mapper function
export type DONUT_COL_DATA_DYNAMIC_MAPPER = (
  data: CHART_DATA_VALUE_TYPE[][],
) =>
  | Promise<TRANSFORMED_DONUT_COL_DATA_TYPE[]>
  | TRANSFORMED_DONUT_COL_DATA_TYPE[];

interface TOOLTIP_CONFIG_STATE_TYPE {
  show: boolean;
  seriesIndex: null | number;
}
const defaultTooltipState: TOOLTIP_CONFIG_STATE_TYPE = {
  show: false,
  seriesIndex: null,
};
interface DONUT_CHART_TYPE {
  style: CSSProperties;
  configKey: string;
}

const convertToDonutData = (
  root: CHART_DATA_VALUE_TYPE[],
): TRANSFORMED_DONUT_COL_DATA_TYPE[] => {
  const normalizedData = [...root] as TRANSFORMED_DONUT_COL_DATA_TYPE[];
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

export function DonutChart({ configKey }: DONUT_CHART_TYPE) {
  const dispatch = useDispatch<ROOT_STORE_DISPATCH_TYPE>();

  const curChartDataConfig = useSelector(
    (state: ROOT_STORE_TYPE) => state.grid.config[configKey],
  );
  const { options, data, loading, fetchDataStatus, error } = curChartDataConfig;

  const chartSectionElemRef = useRef<HTMLElement>(null);

  const [normalizedData, setNormalizedData] = useState<
    TRANSFORMED_DONUT_COL_DATA_TYPE[]
  >([]);

  const [tooltipConfig, setTooltipConfig] = useStateMemo(
    defaultTooltipState,
    (prevState, curState) => {
      return prevState.seriesIndex !== curState.seriesIndex;
    },
  );

  const config = useSelector((state: ROOT_STORE_TYPE) => state.config);

  const withinPopupTooltipWrapper = useMemo(() => {
    const container = document.createElement("section");
    container.classList.add("within-popup-tooltip-portal-wrapper");
    const tooltipTail = document.createElement("section");
    tooltipTail.classList.add("tooltip-tail");
    container.append(tooltipTail);

    return container;
  }, []);

  const setCoordinateForTooltip = useCallback((x: number, y: number) => {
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
        return globalMapping[configKey] as DONUT_COL_DATA_DYNAMIC_MAPPER;
      } else {
        return globalMapping[configKey] as MAPPING_ROW_DATA_TYPE;
      }
    }

    return null;
  }, []);

  const fetchData = useCallback(async () => {
    if (data) {
      dispatch(
        setLoading({
          configKey,
          loading: true,
        }),
      );

      try {
        const mutableData: CHART_DATA_VALUE_TYPE[][] = [];
        for (let i = 0; i < data.length; i++) {
          const rawData = data[i] as BAR_CHART_RESPONSE_DATA_TYPE;
          const curMutableData = convertToMutableData(rawData.data);
          mutableData.push(curMutableData);
        }

        // for static mapping only one aggregation data (i.e. first aggregation) will be processed
        // for processing multiple aggregations use dynamic mapping function
        if (typeof mappings === "function") {
          const correctedTypeMapFunc =
            mappings as DONUT_COL_DATA_DYNAMIC_MAPPER;
          const transData = await correctedTypeMapFunc(mutableData);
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
            }, {} as GENERAL_MAPPING_DATA_TYPE);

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
  }, [data]);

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
    const onScroll = (event: Event) => {
      setTooltipConfig({ ...defaultTooltipState });
    };
    window.addEventListener("scroll", onScroll);
  });

  if (loading.show) {
    return (
      <section className="chart-wrapper">
        <LoadingTableShimmer />
      </section>
    );
  }

  if (error) {
    return (
      <section className="chart-wrapper">
        <p>{error}</p>
      </section>
    );
  }

  if (normalizedData.length) {
    const chartConfigs: ApexCharts.ApexOptions = {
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
            setTooltipConfig({ ...defaultTooltipState });
          },
          /**
           *
           * @param event
           * @param chartContext
           * @param config
           */
          // eslint-disable-next-line
          dataPointMouseEnter: function (event, context, config) {
            const hoveredIndex: number = config.dataPointIndex;

            setTooltipConfig((curState) => ({
              ...curState,
              show: true,
              seriesIndex: hoveredIndex,
            }));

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

    const label = options?.label ?? "";
    let chartLabelText = "";
    if (label) {
      let sum = normalizedData.reduce((acc, cur) => {
        return acc + cur.count;
      }, 0);

      chartLabelText = sum.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    }

    return (
      <section className="basic-donut chart-wrapper py-2 flex items-center">
        <ul className="flex items-center flex-grow h-full">
          <li>
            <section className="chart relative flex" ref={chartSectionElemRef}>
              <ReactApexChart
                options={chartConfigs}
                // BUG - the slice is not visible if the ratio between the series values is large
                // explaination - When a slice is too small (e.g., 1 compared to 3000),
                // the chart rendering mechanism may visually neglect it because its calculated percentage is close to 0
                // solution - https://stackoverflow.com/questions/54670302/small-value-in-doughnut-chart-is-not-visible-chartjs/54692344#54692344
                series={normalizedData.map((d) => d.count)}
                type="donut"
                height={"300px"}
                width={"300px"}
              />
              {label && (
                <section className="chart-label absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                  <ul className="text-center">
                    <li className="text-2xl font-bold">{chartLabelText}</li>
                    <li className="text-sm text-gray-600">{label}</li>
                  </ul>
                </section>
              )}
            </section>
          </li>
          <li className="chart-details-section ml-10 flex-grow">
            <ul>
              <li className={`grid ${options?.legendSize ?? "gap-4"}`}>
                {normalizedData.map((s) => {
                  let legendPaddingClass = "p-4";

                  if (options?.legendSize) {
                    legendPaddingClass = "p-2";
                  }

                  return (
                    <ul
                      className={`legend ${legendPaddingClass}`}
                      key={s.label}
                    >
                      <li>
                        <section
                          className="color-box"
                          style={{ background: s.color }}
                        ></section>
                      </li>
                      <li
                        className="whitespace-nowrap text-base text-gray-400 truncate"
                        title={(s.mappedLabel || s.label) as string}
                      >
                        {s.mappedLabel || s.label}
                      </li>
                      <li className="text-xl font-bold">
                        {s.count
                          .toString()
                          .replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                      </li>
                    </ul>
                  );
                })}
              </li>
            </ul>
          </li>
        </ul>

        {tooltipConfig.show && (
          <Portal
            normalizedData={normalizedData}
            tooltipConfig={tooltipConfig}
            container={withinPopupTooltipWrapper}
          />
        )}
      </section>
    );
  } else {
    return (
      <section className="basic-table chart-wrapper py-8 flex items-center justify-center">
        <ul>
          {/* <li className="flex justify-center">
            <DynamicIconComponent
              iconName={config.options.noDataIcon}
              iconSize={"200px"}
            />
          </li> */}
          <li className="text-center">
            <b className="font-medium">No Data to Display</b>
          </li>
        </ul>
      </section>
    );
  }
}

const Portal: FC<{
  normalizedData: TRANSFORMED_DONUT_COL_DATA_TYPE[];
  tooltipConfig: TOOLTIP_CONFIG_STATE_TYPE;
  container: HTMLElement;
}> = ({ normalizedData, tooltipConfig, container }) => {
  const rootContainer = document.querySelector(
    `#${LSQ_DASHBOARD_ROOT_ELEM_ID}`,
  );

  useEffect(() => {
    rootContainer?.appendChild(container);

    return () => {
      rootContainer?.removeChild(container);
    };
  });

  const ToolTip: FC<{
    data: TRANSFORMED_DONUT_COL_DATA_TYPE[];
    index: number | null;
  }> = ({ data, index }) => {
    function MapNestedValueFieldComponent({
      root,
    }: {
      root: TRANSFORMED_DONUT_COL_DATA_TYPE;
    }) {
      return (
        <ul>
          <li>
            <ul className="flex">
              <li className="whitespace-nowrap">
                {root.mappedLabel || root.label} :&nbsp;
              </li>
              <li className="flex-grow text-right">{root.count}</li>
            </ul>
          </li>
          <li>
            {Array.isArray(root.value) && (
              <>
                {root.value.map((v) => (
                  <MapNestedValueFieldComponent key={v.label} root={v} />
                ))}
              </>
            )}
          </li>
        </ul>
      );
    }

    if (typeof index === "number") {
      return (
        <section className="custom-tooltip donut bg-white">
          <ul>
            <li>
              <ul className="flex">
                <li>
                  <span
                    className="whitespace-nowrap"
                    style={{ color: data[index].color }}
                  >
                    {data[index].mappedLabel || data[index].label} :&nbsp;
                  </span>
                </li>
                <li className="flex-grow text-right">
                  <b>{data[index].count}</b>
                </li>
              </ul>
            </li>
            {Array.isArray(data[index].value) && (
              <li className="mt-2">
                {data[index].value.map((v) => (
                  <MapNestedValueFieldComponent key={v.label} root={v} />
                ))}
              </li>
            )}
          </ul>
        </section>
      );
    }
  };

  return createPortal(
    <ToolTip data={normalizedData} index={tooltipConfig.seriesIndex} />,
    container,
  );
};
