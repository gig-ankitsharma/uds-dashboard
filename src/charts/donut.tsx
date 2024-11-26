// @ts-ignore
import React, {
  CSSProperties,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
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

interface TRANSFORMED_DONUT_COL_DATA_TYPE extends CHART_DATA_VALUE_TYPE {}

// generic mapper function
export type DONUT_COL_DATA_DYNAMIC_MAPPER = (
  data: CHART_DATA_VALUE_TYPE[],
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
export function DonutChart({ configKey }: DONUT_CHART_TYPE) {
  const dispatch = useDispatch<ROOT_STORE_DISPATCH_TYPE>();

  const curChartDataConfig = useSelector(
    (state: ROOT_STORE_TYPE) => state.grid.config[configKey],
  );
  const { options, data, loading, fetchDataStatus, error } = curChartDataConfig;

  const [normalizedData, setNormalizedData] = useState<CHART_DATA_VALUE_TYPE[]>(
    [],
  );

  const tooltipIsOpenRef = useRef<number>(0);
  const [tooltipConfig, setTooltipConfig] = useStateMemo(
    defaultTooltipState,
    (prevState, curState) => {
      return prevState.seriesIndex !== curState.seriesIndex;
    },
  );

  const config = useSelector((state: ROOT_STORE_TYPE) => state.config);

  const withinPopupTooltipWrapper = document.createElement("section");
  withinPopupTooltipWrapper.classList.add(
    "within-popup-tooltip-portal-wrapper",
  );
  const tooltipTail = document.createElement("section");
  tooltipTail.classList.add("tooltip-tail");
  withinPopupTooltipWrapper.append(tooltipTail);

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

      // for static mapping only one aggregation data (i.e. first aggregation) will be processed
      // for processing multiple aggregations use dynamic mapping function
      const { data: rawData } = data[0] as BAR_CHART_RESPONSE_DATA_TYPE;
      const mutableData = convertToMutableData(rawData);

      try {
        if (typeof mappings === "function") {
          const correctedTypeMapFunc =
            mappings as DONUT_COL_DATA_DYNAMIC_MAPPER;
          const transData = await correctedTypeMapFunc(mutableData);
          setNormalizedData(transData);
        } else {
          if (mappings) {
            const transData: CHART_DATA_VALUE_TYPE[] = addColorNestedBarResData(
              mutableData,
              mappings,
            );

            setNormalizedData(transData);
          } else {
            const firstLvlMapping = rawData.reduce((acc, cur) => {
              acc[cur.label] = {
                key: cur.label,
              };

              return acc;
            }, {} as GENERAL_MAPPING_DATA_TYPE);

            const transData: CHART_DATA_VALUE_TYPE[] = addColorNestedBarResData(
              mutableData,
              firstLvlMapping,
            );

            setNormalizedData(transData);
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
        fetchCol({
          configKey,
        }),
      );
    }
  }, [fetchDataStatus]);

  const label = options?.label ?? "";
  let chartLabelText = "";
  if (label) {
    let sum = normalizedData.reduce((acc, cur) => {
      if (typeof cur.value === "string") {
        return acc + parseInt(cur.value);
      } else if (typeof cur.value === "number") {
        return acc + cur.value;
      } else {
        // only the single level values are considered from the
        // normalizedData
        return acc;
      }
    }, 0);

    chartLabelText = sum.toString();
  }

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
            clearTimeout(tooltipIsOpenRef.current);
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

            withinPopupTooltipWrapper.style.top = `${y - 40}px`;
            withinPopupTooltipWrapper.style.left = `${x + 30}px`;
          },
        },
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
              width: 200,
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
        // TODO: bug donut color changes when hovered over the donut
        // @ts-ignore
        function ({ value, seriesIndex, w }) {
          return normalizedData[seriesIndex].color;
        },
      ],
    };

    return (
      <section className="basic-donut chart-wrapper py-8 flex items-center">
        <ul className="flex items-center flex-grow">
          <li>
            <section className="chart relative">
              <ReactApexChart
                options={chartConfigs}
                series={normalizedData.map((d) => {
                  if (typeof d.value === "string") return parseInt(d.value);
                  else if (typeof d.value === "number") return d.value;
                  else return 0;
                })}
                type="donut"
                height={"100%"}
                width={"100%"}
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
              <li className="grid gap-4">
                {normalizedData.map((s) => (
                  <ul className="legend flex-shrink p-4" key={s.label}>
                    <li>
                      <section
                        className="color-box"
                        style={{ background: s.color }}
                      ></section>
                    </li>
                    <li className="whitespace-nowrap text-base text-gray-400">
                      {s.mappedLabel || s.label}
                    </li>
                    <li className="text-xl font-bold">
                      {(typeof s.value === "string" ||
                        typeof s.value === "number") &&
                        s.value}
                    </li>
                  </ul>
                ))}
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
          <li className="flex justify-center">
            <DynamicIconComponent
              iconName={config.options.noDataIcon}
              iconSize={200}
            />
          </li>
          <li className="text-center">
            <b className="font-medium">No Data</b>
          </li>
        </ul>
      </section>
    );
  }
}

const Portal = ({
  normalizedData,
  tooltipConfig,
  container,
}: {
  normalizedData: CHART_DATA_VALUE_TYPE[];
  tooltipConfig: TOOLTIP_CONFIG_STATE_TYPE;
  container: HTMLElement;
}) => {
  const rootContainer = document.querySelector(
    `#${LSQ_DASHBOARD_ROOT_ELEM_ID}`,
  );

  useEffect(() => {
    rootContainer?.appendChild(container);

    return () => {
      rootContainer?.removeChild(container);
    };
  });

  const ToolTip = ({
    data,
    index,
  }: {
    data: CHART_DATA_VALUE_TYPE[];
    index: number | null;
  }) => {
    function MapNestedValueFieldComponent({
      val,
    }: {
      val: number | string | CHART_DATA_VALUE_TYPE[];
    }) {
      if (typeof val === "number" || typeof val === "string") {
        return (
          <li>
            <b>{val}</b>
          </li>
        );
      } else {
        return (
          <ul>
            {val.map((v) => (
              <MapNestedValueFieldComponent val={v.value} />
            ))}
          </ul>
        );
      }
    }

    if (typeof index === "number") {
      return (
        <section className="custom-tooltip donut bg-white">
          <ul className="flex">
            <li>
              <b
                className="whitespace-nowrap"
                style={{ color: data[index].color }}
              >
                {data[index].label} :&nbsp;
              </b>
            </li>
            {<MapNestedValueFieldComponent val={data[index].value} />}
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
