// @ts-ignore
import React, {
  CSSProperties,
  FC,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import ReactApexChart from "react-apexcharts";
import { createPortal } from "react-dom";

import "./bar.css";

import { LSQ_DASHBOARD_ROOT_ELEM_ID } from "../common";
import {
  BAR_CHART_RESPONSE_DATA_TYPE,
  fetchCol,
  ROOT_STORE_DISPATCH_TYPE,
  ROOT_STORE_TYPE,
  setError,
  setLoading,
} from "../reducer";
import { NetworkError } from "../types";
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
import { useInit, useStateMemo } from "../hooks";
import { useDispatch, useSelector } from "react-redux";
import { LoadingTableShimmer } from "../row/row";
import { DynamicIconComponent } from "../icons";

interface TRANSFORMED_BAR_COL_DATA_TYPE {}

// generic mapper function
export type BAR_COL_DATA_DYNAMIC_MAPPER = (
  data: CHART_DATA_VALUE_TYPE[][],
) => Promise<CHART_DATA_VALUE_TYPE[]> | CHART_DATA_VALUE_TYPE[];

interface TOOLTIP_CONFIG_STATE_TYPE {
  show: boolean;
  seriesIndex: null | number;
}
const defaultTooltipState: TOOLTIP_CONFIG_STATE_TYPE = {
  show: false,
  seriesIndex: null,
};

interface BAR_CHART_PROP_TYPE {
  style: CSSProperties;
  configKey: string;
}

export function BarChart({ configKey }: BAR_CHART_PROP_TYPE) {
  const dispatch = useDispatch<ROOT_STORE_DISPATCH_TYPE>();
  const chartRef = useRef<HTMLElement | null>(null);

  const curChartDataConfig = useSelector(
    (state: ROOT_STORE_TYPE) => state.grid.config[configKey],
  );

  const { options, data, loading, fetchDataStatus, error } = curChartDataConfig;

  const [normalizedData, setNormalizedData] = useState<CHART_DATA_VALUE_TYPE[]>(
    [],
  );

  const [tooltipConfig, setTooltipConfig] = useStateMemo(
    defaultTooltipState,
    (prevState, curState) => {
      return prevState.seriesIndex !== curState.seriesIndex;
    },
  );

  const config = useSelector((state: ROOT_STORE_TYPE) => state.config);

  const mappings = useMemo(() => {
    const globalMapping = globalCommunicator.mappings;

    if (globalMapping && globalMapping[configKey]) {
      const curMappings = globalMapping[configKey];

      if (typeof curMappings === "function") {
        return globalMapping[configKey] as BAR_COL_DATA_DYNAMIC_MAPPER;
      } else {
        return globalMapping[configKey] as MAPPING_ROW_DATA_TYPE;
      }
    }

    return null;
  }, []);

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
          const correctedTypeMapFunc = mappings as BAR_COL_DATA_DYNAMIC_MAPPER;
          const transData = await correctedTypeMapFunc(mutableData);
          setNormalizedData(transData);
        } else {
          if (mappings) {
            const transData: CHART_DATA_VALUE_TYPE[] = addColorNestedBarResData(
              mutableData[0],
              mappings,
            );

            setNormalizedData(transData);
          } else {
            const firstLvlMapping = mutableData[0].reduce((acc, cur) => {
              acc[cur.label] = {
                key: cur.label as string,
              };

              return acc;
            }, {} as GENERAL_MAPPING_DATA_TYPE);

            const transData: CHART_DATA_VALUE_TYPE[] = addColorNestedBarResData(
              mutableData[0],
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

  // usually fetchDataStatus is set true only once
  // i.e. when the app is loaded in the browser for
  // the first time
  useEffect(() => {
    if (fetchDataStatus) {
      dispatch(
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
    const valueLabelSet = new Set<string>();
    const xAxisLabelSet = new Set<string>();
    for (let i = 0; i < normalizedData.length; ++i) {
      const curSeries = normalizedData[i];
      xAxisLabelSet.add(curSeries.label as string);

      // captures the second level value attribute in the normalizedData
      if (Array.isArray(curSeries.value)) {
        for (let j = 0; j < curSeries.value.length; ++j) {
          const curLabel = curSeries.value[j].label;
          if (typeof curLabel === "string") valueLabelSet.add(curLabel);
        }
      }
    }

    const chartSeriesData: ApexAxisChartSeries = [];
    for (const label of valueLabelSet) {
      const serializedData: number[] = [];
      for (const curSeries of normalizedData) {
        if (Array.isArray(curSeries.value)) {
          for (const curLabelData of curSeries.value) {
            if (
              curLabelData.label === label &&
              typeof curLabelData.value === "number"
            ) {
              serializedData.push(curLabelData.value);
            }
          }
        }
      }

      chartSeriesData.push({
        name: label,
        data: serializedData,
      });
    }

    const chartOptions: ApexCharts.ApexOptions = {
      chart: {
        type: "bar",
        toolbar: {
          show: false,
        },
        zoom: {
          enabled: false,
        },
        events: {
          /**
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
          dataPointMouseEnter: function (event, {}, config) {
            // Get the index of the hovered section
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
          updated: (chart, options) => {
            if (chartRef.current) {
              const tspans = chartRef.current.querySelectorAll(
                ".apexcharts-xaxis .apexcharts-xaxis-texts-g text tspan",
              );

              const MAX_LENGTH = 10;

              if (tspans && tspans.length) {
                for (let i = 0; i < tspans.length; i++) {
                  const tspan = tspans[i];
                  if (tspan.textContent) {
                    if (tspan.textContent?.length > MAX_LENGTH) {
                      tspan.textContent = tspan.textContent.slice(0, 10);
                      tspan.textContent += "...";
                    }
                  }
                }
              }
            }
          },
        },
      },
      plotOptions: {
        bar: {
          horizontal: false,
          dataLabels: {
            position: "top",
          },
        },
      },
      dataLabels: {
        enabled: true,
        offsetX: 0,
        offsetY: 5,
        style: {
          fontSize: "12px",
          colors: ["#fff"],
        },
      },
      stroke: {
        show: true,
        width: 2,
        colors: ["#fff"],
      },
      tooltip: {
        /**
         * @param series,
         * @param seriesIndex,
         * @param dataPointIndex,
         * @param w
         * @returns
         */
        custom: function ({ series, seriesIndex }) {
          // apexCharts custom tooltip expects HTML element in string format
          // but here we have used react portals to create and control the tooltip
          return "";
        },
      },
      xaxis: {
        categories: [...xAxisLabelSet],
      },
      yaxis: [
        {
          axisTicks: {
            show: true,
          },
          axisBorder: {
            show: true,
            color: "#929292",
          },
          labels: {
            style: {
              colors: "#929292",
            },
          },
          tooltip: {
            enabled: false,
          },
        },
      ],
      colors: [
        // @ts-ignore
        function (props) {
          const { seriesIndex, dataPointIndex } = props;
          const curSeriesVal = normalizedData[dataPointIndex]?.value ?? [];

          if (Array.isArray(curSeriesVal)) {
            if (curSeriesVal && curSeriesVal[seriesIndex]) {
              return curSeriesVal[seriesIndex].color;
            }
          }

          return "#000000";
        },
      ],
    };

    return (
      <section className="basic-bar chart-wrapper py-2">
        <ul className="flex items-center h-full">
          <li className="flex-grow h-full">
            <section className="chart h-full" ref={chartRef}>
              <ReactApexChart
                options={chartOptions}
                series={chartSeriesData}
                type="bar"
                height={"100%"}
                width={"100%"}
              />
            </section>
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
      <section className="basic-donut chart-wrapper py-8 flex items-center justify-center">
        <ul>
          <li className="flex justify-center">
            <DynamicIconComponent
              iconName={config.options.noDataIcon}
              iconSize={"200px"}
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

const Portal: FC<{
  normalizedData: CHART_DATA_VALUE_TYPE[];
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
    data: CHART_DATA_VALUE_TYPE[];
    index: number | null;
  }> = ({ data, index }) => {
    function MapNestedValueFieldComponent({
      data,
    }: {
      data: CHART_DATA_VALUE_TYPE;
    }) {
      const { value, label, color } = data;
      return (
        <ul className="flex">
          <li style={{ color }}>{label} :&nbsp;</li>
          {(typeof value === "string" || typeof value === "number") && (
            <li>{value}</li>
          )}
        </ul>
      );
    }

    if (typeof index === "number") {
      return (
        <section className="custom-tooltip bar bg-white">
          <ul className="flex">
            <li>
              <b className="whitespace-nowrap">{data[index].label}</b>
            </li>
          </ul>
          <ul>
            {Array.isArray(data[index].value) && (
              <li className="mt-2">
                {data[index].value.map((v) => (
                  <MapNestedValueFieldComponent key={v.label} data={v} />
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
